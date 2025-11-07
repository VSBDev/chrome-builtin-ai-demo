/**
 * Chrome Writer API wrapper
 * @see https://developer.chrome.com/docs/ai/writer-api
 */

import { BaseAPI } from './base-api.js';

/**
 * @extends BaseAPI
 */
export class WriterAPI extends BaseAPI {
  constructor() {
    super('Writer', {
      sharedContext: '',
      tone: 'neutral',
      format: 'markdown',
      length: 'medium',
    });
  }

  /**
   * @override
   * @returns {boolean}
   */
  isSupported() {
    return 'Writer' in self;
  }

  /**
   * @override
   * @returns {Object}
   */
  getAPIConstructor() {
    return self.Writer;
  }

  /**
   * @param {string} prompt
   * @param {Object} options
   * @returns {Promise<string>}
   * @throws {Error}
   */
  async write(prompt, options = {}) {
    this.validateReady();
    this.validateInput(prompt, 'prompt');

    const startTime = Date.now();
    
    this.logOperationStart('✍️  Writing', prompt, {
      Tone: this.config.tone,
      Format: this.config.format,
      Length: this.config.length,
      Context: options.context ? `"${options.context.substring(0, 30)}..."` : 'None',
    });

    const result = await this.instance.write(prompt, options);

    this.logOperationComplete('Writing', startTime, result);

    return result;
  }

  /**
   * @param {string} prompt
   * @param {Object} options
   * @returns {AsyncIterable<string>}
   * @throws {Error}
   */
  async *writeStreaming(prompt, options = {}) {
    this.validateReady();
    this.validateInput(prompt, 'prompt');

    console.log(`\n🔄 Starting streaming writing...`);
    console.log(`   Prompt: "${prompt.substring(0, 50)}..."`);
    const startTime = Date.now();

    const stream = this.instance.writeStreaming(prompt, options);
    for await (const chunk of stream) {
      yield chunk;
    }

    const duration = Date.now() - startTime;
    console.log(`✅ Streaming writing completed in ${duration}ms`);
  }
}

/**
 */
export const WRITING_TONES = {
  formal: {
    name: 'Formal',
    description: 'Professional and polished tone',
    example: 'Business documents, reports',
  },
  neutral: {
    name: 'Neutral',
    description: 'Balanced and objective tone',
    example: 'General content, articles',
  },
  casual: {
    name: 'Casual',
    description: 'Friendly and conversational tone',
    example: 'Emails, social posts',
  },
};

/**
 * @param {string} tone
 * @returns {Object|null}
 */
export function getToneInfo(tone) {
  return WRITING_TONES[tone] || null;
}
