(function() {
  'use strict';

  // Default configuration
  const defaultConfig = {
    theme: 'light',
    position: 'bottom-right',
    primaryColor: '#3b82f6',
    apiEndpoint: window.location.origin + '/api/chat'
  };

  // Merge user config with defaults
  const config = Object.assign({}, defaultConfig, window.chatbotConfig || {});

  if (!config.apiKey) {
    console.error('ChatBot Widget: No API key provided');
    return;
  }

  // Generate unique session ID
  const sessionId = 'session_' + Math.random().toString(36).substr(2, 9);

  // Create widget HTML
  function createWidget() {
    const widgetHTML = `
      <div id="chatbot-widget" style="
        position: fixed;
        ${getPositionStyles(config.position)}
        z-index: 10000;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
      ">
        <!-- Chat Window -->
        <div id="chat-window" style="
          width: 320px;
          max-height: 400px;
          background: white;
          border-radius: 12px;
          box-shadow: 0 4px 24px rgba(0,0,0,0.15);
          margin-bottom: 16px;
          display: none;
          flex-direction: column;
          overflow: hidden;
        ">
          <!-- Header -->
          <div style="
            background: ${config.primaryColor};
            color: white;
            padding: 16px;
            display: flex;
            align-items: center;
            justify-content: space-between;
          ">
            <div style="display: flex; align-items: center; gap: 8px;">
              <div style="
                width: 24px;
                height: 24px;
                background: rgba(255,255,255,0.2);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 12px;
              ">🤖</div>
              <span style="font-weight: 500; font-size: 14px;">Support Assistant</span>
            </div>
            <button id="close-chat" style="
              background: none;
              border: none;
              color: white;
              cursor: pointer;
              font-size: 18px;
              opacity: 0.8;
              transition: opacity 0.2s;
            " onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.8'">×</button>
          </div>
          
          <!-- Messages -->
          <div id="messages" style="
            flex: 1;
            padding: 16px;
            max-height: 280px;
            overflow-y: auto;
            background: #f9fafb;
          ">
            <div style="
              display: flex;
              align-items: flex-start;
              gap: 8px;
              margin-bottom: 12px;
            ">
              <div style="
                width: 24px;
                height: 24px;
                background: ${config.primaryColor};
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 12px;
                color: white;
                flex-shrink: 0;
              ">🤖</div>
              <div style="
                background: white;
                padding: 8px 12px;
                border-radius: 8px;
                font-size: 14px;
                color: #374151;
                box-shadow: 0 1px 2px rgba(0,0,0,0.05);
              ">Hi! How can I help you today?</div>
            </div>
          </div>
          
          <!-- Input -->
          <div style="
            padding: 16px;
            background: white;
            border-top: 1px solid #e5e7eb;
            display: flex;
            gap: 8px;
          ">
            <input id="message-input" type="text" placeholder="Type your message..." style="
              flex: 1;
              padding: 8px 12px;
              border: 1px solid #d1d5db;
              border-radius: 6px;
              font-size: 14px;
              outline: none;
              transition: border-color 0.2s;
            " />
            <button id="send-message" style="
              background: ${config.primaryColor};
              color: white;
              border: none;
              padding: 8px 12px;
              border-radius: 6px;
              cursor: pointer;
              font-size: 14px;
              transition: background-color 0.2s;
            ">Send</button>
          </div>
        </div>
        
        <!-- Toggle Button -->
        <button id="chat-toggle" style="
          width: 56px;
          height: 56px;
          background: ${config.primaryColor};
          color: white;
          border: none;
          border-radius: 50%;
          cursor: pointer;
          font-size: 20px;
          box-shadow: 0 4px 16px rgba(0,0,0,0.15);
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        " onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">💬</button>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', widgetHTML);
  }

  function getPositionStyles(position) {
    switch (position) {
      case 'bottom-left':
        return 'bottom: 24px; left: 24px;';
      case 'bottom-right':
      default:
        return 'bottom: 24px; right: 24px;';
      case 'top-left':
        return 'top: 24px; left: 24px;';
      case 'top-right':
        return 'top: 24px; right: 24px;';
    }
  }

  function addMessage(content, isUser = false) {
    const messagesContainer = document.getElementById('messages');
    if (!messagesContainer) return;

    const messageHTML = isUser ? `
      <div style="
        display: flex;
        justify-content: flex-end;
        margin-bottom: 12px;
      ">
        <div style="
          background: ${config.primaryColor};
          color: white;
          padding: 8px 12px;
          border-radius: 8px;
          font-size: 14px;
          max-width: 80%;
        ">${content}</div>
      </div>
    ` : `
      <div style="
        display: flex;
        align-items: flex-start;
        gap: 8px;
        margin-bottom: 12px;
      ">
        <div style="
          width: 24px;
          height: 24px;
          background: ${config.primaryColor};
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          color: white;
          flex-shrink: 0;
        ">🤖</div>
        <div style="
          background: white;
          padding: 8px 12px;
          border-radius: 8px;
          font-size: 14px;
          color: #374151;
          box-shadow: 0 1px 2px rgba(0,0,0,0.05);
          max-width: 80%;
        ">${content}</div>
      </div>
    `;

    messagesContainer.insertAdjacentHTML('beforeend', messageHTML);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function showTypingIndicator() {
    const messagesContainer = document.getElementById('messages');
    if (!messagesContainer) return;

    const typingHTML = `
      <div id="typing-indicator" style="
        display: flex;
        align-items: flex-start;
        gap: 8px;
        margin-bottom: 12px;
      ">
        <div style="
          width: 24px;
          height: 24px;
          background: ${config.primaryColor};
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          color: white;
          flex-shrink: 0;
        ">🤖</div>
        <div style="
          background: white;
          padding: 8px 12px;
          border-radius: 8px;
          font-size: 14px;
          color: #374151;
          box-shadow: 0 1px 2px rgba(0,0,0,0.05);
          display: flex;
          gap: 4px;
          align-items: center;
        ">
          <div style="
            width: 6px;
            height: 6px;
            background: #9ca3af;
            border-radius: 50%;
            animation: typing 1.4s infinite ease-in-out;
          "></div>
          <div style="
            width: 6px;
            height: 6px;
            background: #9ca3af;
            border-radius: 50%;
            animation: typing 1.4s infinite ease-in-out 0.2s;
          "></div>
          <div style="
            width: 6px;
            height: 6px;
            background: #9ca3af;
            border-radius: 50%;
            animation: typing 1.4s infinite ease-in-out 0.4s;
          "></div>
        </div>
      </div>
    `;

    // Add animation styles
    if (!document.getElementById('typing-animation-styles')) {
      const styles = document.createElement('style');
      styles.id = 'typing-animation-styles';
      styles.textContent = `
        @keyframes typing {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
          30% { transform: translateY(-10px); opacity: 1; }
        }
      `;
      document.head.appendChild(styles);
    }

    messagesContainer.insertAdjacentHTML('beforeend', typingHTML);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function hideTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) {
      indicator.remove();
    }
  }

  async function sendMessage(message) {
    try {
      showTypingIndicator();

      const response = await fetch(config.apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          apiKey: config.apiKey,
          message: message,
          sessionId: sessionId
        })
      });

      hideTypingIndicator();

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      const data = await response.json();
      addMessage(data.response || "I'm sorry, I couldn't generate a response.");
    } catch (error) {
      hideTypingIndicator();
      console.error('Chat error:', error);
      addMessage("I'm sorry, I'm having trouble connecting right now. Please try again later.");
    }
  }

  function setupEventListeners() {
    const chatToggle = document.getElementById('chat-toggle');
    const chatWindow = document.getElementById('chat-window');
    const closeChat = document.getElementById('close-chat');
    const messageInput = document.getElementById('message-input');
    const sendButton = document.getElementById('send-message');

    chatToggle.addEventListener('click', () => {
      const isVisible = chatWindow.style.display === 'flex';
      chatWindow.style.display = isVisible ? 'none' : 'flex';
      chatToggle.textContent = isVisible ? '💬' : '✕';
    });

    closeChat.addEventListener('click', () => {
      chatWindow.style.display = 'none';
      chatToggle.textContent = '💬';
    });

    function handleSendMessage() {
      const message = messageInput.value.trim();
      if (!message) return;

      addMessage(message, true);
      messageInput.value = '';
      sendMessage(message);
    }

    sendButton.addEventListener('click', handleSendMessage);

    messageInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSendMessage();
      }
    });

    // Focus input when chat opens
    const originalToggleClick = chatToggle.onclick;
    chatToggle.addEventListener('click', () => {
      setTimeout(() => {
        if (chatWindow.style.display === 'flex') {
          messageInput.focus();
        }
      }, 100);
    });
  }

  // Initialize widget when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      createWidget();
      setupEventListeners();
    });
  } else {
    createWidget();
    setupEventListeners();
  }
})();
