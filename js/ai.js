const SIMULATION_NUM = 10;

class AI {
    constructor() {
        this.timeout = false;
        this.startTime = 0;
        this.timeLimit = 9500; // 9.5 seconds safety buffer
        this.nodes = 0;
    }

    getBestMove(board, color, difficulty) {
        if (difficulty === 'easy') {
            return this.getRandomMove(board, color);
        } else if (difficulty === 'normal') {
            // return this.getGreedyMove(board, color);
            return this.getMonteCarloMove(board, color);
        } else {
            return this.getHardMove(board, color);
        }
    }

    getRandomMove(board, color) {
        const moves = board.getValidMoves(color);
        if (moves.length === 0) return null;
        return moves[Math.floor(Math.random() * moves.length)];
    }

    getMonteCarloMove(board, color) {
        const moves = board.getValidMoves(color);
        if (moves.length === 0) return null;
        if (moves.length === 1) return moves[0];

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

            if (black > white) return 1;
            else if (white > black) return -1;
            else return 0;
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

    getGreedyMove(board, color) {
        const moves = board.getValidMoves(color);
        if (moves.length === 0) return null;

        let bestScore = -Infinity;
        let bestMove = moves[0];

        // Shuffle for variety in equal moves
        this.shuffle(moves);

        for (let move of moves) {
            const nextBoard = board.clone();
            nextBoard.makeMove(move.x, move.y);
            // Evaluator returns score from perspective of nextBoard.currentColor (Opponent)
            // But we want to maximize OUR score.
            // Evaluator.evaluate returns score for CURRENT player of the board.
            // After makeMove, currentColor logic in Board switches.
            // So evaluate(nextBoard) returns score for OPPONENT.
            // We want to MINIMIZE opponent score, or MAXIMIZE ( - opponent_score ).

            // Wait, Normal difficulty description: "1-ply search as evaluate value is highest".
            // If I just want to see the static evaluation of the resulting board for ME.
            // I should evaluate it from MY perspective.
            // Evaluator checks board.currentColor.
            // So if I pass nextBoard (where it's opponent's turn), it evaluates for opponent.
            // So I should take -evaluate(nextBoard).

            let score = -Evaluator.evaluate(nextBoard);

            if (score > bestScore) {
                bestScore = score;
                bestMove = move;
            }
        }
        return bestMove;
    }

    getHardMove(board, color) {
        const moves = board.getValidMoves(color);
        if (moves.length === 0) return null;
        if (moves.length === 1) return moves[0]; // Optimization

        // Endgame solver check
        // If empty squares <= 10, solve exactly.
        // Actually, let's include it in the iterative deepening, or just switch mode.
        const emptyCount = 64 - board.count(BLACK) - board.count(WHITE);

        let bestMove = moves[0];
        this.startTime = performance.now();
        this.timeout = false;
        this.nodes = 0;

        // Iterative Deepening
        // Start depth 1, go up.
        // If endgame, we might just want to go deep.
        let maxDepth = (emptyCount <= 12) ? emptyCount : 1;

        // If not endgame, iterate. If endgame, just do one deep search (Negamax will finish).
        // Fix (User Request): If not endgame, we still want to go deep within time limit, not depth 1.
        let targetDepth = (emptyCount <= 12) ? 64 : 60; // Max depth 60 is effectively full search for remaining.

        for (let depth = 1; depth <= targetDepth; depth++) {
            if (this.checkTime()) break;

            let score = -Infinity;
            let currentBestMove = null;

            // Sort moves?
            // Simplified move ordering could go here.

            try {
                // Alpha-Beta at root
                let alpha = -Infinity;
                let beta = Infinity;

                // Shuffle moves at root for variety
                // Actually keep previous best move first if we had transpositions/ordering, simpler here to just shuffle or keep default.
                // this.shuffle(moves); 

                for (let move of moves) {
                    const nextBoard = board.clone();
                    nextBoard.makeMove(move.x, move.y);

                    let val = -this.negamax(nextBoard, depth - 1, -beta, -alpha);

                    if (this.timeout) throw "timeout";

                    if (val > alpha) {
                        alpha = val;
                        currentBestMove = move;
                    }
                }

                if (currentBestMove) {
                    bestMove = currentBestMove;
                    // console.log(`Depth ${depth} complete. Best: ${bestMove.x},${bestMove.y} Score: ${alpha}`);
                }

                // If endgame matches depth, we are done.
                if (depth >= emptyCount) break;

            } catch (e) {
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
            if (this.checkTime()) this.timeout = true;
        }
        if (this.timeout) return alpha; // Abort

        if (depth === 0 || board.isGameOver()) {
            // Endgame Perfect Evaluation
            // If game is over, always use PerfectEvaluator (disc count)
            if (board.isGameOver()) {
                let score = board.count(BLACK) - board.count(WHITE);
                // Normalize to perspective (Negamax expects score relative to current player, 
                // but game over means no current player? 
                // Wait, if it's game over, board.currentColor is irrelevant or last player?
                // Negamax context: We are at a node.
                // The caller of this function was the player who just moved.
                // This function is for "current player" to move (none).
                // We return score from perspective of board.currentColor?
                // Wait, if game over, currentColor doesn't matter.
                // We usually return simple score (Black - White) * (Perspective).
                // Inherited from java PerfectEvaluator: `score * board.getCurrentColor()`.

                // If game is over, `board.currentColor` might be set to the player who *would* play next?
                // Let's assume standard Reversi logic:
                // Score = (Black - White).
                // If currentColor is Black, return Score.
                // If currentColor is White, return -Score.
                return score * board.currentColor;
            }

            // If not game over but depth 0:
            // Use MidEvaluator unless we are in "exact search" mode which shouldn't happen at depth 0 
            // if we set depth correctly.
            // But if we want Perfect Search in endgame, we must ensure we reach isGameOver.
            // i.e., depth should be enough to reach end.
            return Evaluator.evaluate(board);
        }

        const moves = board.getValidMoves(board.currentColor);
        if (moves.length === 0) {
            // Pass
            const nextBoard = board.clone();
            // Manually switch turn without changing board
            nextBoard.currentColor = -nextBoard.currentColor;
            nextBoard.turns++; // Technically a turn passed?

            return -this.negamax(nextBoard, depth, -beta, -alpha); // Depth reduciton? Usually pass doesn't reduce depth in some variations, but let's reduce to avoid infinite loops if any logic error.
            // Actually, in Othello pass is a move. depth-1.
            // But if both pass, game over - caught by isGameOver.
        }

        /* Move Ordering (Optional but good) */
        // Move ordering helps alpha-beta pruning. 
        // Simple heuristic: Corner moves first?

        let bestVal = -Infinity;

        for (let move of moves) {
            const nextBoard = board.clone();
            nextBoard.makeMove(move.x, move.y);

            let val = -this.negamax(nextBoard, depth - 1, -beta, -alpha);

            if (this.timeout) return alpha;

            if (val > bestVal) {
                bestVal = val;
            }
            if (val > alpha) {
                alpha = val;
            }
            if (alpha >= beta) {
                break; // Prune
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
