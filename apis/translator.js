/**
 * Translator API Module
 * @see https://developer.chrome.com/docs/ai/translator-api
 */

export class TranslatorAPI {
  constructor() {
    this.translator = null;
    this.isAvailable = false;
    this.sourceLanguage = null;
    this.targetLanguage = null;
    this.downloadCallbacks = {
      onProgress: null,
      onComplete: null,
      onError: null
    };
  }

  /**
   * @returns {boolean}
   */
  isSupported() {
    return 'Translator' in self;
  }

  /**
   * @param {string} sourceLanguage
   * @param {string} targetLanguage
   * @returns {Promise<string>}
   */
  async checkAvailability(sourceLanguage, targetLanguage) {
    if (!this.isSupported()) {
      console.log('❌ Translator API not supported in this browser');
      return 'unavailable';
    }

    try {
      const status = await Translator.availability({
        sourceLanguage,
        targetLanguage
      });
      console.log(`📦 Language pair (${sourceLanguage} → ${targetLanguage}) availability: ${status}`);
      return status;
    } catch (error) {
      console.error('Error checking availability:', error);
      return 'unavailable';
    }
  }

  /**
   * @param {string} sourceLanguage
   * @param {string} targetLanguage
   * @param {Object} callbacks
   * @returns {Promise<boolean>}
   */
  async initialize(sourceLanguage, targetLanguage, callbacks = {}) {
    this.sourceLanguage = sourceLanguage;
    this.targetLanguage = targetLanguage;
    this.downloadCallbacks = { ...this.downloadCallbacks, ...callbacks };

    try {
      const availability = await this.checkAvailability(sourceLanguage, targetLanguage);

      if (availability === 'available') {
        console.log('✓ Translation model already available, creating translator...');
        this.translator = await Translator.create({
          sourceLanguage,
          targetLanguage
        });
        this.isAvailable = true;
        return true;
      } 
      
      if (availability === 'downloadable') {
        console.log('⬇️  Translation model needs to be downloaded...');
        return await this.downloadAndCreate(sourceLanguage, targetLanguage);
      }

      console.error('❌ Translation model unavailable for this language pair');
      if (this.downloadCallbacks.onError) {
        this.downloadCallbacks.onError(new Error('Language pair unavailable'));
      }
      return false;

    } catch (error) {
      console.error('💥 Error initializing Translator:', error);
      if (this.downloadCallbacks.onError) {
        this.downloadCallbacks.onError(error);
      }
      return false;
    }
  }

  /**
   * @private
   * @param {string} sourceLanguage
   * @param {string} targetLanguage
   * @returns {Promise<boolean>}
   */
  async downloadAndCreate(sourceLanguage, targetLanguage) {
    const startTime = Date.now();

    try {
      this.translator = await Translator.create({
        sourceLanguage,
        targetLanguage,
        monitor: (monitor) => {
          console.log('✓ Download monitor attached');
          
          monitor.addEventListener('downloadprogress', (event) => {
            const progress = event.loaded;
            console.log(`📊 Download progress: ${Math.round(progress * 100)}%`);
            
            if (this.downloadCallbacks.onProgress) {
              this.downloadCallbacks.onProgress(progress);
            }
          });
        }
      });

      const duration = ((Date.now() - startTime) / 1000).toFixed(2);
      console.log(`✅ Model download completed in ${duration}s`);

      this.isAvailable = true;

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
   * @param {string} text
   * @returns {Promise<string>}
   * @throws {Error}
   */
  async translate(text) {
    if (!this.translator) {
      throw new Error('Translator not initialized. Call initialize() first.');
    }

    if (!text || typeof text !== 'string') {
      throw new Error('Invalid input: text must be a non-empty string');
    }

    if (text.trim().length === 0) {
      throw new Error('Invalid input: text cannot be empty');
    }
    const startTime = Date.now();
    const translatedText = await this.translator.translate(text);
    const duration = Date.now() - startTime;

    console.log(`🔄 Translation completed in ${duration}ms`);
    console.log(`   From (${this.sourceLanguage}): "${text.substring(0, 50)}..."`);
    console.log(`   To (${this.targetLanguage}): "${translatedText.substring(0, 50)}..."`);

    return translatedText;
  }

  /**
   * @param {string} text
   * @returns {AsyncIterable<string>}
   * @throws {Error}
   */
  async *translateStreaming(text) {
    if (!this.translator) {
      throw new Error('Translator not initialized. Call initialize() first.');
    }

    if (!text || typeof text !== 'string') {
      throw new Error('Invalid input: text must be a non-empty string');
    }

    if (text.trim().length === 0) {
      throw new Error('Invalid input: text cannot be empty');
    }

    console.log(`🔄 Starting streaming translation...`);
    const startTime = Date.now();

    const stream = this.translator.translateStreaming(text);
    for await (const chunk of stream) {
      yield chunk;
    }

    const duration = Date.now() - startTime;
    console.log(`✅ Streaming translation completed in ${duration}ms`);
  }

  /**
   * @returns {Object}
   */
  getLanguagePair() {
    return {
      sourceLanguage: this.sourceLanguage,
      targetLanguage: this.targetLanguage
    };
  }

  /**
   * @returns {boolean}
   */
  isReady() {
    return this.isAvailable && this.translator !== null;
  }

  /**
   */
  destroy() {
    this.translator = null;
    this.isAvailable = false;
    this.sourceLanguage = null;
    this.targetLanguage = null;
    this.downloadCallbacks = {
      onProgress: null,
      onComplete: null,
      onError: null
    };
    console.log('🗑️  Translator cleaned up');
  }
}

/**
 */
export const COMMON_LANGUAGES = {
  'en': 'English',
  'es': 'Spanish',
  'fr': 'French',
  'de': 'German',
  'it': 'Italian',
  'pt': 'Portuguese',
  'nl': 'Dutch',
  'ru': 'Russian',
  'ja': 'Japanese',
  'ko': 'Korean',
  'zh': 'Chinese',
  'ar': 'Arabic',
  'hi': 'Hindi',
  'tr': 'Turkish',
  'pl': 'Polish',
  'sv': 'Swedish',
  'da': 'Danish',
  'fi': 'Finnish',
  'no': 'Norwegian',
  'cs': 'Czech',
  'el': 'Greek',
  'he': 'Hebrew',
  'th': 'Thai',
  'vi': 'Vietnamese',
  'id': 'Indonesian',
  'uk': 'Ukrainian',
  'ro': 'Romanian',
  'hu': 'Hungarian',
  'bg': 'Bulgarian'
};

/**
 * @param {string} code
 * @returns {string}
 */
export function getLanguageName(code) {
  return COMMON_LANGUAGES[code] || code.toUpperCase();
}
