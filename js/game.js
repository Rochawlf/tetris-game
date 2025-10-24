class TetrisGame {
    constructor() {
        this.canvas = document.getElementById('board');
        this.ctx = this.canvas.getContext('2d');
        this.nextCanvas = document.getElementById('next-piece');
        this.nextCtx = this.nextCanvas.getContext('2d');

        this.board = this.createBoard();
        this.currentPiece = null;
        this.nextPiece = null;
        this.gameOver = false;
        this.isPaused = false;

        // Elementos da UI
        this.scoreElement = document.getElementById('score');
        this.levelElement = document.getElementById('level');
        this.linesElement = document.getElementById('lines');
        this.finalScoreElement = document.getElementById('final-score');
        this.finalLevelElement = document.getElementById('final-level');
        this.finalLinesElement = document.getElementById('final-lines');
        this.gameOverModal = document.getElementById('game-over-modal');

        // Estado do jogo
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.dropCounter = 0;
        this.dropInterval = LEVEL_SPEED[this.level];

        this.lastTime = 0;

        this.init();
    }

    // Inicializa o jogo
    init() {
        this.createNewPiece();
        this.setupControls();
        this.updateDisplay();
        this.hideGameOverMessage();
        this.gameLoop();
    }

    // Cria o tabuleiro vazio
    createBoard() {
        return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    }

    // Configura os controles
    setupControls() {
        // Controles de teclado
        document.addEventListener('keydown', (event) => {
            if (this.gameOver || this.isPaused) return;

            switch (event.code) {
                case 'ArrowLeft':
                    this.moveLeft();
                    break;
                case 'ArrowRight':
                    this.moveRight();
                    break;
                case 'ArrowDown':
                    this.softDrop();
                    break;
                case 'ArrowUp':
                    this.rotate();
                    break;
                case 'Space':
                    event.preventDefault();
                    this.hardDrop();
                    break;
                case 'KeyR':
                    if (event.ctrlKey || event.shiftKey) {
                        this.restartGame();
                    }
                    break;
            }
        });

        // Controles dos botões
        document.getElementById('start-btn').addEventListener('click', () => {
            if (this.gameOver) {
                this.restartGame();
            } else {
                this.isPaused = false;
                this.updatePauseButton();
            }
        });

        document.getElementById('pause-btn').addEventListener('click', () => {
            this.isPaused = !this.isPaused;
            this.updatePauseButton();
        });

        document.getElementById('restart-btn').addEventListener('click', () => {
            this.restartGame();
        });

        document.getElementById('restart-after-gameover').addEventListener('click', () => {
            this.restartGame();
        });

        // Botão fechar game over
        document.getElementById('close-gameover').addEventListener('click', () => {
            this.hideGameOverMessage();
        });

        // Fechar modal clicando fora
        this.gameOverModal.addEventListener('click', (event) => {
            if (event.target === this.gameOverModal) {
                this.hideGameOverMessage();
            }
        });

        // Fechar com ESC
        document.addEventListener('keydown', (event) => {
            if (event.code === 'Escape' && !this.gameOverModal.classList.contains('hidden')) {
                this.hideGameOverMessage();
            }
        });

        // Controles de Toque
        this.canvas.addEventListener('touchstart', (event) => {
            if (this.gameOver || this.isPaused) return;
            event.preventDefault(); // Evita a rolagem da página

            const touch = event.touches[0];
            const rect = this.canvas.getBoundingClientRect();

            // Calcula a posição do toque relativa ao canvas
            const touchX = touch.clientX - rect.left;
            const touchY = touch.clientY - rect.top;

            // Define as áreas de controle (ajuste conforme necessário)
            if (touchX < this.canvas.width / 2) {
                // Lado ESQUERDO: Rotaciona a peça
                this.rotate();
            } else {
                // Lado DIREITO: Faz a peça cair rapidamente (Hard Drop)
                this.hardDrop();
            }
        });

        // Controle de arrastar para esquerda/direita
        this.canvas.addEventListener('touchmove', (event) => {
            if (this.gameOver || this.isPaused) return;
            event.preventDefault();

            const touch = event.touches[0];
            const rect = this.canvas.getBoundingClientRect();
            const touchX = touch.clientX - rect.left;

            // Lógica simples para movimento lateral durante o arraste
            // (Você pode refinar isso para ser mais sensível)
            if (touchX < this.canvas.width / 3) {
                this.moveLeft();
            } else if (touchX > (this.canvas.width / 3) * 2) {
                this.moveRight();
            }
        });
    }

    // Atualiza o texto do botão de pausa
    updatePauseButton() {
        const pauseBtn = document.getElementById('pause-btn');
        pauseBtn.textContent = this.isPaused ? '▶️ Continuar' : '⏸️ Pausar';
    }

    // Mostra mensagem de game over
    showGameOverMessage() {
        // Atualiza as estatísticas finais
        this.finalScoreElement.textContent = this.score;
        this.finalLevelElement.textContent = this.level;
        this.finalLinesElement.textContent = this.lines;

        // Mostra o modal
        this.gameOverModal.classList.remove('hidden');
        this.gameOverModal.classList.add('shake');

        // Remove a animação após terminar
        setTimeout(() => {
            this.gameOverModal.classList.remove('shake');
        }, 500);

        // Pausa o jogo
        this.isPaused = true;
    }


    // Esconde mensagem de game over
    hideGameOverMessage() {
        this.gameOverModal.classList.add('hidden');
    }

    // Cria uma nova peça
    createNewPiece() {
        if (this.nextPiece) {
            this.currentPiece = this.nextPiece;
            this.currentPiece.x = 3;
            this.currentPiece.y = 0;

            if (this.checkCollision()) {
                this.gameOver = true;
                this.showGameOverMessage();
                return;
            }
        } else {
            this.currentPiece = getRandomPiece();
        }

        this.nextPiece = getRandomPiece();
        this.drawNextPiece();
    }

    // Desenha a próxima peça
    drawNextPiece() {
        drawNextPiece(this.nextCtx, this.nextPiece);
    }

    // Desenha o tabuleiro
    // Desenha o tabuleiro com grade
    drawBoard() {
        // Fundo principal
        this.ctx.fillStyle = '#0f3460';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Desenha a grade
        this.drawGrid();

        // Desenha as peças fixadas no tabuleiro
        this.board.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value) {
                    this.drawBlock(x, y, value);
                }
            });
        });

        // Desenha a peça atual
        if (this.currentPiece) {
            drawPiece(this.ctx, this.currentPiece);
        }

        // Desenha borda das células vazias (opcional)
        this.drawEmptyCells();
    }

    // Desenha a grade do tabuleiro
    drawGrid() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        this.ctx.lineWidth = 0.5;

        // Linhas verticais
        for (let x = 0; x <= COLS; x++) {
            this.ctx.beginPath();
            this.ctx.moveTo(x * BLOCK_SIZE, 0);
            this.ctx.lineTo(x * BLOCK_SIZE, ROWS * BLOCK_SIZE);
            this.ctx.stroke();
        }

        // Linhas horizontais
        for (let y = 0; y <= ROWS; y++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y * BLOCK_SIZE);
            this.ctx.lineTo(COLS * BLOCK_SIZE, y * BLOCK_SIZE);
            this.ctx.stroke();
        }

        // Pontos de referência a cada 5 blocos (opcional)
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.lineWidth = 1;

        // Linhas de referência verticais
        for (let x = 5; x < COLS; x += 5) {
            this.ctx.beginPath();
            this.ctx.moveTo(x * BLOCK_SIZE, 0);
            this.ctx.lineTo(x * BLOCK_SIZE, ROWS * BLOCK_SIZE);
            this.ctx.stroke();
        }

        // Linhas de referência horizontais
        for (let y = 5; y < ROWS; y += 5) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y * BLOCK_SIZE);
            this.ctx.lineTo(COLS * BLOCK_SIZE, y * BLOCK_SIZE);
            this.ctx.stroke();
        }
    }

    // Desenha um bloco individual (refatorado)
    drawBlock(x, y, color) {
        this.ctx.fillStyle = COLORS[color];
        this.ctx.fillRect(
            x * BLOCK_SIZE,
            y * BLOCK_SIZE,
            BLOCK_SIZE - 1,
            BLOCK_SIZE - 1
        );

        // Efeito 3D para os blocos
        this.drawBlock3DEffect(x, y, color);
    }

    // Efeito 3D para os blocos
    drawBlock3DEffect(x, y, color) {
        const blockX = x * BLOCK_SIZE;
        const blockY = y * BLOCK_SIZE;
        const size = BLOCK_SIZE - 1;

        // Borda superior e esquerda (clara)
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.moveTo(blockX, blockY);
        this.ctx.lineTo(blockX + size, blockY);
        this.ctx.lineTo(blockX + size, blockY + size);
        this.ctx.stroke();

        // Borda inferior e direita (escura)
        this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
        this.ctx.beginPath();
        this.ctx.moveTo(blockX, blockY);
        this.ctx.lineTo(blockX, blockY + size);
        this.ctx.lineTo(blockX + size, blockY + size);
        this.ctx.stroke();

        // Sombra interna
        this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
        this.ctx.strokeRect(blockX + 1, blockY + 1, size - 2, size - 2);
    }

    // Desenha bordas nas células vazias (opcional)
    drawEmptyCells() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        this.ctx.lineWidth = 0.5;

        for (let y = 0; y < ROWS; y++) {
            for (let x = 0; x < COLS; x++) {
                if (!this.board[y][x]) {
                    this.ctx.strokeRect(
                        x * BLOCK_SIZE,
                        y * BLOCK_SIZE,
                        BLOCK_SIZE - 1,
                        BLOCK_SIZE - 1
                    );
                }
            }
        }
    }
    // Verifica colisão
    checkCollision(offsetX = 0, offsetY = 0, piece = this.currentPiece) {
        const shape = piece.getShape();

        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x]) {
                    const newX = piece.x + x + offsetX;
                    const newY = piece.y + y + offsetY;

                    if (
                        newX < 0 ||
                        newX >= COLS ||
                        newY >= ROWS ||
                        (newY >= 0 && this.board[newY][newX])
                    ) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    // Move a peça para baixo
    moveDown() {
        if (!this.checkCollision(0, 1)) {
            this.currentPiece.y++;
        } else {
            this.lockPiece();
        }
    }

    // Move a peça para a esquerda
    moveLeft() {
        if (!this.checkCollision(-1, 0)) {
            this.currentPiece.x--;
        }
    }

    // Move a peça para a direita
    moveRight() {
        if (!this.checkCollision(1, 0)) {
            this.currentPiece.x++;
        }
    }

    // Rotaciona a peça
    rotate() {
        const originalRotation = this.currentPiece.rotation;
        this.currentPiece.rotate();

        if (this.checkCollision()) {
            if (!this.checkCollision(-1, 0)) {
                this.currentPiece.x--;
            } else if (!this.checkCollision(1, 0)) {
                this.currentPiece.x++;
            } else if (!this.checkCollision(0, -1)) {
                this.currentPiece.y--;
            } else {
                this.currentPiece.rotation = originalRotation;
            }
        }
    }

    // Hard drop
    hardDrop() {
        while (!this.checkCollision(0, 1)) {
            this.currentPiece.y++;
            this.score += POINTS.HARD_DROP;
        }
        this.lockPiece();
    }

    // Soft drop
    softDrop() {
        if (!this.checkCollision(0, 1)) {
            this.currentPiece.y++;
            this.score += POINTS.SOFT_DROP;
        }
    }

    // Fixa a peça no tabuleiro
    lockPiece() {
        const shape = this.currentPiece.getShape();

        shape.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value) {
                    const boardY = this.currentPiece.y + y;
                    if (boardY >= 0) {
                        this.board[boardY][this.currentPiece.x + x] = this.currentPiece.color;
                    }
                }
            });
        });

        this.checkLines();
        this.createNewPiece();
    }

    // Verifica e remove linhas completas
    checkLines() {
        let linesCleared = 0;

        for (let y = ROWS - 1; y >= 0; y--) {
            if (this.board[y].every(value => value !== 0)) {
                this.board.splice(y, 1);
                this.board.unshift(Array(COLS).fill(0));
                linesCleared++;
                y++;
            }
        }

        if (linesCleared > 0) {
            this.updateScore(linesCleared);
            this.updateLevel();
        }
    }

    // Atualiza a pontuação
    updateScore(linesCleared) {
        let points = 0;

        switch (linesCleared) {
            case 1: points = POINTS.SINGLE; break;
            case 2: points = POINTS.DOUBLE; break;
            case 3: points = POINTS.TRIPLE; break;
            case 4: points = POINTS.TETRIS; break;
        }

        points *= this.level;
        this.score += points;
        this.lines += linesCleared;
    }

    // Atualiza o nível
    updateLevel() {
        const newLevel = Math.floor(this.lines / 10) + 1;
        if (newLevel > this.level) {
            this.level = newLevel;
            this.dropInterval = LEVEL_SPEED[this.level];
        }
    }

    // Atualiza a exibição na UI
    updateDisplay() {
        this.scoreElement.textContent = this.score;
        this.levelElement.textContent = this.level;
        this.linesElement.textContent = this.lines;
    }

    // Loop principal do jogo
    gameLoop(time = 0) {
        const deltaTime = time - this.lastTime;
        this.lastTime = time;

        if (!this.isPaused && !this.gameOver) {
            this.dropCounter += deltaTime;

            if (this.dropCounter > this.dropInterval) {
                this.moveDown();
                this.dropCounter = 0;
            }
        }

        this.drawBoard();
        this.updateDisplay();

        requestAnimationFrame((time) => this.gameLoop(time));
    }

    // Reinicia o jogo
    restartGame() {
        this.board = this.createBoard();
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.dropInterval = LEVEL_SPEED[this.level];
        this.gameOver = false;
        this.isPaused = false;
        this.currentPiece = null;
        this.nextPiece = null;
        this.dropCounter = 0;

        this.hideGameOverMessage();
        this.updatePauseButton();
        this.createNewPiece();
        this.updateDisplay();

        console.log('Jogo reiniciado!');
    }
}

// Inicializa o jogo quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    new TetrisGame();
});