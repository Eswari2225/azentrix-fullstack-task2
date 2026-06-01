/**
 * initSocket - Initialise Socket.IO event listeners
 * @param {import('socket.io').Server} io
 */
const initSocket = (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Client joins the shared board room
    socket.on('join:board', () => {
      socket.join('board');
      console.log(`📋 Socket ${socket.id} joined room: board`);
    });

    socket.on('disconnect', () => {
      console.log(`❌ Socket disconnected: ${socket.id}`);
    });
  });
};

/**
 * emitToBoard - Helper to emit an event to all clients in the 'board' room
 * @param {import('socket.io').Server} io
 * @param {string} event
 * @param {*} data
 */
const emitToBoard = (io, event, data) => {
  if (io) {
    io.to('board').emit(event, data);
  }
};

module.exports = { initSocket, emitToBoard };
