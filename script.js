/**
 * Chrome Built-in AI APIs Demo
 * @author Victor Sanchez Belmar - GDE in Web Technologies
 */

import { showNotification } from './apis/ui-helpers.js';
import { errorHandler, AppError, ErrorType, ErrorSeverity, safeExecute } from './apis/error-handler.js';
import { LanguageDetectorDemo } from './demos/language-detector-demo.js';
import { TranslatorDemo } from './demos/translator-demo.js';
import { SummarizerDemo } from './demos/summarizer-demo.js';
import { WriterDemo } from './demos/writer-demo.js';
import { RewriterDemo } from './demos/rewriter-demo.js';
import { ProofreaderDemo } from './demos/proofreader-demo.js';
import { PromptDemo } from './demos/prompt-demo.js';

/**
 * Main Application Class
 */
class ChromeAIDemo {
  constructor() {
    console.log('🚀 Chrome AI Demo - Initializing...\n');
    
    try {
      this.demos = {
        languageDetector: new LanguageDetectorDemo(),
        translator: new TranslatorDemo(),
        summarizer: new SummarizerDemo(),
        writer: new WriterDemo(),
        rewriter: new RewriterDemo(),
        proofreader: new ProofreaderDemo(),
        prompt: new PromptDemo()
      };
    } catch (error) {
      console.error('❌ Failed to initialize demo controllers:', error);
      throw error;
    }

    this.currentDemo = 'languageDetector';
  }

  /**
   */
  async init() {
    try {
      console.log('🔧 Setting up Chrome AI Demo...\n');

      if (!this.checkBrowserSupport()) {
        return;
      }

      this.setupEventListeners();
      Object.values(this.demos).forEach((demo) => {
        try {
          demo.setupEventListeners();
        } catch (error) {
          errorHandler.handleError(
            new AppError(
              `Failed to setup ${demo.apiName} listeners`,
              ErrorType.RUNTIME,
              ErrorSeverity.WARNING,
              { demo: demo.apiName }
            )
          );
        }
      });

      console.log('\n✅ Chrome AI Demo ready!\n');
      console.log('📖 Documentation: https://developer.chrome.com/docs/ai\n');
    } catch (error) {
      errorHandler.handleError(
        new AppError(
          `Failed to initialize application: ${error.message}`,
          ErrorType.RUNTIME,
          ErrorSeverity.CRITICAL,
          { originalError: error }
        )
      );
      throw error;
    }
  }

  /**
   * @returns {boolean}
   */
  checkBrowserSupport() {
    console.log('🔍 Checking browser support...\n');

    const supportStatus = {
      'Language Detector': this.demos.languageDetector.apiInstance.isSupported(),
      'Translator': this.demos.translator.apiInstance.isSupported(),
      'Summarizer': this.demos.summarizer.apiInstance.isSupported(),
      'Writer': this.demos.writer.apiInstance.isSupported(),
      'Rewriter': this.demos.rewriter.apiInstance.isSupported(),
      'Proofreader': this.demos.proofreader.apiInstance.isSupported(),
      'Prompt API': this.demos.prompt.apiInstance.isSupported()
    };

    console.table(supportStatus);

    const allSupported = Object.values(supportStatus).every(status => status);

    if (!allSupported) {
      const unsupported = Object.entries(supportStatus)
        .filter(([_, supported]) => !supported)
        .map(([api, _]) => api);

      showNotification(
        `ℹ️  Some APIs are not available: ${unsupported.join(', ')}. Other APIs will still work.`,
        'warning'
      );
      console.warn(`⚠️  Unsupported APIs: ${unsupported.join(', ')}`);
      console.warn('💡 These APIs may require Chrome 128+ with Gemini Nano enabled');
      console.warn('💡 Visit chrome://flags/#optimization-guide-on-device-model to enable');
    }

    return true;
  }

  /**
   */
  setupEventListeners() {
    console.log('📡 Setting up global event listeners...');

    document.querySelectorAll('.demo-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const demoName = tab.dataset.demo;
        this.switchDemo(demoName);
      });
    });

    document.getElementById('loadApiBtnDetector')?.addEventListener('click', 
      () => this.handleAPILoad('languageDetector'));
    document.getElementById('loadApiBtnTranslator')?.addEventListener('click', 
      () => this.handleAPILoad('translator'));
    document.getElementById('loadApiBtnSummarizer')?.addEventListener('click', 
      () => this.handleAPILoad('summarizer'));
    document.getElementById('loadApiBtnWriter')?.addEventListener('click', 
      () => this.handleAPILoad('writer'));
    document.getElementById('loadApiBtnRewriter')?.addEventListener('click', 
      () => this.handleAPILoad('rewriter'));
    document.getElementById('loadApiBtnProofreader')?.addEventListener('click', 
      () => this.handleAPILoad('proofreader'));
    document.getElementById('loadApiBtnPrompt')?.addEventListener('click', 
      () => this.handleAPILoad('prompt'));

    console.log('✓ Global listeners attached\n');
  }

  /**
   * @param {string} demoName
   */
  switchDemo(demoName) {
    console.log(`🔄 Switching to ${demoName} demo`);

    document.querySelectorAll('.demo-tab').forEach(tab => {
      if (tab.dataset.demo === demoName) {
        tab.classList.add('active');
      } else {
        tab.classList.remove('active');
      }
    });

    document.querySelectorAll('.demo-panel').forEach(panel => {
      if (panel.id === `demo-${demoName}`) {
        panel.style.display = 'block';
      } else {
        panel.style.display = 'none';
      }
    });

    this.currentDemo = demoName;
    console.log(`✓ Switched to ${demoName}`);
  }

  /**
   * @param {string} apiName
   */
  async handleAPILoad(apiName) {
    console.log(`\n🎯 Loading ${apiName} API...`);

    const demo = this.demos[apiName];
    if (!demo) {
      errorHandler.handleError(
        new AppError(
          `Demo not found: ${apiName}`,
          ErrorType.RUNTIME,
          ErrorSeverity.ERROR,
          { apiName }
        )
      );
      return;
    }

    try {
      await demo.initialize();
    } catch (error) {
      errorHandler.handleError(
        new AppError(
          `Failed to initialize ${apiName}`,
          ErrorType.API_UNAVAILABLE,
          ErrorSeverity.ERROR,
          { apiName, originalError: error }
        )
      );
    }
  }
}

/**
 */
document.addEventListener('DOMContentLoaded', async () => {
  try {
    console.log('%c🎨 Chrome Built-in AI Demo', 'font-size: 20px; font-weight: bold; color: #4285f4;');
    console.log('%cBy Victor Sanchez Belmar - GDE in Web Technologies', 'font-size: 12px; color: #666;');
    console.log('%cBuilt for DevFest 2025', 'font-size: 12px; color: #4285f4;');
    console.log('%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'color: #4285f4;');
    
    const app = new ChromeAIDemo();
    await app.init();

    window.app = app;
    window.errorHandler = errorHandler;
  } catch (error) {
    errorHandler.handleError(
      new AppError(
        'Critical initialization failure',
        ErrorType.RUNTIME,
        ErrorSeverity.CRITICAL,
        { originalError: error }
      )
    );
    console.error('Failed to initialize app:', error);
  }
});

export { ChromeAIDemo };
