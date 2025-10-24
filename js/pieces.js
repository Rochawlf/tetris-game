// Definições das peças do Tetris
class Piece {
    constructor(shape, color) {
        this.shape = shape;
        this.color = color;
        this.x = 3; // Posição inicial x
        this.y = 0; // Posição inicial y
        this.rotation = 0; // Estado atual da rotação
    }

    // Retorna a forma atual considerando a rotação
    getShape() {
        return this.shape[this.rotation];
    }

    // Rotaciona a peça
    rotate() {
        this.rotation = (this.rotation + 1) % this.shape.length;
    }

    // Rotaciona no sentido anti-horário
    rotateCounterClockwise() {
        this.rotation = (this.rotation - 1 + this.shape.length) % this.shape.length;
    }
}

// Definições de todas as peças do Tetris
const PIECES = {
    I: {
        shape: [
            [
                [0, 0, 0, 0],
                [1, 1, 1, 1],
                [0, 0, 0, 0],
                [0, 0, 0, 0]
            ],
            [
                [0, 0, 1, 0],
                [0, 0, 1, 0],
                [0, 0, 1, 0],
                [0, 0, 1, 0]
            ],
            [
                [0, 0, 0, 0],
                [0, 0, 0, 0],
                [1, 1, 1, 1],
                [0, 0, 0, 0]
            ],
            [
                [0, 1, 0, 0],
                [0, 1, 0, 0],
                [0, 1, 0, 0],
                [0, 1, 0, 0]
            ]
        ],
        color: 1 // Cor correspondente ao array COLORS
    },

    J: {
        shape: [
            [
                [1, 0, 0],
                [1, 1, 1],
                [0, 0, 0]
            ],
            [
                [0, 1, 1],
                [0, 1, 0],
                [0, 1, 0]
            ],
            [
                [0, 0, 0],
                [1, 1, 1],
                [0, 0, 1]
            ],
            [
                [0, 1, 0],
                [0, 1, 0],
                [1, 1, 0]
            ]
        ],
        color: 2
    },

    L: {
        shape: [
            [
                [0, 0, 1],
                [1, 1, 1],
                [0, 0, 0]
            ],
            [
                [0, 1, 0],
                [0, 1, 0],
                [0, 1, 1]
            ],
            [
                [0, 0, 0],
                [1, 1, 1],
                [1, 0, 0]
            ],
            [
                [1, 1, 0],
                [0, 1, 0],
                [0, 1, 0]
            ]
        ],
        color: 3
    },

    O: {
        shape: [
            [
                [1, 1],
                [1, 1]
            ]
        ],
        color: 4
    },

    S: {
        shape: [
            [
                [0, 1, 1],
                [1, 1, 0],
                [0, 0, 0]
            ],
            [
                [0, 1, 0],
                [0, 1, 1],
                [0, 0, 1]
            ],
            [
                [0, 0, 0],
                [0, 1, 1],
                [1, 1, 0]
            ],
            [
                [1, 0, 0],
                [1, 1, 0],
                [0, 1, 0]
            ]
        ],
        color: 5
    },

    T: {
        shape: [
            [
                [0, 1, 0],
                [1, 1, 1],
                [0, 0, 0]
            ],
            [
                [0, 1, 0],
                [0, 1, 1],
                [0, 1, 0]
            ],
            [
                [0, 0, 0],
                [1, 1, 1],
                [0, 1, 0]
            ],
            [
                [0, 1, 0],
                [1, 1, 0],
                [0, 1, 0]
            ]
        ],
        color: 6
    },

    Z: {
        shape: [
            [
                [1, 1, 0],
                [0, 1, 1],
                [0, 0, 0]
            ],
            [
                [0, 0, 1],
                [0, 1, 1],
                [0, 1, 0]
            ],
            [
                [0, 0, 0],
                [1, 1, 0],
                [0, 1, 1]
            ],
            [
                [0, 1, 0],
                [1, 1, 0],
                [1, 0, 0]
            ]
        ],
        color: 7
    }
};

// Função para criar uma peça aleatória
function getRandomPiece() {
    const pieces = 'IJLOSTZ';
    const randPiece = pieces[Math.floor(Math.random() * pieces.length)];
    const pieceData = PIECES[randPiece];
    
    return new Piece(pieceData.shape, pieceData.color);
}

// Função para desenhar uma peça no canvas
// Função para desenhar uma peça no canvas (atualizada)
function drawPiece(ctx, piece, offsetX = 0, offsetY = 0) {
    const shape = piece.getShape();
    
    shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value) {
                const blockX = (x + piece.x + offsetX) * BLOCK_SIZE;
                const blockY = (y + piece.y + offsetY) * BLOCK_SIZE;
                
                // Bloco principal
                ctx.fillStyle = COLORS[piece.color];
                ctx.fillRect(blockX, blockY, BLOCK_SIZE - 1, BLOCK_SIZE - 1);

                // Efeito 3D consistente
                drawBlock3DEffect(ctx, blockX, blockY, piece.color);
            }
        });
    });
}

// Nova função para efeito 3D (reutilizável)
function drawBlock3DEffect(ctx, x, y, color) {
    const size = BLOCK_SIZE - 1;

    // Borda superior e esquerda (clara)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + size, y);
    ctx.lineTo(x + size, y + size);
    ctx.stroke();

    // Borda inferior e direita (escura)
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + size);
    ctx.lineTo(x + size, y + size);
    ctx.stroke();

    // Sombra interna
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.strokeRect(x + 1, y + 1, size - 2, size - 2);
}

// Função para desenhar a próxima peça (atualizada)
function drawNextPiece(ctx, piece, canvasSize = 4) {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    
    // Fundo com grade suave
    ctx.fillStyle = 'rgba(15, 52, 96, 0.7)';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    
    const shape = piece.getShape();
    const blockSize = Math.min(ctx.canvas.width / canvasSize, ctx.canvas.height / canvasSize);
    
    // Centralizar a peça
    const offsetX = (canvasSize - shape[0].length) / 2;
    const offsetY = (canvasSize - shape.length) / 2;

    shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value) {
                const blockX = (x + offsetX) * blockSize;
                const blockY = (y + offsetY) * blockSize;
                
                ctx.fillStyle = COLORS[piece.color];
                ctx.fillRect(blockX, blockY, blockSize - 1, blockSize - 1);

                // Efeito 3D reduzido para o preview
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
                ctx.strokeRect(blockX, blockY, blockSize - 1, blockSize - 1);
                
                ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
                ctx.strokeRect(blockX + 1, blockY + 1, blockSize - 3, blockSize - 3);
            }
        });
    });
}

// Função para desenhar a próxima peça no canvas menor
function drawNextPiece(ctx, piece, canvasSize = 4) {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    
    const shape = piece.getShape();
    const blockSize = Math.min(ctx.canvas.width / canvasSize, ctx.canvas.height / canvasSize);
    
    // Centralizar a peça no canvas
    const offsetX = (canvasSize - shape[0].length) / 2;
    const offsetY = (canvasSize - shape.length) / 2;

    shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value) {
                ctx.fillStyle = COLORS[piece.color];
                ctx.fillRect(
                    (x + offsetX) * blockSize,
                    (y + offsetY) * blockSize,
                    blockSize - 1,
                    blockSize - 1
                );

                // Borda para melhor visualização
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
                ctx.strokeRect(
                    (x + offsetX) * blockSize,
                    (y + offsetY) * blockSize,
                    blockSize - 1,
                    blockSize - 1
                );
            }
        });
    });
}