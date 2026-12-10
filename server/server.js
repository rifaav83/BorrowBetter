
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const cookie = require("cookie");
const mongoose = require("mongoose");
const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const User = require("./models/User");

require("dotenv").config();

const itemRoutes = require("./routes/itemRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const testUserRoutes = require("./routes/testUserRoutes");
const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const aiRoutes = require("./routes/aiRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const chatRoutes = require("./routes/chatRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

// Existing API routes
app.use("/api/test-users", testUserRoutes);
app.use("/api/items", itemRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/admin", adminRoutes);

app.get("/", (req, res) => {
  res.send("BorrowBetter backend is running!");
});

app.get("/api/test", (req, res) => {
  res.json({
    success: true,
    message: "BorrowBetter API is working!",
  });
});

// Authenticate Socket.IO connections
io.use(async (socket, next) => {
  try {
    const cookieHeader = socket.handshake.headers.cookie || "";

    const cookies = cookie.parse(cookieHeader);
    const token = cookies.token;

    if (!token) {
      return next(new Error("Authentication required"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      return next(new Error("User not found"));
    }

    if (user.status === "blocked") {
      return next(new Error("Your account is blocked"));
    }

    socket.userId = user._id.toString();

    next();
  } catch (error) {
    next(new Error("Invalid or expired authentication"));
  }
});

// Socket.IO connection
io.on("connection", (socket) => {
  console.log("Authenticated client connected:", socket.userId);

  // Join the authenticated user's private room
  socket.join(`user:${socket.userId}`);

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.userId);
  });
});

// Make Socket.IO available to API routes
app.set("io", io);

async function startServer() {
  try {
    if (!MONGODB_URI) {
      throw new Error("MONGODB_URI is missing from the .env file");
    }

    await mongoose.connect(MONGODB_URI);

    console.log("MongoDB connected successfully!");

    server.listen(PORT, () => {
      console.log(`BorrowBetter server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();
