// PacifiChetChat - Client Application
class PacifiChetChat {
    constructor() {
        this.socket = null;
        this.username = localStorage.getItem('username') || 'Anonymous User';
        this.isTyping = false;
        this.typingTimeout = null;
        
        this.initializeElements();
        this.initializeSocket();
        this.bindEvents();
        this.updateUsername();
    }

    initializeElements() {
        // Core elements
        this.messageInput = document.getElementById('message-input');
        this.sendBtn = document.getElementById('send-btn');
        this.chatMessages = document.getElementById('chat-messages');
        this.typingIndicator = document.getElementById('typing-indicator');
        this.onlineCount = document.getElementById('online-count');
        this.roomStatus = document.getElementById('room-status');
        this.charCount = document.getElementById('char-count');
        
        // Modal elements
        this.nameModal = document.getElementById('name-modal');
        this.newUsername = document.getElementById('new-username');
        this.saveNameBtn = document.getElementById('save-name-btn');
        this.cancelNameBtn = document.getElementById('cancel-name-btn');
        this.changeNameBtn = document.getElementById('change-name-btn');
        this.usernameDisplay = document.getElementById('username');
        
        // Emoji elements
        this.emojiBtn = document.getElementById('emoji-btn');
        this.emojiPicker = document.getElementById('emoji-picker');
        
        // Theme toggle
        this.themeToggle = document.getElementById('theme-toggle');
    }

    initializeSocket() {
        this.socket = io();
        
        this.socket.on('connect', () => {
            this.roomStatus.textContent = 'Connected';
            this.roomStatus.className = 'text-ocean-100 text-sm';
            this.sendBtn.disabled = false;
        });

        this.socket.on('disconnect', () => {
            this.roomStatus.textContent = 'Disconnected';
            this.roomStatus.className = 'text-red-400 text-sm';
            this.sendBtn.disabled = true;
        });

        this.socket.on('userCount', (count) => {
            this.onlineCount.textContent = count;
        });

        this.socket.on('message', (data) => {
            this.addMessage(data);
        });

        this.socket.on('userJoined', (data) => {
            this.addSystemMessage(`${data.username} joined the chat`, 'join');
        });

        this.socket.on('userLeft', (data) => {
            this.addSystemMessage(`${data.username} left the chat`, 'leave');
        });

        this.socket.on('typing', (data) => {
            if (data.username !== this.username) {
                this.showTypingIndicator(data.username);
            }
        });

        this.socket.on('stopTyping', (data) => {
            if (data.username !== this.username) {
                this.hideTypingIndicator();
            }
        });
    }

