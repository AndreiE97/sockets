// Connect to WebSocket server
// For Render.com, use your Render service URL
// For local development, it will connect to localhost
const socket = io();

const canvas = document.getElementById('interactiveCanvas');
const ctx = canvas.getContext('2d');
const connectionStatus = document.getElementById('connectionStatus');
const userInfo = document.getElementById('userInfo');
const chatMessages = document.getElementById('chatMessages');
const messageInput = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const usersList = document.getElementById('usersList');

// Set canvas size
function resizeCanvas() {
    const container = canvas.parentElement;
    const maxWidth = container.clientWidth - 40;
    const maxHeight = window.innerHeight - 300;
    canvas.width = Math.min(maxWidth, 800);
    canvas.height = Math.min(maxHeight, 600);
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Store user data
let currentUser = null;
let otherUsers = new Map();
let cursors = new Map();

// Connection status
socket.on('connect', () => {
    connectionStatus.textContent = '🟢 Connected';
    connectionStatus.className = 'status-indicator connected';
});

socket.on('disconnect', () => {
    connectionStatus.textContent = '🔴 Disconnected';
    connectionStatus.className = 'status-indicator disconnected';
});

// Welcome message with user info
socket.on('welcome', (data) => {
    currentUser = {
        id: data.userId,
        color: data.color
    };
    userInfo.textContent = `You are: ${data.userId}`;
    addSystemMessage(`Welcome! You are ${data.userId}. ${data.totalUsers} user(s) online.`);
    updateUsersList();
});

// User joined
socket.on('userJoined', (data) => {
    addSystemMessage(`${data.userId} joined the room. ${data.totalUsers} user(s) online.`);
    updateUsersList();
});

// User left
socket.on('userLeft', (data) => {
    addSystemMessage(`${data.userId} left the room. ${data.totalUsers} user(s) online.`);
    cursors.delete(data.userId);
    otherUsers.delete(data.userId);
    updateUsersList();
    redrawCanvas();
});

// Mouse movement from other users
socket.on('mouseMove', (data) => {
    cursors.set(data.userId, {
        x: data.x,
        y: data.y,
        color: data.color
    });
    if (!otherUsers.has(data.userId)) {
        otherUsers.set(data.userId, { color: data.color });
        updateUsersList();
    }
    redrawCanvas();
});

// Click events
socket.on('click', (data) => {
    // Draw click effect
    drawClickEffect(data.x, data.y, data.color);
    
    // Also update cursor position
    cursors.set(data.userId, {
        x: data.x,
        y: data.y,
        color: data.color
    });
    if (!otherUsers.has(data.userId)) {
        otherUsers.set(data.userId, { color: data.color });
        updateUsersList();
    }
});

// Chat messages
socket.on('message', (data) => {
    addChatMessage(data.userId, data.message, data.color, data.timestamp);
});

// Canvas mouse tracking
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Send mouse position to server
    socket.emit('mouseMove', { x, y });
    
    // Draw local cursor
    redrawCanvas();
    drawLocalCursor(x, y);
});

// Canvas click
canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    socket.emit('click', { x, y });
    drawClickEffect(x, y, currentUser?.color || '#667eea');
});

// Send message
function sendMessage() {
    const message = messageInput.value.trim();
    if (message && currentUser) {
        socket.emit('message', { message });
        messageInput.value = '';
    }
}

sendButton.addEventListener('click', sendMessage);
messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

// Drawing functions
function redrawCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw grid background
    drawGrid();
    
    // Draw other users' cursors
    cursors.forEach((cursor, userId) => {
        if (userId !== currentUser?.id) {
            drawCursor(cursor.x, cursor.y, cursor.color, userId);
        }
    });
}

function drawGrid() {
    ctx.strokeStyle = '#f0f0f0';
    ctx.lineWidth = 1;
    const gridSize = 50;
    
    for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    
    for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}

function drawLocalCursor(x, y) {
    if (currentUser) {
        drawCursor(x, y, currentUser.color, 'You');
    }
}

function drawCursor(x, y, color, label) {
    // Draw cursor circle
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw border
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Draw label
    ctx.fillStyle = color;
    ctx.font = '12px sans-serif';
    ctx.fillText(label, x + 12, y - 8);
}

function drawClickEffect(x, y, color) {
    // Create a temporary canvas element for the effect
    const effect = document.createElement('div');
    effect.className = 'click-effect';
    effect.style.left = `${canvas.getBoundingClientRect().left + x}px`;
    effect.style.top = `${canvas.getBoundingClientRect().top + y}px`;
    effect.style.backgroundColor = color;
    effect.style.position = 'fixed';
    document.body.appendChild(effect);
    
    setTimeout(() => {
        effect.remove();
    }, 600);
}

// Chat functions
function addChatMessage(userId, message, color, timestamp) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'chat-message';
    
    const time = new Date(timestamp).toLocaleTimeString();
    const isCurrentUser = userId === currentUser?.id;
    
    messageDiv.innerHTML = `
        <div class="chat-message-header">
            <span style="color: ${color}">●</span>
            <span>${isCurrentUser ? 'You' : userId}</span>
            <span class="chat-message-time">${time}</span>
        </div>
        <div class="chat-message-text">${escapeHtml(message)}</div>
    `;
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function addSystemMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'system-message';
    messageDiv.textContent = message;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function updateUsersList() {
    usersList.innerHTML = '';
    
    if (currentUser) {
        const currentUserDiv = document.createElement('div');
        currentUserDiv.className = 'user-item';
        currentUserDiv.innerHTML = `
            <div class="user-color" style="background-color: ${currentUser.color}"></div>
            <span><strong>${currentUser.id} (You)</strong></span>
        `;
        usersList.appendChild(currentUserDiv);
    }
    
    otherUsers.forEach((user, userId) => {
        const userDiv = document.createElement('div');
        userDiv.className = 'user-item';
        userDiv.innerHTML = `
            <div class="user-color" style="background-color: ${user.color}"></div>
            <span>${userId}</span>
        `;
        usersList.appendChild(userDiv);
    });
    
    if (otherUsers.size === 0 && currentUser) {
        const noUsers = document.createElement('p');
        noUsers.className = 'no-users';
        noUsers.textContent = 'No other users online';
        usersList.appendChild(noUsers);
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initial canvas draw
redrawCanvas();

