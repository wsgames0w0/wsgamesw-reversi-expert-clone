const MOVABLE_W = 10;
const LIBERTY_W = -1;
const STABLE_W = 100;
const MOVE_C_W = -300;
const MOVE_X_W = -500;
const WING_W = -90;
const BLOCK_W = -50;
const MOUNTAIN_W = -10;

// Corner definitions: {start: [x,y], dirs: [[dx,dy], [dx,dy], [dx,dy]]}
// Java: {p0, d1, d2, d3}
// P0 is corner. D1, D2 are directions along the edges. D3 is diagonal?
// Java code:
// {new Point("a1"), new Point( 1, 0), new Point(0,  1), new Point( 1,  1)} -> Top-Left (0,0), Right, Down, DownRight
// {new Point("a8"), new Point( 1, 0), new Point(0, -1), new Point( 1, -1)} -> Bottom-Left (0,7), Right, Up, UpRight
// {new Point("h1"), new Point(-1, 0), new Point(0,  1), new Point(-1,  1)} -> Top-Right (7,0), Left, Down, DownLeft
// {new Point("h8"), new Point(-1, 0), new Point(0, -1), new Point(-1, -1)} -> Bottom-Right (7,7), Left, Up, UpLeft

const CORNER_DATA = [
    { start: [0, 0], dirs: [[1, 0], [0, 1], [1, 1]] }, // a1
    { start: [0, 7], dirs: [[1, 0], [0, -1], [1, -1]] }, // a8
    { start: [7, 0], dirs: [[-1, 0], [0, 1], [-1, 1]] }, // h1
    { start: [7, 7], dirs: [[-1, 0], [0, -1], [-1, -1]] } // h8
];

class Evaluator {
    static evaluate(board) {
        let color = board.currentColor;

        if (board.count(color) === 0) return -Infinity; // Wipeout
        if (board.count(-color) === 0) return Infinity;

        // Mobility
        let movable = board.getMovableCount(BLACK) - board.getMovableCount(WHITE);

        // Liberty
        let liberty = Evaluator.countLiberty(board, BLACK) - Evaluator.countLiberty(board, WHITE);

        // Corner Analysis
        let blackCorner = Evaluator.checkCorner(board, BLACK);
        let whiteCorner = Evaluator.checkCorner(board, WHITE);

        let stable = blackCorner.stable - whiteCorner.stable;
        let moveC = blackCorner.moveC - whiteCorner.moveC;
        let moveX = blackCorner.moveX - whiteCorner.moveX;

        // Edge Analysis
        let lines = Evaluator.getLine(board);
        let blackEdge = Evaluator.checkEdge(lines, BLACK);
        let whiteEdge = Evaluator.checkEdge(lines, WHITE);

        let wing = blackEdge.wing - whiteEdge.wing;
        let block = blackEdge.block - whiteEdge.block;
        let mountain = blackEdge.mountain - whiteEdge.mountain;

        let score = 0;
        score += movable * MOVABLE_W;
        score += liberty * LIBERTY_W;
        score += stable * STABLE_W;
        score += moveC * MOVE_C_W;
        score += moveX * MOVE_X_W;
        score += wing * WING_W;
        score += block * BLOCK_W;
        score += mountain * MOUNTAIN_W;

        // Adjust score relative to current perspective
        // If color is BLACK (1), score is returned as is (positive is good for BLACK)
        // If color is WHITE (-1), score is multiplied by -1 (positive is good for WHITE from caller's perspective?)
        // The Java code returns `score * color`.
        // If I am BLACK, I want MAX score.
        // If I am WHITE, I want MIN score (if Minimax treats positive as Black adv).
        // BUT the Java code returns `score * color`. This means it returns a "Perspective Score".
        // i.e., Higher is always better for the `color` passed in.
        // My AI logic will likely use Negamax or Minimax where:
        // Maximize for self.
        // So returning `score * color` is correct for Negamax.

        return score * color;
    }

    static countLiberty(board, color) {
        let score = board.count(color) * 8; // DXY.length

        for (let y = 0; y < BOARD_SIZE; y++) {
            for (let x = 0; x < BOARD_SIZE; x++) {
                if (board.get(x, y) === color) {
                    score -= board.getLiberty(x, y);
                }
            }
        }
        return score;
    }

