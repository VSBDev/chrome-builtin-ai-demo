import { BaseDemo, showNotification, showElement, hideElement } from './base-demo.js';
import { RewriterAPI } from '../apis/rewriter.js';

/**
 * Rewriter Demo Controller
 * 
 * Manages the UI and interactions for the Rewriter API demo.
 * Handles text rewriting with configurable tone, format, and length options.
 */
export class RewriterDemo extends BaseDemo {
  constructor() {
    super('rewriter', 'Rewriter');
    this.apiInstance = new RewriterAPI();
    console.log('   ✓ Rewriter demo controller created');
  }

  /**
   * Initialize the Rewriter API with current UI settings
   */
  async initialize() {
    console.log('\n📝 Initializing Rewriter API...');
    
    // Get configuration from UI
    const tone = document.getElementById('rewriteTone')?.value || 'as-is';
    const format = document.getElementById('rewriteFormat')?.value || 'plain-text';
    const length = document.getElementById('rewriteLength')?.value || 'as-is';
    const sharedContext = document.getElementById('rewriteSharedContext')?.value || '';

    const config = {
      tone,
      format,
      length,
      sharedContext
    };

    console.log('   Config:', config);

    return await this.initializeAPI(this.apiInstance, config);
  }

  /**
   * Setup event listeners for the Rewriter demo
   */
  setupEventListeners() {
    console.log('   ✓ Setting up Rewriter event listeners');

    // Main actions
    document.getElementById('rewriteText')?.addEventListener('click', () => this.rewriteText());
    document.getElementById('clearRewriter')?.addEventListener('click', () => this.clearDemo());

    // Copy button
    document.getElementById('copyRewritten')?.addEventListener('click', () => this.copyRewritten());

    // Sample buttons
    document.querySelectorAll('.sample-btn-rewriter').forEach(btn => {
      btn.addEventListener('click', () => {
        const text = btn.dataset.text;
        const tone = btn.dataset.tone;
        const length = btn.dataset.length;
        
        if (text) {
          document.getElementById('textInputRewriter').value = text;
        }
        if (tone) {
          document.getElementById('rewriteTone').value = tone;
        }
        if (length) {
          document.getElementById('rewriteLength').value = length;
        }
      });
    });

    // Update character count
    const textInput = document.getElementById('textInputRewriter');
    const charCount = document.getElementById('charCountRewriter');
    if (textInput && charCount) {
      textInput.addEventListener('input', () => {
        charCount.textContent = textInput.value.length;
      });
    }

    // Configuration change handlers - reinitialize when settings change
    ['rewriteTone', 'rewriteFormat', 'rewriteLength', 'rewriteSharedContext'].forEach(id => {
      document.getElementById(id)?.addEventListener('change', () => {
        if (this.apiInstance.isReady()) {
          console.log('⚙️ Config changed, will reinitialize on next rewrite');
          // Don't reinitialize immediately - wait until next rewrite
          this.needsReinit = true;
        }
      });
    });
  }

  /**
   * Rewrite text using the Rewriter API
   */
  async rewriteText() {
    const textInput = document.getElementById('textInputRewriter');
    const rewriteBtn = document.getElementById('rewriteText');
    const text = textInput?.value.trim();

    if (!text) {
      showNotification('⚠️ Please enter text to rewrite', 'warning');
      return;
    }

    // Check if we need to reinitialize due to config changes
    if (this.needsReinit) {
      console.log('🔄 Reinitializing Rewriter with new config...');
      await this.initialize();
      this.needsReinit = false;
    }

    // Check if API is ready
    if (!this.apiInstance.isReady()) {
      showNotification('⚠️ Please load the Rewriter API first', 'warning');
      return;
    }

    await this.withButtonLoading(
      rewriteBtn,
      async () => {
        try {
          // Get optional context
          const context = document.getElementById('rewriteContext')?.value.trim();
          const options = context ? { context } : {};

          // Perform rewriting
          const result = await this.apiInstance.rewrite(text, options);
          
          console.log(`✅ Rewriting complete`);

          // Display results
          this.displayResults(text, result);
          
        } catch (error) {
          console.error('💥 Rewriting error:', error);
          showNotification('❌ Failed to rewrite text', 'error');
          this.hideResults();
        }
      },
      'Rewriting...'
    );
  }

  /**
   * Display rewriting results
   * @param {string} originalText - The original input text
   * @param {string} rewrittenText - The rewritten text from API
   */
  displayResults(originalText, rewrittenText) {
    const resultsPlaceholder = document.getElementById('resultsPlaceholderRewriter');
    const rewriteResult = document.getElementById('rewriteResult');
    const rewrittenContent = document.getElementById('rewrittenText');
    const rewriteInfo = document.getElementById('rewriteInfo');
    
    if (!rewriteResult || !rewrittenContent) {
      console.error('❌ Rewriting display elements not found');
      return;
    }

    // Hide placeholder, show results
    if (resultsPlaceholder) hideElement('resultsPlaceholderRewriter');
    showElement('rewriteResult');

    // Display rewritten text (handle markdown if format is markdown)
    const format = document.getElementById('rewriteFormat')?.value;
    if (format === 'markdown') {
      rewrittenContent.innerHTML = this.renderMarkdown(rewrittenText);
    } else {
      rewrittenContent.textContent = rewrittenText;
    }
    
    // Display info
    if (rewriteInfo) {
      const tone = document.getElementById('rewriteTone')?.value || 'as-is';
      const length = document.getElementById('rewriteLength')?.value || 'as-is';
      const originalLength = originalText.length;
      const rewrittenLength = rewrittenText.length;
      const changePercent = Math.round(((rewrittenLength - originalLength) / originalLength) * 100);
      
      rewriteInfo.innerHTML = `
        <span>Tone: <strong>${this.getToneLabel(tone)}</strong></span>
        <span>Original: <strong>${originalLength} chars</strong></span>
        <span>Rewritten: <strong>${rewrittenLength} chars</strong></span>
        <span>Change: <strong>${changePercent > 0 ? '+' : ''}${changePercent}%</strong></span>
      `;
    }

    console.log('✓ Results displayed');
  }

  /**
   * Get human-readable tone label
   */
  getToneLabel(tone) {
    const labels = {
      'more-formal': 'More Formal',
      'as-is': 'As-Is',
      'more-casual': 'More Casual'
    };
    return labels[tone] || tone;
  }

  /**
   * Hide rewriting results
   */
  hideResults() {
    hideElement('rewriteResult');
    const resultsPlaceholder = document.getElementById('resultsPlaceholderRewriter');
    if (resultsPlaceholder) {
      showElement('resultsPlaceholderRewriter', 'flex');
    }
  }

  /**
   * Copy rewritten text to clipboard
   */
  async copyRewritten() {
    await this.copyToClipboard('rewrittenText', 'Rewritten text');
  }

  /**
   * Clear the demo interface
   */
  clearDemo() {
    const textInput = document.getElementById('textInputRewriter');
    const contextInput = document.getElementById('rewriteContext');
    
    if (textInput) textInput.value = '';
    if (contextInput) contextInput.value = '';
    
    // Reset character count
    const charCount = document.getElementById('charCountRewriter');
    if (charCount) charCount.textContent = '0';
    
    this.hideResults();
    console.log('🗑️ Rewriter demo cleared');
  }
}

