const socket = io();
const chess = new Chess();
const boardElement = document.querySelector(".chessboard");

let draggedPiece = null;
let sourceSquare = null;
let playerRole = null;


const renderBoard = () => {
    const board = chess.board();

    boardElement.innerHTML = "";

    board.forEach((row, rowIndex) => {
        row.forEach((square, squareIndex) => {

            const squareElement = document.createElement("div");

            squareElement.classList.add(
                "square",
                (rowIndex + squareIndex) % 2 === 0 ? "light" : "dark"
            );

            squareElement.dataset.row = rowIndex;
            squareElement.dataset.col = squareIndex;

            if (square) {
                const pieceElement = document.createElement("div");

                pieceElement.classList.add(
                    "piece",
                    square.color === playerRole ? "white" : "black"
                );

                pieceElement.innerText = " " + getPieceUnicode(square);

                pieceElement.draggable = playerRole === square.color;

                // Drag Start
                pieceElement.addEventListener("dragstart", (e) => {

                    if (pieceElement.draggable) {

                        draggedPiece = pieceElement;

                        sourceSquare = {
                            row: rowIndex,
                            col: squareIndex
                        };

                        e.dataTransfer.setData("text/plain", "");
                    }
                });

                squareElement.appendChild(pieceElement);
            }

            // Drag Over
            squareElement.addEventListener("dragover", (e) => {
                e.preventDefault();
            });

            // Drop
            squareElement.addEventListener("drop", (e) => {
                e.preventDefault();

                if (draggedPiece && sourceSquare) {

                    const targetSquare = {
                        row: rowIndex,
                        col: squareIndex
                    };

                    handleMove(sourceSquare, targetSquare);

                    draggedPiece = null;
                    sourceSquare = null;
                }
            });

            boardElement.appendChild(squareElement);
        });
    });
};


const handleMove = (source, target) => {
    const move = {
        from: `${String.fromCharCode(97 + source.col)}${8 - source.row}`,
        to: `${String.fromCharCode(97 + target.col)}${8 - target.row}`,
        promotion: "q"
    };

    socket.emit("move", move);
};

const getPieceUnicode = (piece) => {
    const pieceUnicode = {
        wp: "♙",
        wr: "♖",
        wn: "♘",
        wb: "♗",
        wq: "♕",
        wk: "♔",

        bp: "♟",
        br: "♜",
        bn: "♞",
        bb: "♝",
        bq: "♛",
        bk: "♚"
    };

    return pieceUnicode[piece.color + piece.type] || "";
};

socket.on("playerRole", (role) => {
    playerRole = role;
    console.log("Player Role:", role);
    renderBoard();
});

socket.on("spectatorRole", () => {
    playerRole = null;
    renderBoard();
});

socket.on("boardState", (fen) => {
    chess.load(fen);
    renderBoard();
});

socket.on("invalidMove", (move) => {
    alert(`Invalid move: ${move.from} to ${move.to}`);
    renderBoard();
});

renderBoard();



