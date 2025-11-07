/**
 * Proofreader Demo Controller
 * 
 * Handles all UI interactions and logic for the Proofreader demo.
 * Demonstrates:
 * - Real-time text proofreading
 * - Interactive error highlighting
 * - Correction suggestions with explanations
 * - Error type classification
 */

import { BaseDemo, showNotification, showElement, hideElement } from './base-demo.js';
import { ProofreaderAPI, getErrorTypeInfo } from '../apis/proofreader.js';

export class ProofreaderDemo extends BaseDemo {
  constructor() {
    super('proofreader', 'Proofreader');
    this.apiInstance = new ProofreaderAPI();
  }

  /**
   * Initialize the Proofreader API
   */
  async initialize() {
    return await this.initializeAPI(this.apiInstance);
  }

  /**
   * Setup all event listeners for the demo
   */
  setupEventListeners() {
    console.log('📡 Setting up Proofreader listeners...');

    // Sample text buttons
    document.querySelectorAll('.sample-btn-proofreader').forEach(btn => {
      btn.addEventListener('click', () => {
        const text = btn.dataset.text;
        
        const textInput = document.getElementById('textInputProofreader');
        if (textInput && text) {
          textInput.value = text;
          console.log(`📝 Loaded sample: ${text.substring(0, 30)}...`);
        }
      });
    });

    // Proofread button
    const proofreadBtn = document.getElementById('proofreadText');
    if (proofreadBtn) {
      proofreadBtn.addEventListener('click', () => this.proofreadText());
    }

    // Clear button
    const clearBtn = document.getElementById('clearProofreader');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => this.clear());
    }

    // Copy corrected button
    const copyBtn = document.getElementById('copyCorrected');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => this.copyCorrected());
    }

    console.log('✓ Proofreader listeners attached');
  }

  /**
   * Proofread input text
   */
  async proofreadText() {
    if (!this.checkReady()) return;

    const textInput = document.getElementById('textInputProofreader');
    const proofreadBtn = document.getElementById('proofreadText');
    
    if (!textInput) {
      console.error('❌ Text input not found');
      return;
    }

    const text = textInput.value.trim();
    
    if (!text) {
      showNotification('⚠️  Please enter text to proofread', 'warning');
      return;
    }

    console.log(`\n🔍 Proofreading text: "${text.substring(0, 50)}..."`);

    await this.withButtonLoading(
      proofreadBtn,
      async () => {
        try {
          // Perform proofreading
          const result = await this.apiInstance.proofread(text);
          
          console.log(`✅ Proofreading complete. Found ${result.corrections.length} corrections`);
          
          if (result.corrections.length > 0) {
            // Log first correction to see all available properties
            console.log('📋 Sample correction object:', result.corrections[0]);
            
            console.table(result.corrections.map(c => ({
              Original: text.substring(c.startIndex, c.endIndex),
              Correction: c.correction,
              Type: c.label || 'N/A',
              HasExplanation: !!c.explanation
            })));
          }

          // Display results
          this.displayResults(text, result);
          
        } catch (error) {
          console.error('💥 Proofreading error:', error);
          showNotification('❌ Failed to proofread text', 'error');
          this.hideResults();
        }
      },
      'Proofreading...'
    );
  }

  /**
   * Display proofreading results with corrections
   * @param {string} originalText - The original input text
   * @param {Object} result - ProofreadResult from API
   */
  displayResults(originalText, result) {
    const resultsPlaceholder = document.getElementById('resultsPlaceholderProofreader');
    const proofreadResult = document.getElementById('proofreadResult');
    const correctedText = document.getElementById('correctedText');
    const correctionsList = document.getElementById('correctionsList');
    const proofreadInfo = document.getElementById('proofreadInfo');
    
    if (!proofreadResult || !correctedText || !correctionsList) {
      console.error('❌ Proofreading display elements not found');
      return;
    }

    // Hide placeholder, show results
    if (resultsPlaceholder) hideElement('resultsPlaceholderProofreader');
    showElement('proofreadResult');

    // Display corrected text (use correction property, singular)
    const correctedTextContent = result.correction || originalText;
    correctedText.textContent = correctedTextContent;
    
    // Display corrections list
    if (result.corrections.length === 0) {
      correctionsList.innerHTML = '<div class="no-corrections">✅ No errors found! Your text looks great.</div>';
    } else {
      correctionsList.innerHTML = result.corrections.map((correction, index) => {
        const original = originalText.substring(correction.startIndex, correction.endIndex);
        const errorInfo = getErrorTypeInfo(correction.label || 'other');
        
        return `
          <div class="correction-item">
            <div class="correction-header">
              <span class="correction-icon">${errorInfo.icon}</span>
              <span class="correction-type">${errorInfo.name}</span>
              <span class="correction-number">#${index + 1}</span>
            </div>
            <div class="correction-details">
              <div class="correction-change">
                <span class="original-text">"${original}"</span>
                <span class="arrow">→</span>
                <span class="corrected-text">"${correction.correction}"</span>
              </div>
              ${correction.explanation ? `<div class="correction-explanation">${correction.explanation}</div>` : ''}
            </div>
          </div>
        `;
      }).join('');
    }
    
    // Display info
    if (proofreadInfo) {
      const errorCount = result.corrections.length;
      const originalLength = originalText.length;
      const correctedLength = correctedTextContent.length;
      
      proofreadInfo.innerHTML = `
        <span>Errors found: <strong>${errorCount}</strong></span>
        <span>Original: <strong>${originalLength} chars</strong></span>
        <span>Corrected: <strong>${correctedLength} chars</strong></span>
      `;
    }

    console.log('✓ Results displayed');
  }

  /**
   * Hide proofreading results
   */
  hideResults() {
    hideElement('proofreadResult');
    const resultsPlaceholder = document.getElementById('resultsPlaceholderProofreader');
    if (resultsPlaceholder) {
      showElement('resultsPlaceholderProofreader', 'flex');
    }
  }

  /**
   * Copy corrected text to clipboard
   */
  async copyCorrected() {
    await this.copyToClipboard('correctedText', 'Corrected text');
  }

  /**
   * Clear the demo interface
   */
  clear() {
    const textInput = document.getElementById('textInputProofreader');
    if (textInput) {
      textInput.value = '';
    }
    this.hideResults();
    console.log('🗑️  Proofreader demo cleared');
  }
}

