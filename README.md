# Chrome Built-in AI APIs Demo

> **Comprehensive interactive demonstration of Chrome's Built-in AI capabilities powered by Gemini Nano**

[![Chrome Version](https://img.shields.io/badge/Chrome-128%2B-4285F4?logo=google-chrome&logoColor=white)](https://www.google.com/chrome/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![DevFest 2025](https://img.shields.io/badge/Built%20for-DevFest%202025-EA4335)](https://devfest.google.com)

Built by [Victor Sanchez Belmar](https://twitter.com/victorsanchez), Google Developer Expert in Web Technologies

## 🎯 Overview

This project showcases Chrome's experimental Built-in AI APIs, demonstrating how developers can leverage on-device AI models for privacy-preserving, low-latency AI features directly in web applications.

**Live Demo:** [https://digitalmishaps.com/demos/chrome-aiv2/](https://digitalmishaps.com/demos/chrome-aiv2/)

### Featured APIs

- **🔍 Language Detector** - Detect text language on-device (Stable)
- **🌐 Translator** - Translate between languages offline (Stable)
- **📝 Summarizer** - Generate content summaries (Stable)
- **✍️ Writer** - AI-powered content generation (Origin Trial)
- **🔄 Rewriter** - Restructure and rephrase text (Origin Trial)
- **✅ Proofreader** - Grammar and spelling correction (Origin Trial)
- **💬 Prompt API** - Direct access to Gemini Nano with multimodal support (Origin Trial)

## 🚀 Getting Started

### Prerequisites

1. **Chrome 128 or later** (Dev/Canary recommended for latest features)
   ```bash
   # Check your Chrome version
   chrome://version
   ```

2. **Enable Gemini Nano** for Origin Trial APIs:
   ```
   1. Navigate to chrome://flags/#optimization-guide-on-device-model
   2. Set to "Enabled BypassPerfRequirement"
   3. Navigate to chrome://flags/#prompt-api-for-gemini-nano
   4. Set to "Enabled"
   5. Restart Chrome
   ```

3. **Enable Origin Trials** (for Writer, Rewriter, Proofreader, Prompt APIs):
   - Visit [Chrome Origin Trials](https://developer.chrome.com/origintrials/)
   - Register for the relevant trials
   - Add trial tokens to your deployment

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/DigitalMishapsWeb.git
cd DigitalMishapsWeb

# Install dependencies (for development tools)
npm install

# Start local development server
npm run dev

# Open browser to http://localhost:3000/demos/chrome-aiv2/
```

### Quick Start (No Build Required)

This project uses vanilla JavaScript ES modules - no build step needed!

```bash
# Serve with any static file server
npx serve .

# Or with Python
python -m http.server 8000

# Or deploy directly to Netlify
netlify deploy --prod
```

## 🏗️ Architecture

### Project Structure

```
demos/chrome-aiv2/
├── apis/                      # API wrapper classes
│   ├── language-detector.js   # Language detection wrapper
│   ├── translator.js          # Translation wrapper
│   ├── summarizer.js          # Summarization wrapper
│   ├── writer.js              # Writer API wrapper
│   ├── rewriter.js            # Rewriter API wrapper
│   ├── proofreader.js         # Proofreader API wrapper
│   ├── prompt.js              # Prompt API wrapper
│   └── ui-helpers.js          # UI utility functions
├── demos/                     # Demo controllers
│   ├── base-demo.js           # Base class for all demos
│   ├── language-detector-demo.js
│   ├── translator-demo.js
│   ├── summarizer-demo.js
│   ├── writer-demo-js
│   ├── rewriter-demo.js
│   ├── proofreader-demo.js
│   └── prompt-demo.js
├── index.html                 # Main demo interface
├── script.js                  # Application entry point
└── styles.css                 # UI styles
```

### Design Patterns

- **Module Pattern**: ES6 modules for clean separation of concerns
- **Inheritance**: `BaseDemo` class for shared demo functionality
- **Wrapper Pattern**: API wrappers abstract browser APIs
- **Factory Pattern**: Demo initialization and management
- **Observer Pattern**: Callback-based progress monitoring

### API Wrapper Example

```javascript
import { WriterAPI } from './apis/writer.js';

// Initialize the API
const writer = new WriterAPI();
await writer.initialize({
  tone: 'formal',
  length: 'medium',
  format: 'markdown'
}, {
  onProgress: (progress) => console.log(`Download: ${progress * 100}%`),
  onComplete: () => console.log('Ready!'),
  onError: (error) => console.error('Failed:', error)
});

// Generate content
const content = await writer.write('Write an email about project updates');
console.log(content);
```

## 🔧 Development

### Available Scripts

```bash
# Start development server
npm run dev

# Run linter
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate test coverage report
npm run test:coverage
```

### Browser Support

| Browser | Version | Support |
|---------|---------|---------|
| Chrome | 128+ | ✅ Full |
| Chrome Canary | Latest | ✅ All features |
| Edge | 128+ | ✅ Full |
| Safari | - | ❌ Not supported |
| Firefox | - | ❌ Not supported |

## 📚 API Documentation

### Language Detector API

Detect the language of text on-device.

```javascript
import { LanguageDetectorAPI } from './apis/language-detector.js';

const detector = new LanguageDetectorAPI();
await detector.initialize();

const results = await detector.detect('Bonjour le monde');
console.log(results[0].detectedLanguage); // 'fr'
console.log(results[0].confidence); // 0.95
```

### Translator API

Translate text between languages offline.

```javascript
import { TranslatorAPI } from './apis/translator.js';

const translator = new TranslatorAPI();
await translator.initialize({ sourceLanguage: 'en', targetLanguage: 'es' });

const translation = await translator.translate('Hello world');
console.log(translation); // 'Hola mundo'
```

### Summarizer API

Generate summaries with configurable type and length.

```javascript
import { SummarizerAPI } from './apis/summarizer.js';

const summarizer = new SummarizerAPI();
await summarizer.initialize({
  type: 'key-points',
  length: 'medium',
  format: 'markdown'
});

const summary = await summarizer.summarize(longArticle);
```

### Writer API

Generate new content with AI assistance.

```javascript
import { WriterAPI } from './apis/writer.js';

const writer = new WriterAPI();
await writer.initialize({ tone: 'casual', length: 'short' });

const content = await writer.write('Write a product review');
```

For complete API documentation, see [docs/API.md](docs/API.md)

## 🔒 Security

### Content Security Policy

This project implements strict CSP headers:

```
default-src 'self';
script-src 'self' 'nonce-{random}';
style-src 'self' 'nonce-{random}' https://fonts.googleapis.com;
img-src 'self' data: blob:;
connect-src 'self';
```

### Data Privacy

All AI processing happens **on-device**:
- ✅ No data sent to external servers
- ✅ Works completely offline
- ✅ User data never leaves their machine
- ✅ GDPR compliant by design

## 🎨 UI/UX Features

- **Responsive Design** - Works on desktop and mobile
- **Dark Mode Support** - Respects system preferences
- **Accessibility** - WCAG 2.1 AA compliant
- **Progressive Enhancement** - Degrades gracefully
- **Loading States** - Progress indicators for downloads
- **Error Handling** - User-friendly error messages

## 📖 Resources

### Official Documentation
- [Chrome Built-in AI Documentation](https://developer.chrome.com/docs/ai)
- [Prompt API Guide](https://developer.chrome.com/docs/ai/prompt-api)
- [Built-in AI Early Preview Program](https://developer.chrome.com/docs/ai/built-in)

### Related Projects
- [chrome-ai-examples](https://github.com/GoogleChromeLabs/chrome-ai-examples)
- [web-ai-demos](https://github.com/GoogleChromeLabs/web-ai-demos)

### Community
- [Chrome AI Discord](https://discord.gg/chrome-ai)
- [Web AI Community Group](https://www.w3.org/community/webai/)

## 📄 License

This project is licensed under the MIT License - see [LICENSE](LICENSE) file for details.

## 👤 Author

**Victor Sanchez Belmar**
- Google Developer Expert in Web Technologies
- Twitter: [@victorsanchez](https://twitter.com/victorsanchez)
- Website: [digitalmishaps.com](https://digitalmishaps.com)

## 🙏 Acknowledgments

- Chrome AI team for the amazing APIs
- Google Developer Experts program
- DevFest 2025 organizers
- Open source community

## ⚠️ Important Notes

### Origin Trial Status

Some APIs are in Origin Trial phase:
- Writer API: Chrome 137-142
- Rewriter API: Chrome 137-142
- Proofreader API: Chrome 141-145
- Prompt API: Chrome 138+

Origin Trials expire - check [Chrome Platform Status](https://chromestatus.com) for updates.

### Performance Considerations

- First model download can be 20-100MB
- Models are cached after first download
- Performance varies by device capabilities
- Recommended: 8GB+ RAM for optimal experience

### Browser Flags (Development)

For testing latest features:
```
chrome://flags/#optimization-guide-on-device-model
chrome://flags/#prompt-api-for-gemini-nano
chrome://flags/#translation-api
chrome://flags/#summarization-api
chrome://flags/#rewriter-api
chrome://flags/#language-detection-api
```

---

**Built with ❤️ for DevFest 2025**

*Last updated: October 2025*

