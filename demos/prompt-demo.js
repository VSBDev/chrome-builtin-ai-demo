import { BaseDemo, showNotification, showElement, hideElement } from './base-demo.js';
import { PromptAPI } from '../apis/prompt.js';

/**
 * Prompt API demo controller
 */
export class PromptDemo extends BaseDemo {
  constructor() {
    super('prompt', 'Prompt API');
    this.apiInstance = new PromptAPI();
    this.currentSession = null;
    this.messageHistory = [];
    this.isStreaming = false;
    
    console.log('   ✓ Prompt demo controller created');
  }

  /**
   * Initialize the Prompt API session
   */
  async initialize() {
    console.log('\n🎓 Initializing Language Learning Assistant...');
    
    const systemPrompt = document.getElementById('promptSystemPrompt')?.value || 
      'You are a friendly language learning tutor. Help users learn new languages by explaining grammar, vocabulary, pronunciation, and cultural context. You can also analyze images with text or objects to help with vocabulary and reading practice. Keep responses concise and educational.';

    const config = {
      systemPrompt
    };

    console.log('   System Prompt:', systemPrompt.substring(0, 50) + '...');

    return await this.initializeSession(config);
  }

  /**
   * Custom initialization that creates a session
   */
  async initializeSession(config) {
    // Update status
    this.updateStatus('checking', 'Checking...');
    this.updateLoadButton('⏳', 'Checking...', true);

    try {
      // Create session with callbacks
      this.currentSession = await this.apiInstance.createSession(config, {
        onProgress: (progress) => {
          this.updateStatus('downloading', `Downloading ${Math.round(progress * 100)}%`);
          this.updateLoadButton('⬇️', `Downloading ${Math.round(progress * 100)}%`, true);
          this.showProgress(progress);
        },
        onComplete: () => {
          this.hideProgress();
          this.updateStatus('ready', 'Ready ✓');
          this.updateLoadButton('✓', 'API Ready', true);
          this.showInterface();
          showNotification(`✅ Language Learning Assistant ready!`, 'success');
        },
        onError: (error) => {
          this.hideProgress();
          this.updateStatus('error', 'Error');
          this.updateLoadButton('❌', 'Load Failed - Retry', false);
          showNotification(`❌ Failed to initialize Prompt API`, 'error');
          console.error('Initialization error:', error);
        }
      });

      if (this.currentSession) {
        console.log(`✅ Session created successfully`);
        this.hideProgress();
        this.updateStatus('ready', 'Ready ✓');
        this.updateLoadButton('✓', 'API Ready', true);
        this.showInterface();
        this.updateTokenDisplay();
        showNotification(`✅ Language Learning Assistant ready!`, 'success');
        this.isInitialized = true;
        return true;
      } else {
        console.error(`❌ Failed to create session`);
        this.updateStatus('error', 'Unavailable');
        this.updateLoadButton('❌', 'Not Available', true);
        return false;
      }
    } catch (error) {
      console.error(`💥 Unexpected error during initialization:`, error);
      this.hideProgress();
      this.updateStatus('error', 'Error');
      this.updateLoadButton('❌', 'Load Failed - Retry', false);
      showNotification(`❌ Failed to initialize Prompt API`, 'error');
      return false;
    }
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    console.log('📡 Setting up Prompt API listeners...');

    // Send message button
    document.getElementById('sendPrompt')?.addEventListener('click', () => this.sendMessage());

    // Enter key in input
    document.getElementById('promptInput')?.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.sendMessage();
      }
    });

    // Clear chat button
    document.getElementById('clearPromptChat')?.addEventListener('click', () => this.clearChat());

    // Image upload
    document.getElementById('promptImageUpload')?.addEventListener('change', (e) => this.handleImageUpload(e));

    // Remove image button
    document.getElementById('removeImage')?.addEventListener('click', () => this.removeImage());

    // Sample prompt buttons
    document.querySelectorAll('.sample-btn-prompt').forEach(btn => {
      btn.addEventListener('click', () => {
        const prompt = btn.dataset.prompt;
        if (prompt) {
          document.getElementById('promptInput').value = prompt;
          console.log(`💬 Loaded sample: ${prompt.substring(0, 30)}...`);
        }
      });
    });
  }

  /**
   * Send a message to the AI
   */
  async sendMessage() {
    if (!this.currentSession) {
      showNotification('⚠️ Please initialize the session first', 'warning');
      return;
    }

    const input = document.getElementById('promptInput');
    const sendBtn = document.getElementById('sendPrompt');
    const text = input?.value.trim();

    if (!text) {
      showNotification('⚠️ Please enter a message', 'warning');
      return;
    }

    // Check if there's an attached image
    const imagePreview = document.getElementById('imagePreviewContainer');
    const hasImage = imagePreview && imagePreview.style.display !== 'none';
    const imageFile = hasImage ? this.currentImageFile : null;

    // Add user message to history
    this.addMessage('user', text, imageFile);

    // Clear input
    input.value = '';
    this.removeImage();

    // Disable send button
    sendBtn.disabled = true;
    sendBtn.innerHTML = '<span class="btn-icon">⏳</span>Sending...';

    try {
      if (imageFile) {
        console.log('🖼️ Appending image to session...');
        await this.apiInstance.appendImage(this.currentSession, text, imageFile);
      }

      // Add AI message placeholder
      const aiMessageId = this.addMessage('assistant', '', null, true);

      this.isStreaming = true;
      const promptInput = imageFile ? text : text;  // Always use text after append
      const stream = this.apiInstance.promptStreaming(this.currentSession, promptInput);
      
      let fullResponse = '';
      let chunkCount = 0;
      
      for await (const chunk of stream) {
        if (!this.isStreaming) break;
        
        chunkCount++;
        
        if (chunkCount === 1) {
          console.log(`📥 First chunk received:`, {
            type: typeof chunk,
            length: chunk?.length || 0,
            preview: chunk?.substring(0, 50) || '[empty]'
          });
        }
        
        fullResponse += chunk;
        
        // Update the UI with the current content
        this.updateMessageContent(aiMessageId, fullResponse);
      }

      const historyMessage = this.messageHistory.find(msg => msg.messageId === aiMessageId);
      if (historyMessage) {
        historyMessage.content = fullResponse;
      }

      // Update token display
      this.updateTokenDisplay();

    } catch (error) {
      console.error('💥 Error sending message:', error);
      showNotification('❌ Failed to send message', 'error');
      this.addMessage('assistant', '❌ Sorry, I encountered an error. Please try again.', null);
    } finally {
      // Re-enable send button
      sendBtn.disabled = false;
      sendBtn.innerHTML = '<span class="btn-icon">📤</span>Send';
      this.isStreaming = false;
    }
  }

  /**
   * Add a message to the chat
   */
  addMessage(role, content, imageFile = null, isPlaceholder = false) {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return null;

    const messageId = `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${role}-message`;
    messageDiv.id = messageId;

    const avatar = role === 'user' ? '👤' : '🤖';
    const roleLabel = role === 'user' ? 'You' : 'AI Tutor';

    let imageHtml = '';
    if (imageFile) {
      const imageUrl = URL.createObjectURL(imageFile);
      imageHtml = `<div class="message-image"><img src="${imageUrl}" alt="Uploaded image"></div>`;
    }

    messageDiv.innerHTML = `
      <div class="message-avatar">${avatar}</div>
      <div class="message-content">
        <div class="message-header">
          <span class="message-role">${roleLabel}</span>
          <span class="message-time">${new Date().toLocaleTimeString()}</span>
        </div>
        ${imageHtml}
        <div class="message-text ${isPlaceholder ? 'typing' : ''}">${content || (isPlaceholder ? '...' : '')}</div>
      </div>
    `;

    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    this.messageHistory.push({ role, content, imageFile, messageId });

    return messageId;
  }

  /**
   * Update message content (for streaming)
   */
  updateMessageContent(messageId, content) {
    const messageDiv = document.getElementById(messageId);
    if (!messageDiv) return;

    const textDiv = messageDiv.querySelector('.message-text');
    if (textDiv) {
      textDiv.textContent = content;
      textDiv.classList.remove('typing');
    }

    // Auto-scroll
    const chatMessages = document.getElementById('chatMessages');
    if (chatMessages) {
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }
  }

  /**
   * Handle image upload
   */
  handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Check if it's an image
    if (!file.type.startsWith('image/')) {
      showNotification('⚠️ Please upload an image file', 'warning');
      return;
    }

    // Store the file
    this.currentImageFile = file;

    // Show preview
    const reader = new FileReader();
    reader.onload = (e) => {
      const preview = document.getElementById('imagePreview');
      const container = document.getElementById('imagePreviewContainer');
      
      if (preview && container) {
        preview.src = e.target.result;
        container.style.display = 'block';
      }
    };
    reader.readAsDataURL(file);

    console.log(`🖼️ Image uploaded: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`);
  }

  /**
   * Remove uploaded image
   */
  removeImage() {
    this.currentImageFile = null;
    const container = document.getElementById('imagePreviewContainer');
    const input = document.getElementById('promptImageUpload');
    const preview = document.getElementById('imagePreview');
    
    if (container) container.style.display = 'none';
    if (input) input.value = '';
    if (preview) preview.src = '';
  }

  /**
   * Update token usage display
   */
  updateTokenDisplay() {
    if (!this.currentSession) return;

    const usage = this.apiInstance.getUsage(this.currentSession);
    const display = document.getElementById('tokenUsage');
    
    if (display) {
      display.innerHTML = `
        <span class="token-label">Tokens:</span>
        <span class="token-value">${usage.used} / ${usage.total}</span>
        <span class="token-bar">
          <span class="token-fill" style="width: ${usage.percentage}%"></span>
        </span>
        <span class="token-percentage">${usage.percentage}%</span>
      `;
    }
  }

  /**
   * Clear chat history
   */
  async clearChat() {
    if (!confirm('Clear all chat messages? This will start a new session.')) {
      return;
    }

    // Destroy old session
    if (this.currentSession) {
      this.apiInstance.destroySession(this.currentSession);
    }

    // Clear UI
    const chatMessages = document.getElementById('chatMessages');
    if (chatMessages) {
      chatMessages.innerHTML = '';
    }

    // Clear history
    this.messageHistory = [];
    this.currentImageFile = null;
    this.removeImage();

    // Reinitialize
    await this.initialize();

    console.log('🗑️ Chat cleared, session reset');
  }
}

