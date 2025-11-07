import { showNotification, formatBytes } from './ui-helpers.js';

/**
 * @typedef {Object} PromptConfig
 * @property {string} [systemPrompt] - Initial system prompt to set context
 * @property {number} [temperature] - Temperature for response randomness (0.0-1.0)
 * @property {number} [topK] - Number of top tokens to consider
 *
 * @typedef {Object} PromptCallbacks
 * @property {(progress: number) => void} [onProgress] - Callback for download progress (0.0 to 1.0).
 * @property {() => void} [onComplete] - Callback when download completes.
 * @property {(error: Error) => void} [onError] - Callback if an error occurs.
 */

/**
 * Chrome Prompt API wrapper for Gemini Nano
 */
export class PromptAPI {
  constructor() {
    /** @private {LanguageModel | null} */
    this.session = null;
    /** @private {boolean} */
    this.isAvailable = false;
    /** @private {Object} */
    this.params = null;
    /** @private {PromptCallbacks} */
    this.downloadCallbacks = {};
  }

  /**
   * @returns {boolean}
   */
  isSupported() {
    return 'LanguageModel' in globalThis;
  }

  /**
   * @returns {Promise<'readily'|'after-download'|'no'>}
   */
  async checkAvailability() {
    if (!this.isSupported()) {
      console.warn('❌ Prompt API not supported in this browser');
      return 'no';
    }

    try {
      console.log('🔍 Checking Language Model availability...');
      const availability = await globalThis.LanguageModel.availability();
      console.log('   Availability:', availability);
      return availability;
    } catch (error) {
      console.error('Error checking availability:', error);
      return 'no';
    }
  }

  /**
   * @returns {Promise<Object>}
   */
  async getParams() {
    if (this.params) return this.params;
    
    try {
      const params = await globalThis.LanguageModel.params();
      this.params = {
        defaultTemperature: params.defaultTemperature,
        maxTemperature: params.maxTemperature,
        defaultTopK: params.defaultTopK,
        maxTopK: params.maxTopK
      };
      return this.params;
    } catch (error) {
      console.error('Error getting params:', error);
      return {
        defaultTemperature: 0.8,
        maxTemperature: 1.0,
        defaultTopK: 3,
        maxTopK: 10
      };
    }
  }

  /**
   * @param {PromptConfig} config
   * @param {PromptCallbacks} callbacks
   * @returns {Promise<Object|null>}
   */
  async createSession(config = {}, callbacks = {}) {
    console.log('\n🔧 Creating Prompt API session...');
    console.log('   Config:', config);

    this.downloadCallbacks = callbacks;

    // Check availability
    const availability = await this.checkAvailability();
    
    if (availability === 'no') {
      console.error('❌ Language Model unavailable');
      showNotification('❌ Prompt API not available on this device', 'error');
      return null;
    }

    try {
      const options = {
        outputLanguage: config.outputLanguage || 'en',
        expectedInputs: [{ type: 'image' }]
      };
      
      if (config.systemPrompt) {
        options.initialPrompts = [
          {
            role: 'system',
            content: config.systemPrompt
          }
        ];
      }
      
      if (config.temperature !== undefined) {
        options.temperature = config.temperature;
      }
      
      if (config.topK !== undefined) {
        options.topK = config.topK;
      }

      if (availability === 'after-download') {
        console.log('📥 Model needs to be downloaded...');
        const self = this;
        options.monitor = function(m) {
          m.addEventListener('downloadprogress', (e) => {
            const progress = e.loaded / e.total;
            const percentage = Math.round(progress * 100);
            
            console.log(`📊 Download progress: ${percentage}%`);
            
            if (self.downloadCallbacks.onProgress) {
              self.downloadCallbacks.onProgress(progress);
            }
          });
        };
      }

      console.log('🚀 Creating session with options:', options);
      const session = await globalThis.LanguageModel.create(options);
      
      this.session = session;
      this.isAvailable = true;
      
      console.log('✅ Session created successfully');
      console.log(`   Token quota: ${session.inputQuota} tokens`);
      console.log(`   Tokens used: ${session.inputUsage} / ${session.inputQuota}`);
      
      if (this.downloadCallbacks.onComplete) {
        this.downloadCallbacks.onComplete();
      }

      return session;
    } catch (error) {
      console.error('❌ Failed to create session:', error);
      
      if (this.downloadCallbacks.onError) {
        this.downloadCallbacks.onError(error);
      }

      return null;
    }
  }

