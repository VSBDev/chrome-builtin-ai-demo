/**
 * Language Detector API Module
 * 
 * Chrome's Built-in Language Detector API.
 * @see https://developer.chrome.com/docs/ai
 * 
 * @see https://developer.chrome.com/docs/ai/language-detection
 */

export class LanguageDetectorAPI {
  constructor() {
    this.detector = null;
    this.isAvailable = false;
    this.downloadCallbacks = {
      onProgress: null,
      onComplete: null,
      onError: null
    };
  }

  /**
   * Check if the Language Detector API is available in this browser
   * @returns {boolean}
   */
  isSupported() {
    return 'LanguageDetector' in self;
  }

  /**
   * Check the availability status of the language detection model
   * @returns {Promise<string>} Status: 'available', 'downloadable', or 'unavailable'
   */
  async checkAvailability() {
    if (!this.isSupported()) {
      console.log('❌ LanguageDetector API not supported in this browser');
      return 'unavailable';
    }

    try {
      const status = await LanguageDetector.availability();
      console.log(`📦 Model availability: ${status}`);
      return status;
    } catch (error) {
      console.error('Error checking availability:', error);
      return 'unavailable';
    }
  }

  /**
   * Initialize the language detector
   * Downloads the model if necessary and creates the detector instance
   * 
   * @param {Object} callbacks - Optional callbacks for download progress
   * @param {Function} callbacks.onProgress - Called with progress (0.0 to 1.0)
   * @param {Function} callbacks.onComplete - Called when download completes
   * @param {Function} callbacks.onError - Called if an error occurs
   * @returns {Promise<boolean>}
   */
  async initialize(callbacks = {}) {
    this.downloadCallbacks = { ...this.downloadCallbacks, ...callbacks };

    try {
      const availability = await this.checkAvailability();

      if (availability === 'available') {
        // Model already available, create detector immediately
        console.log('✓ Model already available, creating detector...');
        this.detector = await LanguageDetector.create();
        this.isAvailable = true;
        return true;
      } 
      
      if (availability === 'downloadable') {
        // Model needs to be downloaded
        console.log('⬇️  Model needs to be downloaded...');
        return await this.downloadAndCreate();
      }

      // Model unavailable
      console.error('❌ Language detection model unavailable');
      if (this.downloadCallbacks.onError) {
        this.downloadCallbacks.onError(new Error('Model unavailable'));
      }
      return false;

    } catch (error) {
      console.error('💥 Error initializing Language Detector:', error);
      if (this.downloadCallbacks.onError) {
        this.downloadCallbacks.onError(error);
      }
      return false;
    }
  }

  /**
   * Download the model and create the detector
   * @private
   * @returns {Promise<boolean>}
   */
  async downloadAndCreate() {
    const startTime = Date.now();

    try {
      // Create detector with download monitoring
      this.detector = await LanguageDetector.create({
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
   * Detect the language of the given text
   * 
   * @param {string} text - The text to analyze (recommended: 10+ characters)
   * @returns {Promise<Array<{detectedLanguage: string, confidence: number}>>}
   *          Array of detected languages with confidence scores (0.0 to 1.0)
   * @throws {Error} If detector is not initialized or text is invalid
   */
  async detect(text) {
    // Validate detector is ready
    if (!this.detector) {
      throw new Error('Language detector not initialized. Call initialize() first.');
    }

    // Validate input
    if (!text || typeof text !== 'string') {
      throw new Error('Invalid input: text must be a non-empty string');
    }

    if (text.trim().length < 10) {
      console.warn('⚠️  Text is shorter than 10 characters. Results may be less accurate.');
    }

    // Perform detection
    const startTime = Date.now();
    const results = await this.detector.detect(text);
    const duration = Date.now() - startTime;

    console.log(`🔍 Detection completed in ${duration}ms`);
    console.log(`📊 Detected ${results.length} languages`);

    return results;
  }

  /**
   * Get the top N detected languages
   * 
   * @param {string} text - The text to analyze
   * @param {number} topN - Number of top results to return (default: 5)
   * @returns {Promise<Array>} Array of top N language results
   */
  async detectTop(text, topN = 5) {
    const results = await this.detect(text);
    return results.slice(0, topN);
  }

  /**
   * Get the most likely detected language
   * 
   * @param {string} text - The text to analyze
   * @returns {Promise<{detectedLanguage: string, confidence: number}>}
   *          The most likely language with confidence score
   */
  async detectPrimary(text) {
    const results = await this.detect(text);
    return results[0];
  }

  /**
   * Check if detector is ready to use
   * @returns {boolean}
   */
  isReady() {
    return this.isAvailable && this.detector !== null;
  }

  /**
   * Clean up resources
   */
  destroy() {
    this.detector = null;
    this.isAvailable = false;
    this.downloadCallbacks = {
      onProgress: null,
      onComplete: null,
      onError: null
    };
    console.log('🗑️  Language Detector cleaned up');
  }
}

/**
 * Language code to name mapping
 * Useful for displaying human-readable language names
 */
export const LANGUAGE_NAMES = {
  'en': 'English',
  'es': 'Spanish',
  'fr': 'French',
  'de': 'German',
  'it': 'Italian',
  'pt': 'Portuguese',
  'ru': 'Russian',
  'ja': 'Japanese',
  'ko': 'Korean',
  'zh': 'Chinese',
  'ar': 'Arabic',
  'hi': 'Hindi',
  'nl': 'Dutch',
  'sv': 'Swedish',
  'da': 'Danish',
  'no': 'Norwegian',
  'fi': 'Finnish',
  'pl': 'Polish',
  'tr': 'Turkish',
  'th': 'Thai',
  'vi': 'Vietnamese',
  'id': 'Indonesian',
  'ms': 'Malay',
  'tl': 'Filipino',
  'uk': 'Ukrainian',
  'cs': 'Czech',
  'sk': 'Slovak',
  'hu': 'Hungarian',
  'ro': 'Romanian',
  'bg': 'Bulgarian',
  'hr': 'Croatian',
  'sr': 'Serbian',
  'sl': 'Slovenian',
  'et': 'Estonian',
  'lv': 'Latvian',
  'lt': 'Lithuanian',
  'el': 'Greek',
  'he': 'Hebrew',
  'fa': 'Persian',
  'ur': 'Urdu',
  'bn': 'Bengali',
  'ta': 'Tamil',
  'te': 'Telugu',
  'ml': 'Malayalam',
  'kn': 'Kannada',
  'gu': 'Gujarati',
  'pa': 'Punjabi',
  'or': 'Odia',
  'as': 'Assamese',
  'ne': 'Nepali',
  'si': 'Sinhala',
  'my': 'Burmese',
  'km': 'Khmer',
  'lo': 'Lao',
  'ka': 'Georgian',
  'am': 'Amharic',
  'sw': 'Swahili',
  'zu': 'Zulu',
  'af': 'Afrikaans',
  'is': 'Icelandic',
  'ga': 'Irish',
  'cy': 'Welsh',
  'mt': 'Maltese',
  'eu': 'Basque',
  'ca': 'Catalan',
  'gl': 'Galician'
};

/**
 * Get human-readable language name from language code
 * @param {string} code - ISO 639-1 language code
 * @returns {string} Language name or the code itself if not found
 */
export function getLanguageName(code) {
  return LANGUAGE_NAMES[code] || code.toUpperCase();
}
