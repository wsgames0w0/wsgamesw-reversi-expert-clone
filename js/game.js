class Game {
    constructor() {
        this.board = new Board();
        this.ai = new AI();
        this.playerColor = BLACK;
        this.aiDifficulty = 'normal';
        this.gameActive = false;
        this.lastMove = null;

        this.elBoard = document.getElementById('board');
        this.elApp = document.getElementById('app');
        this.elTurnText = document.getElementById('turn-text');
        this.elScoreBlack = document.getElementById('score-black');
        this.elScoreWhite = document.getElementById('score-white');
        this.elOverlay = document.getElementById('board-overlay');
        this.elResultTitle = document.getElementById('result-title');
        this.elResultScore = document.getElementById('result-score');
        this.elAiStatus = document.getElementById('ai-status');
        this.elAiTime = document.getElementById('ai-time');
        this.elTitleScreen = document.getElementById('title-screen');
        this.elGameScreen = document.getElementById('game-screen');

        this.renderBoard();
    }

    start(playerColor, difficulty) {
        this.playerColor = (playerColor === 'black') ? BLACK : WHITE;
        this.aiDifficulty = difficulty;
        this.board.init();
        this.gameActive = true;
        this.lastMove = null;

        this.elOverlay.classList.add('hidden');
        this.updateUI();

        this.processTurn();
    }

    renderBoard() {
        this.elBoard.innerHTML = '';

        for (let y = 0; y < BOARD_SIZE; y++) {
            for (let x = 0; x < BOARD_SIZE; x++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.x = x;
                cell.dataset.y = y;
                cell.onclick = () => this.handleCellClick(x, y);
                this.elBoard.appendChild(cell);
            }
        }
    }

    updateUI() {
        for (let y = 0; y < BOARD_SIZE; y++) {
            for (let x = 0; x < BOARD_SIZE; x++) {
                const cell = this.elBoard.children[y * 8 + x];
                const val = this.board.get(x, y);

                let disc = cell.querySelector('.disc');

                if (val !== EMPTY) {
                    const colorClass = val === BLACK ? 'black' : 'white';

                    if (!disc) {
                        disc = document.createElement('div');
                        disc.className = `disc ${colorClass} new`;
                        cell.appendChild(disc);
                    }
                    else {
                        if (!disc.classList.contains(colorClass)) {
                            disc.className = `disc ${colorClass}`;
                        }
                    }
                }
                else {
                    if (disc) {
                        cell.removeChild(disc);
                    }
                }

                cell.classList.remove('valid-move');

                if (this.gameActive && this.board.currentColor === this.playerColor) {
                    if (this.board.isValidMove(x, y, this.playerColor)) {
                        cell.classList.add('valid-move');
                    }
                }

                cell.classList.remove('last-move');

                if (this.lastMove && this.lastMove.x === x && this.lastMove.y === y) {
                    cell.classList.add('last-move');
                }
            }
        }

        const blackScore = this.board.count(BLACK);
        const whiteScore = this.board.count(WHITE);
        this.elScoreBlack.textContent = blackScore;
        this.elScoreWhite.textContent = whiteScore;

        const isBlackTurn = this.board.currentColor === BLACK;
        document.querySelector('.score-card.black').classList.toggle('active', isBlackTurn);
        document.querySelector('.score-card.white').classList.toggle('active', !isBlackTurn);

        let turnText = "";

        if (this.board.currentColor === this.playerColor) {
            turnText = "Your Turn";
        }
        else {
            turnText = "AI Thinking...";
        }

        this.elTurnText.textContent = turnText;
        this.elAiStatus.classList.toggle('hidden', this.board.currentColor === this.playerColor);
    }

    async processTurn() {
        this.updateUI();

        if (this.board.isGameOver()) {
            this.endGame();
            return;
        }

        const validMoves = this.board.getValidMoves(this.board.currentColor);

        if (validMoves.length === 0) {
            const colorName = this.board.currentColor === BLACK ? "Black" : "White";
            this.elTurnText.textContent = `${colorName} Passes!`;

            await new Promise(r => setTimeout(r, 1500));

            this.board.currentColor = -this.board.currentColor;
            this.board.turns++;
            this.processTurn();

            return;
        }

        if (this.board.currentColor !== this.playerColor) {
            await new Promise(r => setTimeout(r, 500));

            setTimeout(() => {
                const t0 = performance.now();
                const move = this.ai.getBestMove(this.board, this.board.currentColor, this.aiDifficulty);
                const t1 = performance.now();
                this.elAiTime.innerText = `(${(t1 - t0).toFixed(0)}ms)`;

                if (move) {
                    this.board.makeMove(move.x, move.y);
                    this.lastMove = {x: move.x, y: move.y};
                    this.processTurn();
                }
                else {
                    this.board.currentColor = -this.board.currentColor;
                    this.processTurn();
                }
            }, 50);
        }
    }

    handleCellClick(x, y) {
        if (!this.gameActive) {
            return;
        }

        if (this.board.currentColor !== this.playerColor) {
            return;
        }

        if (this.board.makeMove(x, y)) {
            this.lastMove = {x: x, y: y};
            this.processTurn();
        }
    }

    endGame() {
        this.gameActive = false;
        const black = this.board.count(BLACK);
        const white = this.board.count(WHITE);

        let title = "DRAW";

        if (black > white) {
            title = "BLACK WINS!";
        }

        if (white > black) {
            title = "WHITE WINS!";
        }

        let msg = `Black: ${black} - White: ${white}`;

        if (black > white) {
            if (this.playerColor === BLACK) {
                title = "YOU WIN!";
            }
            else {
                title = "YOU LOSE";
            }
        }
        else if (white > black) {
            if (this.playerColor === WHITE) {
                title = "YOU WIN!";
            }
            else {
                title = "YOU LOSE";
            }
        }

        this.elResultTitle.textContent = title;
        this.elResultScore.textContent = msg;
        this.elOverlay.classList.remove('hidden');
    }
}
