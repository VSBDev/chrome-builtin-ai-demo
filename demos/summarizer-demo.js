/**
 * Summarizer Demo Controller
 * 
 * Handles all UI interactions and logic for the Summarizer demo.
 * Demonstrates:
 * - Managing multiple configuration options (type, length, format)
 * - Real-time UI updates (character counter)
 * - Markdown rendering for output display
 */

import { BaseDemo, showNotification, showElement, hideElement } from './base-demo.js';
import { SummarizerAPI, getSummaryTypeInfo } from '../apis/summarizer.js';

export class SummarizerDemo extends BaseDemo {
  constructor() {
    super('summarizer', 'Summarizer');
    this.apiInstance = new SummarizerAPI();
  }

  /**
   * Initialize the Summarizer API
   */
  async initialize() {
    const languageSelect = document.getElementById('summaryLanguage');
    const language = languageSelect?.value || 'en';
    
    // Pass language as part of config
    return await this.initializeAPI(this.apiInstance, { language });
  }

  /**
   * Setup all event listeners for the demo
   */
  setupEventListeners() {
    console.log('📡 Setting up Summarizer listeners...');

    // Sample text buttons
    document.querySelectorAll('.sample-btn-summarizer').forEach(btn => {
      btn.addEventListener('click', () => {
        const text = btn.dataset.text;
        const type = btn.dataset.type;
        const length = btn.dataset.length;
        
        const textInput = document.getElementById('textInputSummarizer');
        const typeSelect = document.getElementById('summaryType');
        const lengthSelect = document.getElementById('summaryLength');
        
        if (textInput) textInput.value = text;
        if (typeSelect) typeSelect.value = type;
        if (lengthSelect) lengthSelect.value = length;
        
        this.updateCharCount();
        console.log(`📝 Loaded sample: ${text.substring(0, 30)}...`);
      });
    });

    // Character counter
    const textInput = document.getElementById('textInputSummarizer');
    if (textInput) {
      textInput.addEventListener('input', () => this.updateCharCount());
    }

    // Summarize button
    const summarizeBtn = document.getElementById('summarizeText');
    if (summarizeBtn) {
      summarizeBtn.addEventListener('click', () => this.summarizeText());
    }

    // Clear button
    const clearBtn = document.getElementById('clearSummarizer');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => this.clear());
    }

    // Copy button
    const copyBtn = document.getElementById('copySummary');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => this.copySummary());
    }

    console.log('✓ Summarizer listeners attached');
  }

  /**
   * Update character count display
   */
  updateCharCount() {
    const textInput = document.getElementById('textInputSummarizer');
    const charCount = document.getElementById('charCount');
    
    if (textInput && charCount) {
      const count = textInput.value.length;
      charCount.textContent = `${count} characters`;
      
      // Add visual feedback for length
      if (count < 100) {
        charCount.style.color = 'var(--gray-500)';
      } else if (count < 500) {
        charCount.style.color = 'var(--primary-color)';
      } else {
        charCount.style.color = 'var(--success-color)';
      }
    }
  }

  /**
   * Summarize input text
   */
  async summarizeText() {
    if (!this.checkReady()) return;

    const textInput = document.getElementById('textInputSummarizer');
    const typeSelect = document.getElementById('summaryType');
    const lengthSelect = document.getElementById('summaryLength');
    const formatSelect = document.getElementById('summaryFormat');
    const languageSelect = document.getElementById('summaryLanguage');
    const summarizeBtn = document.getElementById('summarizeText');
    
    if (!textInput || !typeSelect || !lengthSelect || !formatSelect || !languageSelect) {
      console.error('❌ Required elements not found');
      return;
    }

    const text = textInput.value.trim();
    const type = typeSelect.value;
    const length = lengthSelect.value;
    const format = formatSelect.value;
    const language = languageSelect.value;
    
    if (!text) {
      showNotification('⚠️  Please enter text to summarize', 'warning');
      return;
    }

    if (text.length < 100) {
      showNotification('⚠️  Text is too short to summarize (minimum 100 characters)', 'warning');
      return;
    }

    console.log(`\n📋 Summarizing text...`);
    console.log(`Type: ${type}, Length: ${length}, Format: ${format}, Language: ${language}`);
    console.log(`Text length: ${text.length} characters`);

    await this.withButtonLoading(
      summarizeBtn,
      async () => {
        try {
          // Perform summarization
          const summary = await this.apiInstance.summarize(text, {
            type,
            length,
            format
          });
          
          console.log(`✅ Summarization complete`);
          console.log(`Summary: "${summary.substring(0, 100)}..."`);

          // Display summary
          this.displaySummary(summary, type, length, format, language, text.length);
          
        } catch (error) {
          console.error('💥 Summarization error:', error);
          showNotification('❌ Failed to summarize text', 'error');
          this.hideSummary();
        }
      },
      'Summarizing...'
    );
  }

  /**
   * Display summary results with optional markdown rendering
   * @param {string} summary - The generated summary
   * @param {string} type - Summary type
   * @param {string} length - Summary length
   * @param {string} format - Output format
   * @param {string} language - Output language
   * @param {number} originalLength - Original text length
   */
  displaySummary(summary, type, length, format, language, originalLength) {
    const resultsPlaceholder = document.getElementById('resultsPlaceholderSummarizer');
    const summaryResult = document.getElementById('summaryResult');
    const summaryText = document.getElementById('summaryText');
    const summaryInfo = document.getElementById('summaryInfo');
    
    if (!summaryResult || !summaryText) {
      console.error('❌ Summary display elements not found');
      return;
    }

    // Hide placeholder, show results
    if (resultsPlaceholder) hideElement('resultsPlaceholderSummarizer');
    showElement('summaryResult');

    // Render summary based on format
    if (format === 'markdown') {
      summaryText.innerHTML = this.renderMarkdown(summary);
    } else {
      summaryText.textContent = summary;
    }
    
    // Display info
    if (summaryInfo) {
      const typeInfo = getSummaryTypeInfo(type);
      const compressionRatio = ((1 - summary.length / originalLength) * 100).toFixed(0);
      const languageNames = { en: 'English', es: 'Spanish', ja: 'Japanese' };
      
      summaryInfo.innerHTML = `
        <span>Type: <strong>${typeInfo ? typeInfo.name : type}</strong></span>
        <span>Length: <strong>${length}</strong></span>
        <span>Language: <strong>${languageNames[language] || language}</strong></span>
        <span>Compression: <strong>${compressionRatio}%</strong></span>
      `;
    }

    console.log('✓ Summary displayed');
  }

  /**
   * Simple markdown renderer for bullet points and bold text
   * @param {string} text - Markdown text
   * @returns {string} HTML string
   * @private
   */
  renderMarkdown(text) {
    return text
      // Convert **bold** to <strong>
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      // Convert bullet points
      .replace(/^- (.+)$/gm, '<li>$1</li>')
      // Wrap consecutive <li> in <ul>
      .replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>')
      // Convert line breaks to <br>
      .replace(/\n/g, '<br>');
  }

  /**
   * Hide summary results
   */
  hideSummary() {
    hideElement('summaryResult');
    const resultsPlaceholder = document.getElementById('resultsPlaceholderSummarizer');
    if (resultsPlaceholder) {
      showElement('resultsPlaceholderSummarizer', 'flex');
    }
  }

  /**
   * Copy summary to clipboard
   */
  async copySummary() {
    await this.copyToClipboard('summaryText', 'Summary');
  }

  /**
   * Clear the demo interface
   */
  clear() {
    const textInput = document.getElementById('textInputSummarizer');
    if (textInput) {
      textInput.value = '';
    }
    this.updateCharCount();
    this.hideSummary();
    console.log('🗑️  Summarizer demo cleared');
  }
}

