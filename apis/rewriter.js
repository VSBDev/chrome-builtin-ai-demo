/**
 * Rewriter API Wrapper
 * 
 * Wraps Chrome's Rewriter API for revising and restructuring text.
 * Part of the Writing Assistance APIs alongside the Writer API.
 * 
 * Use cases:
 * - Rewrite text to be more formal or casual
 * - Make content longer or shorter
 * - Improve customer reviews
 * - Format content for different audiences
 * 
 * @example
 * const rewriterAPI = new RewriterAPI();
 * await rewriterAPI.initialize({ tone: 'more-formal' });
 * const result = await rewriterAPI.rewrite('hey whats up');
 * console.log(result); // "Hello, how are you?"
 */

import { BaseAPI } from './base-api.js';

/**
 * Rewriter API for revising and restructuring text
 * 
 * @extends BaseAPI
 */
export class RewriterAPI extends BaseAPI {
  constructor() {
    super('Rewriter', {
      tone: 'as-is',
      format: 'as-is',
      length: 'as-is',
      sharedContext: '',
    });
  }

  /**
   * Check if the Rewriter API is supported in the current browser
   * 
   * @override
   * @returns {boolean}
   */
  isSupported() {
    return 'Rewriter' in globalThis;
  }

  /**
   * Get the Rewriter API constructor
   * 
   * @override
   * @returns {Object}
   */
  getAPIConstructor() {
    return globalThis.Rewriter;
  }

  /**
   * Rewrites text based on the current configuration (non-streaming)
   * 
   * @param {string} text - The text to rewrite
   * @param {Object} options - Optional per-rewrite context
   * @param {string} options.context - Context for this specific rewrite
   * @returns {Promise<string>} The rewritten text
   * @throws {Error} If rewriter is not initialized or text is invalid
   */
  async rewrite(text, options = {}) {
    this.validateReady();
    this.validateInput(text, 'text');

    const startTime = Date.now();

    this.logOperationStart('🔄 Rewriting', text, {
      Tone: this.config.tone,
      Length: this.config.length,
      Format: this.config.format,
      Context: options.context ? `"${options.context.substring(0, 30)}..."` : 'None',
    });

    const result = await this.instance.rewrite(text, options);

    this.logOperationComplete('Rewriting', startTime, result);

    return result;
  }

  /**
   * Rewrites text with streaming output
   * 
   * @param {string} text - The text to rewrite
   * @param {Object} options - Optional per-rewrite context
   * @param {string} options.context - Context for this specific rewrite
   * @returns {AsyncIterable<string>} Stream of rewritten text chunks
   * @throws {Error} If rewriter is not initialized or text is invalid
   */
  async *rewriteStreaming(text, options = {}) {
    this.validateReady();
    this.validateInput(text, 'text');

    console.log(`\n🔄 Rewriting text (streaming): "${text.substring(0, 50)}..."`);
    const startTime = Date.now();

    const stream = this.instance.rewriteStreaming(text, options);
    let chunkCount = 0;

    for await (const chunk of stream) {
      chunkCount++;
      yield chunk;
    }

    const duration = Date.now() - startTime;
    console.log(`✅ Streaming completed in ${duration}ms (${chunkCount} chunks)`);
  }
}
