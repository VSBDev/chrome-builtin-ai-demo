/**
 * Base API Class
 * @abstract
 */
export class BaseAPI {
  /**
   * @param {string} apiName
   * @param {Object} defaultConfig
   */
  constructor(apiName, defaultConfig = {}) {
    if (new.target === BaseAPI) {
      throw new Error('BaseAPI is an abstract class and cannot be instantiated directly');
    }

    this.apiName = apiName;
    this.instance = null;
    this.isAvailable = false;
    this.config = { ...defaultConfig };
    this.downloadCallbacks = {
      onProgress: null,
      onComplete: null,
      onError: null,
    };
  }

  /**
   * @abstract
   * @returns {boolean}
   */
  isSupported() {
    throw new Error('isSupported() must be implemented by subclass');
  }

  /**
   * @abstract
   * @returns {Object}
   */
  getAPIConstructor() {
    throw new Error('getAPIConstructor() must be implemented by subclass');
  }

  /**
   * @returns {Promise<'available'|'downloadable'|'unavailable'>}
   */
  async checkAvailability() {
    if (!this.isSupported()) {
      console.warn(`❌ ${this.apiName} API not supported in this browser`);
      return 'unavailable';
    }

    try {
      const APIConstructor = this.getAPIConstructor();
      console.log(`🔍 Checking ${this.apiName} availability...`);
      
      const availability = await APIConstructor.availability();
      console.log(`   ${this.apiName} availability: ${availability}`);
      
      return availability;
    } catch (error) {
      console.error(`Error checking ${this.apiName} availability:`, error);
      return 'unavailable';
    }
  }

  /**
   * @param {Object} config
   * @param {Object} callbacks
   * @returns {Promise<boolean>}
   */
  async initialize(config = {}, callbacks = {}) {
    console.log(`\n🔧 Initializing ${this.apiName}...`);
    
    this.config = { ...this.config, ...config };
    this.downloadCallbacks = { ...this.downloadCallbacks, ...callbacks };
    
    console.log(`   Config:`, this.config);

    try {
      const availability = await this.checkAvailability();

      if (availability === 'unavailable') {
        console.error(`❌ ${this.apiName} model unavailable`);
        if (this.downloadCallbacks.onError) {
          this.downloadCallbacks.onError(new Error(`${this.apiName} unavailable`));
        }
        return false;
      }

      if (availability === 'available') {
        console.log(`✅ ${this.apiName} model already available`);
        return await this.createInstance();
      }

      console.log(`📥 ${this.apiName} model needs to be downloaded`);
      return await this.downloadAndCreate();
    } catch (error) {
      console.error(`💥 Error initializing ${this.apiName}:`, error);
      if (this.downloadCallbacks.onError) {
        this.downloadCallbacks.onError(error);
      }
      return false;
    }
  }

  /**
   * @private
   * @returns {Promise<boolean>}
   */
  async createInstance() {
    try {
      const APIConstructor = this.getAPIConstructor();
      this.instance = await APIConstructor.create(this.config);
      this.isAvailable = true;
      console.log(`✅ ${this.apiName} instance created`);
      return true;
    } catch (error) {
      console.error(`❌ Failed to create ${this.apiName} instance:`, error);
      if (this.downloadCallbacks.onError) {
        this.downloadCallbacks.onError(error);
      }
      return false;
    }
  }

  /**
   * @private
   * @returns {Promise<boolean>}
   */
  async downloadAndCreate() {
    const startTime = Date.now();

    try {
      const APIConstructor = this.getAPIConstructor();
      
      console.log(`⬇️  Starting ${this.apiName} model download...`);

      this.instance = await APIConstructor.create({
        ...this.config,
        monitor: this.createProgressMonitor(),
      });

      const duration = ((Date.now() - startTime) / 1000).toFixed(2);
      console.log(`✅ ${this.apiName} model downloaded in ${duration}s`);

      this.isAvailable = true;

      if (this.downloadCallbacks.onComplete) {
        this.downloadCallbacks.onComplete();
      }

      return true;
    } catch (error) {
      console.error(`💥 Error downloading ${this.apiName} model:`, error);

      if (this.downloadCallbacks.onError) {
        this.downloadCallbacks.onError(error);
      }

      return false;
    }
  }

  /**
   * @private
   * @returns {Function}
   */
  createProgressMonitor() {
    const self = this;
    return (monitor) => {
      console.log(`✓ Download monitor attached for ${self.apiName}`);

      monitor.addEventListener('downloadprogress', (event) => {
        const progress = event.loaded;
        const percentage = Math.round(progress * 100);
        
        console.log(`📊 ${self.apiName} download progress: ${percentage}%`);

        if (self.downloadCallbacks.onProgress) {
          self.downloadCallbacks.onProgress(progress);
        }
      });
    };
  }

  /**
   * @protected
   * @throws {Error}
   */
  validateReady() {
    if (!this.instance) {
      throw new Error(`${this.apiName} not initialized. Call initialize() first.`);
    }
  }

  /**
   * @protected
   * @param {string} text
   * @param {string} paramName
   * @throws {Error}
   */
  validateInput(text, paramName = 'text') {
    if (!text || typeof text !== 'string') {
      throw new Error(`Invalid input: ${paramName} must be a non-empty string`);
    }

    if (text.trim().length === 0) {
      throw new Error(`Invalid input: ${paramName} cannot be empty`);
    }
  }

  /**
   * @protected
   * @param {string} operation
   * @param {string} input
   * @param {Object} details
   */
  logOperationStart(operation, input, details = {}) {
    console.log(`\n${operation} with ${this.apiName}...`);
    console.log(`   Input: "${input.substring(0, 50)}${input.length > 50 ? '...' : ''}"`);
    console.log(`   Length: ${input.length} chars`);
    
    Object.entries(details).forEach(([key, value]) => {
      console.log(`   ${key}: ${value}`);
    });
  }

  /**
   * @protected
   * @param {string} operation
   * @param {number} startTime
   * @param {string} output
   */
  logOperationComplete(operation, startTime, output) {
    const duration = Date.now() - startTime;
    console.log(`✅ ${operation} completed in ${duration}ms`);
    console.log(`   Output: ${output.length} chars`);
    console.log(`   Preview: "${output.substring(0, 100)}${output.length > 100 ? '...' : ''}"`);
  }

  /**
   * @returns {Object}
   */
  getConfig() {
    return { ...this.config };
  }

  /**
   * @returns {boolean}
   */
  isReady() {
    return this.isAvailable && this.instance !== null;
  }

  /**
   */
  destroy() {
    if (this.instance && typeof this.instance.destroy === 'function') {
      this.instance.destroy();
    }
    
    this.instance = null;
    this.isAvailable = false;
    this.downloadCallbacks = {
      onProgress: null,
      onComplete: null,
      onError: null,
    };
    
    console.log(`🗑️  ${this.apiName} cleaned up`);
  }
}

