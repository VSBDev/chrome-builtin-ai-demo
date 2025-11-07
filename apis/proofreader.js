/**
 * Proofreader API Module
 * 
 * Chrome's Built-in Proofreader API.
 * @see https://developer.chrome.com/docs/ai
 * 
 * @see https://developer.chrome.com/docs/ai/proofreader-api
 */

export class ProofreaderAPI {
  constructor() {
    this.proofreader = null;
    this.isAvailable = false;
    this.config = {
      expectedInputLanguages: ['en'] // Default to English
    };
    this.downloadCallbacks = {
      onProgress: null,
      onComplete: null,
      onError: null
    };
  }

  /**
   * Check if the Proofreader API is available in this browser
   * @returns {boolean}
   */
  isSupported() {
    return 'Proofreader' in self;
  }

  /**
   * Check the availability status of the proofreader model
   * @returns {Promise<string>} Status: 'available', 'downloadable', or 'unavailable'
   */
  async checkAvailability() {
    if (!this.isSupported()) {
      console.log('❌ Proofreader API not supported in this browser');
      return 'unavailable';
    }

    try {
      const status = await Proofreader.availability();
      console.log(`📦 Proofreader availability: ${status}`);
      return status;
    } catch (error) {
      console.error('Error checking availability:', error);
      return 'unavailable';
    }
  }

  /**
   * Initialize the proofreader with specified configuration
   * Downloads the model if necessary and creates the proofreader instance
   * 
   * @param {Object} config - Proofreader configuration
   * @param {string[]} config.expectedInputLanguages - Array of expected input languages (e.g., ['en'])
   * @param {Object} callbacks - Optional callbacks for download progress
   * @param {Function} callbacks.onProgress - Called with progress (0.0 to 1.0)
   * @param {Function} callbacks.onComplete - Called when download completes
   * @param {Function} callbacks.onError - Called if an error occurs
   * @returns {Promise<boolean>}
   */
  async initialize(config = {}, callbacks = {}) {
    this.config = { ...this.config, ...config };
    this.downloadCallbacks = { ...this.downloadCallbacks, ...callbacks };

    console.log('📝 Proofreader config:', this.config);

    try {
      const availability = await this.checkAvailability();

      if (availability === 'available') {
        // Model already available, create proofreader immediately
        console.log('✓ Model already available, creating proofreader...');
        this.proofreader = await Proofreader.create(this.config);
        this.isAvailable = true;
        return true;
      } 
      
      if (availability === 'downloadable') {
        // Model needs to be downloaded
        console.log('⬇️  Model needs to be downloaded...');
        return await this.downloadAndCreate();
      }

      // Model unavailable
      console.error('❌ Proofreader model unavailable');
      if (this.downloadCallbacks.onError) {
        this.downloadCallbacks.onError(new Error('Proofreader unavailable'));
      }
      return false;

    } catch (error) {
      console.error('💥 Error initializing Proofreader:', error);
      if (this.downloadCallbacks.onError) {
        this.downloadCallbacks.onError(error);
      }
      return false;
    }
  }

  /**
   * Download the model and create the proofreader
   * @private
   * @returns {Promise<boolean>}
   */
  async downloadAndCreate() {
    const startTime = Date.now();

    try {
      // Create proofreader with download monitoring
      this.proofreader = await Proofreader.create({
        ...this.config,
        monitor: (monitor) => {
          console.log('✓ Download monitor attached');
          
          monitor.addEventListener('downloadprogress', (event) => {
            const progress = event.loaded;
            console.log(`📊 Download progress: ${Math.round(progress * 100)}%`);
            
            // Call progress callback if provided
            if (this.downloadCallbacks.onProgress) {
              this.downloadCallbacks.onProgress(progress);
            }
          });
        }
      });

      const duration = ((Date.now() - startTime) / 1000).toFixed(2);
      console.log(`✅ Model download completed in ${duration}s`);

      this.isAvailable = true;

      // Call completion callback if provided
      if (this.downloadCallbacks.onComplete) {
        this.downloadCallbacks.onComplete();
      }

      return true;

    } catch (error) {
      console.error('💥 Error downloading model:', error);
      
      if (this.downloadCallbacks.onError) {
        this.downloadCallbacks.onError(error);
      }

      return false;
    }
  }

  /**
   * Proofread text and get corrections
   * 
   * Note: According to Chrome docs, the 'label' (error type) and 'explanation' 
   * properties are mentioned in the explainer but may not be supported in the 
   * current implementation. The API will return corrections with startIndex, 
   * endIndex, and correction properties.
   * 
   * @param {string} text - The text to proofread
   * @returns {Promise<Object>} ProofreadResult with corrected text and corrections array
   * @throws {Error} If proofreader is not initialized or text is invalid
   */
  async proofread(text) {
    // Validate proofreader is ready
    if (!this.proofreader) {
      throw new Error('Proofreader not initialized. Call initialize() first.');
    }

    // Validate input
    if (!text || typeof text !== 'string') {
      throw new Error('Invalid input: text must be a non-empty string');
    }

    if (text.trim().length === 0) {
      throw new Error('Invalid input: text cannot be empty');
    }

    // Perform proofreading
    const startTime = Date.now();
    console.log(`\n🔍 Proofreading text (${text.length} chars)...`);
    console.log(`   Input: "${text.substring(0, 50)}..."`);

    const result = await this.proofreader.proofread(text);
    const duration = Date.now() - startTime;

    console.log(`✅ Proofreading completed in ${duration}ms`);
    console.log(`   Corrections found: ${result.corrections.length}`);
    if (result.corrections.length > 0 && result.correction) {
      console.log(`   Corrected: "${result.correction.substring(0, 50)}..."`);
    }

    return result;
  }

  /**
   * Get current proofreader configuration
   * @returns {Object} Current config (expectedInputLanguages)
   */
  getConfig() {
    return { ...this.config };
  }

  /**
   * Check if proofreader is ready to use
   * @returns {boolean}
   */
  isReady() {
    return this.proofreader !== null && this.isAvailable;
  }

  /**
   * Destroy the proofreader instance and clean up resources
   */
  destroy() {
    if (this.proofreader) {
      this.proofreader.destroy();
      this.proofreader = null;
      this.isAvailable = false;
      console.log('🗑️ Proofreader instance destroyed.');
    }
  }
}

/**
 * Provides display information for common error types
 * @param {string} errorType - The error type code
 * @returns {{name: string, description: string, icon: string}|null} Error type information
 */
export function getErrorTypeInfo(errorType) {
  const errorTypes = {
    'grammar': {
      name: 'Grammar',
      description: 'Grammatical structure error',
      icon: '📖'
    },
    'spelling': {
      name: 'Spelling',
      description: 'Misspelled word',
      icon: '🔤'
    },
    'punctuation': {
      name: 'Punctuation',
      description: 'Incorrect punctuation',
      icon: '✏️'
    },
    'capitalization': {
      name: 'Capitalization',
      description: 'Capitalization error',
      icon: '🔠'
    },
    'word-choice': {
      name: 'Word Choice',
      description: 'Better word choice available',
      icon: '💡'
    },
    'other': {
      name: 'Other',
      description: 'Other correction',
      icon: '✓'
    }
  };

  return errorTypes[errorType] || errorTypes['other'];
}
