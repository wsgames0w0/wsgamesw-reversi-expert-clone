class Board {
    constructor() {
        this.rawBoard = new Int8Array((BOARD_SIZE + 2) * (BOARD_SIZE + 2)).fill(EMPTY);
        this.currentColor = BLACK;
        this.turns = 0;
        this.init();
    }

    init() {
        this.rawBoard.fill(EMPTY);
        // Set sentinel (walls)
        // Actually, just using array bounds check or coordinate bounds check is often simpler in JS unless using strict 1D array optimization for performance.
        // The java reference used a padded board? The code showed `lines[0][y - 1] = board.getColor(new Point(1, y))` so likely 1-indexed or padded.
        // Let's use 0-indexed 2D logic for simplicity in JS, or 1D if we want. 2D is easier to debug.
        // But for performance in AI, 1D is better.
        // Let's stick to 2D 0-indexed for "Board" class interface, internal representation can be whatever.

        // Let's just use a simple 8x8 2D array logic mapped to 1D flat array for easy cloning.
        this.grid = new Int8Array(64).fill(EMPTY);

        // Initial setup
        this.set(3, 3, WHITE);
        this.set(4, 3, BLACK);
        this.set(3, 4, BLACK);
        this.set(4, 4, WHITE);

        this.currentColor = BLACK;
        this.turns = 0;
    }

    // copy() {
    //     const b = new Board();
    //     b.grid = new Int8Array(this.grid);
    //     b.currentColor = this.currentColor;
    //     b.turns = this.turns;
    //     return b;
    // }
    // Clone is faster if we don't recreate class instance every time, but necessary for minimax.
    clone() {
        const b = new Board();
        b.grid.set(this.grid);
        b.currentColor = this.currentColor;
        b.turns = this.turns;
        return b;
    }

    get(x, y) {
        if (x < 0 || x >= BOARD_SIZE || y < 0 || y >= BOARD_SIZE) return null; // Sentinel behavior?
        return this.grid[y * BOARD_SIZE + x];
    }

    set(x, y, color) {
        this.grid[y * BOARD_SIZE + x] = color;
    }

    count(color) {
        let c = 0;
        for (let i = 0; i < 64; i++) {
            if (this.grid[i] === color) c++;
        }
        return c;
    }

    // Returns list of {x, y}
    getValidMoves(color) {
        const moves = [];
        for (let y = 0; y < BOARD_SIZE; y++) {
            for (let x = 0; x < BOARD_SIZE; x++) {
                if (this.isValidMove(x, y, color)) {
                    moves.push({ x, y });
                }
            }
        }
        return moves;
    }

    isValidMove(x, y, color) {
        if (this.get(x, y) !== EMPTY) return false;

        for (let dir of DXY) {
            let dx = dir[0];
            let dy = dir[1];
            let nx = x + dx;
            let ny = y + dy;
            let hasOpponent = false;

            while (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE) {
                const c = this.get(nx, ny);
                if (c === -color) {
                    hasOpponent = true;
                } else if (c === color) {
                    if (hasOpponent) return true;
                    else break;
                } else { // EMPTY
                    break;
                }
                nx += dx;
                ny += dy;
            }
        }
        return false;
    }

    makeMove(x, y) {
        if (!this.isValidMove(x, y, this.currentColor)) return false;

        this.set(x, y, this.currentColor);

        for (let dir of DXY) {
            let dx = dir[0];
            let dy = dir[1];
            let nx = x + dx;
            let ny = y + dy;
            let flippable = [];

            while (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE) {
                const c = this.get(nx, ny);
                if (c === -this.currentColor) {
                    flippable.push({ x: nx, y: ny });
                } else if (c === this.currentColor) {
                    if (flippable.length > 0) {
                        for (let p of flippable) {
                            this.set(p.x, p.y, this.currentColor);
                        }
                    }
                    break;
                } else {
                    break;
                }
                nx += dx;
                ny += dy;
            }
        }

        this.currentColor = -this.currentColor; // Switch turn
        this.turns++;
        return true;
    }

    hasValidMove(color) {
        // Optimization: return true on first found
        for (let y = 0; y < BOARD_SIZE; y++) {
            for (let x = 0; x < BOARD_SIZE; x++) {
                if (this.isValidMove(x, y, color)) return true;
            }
        }
        return false;
    }

    isGameOver() {
        return !this.hasValidMove(BLACK) && !this.hasValidMove(WHITE);
    }

    // Creating specific helpers for Evaluator
    // Java code: board.getMovablePos(color).size()
    getMovableCount(color) {
        let count = 0;
        for (let start = 0; start < 64; start++) {
            // To optimize, maybe don't reuse isValidMove which loops directions.
            // But for JS version, simple reuse is fine.
            const x = start % BOARD_SIZE;
            const y = Math.floor(start / BOARD_SIZE);
            if (this.isValidMove(x, y, color)) count++;
        }
        return count;
    }

    // board.getLiberty(point)
    // Liberty usually means empty squares around a point.
    getLiberty(x, y) {
        let lib = 0;
        for (let dir of DXY) {
            let nx = x + dir[0];
            let ny = y + dir[1];
            if (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE) {
                if (this.get(nx, ny) === EMPTY) lib++;
            }
        }
        return lib;
    }
}
