/**
 * Summarizer API Module
 * 
 * Chrome's Built-in Summarizer API.
 * @see https://developer.chrome.com/docs/ai/summarizer-api
 */

import { BaseAPI } from './base-api.js';

/**
 * Summarizer API for generating content summaries
 * 
 * @extends BaseAPI
 */
export class SummarizerAPI extends BaseAPI {
  constructor() {
    super('Summarizer', {
      sharedContext: '',
      type: 'key-points',
      format: 'markdown',
      length: 'medium',
      language: 'en',
    });
  }

  /**
   * Check if the Summarizer API is available in this browser
   * 
   * @override
   * @returns {boolean}
   */
  isSupported() {
    return 'Summarizer' in self;
  }

  /**
   * Get the Summarizer API constructor
   * 
   * @override
   * @returns {Object}
   */
  getAPIConstructor() {
    return self.Summarizer;
  }

  /**
   * Summarize text (batch mode)
   * 
   * @param {string} text - The text to summarize
   * @param {Object} options - Optional context
   * @param {string} options.context - Additional context for this specific summarization
   * @returns {Promise<string>} Summary text
   * @throws {Error} If summarizer is not initialized or text is invalid
   */
  async summarize(text, options = {}) {
    this.validateReady();
    this.validateInput(text, 'text');

    const startTime = Date.now();

    this.logOperationStart('📝 Summarizing', text, {
      Type: this.config.type,
      Format: this.config.format,
      Length: this.config.length,
      Language: this.config.language,
    });

    const summary = await this.instance.summarize(text, options);

    this.logOperationComplete('Summarization', startTime, summary);

    return summary;
  }

  /**
   * Summarize text with streaming output
   * 
   * @param {string} text - The text to summarize
   * @param {Object} options - Optional context
   * @param {string} options.context - Additional context for this specific summarization
   * @returns {AsyncIterable<string>} Stream of summary chunks
   * @throws {Error} If summarizer is not initialized or text is invalid
   */
  async *summarizeStreaming(text, options = {}) {
    this.validateReady();
    this.validateInput(text, 'text');

    console.log(`\n🔄 Starting streaming summarization (${text.length} chars)...`);
    const startTime = Date.now();

    // Stream summary chunks
    const stream = this.instance.summarizeStreaming(text, options);
    for await (const chunk of stream) {
      yield chunk;
    }

    const duration = Date.now() - startTime;
    console.log(`✅ Streaming summarization completed in ${duration}ms`);
  }
}

/**
 * Summarization types with their descriptions
 */
export const SUMMARY_TYPES = {
  tldr: {
    name: 'TL;DR',
    description: 'Quick overview for busy readers',
    lengths: {
      short: '1 sentence',
      medium: '3 sentences',
      long: '5 sentences',
    },
  },
  teaser: {
    name: 'Teaser',
    description: 'Most intriguing parts to draw readers in',
    lengths: {
      short: '1 sentence',
      medium: '3 sentences',
      long: '5 sentences',
    },
  },
  'key-points': {
    name: 'Key Points',
    description: 'Important points as bullet list',
    lengths: {
      short: '3 bullet points',
      medium: '5 bullet points',
      long: '7 bullet points',
    },
  },
  headline: {
    name: 'Headline',
    description: 'Main point as article headline',
    lengths: {
      short: '12 words',
      medium: '17 words',
      long: '22 words',
    },
  },
};

/**
 * Get summary type information
 * 
 * @param {string} type - Type code ('tldr', 'teaser', 'key-points', 'headline')
 * @returns {Object|null} Type information or null if not found
 */
export function getSummaryTypeInfo(type) {
  return SUMMARY_TYPES[type] || null;
}
