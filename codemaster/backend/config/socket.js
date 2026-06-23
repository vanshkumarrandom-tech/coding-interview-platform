// config/socket.js — Real-time contest updates via Socket.io
module.exports = (io) => {
  const contestRooms = new Map(); // contestId -> Set of socketIds

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Join a contest room
    socket.on('join_contest', ({ contestId, userId }) => {
      const room = `contest_${contestId}`;
      socket.join(room);
      if (!contestRooms.has(contestId)) contestRooms.set(contestId, new Set());
      contestRooms.get(contestId).add(socket.id);

      // Notify room of new participant
      io.to(room).emit('participant_joined', {
        userId,
        count: contestRooms.get(contestId).size,
      });
      console.log(`👤 User ${userId} joined contest ${contestId}`);
    });

    // Leave contest room
    socket.on('leave_contest', ({ contestId }) => {
      const room = `contest_${contestId}`;
      socket.leave(room);
      if (contestRooms.has(contestId)) {
        contestRooms.get(contestId).delete(socket.id);
      }
    });

    // Broadcast submission result to contest room
    socket.on('submission_result', ({ contestId, userId, problemId, status, score }) => {
      const room = `contest_${contestId}`;
      io.to(room).emit('scoreboard_update', {
        userId,
        problemId,
        status,
        score,
        timestamp: new Date().toISOString(),
      });
    });

    // Leaderboard position change
    socket.on('leaderboard_change', (data) => {
      io.to(`contest_${data.contestId}`).emit('leaderboard_update', data);
    });

    // Contest timer sync (server broadcasts every 30s)
    socket.on('request_timer', ({ contestId, endTime }) => {
      socket.emit('timer_sync', {
        contestId,
        endTime,
        serverTime: Date.now(),
      });
    });

    socket.on('disconnect', () => {
      // Clean up all rooms this socket was in
      for (const [contestId, sockets] of contestRooms.entries()) {
        sockets.delete(socket.id);
      }
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });
};
