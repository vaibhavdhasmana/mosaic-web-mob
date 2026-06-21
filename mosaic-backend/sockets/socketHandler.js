/**
 * Initializes Socket.IO event handlers.
 * Web app clients join a "room" per eventId so multiple events
 * can run on the same server without crossing wires.
 */
function initSocket(io) {
  io.on('connection', (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    socket.on('join-event', (eventId) => {
      socket.join(eventId);
      console.log(`Client ${socket.id} joined event room: ${eventId}`);
    });

    socket.on('disconnect', () => {
      console.log(`❌ Client disconnected: ${socket.id}`);
    });
  });
}

/**
 * Call this from the guest route after a cell is finalized,
 * to broadcast the new tile to every web client watching this event.
 */
function emitTilePlaced(io, eventId, payload) {
  io.to(eventId).emit('tile-placed', payload);
}

module.exports = { initSocket, emitTilePlaced };
