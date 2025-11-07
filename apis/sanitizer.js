/**
 * HTML Sanitization Utility
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTML_Sanitizer_API
 */

/**
 */
const ALLOWED_TAGS = [
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'ul',
  'ol',
  'li',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'code',
  'pre',
  'blockquote',
];

/**
 */
const ALLOWED_ATTRIBUTES = {};

/**
 * @returns {boolean}
 */
function hasSanitizerAPI() {
  return 'Sanitizer' in window;
}

/**
 * @private
 * @returns {Sanitizer|null}
 */
function createSanitizer() {
  if (hasSanitizerAPI()) {
    try {
      return new Sanitizer({
        allowElements: ALLOWED_TAGS,
        allowAttributes: ALLOWED_ATTRIBUTES,
      });
    } catch (error) {
      console.warn('Failed to create Sanitizer:', error);
      return null;
    }
  }
  return null;
}

/**
 * Manual sanitization fallback
 * Escapes HTML but preserves allowed tags
 * 
 * @private
 * @param {string} html - HTML string to sanitize
 * @returns {string} Sanitized HTML
 */
function manualSanitize(html) {
  // Create a temporary div to parse HTML
  const temp = document.createElement('div');
  temp.textContent = html;
  const escaped = temp.innerHTML;

  let result = escaped;

  ALLOWED_TAGS.forEach((tag) => {
    // Opening tags
    const openRegex = new RegExp(`&lt;${tag}&gt;`, 'gi');
    result = result.replace(openRegex, `<${tag}>`);

    // Closing tags
    const closeRegex = new RegExp(`&lt;/${tag}&gt;`, 'gi');
    result = result.replace(closeRegex, `</${tag}>`);

    // Self-closing tags (like <br>)
    const selfCloseRegex = new RegExp(`&lt;${tag}\\s*/&gt;`, 'gi');
    result = result.replace(selfCloseRegex, `<${tag}>`);
  });

  return result;
}

/**
 * Sanitize HTML content to prevent XSS
 * 
 * @param {string} html - HTML string to sanitize
 * @returns {string} Sanitized HTML safe for innerHTML
 */
export function sanitizeHTML(html) {
  if (!html || typeof html !== 'string') {
    return '';
  }

  const sanitizer = createSanitizer();

  if (sanitizer) {
    // Use native Sanitizer API
    const fragment = sanitizer.sanitizeFor('div', html);
    return fragment.innerHTML;
  }

  // Fallback to manual sanitization
  return manualSanitize(html);
}

/**
 * Sanitize and render markdown-like content
 * Converts common markdown patterns to HTML safely
 * 
 * @param {string} text - Markdown text
 * @returns {string} Sanitized HTML
 */
export function renderMarkdownSafe(text) {
  if (!text || typeof text !== 'string') {
    return '';
  }

  // First escape all HTML
  const temp = document.createElement('div');
  temp.textContent = text;
  let html = temp.innerHTML;

  // Apply markdown transformations
  html = html
    // Headers (must come before bold/italic)
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    // Bold (** or __)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/__(.+?)__/g, '<strong>$1</strong>')
    // Italic (* or _)
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/_(.+?)_/g, '<em>$1</em>')
    // Code blocks
    .replace(/```([\s\S]+?)```/g, '<pre><code>$1</code></pre>')
    // Inline code
    .replace(/`(.+?)`/g, '<code>$1</code>')
    // Bullet lists
    .replace(/^\* (.+)$/gm, '<li>$1</li>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    // Numbered lists
    .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
    // Wrap consecutive <li> in <ul>
    .replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>')
    // Line breaks
    .replace(/\n\n/g, '<br><br>')
    .replace(/\n/g, '<br>');

  return html;
}

/**
 * Strip all HTML tags from a string
 * 
 * @param {string} html - HTML string
 * @returns {string} Plain text
 */
export function stripHTML(html) {
  if (!html || typeof html !== 'string') {
    return '';
  }

  const temp = document.createElement('div');
  temp.innerHTML = html;
  return temp.textContent || temp.innerText || '';
}

/**
 * Check if a string contains potentially dangerous HTML
 * 
 * @param {string} text - Text to check
 * @returns {boolean} True if potentially dangerous
 */
export function containsDangerousHTML(text) {
  if (!text || typeof text !== 'string') {
    return false;
  }

  const dangerousPatterns = [
    /<script/i,
    /<iframe/i,
    /<object/i,
    /<embed/i,
    /javascript:/i,
    /on\w+\s*=/i, // Event handlers like onclick=
    /<link/i,
    /<style/i,
    /<meta/i,
  ];

  return dangerousPatterns.some((pattern) => pattern.test(text));
}

