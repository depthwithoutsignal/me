const path = require('path');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;
const MAX_NICKNAME = 24;
const MAX_MESSAGE = 1000;
const MIN_MESSAGE_GAP_MS = 250;

app.use(express.static(path.join(__dirname, 'public')));
app.get('/health', (_req, res) => res.send('ok'));

function clean(value, max) {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, max);
}

function onlineUsers() {
  return Array.from(io.sockets.sockets.values())
    .filter((socket) => socket.data.nickname)
    .map((socket) => socket.data.nickname);
}

function broadcastUsers() {
  io.emit('users', onlineUsers());
}

io.on('connection', (socket) => {
  socket.on('join', (rawNickname, ack) => {
    if (socket.data.nickname) {
      if (typeof ack === 'function') ack({ ok: true });
      return;
    }

    const nickname = clean(rawNickname, MAX_NICKNAME);
    if (!nickname) {
      if (typeof ack === 'function') {
        ack({ ok: false, error: 'Please enter a nickname.' });
      }
      return;
    }

    socket.data.nickname = nickname;
    if (typeof ack === 'function') ack({ ok: true });

    io.emit('system', `${nickname} joined the chat`);
    broadcastUsers();
  });

  socket.on('chat message', (rawText) => {
    if (!socket.data.nickname) return;

    const now = Date.now();
    if (now - (socket.data.lastMessageAt || 0) < MIN_MESSAGE_GAP_MS) return;
    socket.data.lastMessageAt = now;

    const text = clean(rawText, MAX_MESSAGE);
    if (!text) return;

    io.emit('chat message', {
      nickname: socket.data.nickname,
      text,
      at: now,
    });
  });

  socket.on('typing', (isTyping) => {
    if (!socket.data.nickname) return;
    socket.broadcast.emit('typing', {
      nickname: socket.data.nickname,
      isTyping: Boolean(isTyping),
    });
  });

  socket.on('disconnect', () => {
    const nickname = socket.data.nickname;
    if (!nickname) return;

    socket.broadcast.emit('typing', { nickname, isTyping: false });
    io.emit('system', `${nickname} left the chat`);
    broadcastUsers();
  });
});

server.listen(PORT, () => {
  console.log(`Chatroom running on http://localhost:${PORT}`);
});
