require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");

// Connect to database
connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

// Middleware
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Helper: set UTF-8 charset for text files (fixes Vietnamese input/display)
const staticOptions = {
  setHeaders(res, filePath) {
    if (filePath.endsWith(".html")) {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
    } else if (filePath.endsWith(".css")) {
      res.setHeader("Content-Type", "text/css; charset=utf-8");
    } else if (filePath.endsWith(".js")) {
      res.setHeader("Content-Type", "application/javascript; charset=utf-8");
    }
  },
};

// Static files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Serve Web Admin
app.use(
  "/admin",
  express.static(path.join(__dirname, "..", "web-admin"), staticOptions),
);

// Serve Mobile Web
app.use(
  "/",
  express.static(path.join(__dirname, "..", "mobile-web"), staticOptions),
);

// API Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/facilities", require("./routes/facilityRoutes"));
app.use("/api/pitches", require("./routes/pitchRoutes"));
app.use("/api/bookings", require("./routes/bookingRoutes"));
app.use("/api/match-requests", require("./routes/matchRequestRoutes"));
app.use("/api/messages", require("./routes/messageRoutes"));
app.use("/api/dashboard", require("./routes/dashboardRoutes"));

// Socket.IO for real-time chat
const onlineUsers = new Map();

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("join", (userId) => {
    onlineUsers.set(userId, socket.id);
    console.log(`User ${userId} joined`);
  });

  socket.on("sendMessage", (data) => {
    const { receiver_id, room_id, content, sender } = data;

    if (room_id) {
      // Group chat
      socket.to(room_id).emit("newMessage", {
        sender,
        content,
        room_id,
        createdAt: new Date(),
      });
    } else if (receiver_id) {
      // 1-1 chat
      const receiverSocket = onlineUsers.get(receiver_id);
      if (receiverSocket) {
        io.to(receiverSocket).emit("newMessage", {
          sender,
          content,
          createdAt: new Date(),
        });
      }
    }
  });

  socket.on("joinRoom", (roomId) => {
    socket.join(roomId);
  });

  socket.on("disconnect", () => {
    for (const [userId, socketId] of onlineUsers.entries()) {
      if (socketId === socket.id) {
        onlineUsers.delete(userId);
        break;
      }
    }
    console.log("User disconnected:", socket.id);
  });
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "SportBooker API is running" });
});

const PORT = process.env.PORT || 5000;
server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(
      `Port ${PORT} is already in use. Try stopping the process using that port or set PORT to a different number.`,
    );
    process.exit(1);
  }
  console.error("Server error:", error);
  process.exit(1);
});

server.listen(PORT, () => {
  console.log(`🚀 SportBooker server running on port ${PORT}`);
  console.log(`📱 Mobile Web: http://localhost:${PORT}`);
  console.log(`🖥️  Web Admin: http://localhost:${PORT}/admin`);
  console.log(`📡 API: http://localhost:${PORT}/api`);
});