    bindEvents() {
        // Send message events
        this.sendBtn.addEventListener('click', () => this.sendMessage());
        this.messageInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // Character count
        this.messageInput.addEventListener('input', () => {
            const length = this.messageInput.value.length;
            this.charCount.textContent = `${length}/500`;
            this.sendBtn.disabled = length === 0;
        });

        // Name change events
        this.changeNameBtn.addEventListener('click', () => this.showNameModal());
        this.saveNameBtn.addEventListener('click', () => this.saveUsername());
        this.cancelNameBtn.addEventListener('click', () => this.hideNameModal());
        this.newUsername.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.saveUsername();
            }
        });

        // Emoji picker
        this.emojiBtn.addEventListener('click', (e) => this.toggleEmojiPicker(e));
        document.addEventListener('click', (e) => {
            if (!this.emojiPicker.contains(e.target) && !this.emojiBtn.contains(e.target)) {
                this.hideEmojiPicker();
            }
        });

        // Emoji selection
        this.emojiPicker.addEventListener('click', (e) => {
            if (e.target.classList.contains('emoji-btn')) {
                const emoji = e.target.dataset.emoji;
                this.insertEmoji(emoji);
            }
        });

        // Theme toggle
        this.themeToggle.addEventListener('click', () => this.toggleTheme());

        // Typing events
        this.messageInput.addEventListener('input', () => {
            if (!this.isTyping) {
                this.isTyping = true;
                this.socket.emit('typing', { username: this.username });
            }
            
            clearTimeout(this.typingTimeout);
            this.typingTimeout = setTimeout(() => {
                this.isTyping = false;
                this.socket.emit('stopTyping', { username: this.username });
            }, 1000);
        });
    }

    sendMessage() {
        const message = this.messageInput.value.trim();
        if (message && this.socket.connected) {
            const messageData = {
                username: this.username,
                message: message,
                timestamp: new Date().toISOString()
            };

            this.socket.emit('message', messageData);
            this.messageInput.value = '';
            this.charCount.textContent = '0/500';
            this.sendBtn.disabled = true;
            
            // Stop typing indicator
            this.isTyping = false;
            this.socket.emit('stopTyping', { username: this.username });
        }
    }

    addMessage(data) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'mb-4';
        
        const isOwnMessage = data.username === this.username;
        const messageClass = isOwnMessage ? 'sent' : 'received';
        
        messageDiv.innerHTML = `
            <div class="flex ${isOwnMessage ? 'justify-end' : 'justify-start'}">
                <div class="chat-bubble ${messageClass}">
                    ${!isOwnMessage ? `<div class="text-xs text-gray-500 mb-1 font-medium">${this.escapeHtml(data.username)}</div>` : ''}
                    <div class="text-sm">${this.escapeHtml(data.message)}</div>
                    <div class="text-xs ${isOwnMessage ? 'text-ocean-100' : 'text-gray-400'} mt-1">
                        ${this.formatTime(data.timestamp)}
                    </div>
                </div>
            </div>
        `;
        
        this.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }

    addSystemMessage(message, type = 'info') {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'mb-3 text-center';
        
        const bgColor = type === 'join' ? 'bg-green-100' : type === 'leave' ? 'bg-red-100' : 'bg-gray-100';
        const textColor = type === 'join' ? 'text-green-700' : type === 'leave' ? 'text-red-700' : 'text-gray-600';
        
        messageDiv.innerHTML = `
            <span class="inline-block px-3 py-1 rounded-full text-xs font-medium ${bgColor} ${textColor}">
                ${this.escapeHtml(message)}
            </span>
        `;
        
        this.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }

    showTypingIndicator(username) {
        this.typingIndicator.querySelector('span').textContent = `${username} is typing...`;
        this.typingIndicator.classList.remove('hidden');
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        this.typingIndicator.classList.add('hidden');
    }

    showNameModal() {
        this.nameModal.classList.remove('hidden');
        this.nameModal.classList.add('flex');
        this.newUsername.value = this.username;
        this.newUsername.focus();
        this.newUsername.select();
    }

    hideNameModal() {
        this.nameModal.classList.add('hidden');
        this.nameModal.classList.remove('flex');
    }

    saveUsername() {
        const newUsername = this.newUsername.value.trim();
        if (newUsername && newUsername !== this.username) {
            this.username = newUsername;
            localStorage.setItem('username', this.username);
            this.updateUsername();
            this.hideNameModal();
            
            // Notify server about username change
            this.socket.emit('usernameChange', { 
                oldUsername: this.username, 
                newUsername: this.username 
            });
        }
    }

    updateUsername() {
        this.usernameDisplay.textContent = this.username;
    }

    toggleEmojiPicker(event) {
        if (this.emojiPicker.classList.contains('hidden')) {
            this.showEmojiPicker(event);
        } else {
            this.hideEmojiPicker();
        }
    }

    showEmojiPicker(event) {
        this.emojiPicker.classList.remove('hidden');
        const rect = event.target.getBoundingClientRect();
        this.emojiPicker.style.top = `${rect.bottom + 5}px`;
        this.emojiPicker.style.left = `${rect.left}px`;
    }

    hideEmojiPicker() {
        this.emojiPicker.classList.add('hidden');
    }

    insertEmoji(emoji) {
        const cursorPos = this.messageInput.selectionStart;
        const textBefore = this.messageInput.value.substring(0, cursorPos);
        const textAfter = this.messageInput.value.substring(cursorPos);
        
        this.messageInput.value = textBefore + emoji + textAfter;
        this.messageInput.focus();
        this.messageInput.setSelectionRange(cursorPos + emoji.length, cursorPos + emoji.length);
        
        // Trigger input event for character count
        this.messageInput.dispatchEvent(new Event('input'));
    }

    toggleTheme() {
        const isDark = document.body.classList.contains('dark');
        if (isDark) {
            document.body.classList.remove('dark');
            this.themeToggle.innerHTML = '<i class="fas fa-moon text-ocean-600"></i>';
            localStorage.setItem('theme', 'light');
        } else {
            document.body.classList.add('dark');
            this.themeToggle.innerHTML = '<i class="fas fa-sun text-yellow-500"></i>';
            localStorage.setItem('theme', 'dark');
        }
    }

    scrollToBottom() {
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    formatTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diffInHours = (now - date) / (1000 * 60 * 60);
        
        if (diffInHours < 1) {
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        } else if (diffInHours < 24) {
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        } else {
            return date.toLocaleDateString();
        }
    }
}

// Initialize the chat application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PacifiChetChat();
});

// Add some fun ocean-themed welcome messages
const welcomeMessages = [
    "🌊 Welcome to the ocean of conversations!",
    "🐠 Dive deep into meaningful discussions",
    "🏖️ Make new friends in our chat community",
    "☀️ Share your thoughts and ideas freely",
    "🌙 Connect with people from around the world"
];

// Show a random welcome message every few minutes
setInterval(() => {
    if (Math.random() < 0.1) { // 10% chance every interval
        const randomMessage = welcomeMessages[Math.floor(Math.random() * welcomeMessages.length)];
        const chatMessages = document.getElementById('chat-messages');
        if (chatMessages) {
            const messageDiv = document.createElement('div');
            messageDiv.className = 'mb-2 text-center';
            messageDiv.innerHTML = `
                <span class="text-xs text-ocean-500 italic">${randomMessage}</span>
            `;
            chatMessages.appendChild(messageDiv);
        }
    }
}, 300000); // Every 5 minutes
