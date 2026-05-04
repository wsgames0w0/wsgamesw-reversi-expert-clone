const SIMULATION_NUM = 10;

class AI {
    constructor() {
        this.timeout = false;
        this.startTime = 0;
        this.timeLimit = 9500;
        this.nodes = 0;
    }

    getBestMove(board, color, difficulty) {
        if (difficulty === 'easy') {
            return this.getRandomMove(board, color);
        }
        else if (difficulty === 'normal') {
            return this.getMonteCarloMove(board, color);
        }
        else {
            return this.getHardMove(board, color);
        }
    }

    getRandomMove(board, color) {
        const moves = board.getValidMoves(color);

        if (moves.length === 0) {
            return null;
        }

        return moves[Math.floor(Math.random() * moves.length)];
    }

    getMonteCarloMove(board, color) {
        const moves = board.getValidMoves(color);

        if (moves.length === 0) {
            return null;
        }

        if (moves.length === 1) {
            return moves[0];
        }

        let bestScore = -Infinity;
        let bestMove = moves[0];

        for (let move of moves) {
            const nextBoard = board.clone();
            nextBoard.makeMove(move.x, move.y);

            let score = 0;

            for (let j = 0; j < SIMULATION_NUM; j++) {
                score += -this.playout(nextBoard);
            }

            if (score > bestScore) {
                bestScore = score;
                bestMove = move;
            }
        }

        return bestMove;
    }

    playout(board) {
        if (board.isGameOver()) {
            let black = board.count(BLACK);
            let white = board.count(WHITE);

            if (black > white) {
                return 1;
            }
            else if (white > black) {
                return -1;
            }
            else {
                return 0;
            }
        }

        const moves = board.getValidMoves(board.currentColor);
        const nextBoard = board.clone();

        if (moves.length === 0) {
            nextBoard.currentColor = -nextBoard.currentColor;
            nextBoard.turns++;

            return -this.playout(nextBoard);
        }
        else {
            let move = moves[Math.floor(Math.random() * moves.length)]
            nextBoard.makeMove(move.x, move.y);

            return -this.playout(nextBoard);
        }
    }

    getHardMove(board, color) {
        const moves = board.getValidMoves(color);

        if (moves.length === 0) {
            return null;
        }

        if (moves.length === 1) {
            return moves[0];
        }

        const emptyCount = 64 - board.count(BLACK) - board.count(WHITE);

        let bestMove = moves[0];
        this.startTime = performance.now();
        this.timeout = false;
        this.nodes = 0;

        let maxDepth = (emptyCount <= 12) ? emptyCount : 1;

        let targetDepth = (emptyCount <= 12) ? 64 : 60;

        for (let depth = 1; depth <= targetDepth; depth++) {
            if (this.checkTime()) {
                break;
            }

            let score = -Infinity;
            let currentBestMove = null;

            try {
                let alpha = -Infinity;
                let beta = Infinity;

                for (let move of moves) {
                    const nextBoard = board.clone();
                    nextBoard.makeMove(move.x, move.y);

                    let val = -this.negamax(nextBoard, depth - 1, -beta, -alpha);

                    if (this.timeout) {
                        throw "timeout";
                    }

                    if (val > alpha) {
                        alpha = val;
                        currentBestMove = move;
                    }
                }

                if (currentBestMove) {
                    bestMove = currentBestMove;
                }

                if (depth >= emptyCount) {
                    break;
                }
            }
            catch (e) {
                if (e === "timeout") {
                    console.log("Time out at depth " + depth);
                    break;
                }

                throw e;
            }
        }

        return bestMove;
    }

    negamax(board, depth, alpha, beta) {
        if (this.nodes++ % 1000 === 0) {
            if (this.checkTime()) {
                this.timeout = true;
            }
        }

        if (this.timeout) {
            return alpha;
        }

        if (depth === 0 || board.isGameOver()) {
            if (board.isGameOver()) {
                let score = board.count(BLACK) - board.count(WHITE);

                return score * board.currentColor;
            }

            return Evaluator.evaluate(board);
        }

        const moves = board.getValidMoves(board.currentColor);

        if (moves.length === 0) {
            const nextBoard = board.clone();
            nextBoard.currentColor = -nextBoard.currentColor;
            nextBoard.turns++;

            return -this.negamax(nextBoard, depth, -beta, -alpha);
        }

        let bestVal = -Infinity;

        for (let move of moves) {
            const nextBoard = board.clone();
            nextBoard.makeMove(move.x, move.y);

            let val = -this.negamax(nextBoard, depth - 1, -beta, -alpha);

            if (this.timeout) {
                return alpha;
            }

            if (val > bestVal) {
                bestVal = val;
            }

            if (val > alpha) {
                alpha = val;
            }
            
            if (alpha >= beta) {
                break;
            }
        }

        return bestVal;
    }

    checkTime() {
        return (performance.now() - this.startTime) > this.timeLimit;
    }

    shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }
}
