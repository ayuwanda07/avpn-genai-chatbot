const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const sendButton = form.querySelector('button[type="submit"]');

// Store the complete conversation history to maintain context
const conversationHistory = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to history and display in chat
  conversationHistory.push({ role: 'user', text: userMessage });
  appendMessage('user', userMessage);
  
  input.value = '';
  input.disabled = true;
  if (sendButton) sendButton.disabled = true;

  // Show thinking indicator
  const loadingMsg = appendMessage('bot', 'Buddy is thinking... 🌴');
  loadingMsg.classList.add('loading');

  try {
    const response = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ conversation: conversationHistory }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Server error (${response.status})`);
    }

    const data = await response.json();
    const botReply = data.result;

    // Remove loading placeholder and render actual response
    loadingMsg.remove();
    appendMessage('bot', botReply);

    // Save bot response to conversation history so future turns retain context
    conversationHistory.push({ role: 'model', text: botReply });
  } catch (error) {
    console.error('Chat error:', error);
    loadingMsg.remove();
    appendMessage('bot', `⚠️ Maaf, terjadi kesalahan: ${error.message}`);
  } finally {
    input.disabled = false;
    if (sendButton) sendButton.disabled = false;
    input.focus();
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