  /**
   * @param {Object} session
   * @param {string|Array} input
   * @returns {Promise<string>}
   */
  async prompt(session, input) {
    if (!session) {
      throw new Error('Session not created. Call createSession() first.');
    }

    const startTime = performance.now();
    const inputText = typeof input === 'string' 
      ? input 
      : (input.messages ? '[Multimodal: text + image]' : '[Complex input]');
    console.log(`\n💬 Prompting: "${typeof input === 'string' ? inputText.substring(0, 50) : inputText}..."`);

    try {
      const result = await session.prompt(input);
      const duration = Math.round(performance.now() - startTime);
      
      console.log(`✅ Response received in ${duration}ms`);
      console.log(`   Tokens: ${session.inputUsage} / ${session.inputQuota}`);
      console.log(`   Response: "${result.substring(0, 100)}..."`);

      return result;
    } catch (error) {
      console.error('❌ Prompt failed:', error);
      throw error;
    }
  }

  /**
   * @param {Object} session
   * @param {string|Array} input
   * @returns {AsyncIterable<string>}
   */
  async *promptStreaming(session, input) {
    if (!session) {
      throw new Error('Session not created. Call createSession() first.');
    }

    const startTime = performance.now();
    const inputText = typeof input === 'string' 
      ? input 
      : (input.messages ? '[Multimodal: text + image]' : '[Complex input]');
    console.log(`\n💬 Prompting (streaming): "${typeof input === 'string' ? inputText.substring(0, 50) : inputText}..."`);

    try {
      const stream = session.promptStreaming(input);
      let chunkCount = 0;
      let fullText = '';

      for await (const chunk of stream) {
        chunkCount++;
        fullText += chunk;
        
        if (chunkCount === 1) {
          console.log(`📦 First chunk received (${chunk.length} chars): "${chunk}"`);
        }
        if (chunkCount % 10 === 0) {
          console.log(`📦 Chunk ${chunkCount}: ${chunk.length} chars, total so far: ${fullText.length} chars`);
        }
        
        yield chunk;
      }

      const duration = Math.round(performance.now() - startTime);
      console.log(`✅ Streaming completed in ${duration}ms (${chunkCount} chunks)`);
      console.log(`   Tokens: ${session.inputUsage} / ${session.inputQuota}`);
      console.log(`   Final response length: ${fullText.length}`);
      console.log(`   Final response: "${fullText.substring(0, 100)}..."`);
    } catch (error) {
      console.error('❌ Streaming prompt failed:', error);
      throw error;
    }
  }

  /**
   * @param {Object} session
   * @returns {Object}
   */
  getUsage(session) {
    if (!session) return { used: 0, total: 0, remaining: 0, percentage: 0 };
    
    return {
      used: session.inputUsage || 0,
      total: session.inputQuota || 0,
      remaining: (session.inputQuota - session.inputUsage) || 0,
      percentage: session.inputQuota ? Math.round((session.inputUsage / session.inputQuota) * 100) : 0
    };
  }

  /**
   * @param {Object} session
   * @returns {Promise<Object>}
   */
  async cloneSession(session) {
    if (!session) {
      throw new Error('No session to clone');
    }

    console.log('🔄 Cloning session...');
    try {
      const cloned = await session.clone();
      console.log('✅ Session cloned successfully');
      return cloned;
    } catch (error) {
      console.error('❌ Failed to clone session:', error);
      throw error;
    }
  }

  /**
   * @param {Object} session
   */
  destroySession(session) {
    if (session) {
      session.destroy();
      console.log('🗑️ Session destroyed');
      if (this.session === session) {
        this.session = null;
        this.isAvailable = false;
      }
    }
  }

  /**
   * @param {Object} session
   * @returns {boolean}
   */
  isSessionReady(session) {
    return session !== null && session !== undefined;
  }

  /**
   * Append image to session (must be called before prompting with the image)
   * @param {Object} session
   * @param {string} text
   * @param {File} imageFile
   * @returns {Promise<void>}
   */
  async appendImage(session, text, imageFile) {
    if (!session) {
      throw new Error('Session not created. Call createSession() first.');
    }

    console.log(`📎 Appending image to session context...`);
    
    await session.append([
      {
        role: 'user',
        content: [
          { type: 'text', value: text },
          { type: 'image', value: imageFile }
        ]
      }
    ]);
    
    console.log(`✅ Image appended to session`);
  }
}
