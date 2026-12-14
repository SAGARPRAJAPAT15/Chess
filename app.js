
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { Chess } = require("chess.js");
const path = require("path");
const app = express();
const server = http.createServer(app);
const io = new Server(server);

const chessgame = new Chess();

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

app.set("view engine", "ejs");

let players = {
    white: null,
    black: null
};

app.get("/", (req, res) => {
    res.render("index", { title: "Chess Game" });
});

io.on("connection", (socket) => {

    console.log("Player connected:", socket.id);

    // Assign Player Role
    if (!players.white) {
        players.white = socket.id;
        socket.emit("playerRole", "w");

    } else if (!players.black) {
        players.black = socket.id;
        socket.emit("playerRole", "b");

    } else {
        socket.emit("spectatorRole");
    }

    // Send current board state to new connection
    socket.emit("boardState", chessgame.fen());

    // Handle Move
    socket.on("move", (move) => {

        try {

            // Check player permission
            if (
                chessgame.turn() === "w" &&
                socket.id !== players.white
            ) return;

            if (
                chessgame.turn() === "b" &&
                socket.id !== players.black
            ) return;

            // Validate and make move
            const result = chessgame.move(move);

            if (result) {

                console.log("Move:", result);

                // Broadcast updated board
                io.emit("boardState", chessgame.fen());

            } else {

                socket.emit("invalidMove", move);

            }

        } catch (error) {

            console.log("Move Error:", error.message);
            socket.emit("invalidMove", move);

        }

    });

    // Disconnect
    socket.on("disconnect", () => {

        console.log("Player disconnected:", socket.id);

        if (socket.id === players.white) {
            players.white = null;
        }

        if (socket.id === players.black) {
            players.black = null;
        }

    });

});

const PORT = process.env.PORT || 3000;

server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running on port ${PORT}`);
});
