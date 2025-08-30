const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

app.use(cors());
app.use(express.json());

let documentText = "";
let comments = [];

io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // Send current document and comments to the newly connected user
    socket.emit("text-change", documentText);
    socket.emit("load-comments", comments);

    // Handle text changes and broadcast to others
    socket.on("text-change", (data) => {
        documentText = data;
        socket.broadcast.emit("text-change", data);
    });

    // Handle new comments and broadcast to others
    socket.on("new-comment", (comment) => {
        comments.push(comment);
        io.emit("new-comment", comment); // Emit to all users, including the sender
    });

    // Handle disconnection
    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
    });
});

const PORT = 5500;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
