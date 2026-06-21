require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const path = require("path");
const { Server } = require("socket.io");

const connectDB = require("./config/db");
const { initSocket } = require("./sockets/socketHandler");

const eventRoutes = require("./routes/eventRoutes");
const guestRoutes = require("./routes/guestRoutes");

const app = express();
const server = http.createServer(app);

// Socket.IO setup - allow all origins for now (lock down in production)
const io = new Server(server, {
  cors: { origin: "*" },
});

// Make io available inside route handlers via req.app.get('io')
app.set("io", io);
console.log("process.env.LOCAL_UPLOAD_DIR", process.env.LOCAL_UPLOAD_DIR);
// Middleware
app.use(cors());
app.use(express.json());

// Serve locally-stored images statically (only relevant when STORAGE_DRIVER=local)
app.use(
  `/${process.env.LOCAL_UPLOAD_DIR || "uploads"}`,
  express.static(
    path.join(__dirname, process.env.LOCAL_UPLOAD_DIR || "uploads"),
  ),
);

// Routes
app.use("/api/events", eventRoutes);
app.use("/api/guests", guestRoutes);

app.get("/", (req, res) => {
  res.json({ status: "Mosaic Wall backend is running" });
});

// Socket.IO handlers
initSocket(io);

// Start server after DB connects
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
});
