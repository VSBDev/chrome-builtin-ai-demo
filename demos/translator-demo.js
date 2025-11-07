/**
 * Translator Demo Controller
 */

import { BaseDemo, showNotification, showElement, hideElement } from './base-demo.js';
import { TranslatorAPI, getLanguageName } from '../apis/translator.js';

export class TranslatorDemo extends BaseDemo {
  constructor() {
    super('translator', 'Translator');
    this.apiInstance = new TranslatorAPI();
  }

  /**
   */
  async initialize() {
    const sourceLangSelect = document.getElementById('sourceLanguage');
    const targetLangSelect = document.getElementById('targetLanguage');
    
    const sourceLanguage = sourceLangSelect?.value || 'en';
    const targetLanguage = targetLangSelect?.value || 'es';
    
    console.log(`\n🔧 Initializing Translator for ${sourceLanguage} → ${targetLanguage}...`);
    
    this.updateStatus('checking', 'Checking...');
    this.updateLoadButton('⏳', 'Checking...', true);
    if (this.apiInstance.isReady() && 
        this.apiInstance.sourceLanguage === sourceLanguage &&
        this.apiInstance.targetLanguage === targetLanguage) {
      console.log(`✓ Translator already initialized for this language pair`);
      this.updateStatus('ready', 'Ready ✓');
      this.updateLoadButton('✓', 'API Ready', true);
      this.showInterface();
      this.isInitialized = true;
      return true;
    }

    try {
      // Initialize with callbacks
      const success = await this.apiInstance.initialize(sourceLanguage, targetLanguage, {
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
          showNotification(`✅ Translator ready (${sourceLanguage} → ${targetLanguage})!`, 'success');
        },
        onError: (error) => {
          this.hideProgress();
          this.updateStatus('error', 'Error');
          this.updateLoadButton('❌', 'Load Failed - Retry', false);
          showNotification(`❌ Failed to initialize Translator`, 'error');
          console.error('Initialization error:', error);
        }
      });

      // Handle success cases
      if (success) {
        console.log(`✅ Translator initialized successfully`);
        this.hideProgress();
        this.updateStatus('ready', 'Ready ✓');
        this.updateLoadButton('✓', 'API Ready', true);
        this.showInterface();
        showNotification(`✅ Translator ready (${sourceLanguage} → ${targetLanguage})!`, 'success');
        this.isInitialized = true;
        return true;
      } else {
        console.error(`❌ Failed to initialize Translator`);
        this.updateStatus('error', 'Unavailable');
        this.updateLoadButton('❌', 'Not Available', true);
        return false;
      }
    } catch (error) {
      console.error(`💥 Unexpected error during Translator initialization:`, error);
      this.hideProgress();
      this.updateStatus('error', 'Error');
      this.updateLoadButton('❌', 'Load Failed - Retry', false);
      showNotification(`❌ Failed to initialize Translator`, 'error');
      return false;
    }
  }

  /**
   * Setup all event listeners for the demo
   */
  setupEventListeners() {
    console.log('📡 Setting up Translator listeners...');

    // Sample text buttons
    document.querySelectorAll('.sample-btn-translator').forEach(btn => {
      btn.addEventListener('click', () => {
        const text = btn.dataset.text;
        const sourceLanguage = btn.dataset.source;
        const targetLanguage = btn.dataset.target;
        
        const textInput = document.getElementById('textInputTranslator');
        const sourceLangSelect = document.getElementById('sourceLanguage');
        const targetLangSelect = document.getElementById('targetLanguage');
        
        if (textInput) textInput.value = text;
        if (sourceLangSelect) sourceLangSelect.value = sourceLanguage;
        if (targetLangSelect) targetLangSelect.value = targetLanguage;
        
        console.log(`📝 Loaded sample: ${text.substring(0, 30)}...`);
      });
    });

    // Swap languages button
    const swapBtn = document.getElementById('swapLanguages');
    if (swapBtn) {
      swapBtn.addEventListener('click', () => this.swapLanguages());
    }

    // Translate button
    const translateBtn = document.getElementById('translateText');
    if (translateBtn) {
      translateBtn.addEventListener('click', () => this.translateText());
    }

    // Clear button
    const clearBtn = document.getElementById('clearTranslator');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => this.clear());
    }

    // Copy button
    const copyBtn = document.getElementById('copyTranslation');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => this.copyTranslation());
    }

    console.log('✓ Translator listeners attached');
  }

  /**
   * Swap source and target languages
   */
  swapLanguages() {
    const sourceLangSelect = document.getElementById('sourceLanguage');
    const targetLangSelect = document.getElementById('targetLanguage');
    
    if (!sourceLangSelect || !targetLangSelect) return;
    
    const tempSource = sourceLangSelect.value;
    sourceLangSelect.value = targetLangSelect.value;
    targetLangSelect.value = tempSource;
    
    console.log(`🔄 Swapped languages: ${sourceLangSelect.value} ↔ ${targetLangSelect.value}`);
    showNotification('🔄 Languages swapped!', 'success');
  }

  /**
   * Translate text using selected languages
   * Will re-initialize the translator if language pair has changed
   */
  async translateText() {
    const textInput = document.getElementById('textInputTranslator');
    const sourceLangSelect = document.getElementById('sourceLanguage');
    const targetLangSelect = document.getElementById('targetLanguage');
    const translateBtn = document.getElementById('translateText');
    
    if (!textInput || !sourceLangSelect || !targetLangSelect) {
      console.error('❌ Required elements not found');
      return;
    }

    const text = textInput.value.trim();
    const sourceLanguage = sourceLangSelect.value;
    const targetLanguage = targetLangSelect.value;
    
    if (!text) {
      showNotification('⚠️  Please enter text to translate', 'warning');
      return;
    }

    if (sourceLanguage === targetLanguage) {
      showNotification('⚠️  Source and target languages must be different', 'warning');
      return;
    }

    if (!this.apiInstance.isReady() || 
        this.apiInstance.sourceLanguage !== sourceLanguage ||
        this.apiInstance.targetLanguage !== targetLanguage) {
      
      console.log(`\n🔄 Language pair changed, re-initializing translator...`);
      showNotification('🔄 Initializing translator for new language pair...', 'info');
      
      const success = await this.initialize();
      if (!success) {
        showNotification('❌ Failed to initialize translator for this language pair', 'error');
        return;
      }
    }

    console.log(`\n🌐 Translating from ${sourceLanguage} to ${targetLanguage}...`);
    console.log(`📝 Text: "${text.substring(0, 50)}..."`);

    await this.withButtonLoading(
      translateBtn,
      async () => {
        try {
          // Perform translation
          const translatedText = await this.apiInstance.translate(text, sourceLanguage, targetLanguage);
          
          console.log(`✅ Translation complete: "${translatedText.substring(0, 50)}..."`);

          // Display translation
          this.displayTranslation(translatedText, sourceLanguage, targetLanguage);
          
        } catch (error) {
          console.error('💥 Translation error:', error);
          showNotification('❌ Failed to translate text', 'error');
          this.hideTranslation();
        }
      },
      'Translating...'
    );
  }

  /**
   * Display translation results
   * @param {string} translatedText - The translated text
   * @param {string} sourceLanguage - Source language code
   * @param {string} targetLanguage - Target language code
   */
  displayTranslation(translatedText, sourceLanguage, targetLanguage) {
    const resultsPlaceholder = document.getElementById('resultsPlaceholderTranslator');
    const translationResult = document.getElementById('translationResult');
    const translationText = document.getElementById('translationText');
    const translationInfo = document.getElementById('translationInfo');
    
    if (!translationResult || !translationText) {
      console.error('❌ Translation display elements not found');
      return;
    }

    // Hide placeholder, show results
    if (resultsPlaceholder) hideElement('resultsPlaceholderTranslator');
    showElement('translationResult');

    // Display translation
    translationText.textContent = translatedText;
    
    // Display info
    if (translationInfo) {
      const sourceLangName = getLanguageName(sourceLanguage);
      const targetLangName = getLanguageName(targetLanguage);
      translationInfo.innerHTML = `
        <span>From: <strong>${sourceLangName}</strong></span>
        <span>To: <strong>${targetLangName}</strong></span>
        <span>Length: <strong>${translatedText.length} chars</strong></span>
      `;
    }

    console.log('✓ Translation displayed');
  }

  /**
   * Hide translation results
   */
  hideTranslation() {
    hideElement('translationResult');
    const resultsPlaceholder = document.getElementById('resultsPlaceholderTranslator');
    if (resultsPlaceholder) {
      showElement('resultsPlaceholderTranslator', 'flex');
    }
  }

  /**
   * Copy translation to clipboard
   */
  async copyTranslation() {
    await this.copyToClipboard('translationText', 'Translation');
  }

  /**
   * Clear the demo interface
   */
  clear() {
    const textInput = document.getElementById('textInputTranslator');
    if (textInput) {
      textInput.value = '';
    }
    this.hideTranslation();
    console.log('🗑️  Translator demo cleared');
  }
}

