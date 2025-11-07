/**
 * Writer Demo Controller
 * 
 * Handles all UI interactions and logic for the Writer demo.
 * Demonstrates:
 * - Complex input handling (prompt + context)
 * - Configuration management (tone, length, format)
 * - Content generation with AI
 */

import { BaseDemo, showNotification, showElement, hideElement } from './base-demo.js';
import { WriterAPI, getToneInfo } from '../apis/writer.js';
import { renderMarkdownSafe } from '../apis/sanitizer.js';

export class WriterDemo extends BaseDemo {
  constructor() {
    super('writer', 'Writer');
    this.apiInstance = new WriterAPI();
    this.initializePrompts();
  }

  /**
   * Initialize sample prompts
   * @private
   */
  initializePrompts() {
    this.writerPrompts = {
      email: {
        prompt: "Write an email to my team about the upcoming product launch and what they need to prepare",
        context: "We're a startup launching a new SaaS product next month"
      },
      blog: {
        prompt: "Write a blog post about the benefits of using Chrome's built-in AI APIs for web developers",
        context: "Target audience is experienced web developers interested in AI integration"
      },
      review: {
        prompt: "Write a product review for a smart home device that I've been using for a month",
        context: "The device is a smart thermostat that learns my preferences and saves energy"
      },
      rpg: {
        prompt: "Create a detailed background story for Aldric the Wise, the town wizard in my fantasy RPG",
        context: "The town is called Riverhelm, a peaceful trading post that recently discovered ancient ruins nearby. Aldric is mysterious, over 200 years old, and knows secrets about the ruins that he hasn't shared with anyone"
      },
      support: {
        prompt: "Write a support request to my bank asking how to enable international wire transfers on my account",
        context: "I'm a long-standing customer who needs to send money abroad for business"
      }
    };
  }

  /**
   * Initialize the Writer API
   */
  async initialize() {
    return await this.initializeAPI(this.apiInstance);
  }

  /**
   * Setup all event listeners for the demo
   */
  setupEventListeners() {
    console.log('📡 Setting up Writer listeners...');

    // Sample prompt buttons
    document.querySelectorAll('.sample-btn-writer').forEach(btn => {
      btn.addEventListener('click', () => {
        const promptKey = btn.dataset.prompt;
        const tone = btn.dataset.tone;
        
        if (this.writerPrompts[promptKey]) {
          const promptInput = document.getElementById('writerPrompt');
          const contextInput = document.getElementById('writerContext');
          const toneSelect = document.getElementById('writerTone');
          
          if (promptInput) promptInput.value = this.writerPrompts[promptKey].prompt;
          if (contextInput) contextInput.value = this.writerPrompts[promptKey].context;
          if (toneSelect) toneSelect.value = tone;
          
          console.log(`✍️  Loaded sample prompt: ${promptKey}`);
        }
      });
    });

    // Write button
    const writeBtn = document.getElementById('writeContent');
    if (writeBtn) {
      writeBtn.addEventListener('click', () => this.writeContent());
    }

    // Clear button
    const clearBtn = document.getElementById('clearWriter');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => this.clear());
    }

    // Copy output button
    const copyBtn = document.getElementById('copyWriterOutput');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => this.copyWriterOutput());
    }

    console.log('✓ Writer listeners attached');
  }

  /**
   * Generate content based on prompt and context
   */
  async writeContent() {
    if (!this.checkReady()) return;

    const promptInput = document.getElementById('writerPrompt');
    const contextInput = document.getElementById('writerContext');
    const toneSelect = document.getElementById('writerTone');
    const lengthSelect = document.getElementById('writerLength');
    const formatSelect = document.getElementById('writerFormat');
    const writeBtn = document.getElementById('writeContent');
    
    if (!promptInput || !toneSelect || !lengthSelect || !formatSelect) {
      console.error('❌ Required elements not found');
      return;
    }

    const prompt = promptInput.value.trim();
    const context = contextInput ? contextInput.value.trim() : '';
    const tone = toneSelect.value;
    const length = lengthSelect.value;
    const format = formatSelect.value;
    
    if (!prompt) {
      showNotification('⚠️  Please enter a prompt', 'warning');
      return;
    }

    console.log(`\n✍️  Generating content...`);
    console.log(`Prompt: "${prompt.substring(0, 50)}..."`);
    console.log(`Tone: ${tone}, Length: ${length}, Format: ${format}`);
    if (context) {
      console.log(`Context: "${context.substring(0, 50)}..."`);
    }

    await this.withButtonLoading(
      writeBtn,
      async () => {
        try {
          // Generate content
          const content = await this.apiInstance.write(prompt, {
            context: context || undefined
          });
          
          console.log(`✅ Content generated`);
          console.log(`Output: "${content.substring(0, 100)}..."`);

          // Display generated content
          this.displayOutput(content, tone, length, format);
          
        } catch (error) {
          console.error('💥 Writing error:', error);
          showNotification('❌ Failed to generate content', 'error');
          this.hideOutput();
        }
      },
      'Writing...'
    );
  }

  /**
   * Display generated content
   * @param {string} content - The generated content
   * @param {string} tone - Writing tone
   * @param {string} length - Content length
   * @param {string} format - Output format
   */
  displayOutput(content, tone, length, format) {
    const resultsPlaceholder = document.getElementById('resultsPlaceholderWriter');
    const writerResult = document.getElementById('writerResult');
    const writerText = document.getElementById('writerText');
    const writerInfo = document.getElementById('writerInfo');
    
    if (!writerResult || !writerText) {
      console.error('❌ Writer display elements not found');
      return;
    }

    // Hide placeholder, show results
    if (resultsPlaceholder) hideElement('resultsPlaceholderWriter');
    showElement('writerResult');

    if (format === 'markdown') {
      writerText.innerHTML = renderMarkdownSafe(content);
    } else {
      writerText.textContent = content;
    }
    
    // Display info
    if (writerInfo) {
      const toneInfo = getToneInfo(tone);
      const wordCount = content.split(/\s+/).length;
      
      writerInfo.innerHTML = `
        <span>Tone: <strong>${toneInfo ? toneInfo.name : tone}</strong></span>
        <span>Length: <strong>${length}</strong></span>
        <span>Format: <strong>${format}</strong></span>
        <span>Words: <strong>${wordCount}</strong></span>
      `;
    }

    console.log('✓ Content displayed');
  }

  /**
   * Hide generated output
   */
  hideOutput() {
    hideElement('writerResult');
    const resultsPlaceholder = document.getElementById('resultsPlaceholderWriter');
    if (resultsPlaceholder) {
      showElement('resultsPlaceholderWriter', 'flex');
    }
  }

  /**
   * Copy generated content to clipboard
   */
  async copyWriterOutput() {
    await this.copyToClipboard('writerText', 'Content');
  }

  /**
   * Clear the demo interface
   */
  clear() {
    const promptInput = document.getElementById('writerPrompt');
    const contextInput = document.getElementById('writerContext');
    
    if (promptInput) promptInput.value = '';
    if (contextInput) contextInput.value = '';
    
    this.hideOutput();
    console.log('🗑️  Writer demo cleared');
  }
}

