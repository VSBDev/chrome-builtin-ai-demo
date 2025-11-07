/**
 * Language Detector Demo Controller
 * 
 * Handles all UI interactions and logic for the Language Detector demo.
 * Demonstrates:
 * - Single Responsibility Principle (only manages language detection UI)
 * - Clean separation between API logic and UI logic
 * - Event-driven architecture
 */

import { BaseDemo, showNotification, showElement, hideElement } from './base-demo.js';
import { LanguageDetectorAPI, getLanguageName } from '../apis/language-detector.js';

export class LanguageDetectorDemo extends BaseDemo {
  constructor() {
    super('languageDetector', 'Language Detector');
    this.apiInstance = new LanguageDetectorAPI();
  }

  /**
   * Initialize the Language Detector API
   */
  async initialize() {
    return await this.initializeAPI(this.apiInstance);
  }

  /**
   * Setup all event listeners for the demo
   */
  setupEventListeners() {
    console.log('📡 Setting up Language Detector listeners...');

    // Sample text buttons
    document.querySelectorAll('.sample-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const sampleText = btn.dataset.text;
        const textInput = document.getElementById('textInput');
        if (textInput && sampleText) {
          textInput.value = sampleText;
          console.log(`📝 Loaded sample: ${sampleText.substring(0, 30)}...`);
        }
      });
    });

    // Random sample button
    const randomBtn = document.querySelector('.sample-btn-random');
    if (randomBtn) {
      randomBtn.addEventListener('click', () => this.loadRandomSample());
    }

    // Detect button
    const detectBtn = document.getElementById('detectLanguage');
    if (detectBtn) {
      detectBtn.addEventListener('click', () => this.detectLanguage());
    }

    // Clear button
    const clearBtn = document.getElementById('clearText');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => this.clear());
    }

    console.log('✓ Language Detector listeners attached');
  }

  /**
   * Load a random sample text
   */
  loadRandomSample() {
    const sampleButtons = document.querySelectorAll('.sample-btn[data-text]');
    if (sampleButtons.length === 0) return;

    const randomIndex = Math.floor(Math.random() * sampleButtons.length);
    const randomButton = sampleButtons[randomIndex];
    const sampleText = randomButton.dataset.text;
    
    const textInput = document.getElementById('textInput');
    if (textInput && sampleText) {
      textInput.value = sampleText;
      console.log(`🎲 Loaded random sample: ${sampleText.substring(0, 30)}...`);
      showNotification('🎲 Random sample loaded!', 'success');
    }
  }

  /**
   * Detect language of input text
   */
  async detectLanguage() {
    if (!this.checkReady()) return;

    const textInput = document.getElementById('textInput');
    const detectBtn = document.getElementById('detectLanguage');
    
    if (!textInput) {
      console.error('❌ Text input not found');
      return;
    }

    const text = textInput.value.trim();
    
    if (!text) {
      showNotification('⚠️  Please enter some text to detect', 'warning');
      return;
    }

    console.log(`\n🔍 Detecting language for: "${text.substring(0, 50)}..."`);

    await this.withButtonLoading(
      detectBtn,
      async () => {
        try {
          // Perform detection
          const results = await this.apiInstance.detect(text);
          
          console.log(`✅ Detection complete. Found ${results.length} potential languages`);
          console.table(results.map(r => ({
            Language: getLanguageName(r.detectedLanguage),
            Code: r.detectedLanguage,
            Confidence: (r.confidence * 100).toFixed(1) + '%'
          })));

          // Display results
          this.displayResults(results);
          
        } catch (error) {
          console.error('💥 Detection error:', error);
          showNotification('❌ Failed to detect language', 'error');
          this.hideResults();
        }
      },
      'Detecting...'
    );
  }

  /**
   * Display detection results in the UI
   * @param {Array} results - Detection results from API
   */
  displayResults(results) {
    const resultsContainer = document.getElementById('resultsContainer');
    const resultsPlaceholder = document.getElementById('resultsPlaceholder');
    
    if (!resultsContainer) {
      console.error('❌ Results container not found');
      return;
    }

    // Hide placeholder, show results
    if (resultsPlaceholder) hideElement('resultsPlaceholder');
    showElement('resultsContainer');

    // Get primary result
    const primary = results[0];
    
    // Update primary language display
    const primaryLangEl = document.getElementById('detectedLanguage');
    const primaryConfEl = document.getElementById('detectedConfidence');
    
    if (primaryLangEl) {
      primaryLangEl.textContent = getLanguageName(primary.detectedLanguage);
    }
    if (primaryConfEl) {
      const confidencePercent = (primary.confidence * 100).toFixed(1);
      primaryConfEl.textContent = `${confidencePercent}%`;
    }

    // Update all results list
    const infoList = document.getElementById('infoList');
    if (infoList) {
      infoList.innerHTML = results
        .slice(0, 6) // Show top 6 results
        .map(result => {
          const langName = getLanguageName(result.detectedLanguage);
          const confidence = (result.confidence * 100).toFixed(1);
          return `
            <div class="info-item">
              <span class="info-label">${langName}</span>
              <span class="info-value">${confidence}%</span>
            </div>
          `;
        })
        .join('');
    }

    console.log('✓ Results displayed');
  }

  /**
   * Hide detection results
   */
  hideResults() {
    hideElement('resultsContainer');
    const resultsPlaceholder = document.getElementById('resultsPlaceholder');
    if (resultsPlaceholder) {
      showElement('resultsPlaceholder', 'flex');
    }
  }

  /**
   * Clear the demo interface
   */
  clear() {
    const textInput = document.getElementById('textInput');
    if (textInput) {
      textInput.value = '';
    }
    this.hideResults();
    console.log('🗑️  Language Detector demo cleared');
  }

  /**
   * Test the API with multiple sample sentences
   * Useful for debugging and demonstration
   */
  async testMultipleSentences() {
    if (!this.checkReady()) return;

    console.log('\n🧪 === Testing Language Detector with Multiple Samples ===\n');
    
    const testCases = [
      { text: 'Hello, how are you?', expected: 'English' },
      { text: 'Bonjour, comment allez-vous?', expected: 'French' },
      { text: 'Hola, ¿cómo estás?', expected: 'Spanish' },
      { text: 'Hallo, wie geht es dir?', expected: 'German' },
      { text: 'こんにちは、お元気ですか？', expected: 'Japanese' },
      { text: '안녕하세요, 어떻게 지내세요?', expected: 'Korean' }
    ];

    for (const testCase of testCases) {
      try {
        console.log(`\n📝 Testing: "${testCase.text}"`);
        const results = await this.apiInstance.detect(testCase.text);
        const topResult = results[0];
        const detected = getLanguageName(topResult.detectedLanguage);
        const confidence = (topResult.confidence * 100).toFixed(1);
        
        const match = detected.toLowerCase().includes(testCase.expected.toLowerCase());
        console.log(`${match ? '✅' : '❌'} Detected: ${detected} (${confidence}%) - Expected: ${testCase.expected}`);
        
      } catch (error) {
        console.error(`💥 Test failed for "${testCase.text}":`, error);
      }
    }
    
    console.log('\n✓ Testing complete\n');
  }
}