    static checkCorner(board, color) {
        let stable = 0;
        let moveC = 0;
        let moveX = 0;

        let checkpoint = new Array(BOARD_SIZE).fill(0).map(() => new Array(BOARD_SIZE).fill(false));

        for (let cData of CORNER_DATA) {
            let p0 = { x: cData.start[0], y: cData.start[1] };
            let dirs = cData.dirs;

            // Check corner ownership
            if (board.get(p0.x, p0.y) === color) {
                stable++;
                checkpoint[p0.y][p0.x] = true;

                // Check along edges for stable discs
                for (let j = 0; j < 2; j++) { // Only first 2 directions (edges)
                    let dx = dirs[j][0];
                    let dy = dirs[j][1];
                    let currX = p0.x;
                    let currY = p0.y;

                    while (true) {
                        currX += dx;
                        currY += dy;

                        if (currX >= 0 && currX < BOARD_SIZE && currY >= 0 && currY < BOARD_SIZE &&
                            board.get(currX, currY) === color && !checkpoint[currY][currX]) {
                            stable++;
                            checkpoint[currY][currX] = true;
                        } else {
                            break;
                        }
                    }
                }
            }
            else if (board.get(p0.x, p0.y) === EMPTY) {
                // Check C-squares (direction 0 and 1)
                for (let j = 0; j < 2; j++) {
                    let p1 = { x: p0.x + dirs[j][0], y: p0.y + dirs[j][1] }; // Adjacent to corner
                    // Java: p2 = p1 + point[j] -> 2 steps from corner
                    // But wait, Java code says:
                    // if (board.getColor(p1) == color && board.getColor(p2) == EMPTY) -> moveC++??
                    // Wait, standard C-square is the one adjacent to corner.
                    // If I put a stone at C-square (p1), it's bad.
                    // Java logic:
                    /*
                        if (board.getColor(p1) == color && board.getColor(p2) == EMPTY) {
                            corner.moveC++;
                        }
                    */
                    // This implies if we HAVE a stone at p1 (C-square) AND p2 is empty (unprotected?), count as bad.
                    // Let's copy it exactly.
                    let dx = dirs[j][0];
                    let dy = dirs[j][1];
                    let p2 = { x: p1.x + dx, y: p1.y + dy };

                    if (p1.x >= 0 && p1.x < BOARD_SIZE && p1.y >= 0 && p1.y < BOARD_SIZE &&
                        p2.x >= 0 && p2.x < BOARD_SIZE && p2.y >= 0 && p2.y < BOARD_SIZE) {
                        if (board.get(p1.x, p1.y) === color && board.get(p2.x, p2.y) === EMPTY) {
                            moveC++;
                        }
                    }
                }

                // Check X-square (direction 2 - diagonal)
                let pd = dirs[2]; // diagonal
                let pX = { x: p0.x + pd[0], y: p0.y + pd[1] };
                if (pX.x >= 0 && pX.x < BOARD_SIZE && pX.y >= 0 && pX.y < BOARD_SIZE) {
                    if (board.get(pX.x, pX.y) === color) {
                        moveX++;
                    }
                }
            }
        }

        return { stable, moveC, moveX };
    }

    static getLine(board) {
        // Returns 4 arrays of size 8 representing edges
        // Top, Bottom, Left, Right
        let lines = [[], [], [], []];

        // Horizontal (Top: y=0, Bottom: y=7)
        for (let x = 0; x < BOARD_SIZE; x++) {
            lines[0].push(board.get(x, 0));
            lines[1].push(board.get(x, 7));
        }

        // Vertical (Left: x=0, Right: x=7)
        for (let y = 0; y < BOARD_SIZE; y++) {
            lines[2].push(board.get(0, y));
            lines[3].push(board.get(7, y));
        }
        return lines;
    }

    static checkEdge(lines, color) {
        let wing = 0;
        let block = 0;
        let mountain = 0;

        // Java logic:
        /*
        for (int [] line : lines) {
            if (line[0] != EMPTY || line[7] != EMPTY) {
                continue; // If corners are taken, this edge pattern doesn't apply (simplified logic)
            }
        	
            boolean checkpoint = true;
            for (int j = 2; j < 6; j++) { // Inner 4 squares (indices 2,3,4,5 in 8-size array)
                // Wait 1-based indexing in Java?
                // Java code used: `lines[0][y - 1] = ...` where y is 1 to 8. So lines array is 0-7.
                // Java loop: `for (int j = 2; j < 6; j++)`. 
                // Indices: 0(corner), 1(C), 2, 3, 4, 5, 6(C), 7(corner).
                // 2,3,4,5 are the middle 4.
                if (line[j] != color) {
                    checkpoint = false;
                    break;
                }
            }
        	
            if (checkpoint) {
                if (line[1] == EMPTY && line[6] == EMPTY) {
                    edge.block++;
                }
                else if (line[1] == color && line[6] == EMPTY) { // Wing
                    edge.wing++;
                }
                else if (line[1] == EMPTY && line[6] == color) { // Wing
                    edge.wing++;
                }
                else { // Mountain (both C-squares taken?)
                    edge.mountain++;
                }
            }
        }
        */

        for (let line of lines) {
            if (line[0] !== EMPTY || line[7] !== EMPTY) continue;

            let checkpoint = true;
            for (let j = 2; j < 6; j++) {
                if (line[j] !== color) {
                    checkpoint = false;
                    break;
                }
            }

            if (checkpoint) {
                if (line[1] === EMPTY && line[6] === EMPTY) block++;
                else if (line[1] === color && line[6] === EMPTY) wing++;
                else if (line[1] === EMPTY && line[6] === color) wing++;
                else mountain++;
            }
        }

        return { wing, block, mountain };
    }
}
