document.getElementById('chat-form').addEventListener('submit', function(e) {
    e.preventDefault();
  
    const inputField = document.getElementById('user-input');
    const userInput = inputField.value.trim();
    if (userInput === '') return;
  
    appendMessage(userInput, 'user');
    inputField.value = '';
  
    fetch('chatbot.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'message=' + encodeURIComponent(userInput)
    })
    .then(response => response.text())
    .then(data => {
      appendMessage(data, 'bot');
    })
    .catch(error => {
      appendMessage('Error contacting bot.', 'bot');
      console.error('Error:', error);
    });
  });
  
  function appendMessage(message, sender) {
    const chatBox = document.getElementById('chat-box');
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('chat-message', sender === 'user' ? 'user-message' : 'bot-message');
    messageDiv.textContent = message;
    chatBox.appendChild(messageDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
  }
  