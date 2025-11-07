/**
 */

import { 
  showNotification, 
  updateProgress, 
  showProgressBar, 
  hideProgressBar,
  showElement,
  hideElement,
  copyToClipboard
} from '../apis/ui-helpers.js';

export class BaseDemo {
  /**
   * @param {string} demoName
   * @param {string} apiName
   */
  constructor(demoName, apiName) {
    this.demoName = demoName;
    this.apiName = apiName;
    this.apiInstance = null;
    this.isInitialized = false;
  }

  /**
   * @abstract
   */
  async initialize() {
    throw new Error('initialize() must be implemented by subclass');
  }

  /**
   * @abstract
   */
  setupEventListeners() {
    throw new Error('setupEventListeners() must be implemented by subclass');
  }

  /**
   * @abstract
   */
  clear() {
    throw new Error('clear() must be implemented by subclass');
  }

  /**
   * @param {string} statusClass
   * @param {string} statusText
   */
  updateStatus(statusClass, statusText) {
    const capitalizedName = this.getCapitalizedApiType();
    const statusValue = document.getElementById(`apiStatusValue${capitalizedName}`);
    if (statusValue) {
      statusValue.className = `status-value ${statusClass}`;
      statusValue.textContent = statusText;
    }
  }

  /**
   * @param {string} icon
   * @param {string} text
   * @param {boolean} disabled
   */
  updateLoadButton(icon, text, disabled) {
    const capitalizedName = this.getCapitalizedApiType();
    const loadBtn = document.getElementById(`loadApiBtn${capitalizedName}`);
    if (loadBtn) {
      loadBtn.innerHTML = `<span class="btn-icon">${icon}</span>${text}`;
      loadBtn.disabled = disabled;
    }
  }

  /**
   * @param {number} progress
   */
  showProgress(progress) {
    const capitalizedName = this.getCapitalizedApiType();
    showProgressBar(`progressContainer${capitalizedName}`);
    updateProgress(progress, `progressFill${capitalizedName}`, `progressPercentage${capitalizedName}`);
  }

  /**
   */
  hideProgress() {
    const capitalizedName = this.getCapitalizedApiType();
    hideProgressBar(`progressContainer${capitalizedName}`);
  }

  /**
   */
  showInterface() {
    const capitalizedName = this.getCapitalizedApiType();
    showElement(`demoInterface${capitalizedName}`, 'grid');
  }

  /**
   * @returns {string}
   * @private
   */
  getCapitalizedApiType() {
    const map = {
      'languageDetector': 'Detector',
      'translator': 'Translator',
      'summarizer': 'Summarizer',
      'writer': 'Writer',
      'rewriter': 'Rewriter',
      'proofreader': 'Proofreader',
      'prompt': 'Prompt'
    };
    return map[this.demoName] || this.demoName;
  }

  /**
   * @param {Object} apiInstance
   * @param {Object} config
   * @protected
   */
  async initializeAPI(apiInstance, config = {}) {
    console.log(`\n🔧 Initializing ${this.apiName}...`);

    this.updateStatus('checking', 'Checking...');
    this.updateLoadButton('⏳', 'Checking...', true);

    if (apiInstance.isReady()) {
      console.log(`✓ ${this.apiName} already initialized`);
      this.updateStatus('ready', 'Ready ✓');
      this.updateLoadButton('✓', 'API Ready', true);
      this.showInterface();
      this.isInitialized = true;
      return true;
    }

    try {
      const success = await apiInstance.initialize(config, {
        onProgress: (progress) => {
          this.updateStatus('downloading', `Downloading ${Math.round(progress * 100)}%`);
          this.updateLoadButton('⬇️', `Downloading ${Math.round(progress * 100)}%`, true);
          this.showProgress(progress);
        },
        onComplete: () => {
          this.hideProgress();
          this.updateStatus('ready', 'Ready ✓');
          this.updateLoadButton('✓', 'API Ready', true);
          this.showInterface();
          showNotification(`✅ ${this.apiName} ready!`, 'success');
        },
        onError: (error) => {
          this.hideProgress();
          this.updateStatus('error', 'Error');
          this.updateLoadButton('❌', 'Load Failed - Retry', false);
          showNotification(`❌ Failed to initialize ${this.apiName}`, 'error');
          console.error('Initialization error:', error);
        }
      });

      if (success) {
        console.log(`✅ ${this.apiName} initialized successfully`);
        this.hideProgress();
        this.updateStatus('ready', 'Ready ✓');
        this.updateLoadButton('✓', 'API Ready', true);
        this.showInterface();
        showNotification(`✅ ${this.apiName} ready!`, 'success');
        this.isInitialized = true;
        return true;
      } else {
        console.error(`❌ Failed to initialize ${this.apiName}`);
        this.updateStatus('error', 'Unavailable');
        this.updateLoadButton('❌', 'Not Available', true);
        return false;
      }
    } catch (error) {
      console.error(`💥 Unexpected error during ${this.apiName} initialization:`, error);
      this.hideProgress();
      this.updateStatus('error', 'Error');
      this.updateLoadButton('❌', 'Load Failed - Retry', false);
      showNotification(`❌ Failed to initialize ${this.apiName}`, 'error');
      return false;
    }
  }

  /**
   * @param {HTMLElement} button
   * @param {Function} operation
   * @param {string} loadingText
   * @protected
   */
  async withButtonLoading(button, operation, loadingText = 'Processing...') {
    if (!button) {
      console.error('❌ Button not found');
      return;
    }

    const originalHTML = button.innerHTML;
    const originalDisabled = button.disabled;

    try {
      button.disabled = true;
      button.innerHTML = `<span class="btn-icon">⏳</span>${loadingText}`;
      await operation();
    } catch (error) {
      console.error('💥 Operation error:', error);
      throw error;
    } finally {
      if (button) {
        button.disabled = originalDisabled;
        button.innerHTML = originalHTML;
        console.log('✓ Button state restored');
      }
    }
  }

  /**
   * @param {string} elementId
   * @param {string} contentType
   * @protected
   */
  async copyToClipboard(elementId, contentType = 'content') {
    const element = document.getElementById(elementId);
    if (!element || !element.textContent) {
      showNotification(`⚠️  No ${contentType} to copy`, 'warning');
      return;
    }

    const success = await copyToClipboard(element.textContent);
    if (success) {
      showNotification(`✅ ${contentType} copied to clipboard!`, 'success');
      console.log(`📋 ${contentType} copied to clipboard`);
    } else {
      showNotification('❌ Failed to copy to clipboard', 'error');
    }
  }

  /**
   * @returns {boolean}
   * @protected
   */
  checkReady() {
    if (!this.apiInstance || !this.apiInstance.isReady()) {
      showNotification(`⚠️  ${this.apiName} not initialized`, 'warning');
      this.initialize();
      return false;
    }
    return true;
  }
}

export { 
  showNotification, 
  showElement, 
  hideElement 
};

