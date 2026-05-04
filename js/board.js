class Board {
    constructor() {
        this.rawBoard = new Int8Array((BOARD_SIZE + 2) * (BOARD_SIZE + 2)).fill(EMPTY);
        this.currentColor = BLACK;
        this.turns = 0;
        this.init();
    }

    init() {
        this.rawBoard.fill(EMPTY);
        
        this.grid = new Int8Array(64).fill(EMPTY);

        this.set(3, 3, WHITE);
        this.set(4, 3, BLACK);
        this.set(3, 4, BLACK);
        this.set(4, 4, WHITE);

        this.currentColor = BLACK;
        this.turns = 0;
    }

    clone() {
        const b = new Board();
        b.grid.set(this.grid);
        b.currentColor = this.currentColor;
        b.turns = this.turns;
        return b;
    }

    get(x, y) {
        if (x < 0 || x >= BOARD_SIZE || y < 0 || y >= BOARD_SIZE) {
            return null;
        }

        return this.grid[y * BOARD_SIZE + x];
    }

    set(x, y, color) {
        this.grid[y * BOARD_SIZE + x] = color;
    }

    count(color) {
        let c = 0;

        for (let i = 0; i < 64; i++) {
            if (this.grid[i] === color) {
                c++;
            }
        }

        return c;
    }

    getValidMoves(color) {
        const moves = [];

        for (let y = 0; y < BOARD_SIZE; y++) {
            for (let x = 0; x < BOARD_SIZE; x++) {
                if (this.isValidMove(x, y, color)) {
                    moves.push({x, y});
                }
            }
        }

        return moves;
    }

    isValidMove(x, y, color) {
        if (this.get(x, y) !== EMPTY) {
            return false;
        }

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
                }
                else if (c === color) {
                    if (hasOpponent) {
                        return true;
                    }
                    else {
                        break;
                    }
                }
                else {
                    break;
                }

                nx += dx;
                ny += dy;
            }
        }

        return false;
    }

    makeMove(x, y) {
        if (!this.isValidMove(x, y, this.currentColor)) {
            return false;
        }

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
                    flippable.push({x: nx, y: ny});
                }
                else if (c === this.currentColor) {
                    if (flippable.length > 0) {
                        for (let p of flippable) {
                            this.set(p.x, p.y, this.currentColor);
                        }
                    }

                    break;
                }
                else {
                    break;
                }

                nx += dx;
                ny += dy;
            }
        }

        this.currentColor = -this.currentColor;
        this.turns++;

        return true;
    }

    hasValidMove(color) {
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

    getMovableCount(color) {
        let count = 0;

        for (let start = 0; start < 64; start++) {
            const x = start % BOARD_SIZE;
            const y = Math.floor(start / BOARD_SIZE);

            if (this.isValidMove(x, y, color)) {
                count++;
            }
        }

        return count;
    }

    getLiberty(x, y) {
        let lib = 0;

        for (let dir of DXY) {
            let nx = x + dir[0];
            let ny = y + dir[1];

            if (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE) {
                if (this.get(nx, ny) === EMPTY) {
                    lib++;
                }
            }
        }
        
        return lib;
    }
}
