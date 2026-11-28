const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

// Ticket locks: ticketId -> agent details
const ticketLocks = new Map();

io.on('connection', (socket) => {
  console.log('Agent connected:', socket.id);

  socket.on('join_dashboard', (agentName) => {
    socket.agentName = agentName;
    socket.join('dashboard');

    socket.emit('current_locks', Object.fromEntries(ticketLocks));
  });

  socket.on('lock_ticket', (ticketId) => {
    const existingLock = ticketLocks.get(ticketId);

    if (existingLock) {
      socket.emit('lock_rejected', {
        ticketId,
        message: `Ticket locked by ${existingLock.agentName}`,
      });
      return;
    }

    const lock = {
      agentName: socket.agentName || 'Unknown Agent',
      socketId: socket.id,
    };

    ticketLocks.set(ticketId, lock);

    io.to('dashboard').emit('ticket_locked', {
      ticketId,
      agentName: lock.agentName,
    });
  });

  socket.on('unlock_ticket', (ticketId) => {
    const lock = ticketLocks.get(ticketId);

    if (!lock || lock.socketId !== socket.id) return;

    ticketLocks.delete(ticketId);

    io.to('dashboard').emit('ticket_unlocked', { ticketId });
  });

  socket.on('disconnect', () => {
    for (const [ticketId, lock] of ticketLocks.entries()) {
      if (lock.socketId === socket.id) {
        ticketLocks.delete(ticketId);
        io.to('dashboard').emit('ticket_unlocked', { ticketId });
      }
    }

    console.log('Agent disconnected:', socket.id);
  });
});

app.get('/', (req, res) => {
  res.send('RapidDispatch Server Running!');
});

server.listen(5000, () => {
  console.log('Server running on http://localhost:5000');
});