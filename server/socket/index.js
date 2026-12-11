const cookie = require("cookie");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

function configureSocket(io) {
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
}

module.exports = configureSocket;
