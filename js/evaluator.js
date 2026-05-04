const MOVABLE_W = 10;
const LIBERTY_W = -1;
const STABLE_W = 100;
const MOVE_C_W = -300;
const MOVE_X_W = -500;
const WING_W = -90;
const BLOCK_W = -50;
const MOUNTAIN_W = -10;

const CORNER_DATA = [
    { start: [0, 0], dirs: [[1, 0], [0, 1], [1, 1]] },
    { start: [0, 7], dirs: [[1, 0], [0, -1], [1, -1]] },
    { start: [7, 0], dirs: [[-1, 0], [0, 1], [-1, 1]] },
    { start: [7, 7], dirs: [[-1, 0], [0, -1], [-1, -1]] }
];

class Evaluator {
    static evaluate(board) {
        let color = board.currentColor;

        if (board.count(color) === 0) {
            return -Infinity;
        }

        if (board.count(-color) === 0) {
            return Infinity;
        }

        let movable = board.getMovableCount(BLACK) - board.getMovableCount(WHITE);

        let liberty = Evaluator.countLiberty(board, BLACK) - Evaluator.countLiberty(board, WHITE);

        let blackCorner = Evaluator.checkCorner(board, BLACK);
        let whiteCorner = Evaluator.checkCorner(board, WHITE);

        let stable = blackCorner.stable - whiteCorner.stable;
        let moveC = blackCorner.moveC - whiteCorner.moveC;
        let moveX = blackCorner.moveX - whiteCorner.moveX;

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

        return score * color;
    }

    static countLiberty(board, color) {
        let score = board.count(color) * 8;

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
            let p0 = {x: cData.start[0], y: cData.start[1]};
            let dirs = cData.dirs;

            if (board.get(p0.x, p0.y) === color) {
                stable++;
                checkpoint[p0.y][p0.x] = true;

                for (let j = 0; j < 2; j++) {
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
                        }
                        else {
                            break;
                        }
                    }
                }
            }
            else if (board.get(p0.x, p0.y) === EMPTY) {
                for (let j = 0; j < 2; j++) {
                    let p1 = {x: p0.x + dirs[j][0], y: p0.y + dirs[j][1]};
                    let dx = dirs[j][0];
                    let dy = dirs[j][1];
                    let p2 = {x: p1.x + dx, y: p1.y + dy};

                    if (p1.x >= 0 && p1.x < BOARD_SIZE && p1.y >= 0 && p1.y < BOARD_SIZE &&
                        p2.x >= 0 && p2.x < BOARD_SIZE && p2.y >= 0 && p2.y < BOARD_SIZE) {
                        if (board.get(p1.x, p1.y) === color && board.get(p2.x, p2.y) === EMPTY) {
                            moveC++;
                        }
                    }
                }

                let pd = dirs[2];
                let pX = { x: p0.x + pd[0], y: p0.y + pd[1] };

                if (pX.x >= 0 && pX.x < BOARD_SIZE && pX.y >= 0 && pX.y < BOARD_SIZE) {
                    if (board.get(pX.x, pX.y) === color) {
                        moveX++;
                    }
                }
            }
        }

        return {stable, moveC, moveX};
    }

    static getLine(board) {
        let lines = [[], [], [], []];

        for (let x = 0; x < BOARD_SIZE; x++) {
            lines[0].push(board.get(x, 0));
            lines[1].push(board.get(x, 7));
        }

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

        for (let line of lines) {
            if (line[0] !== EMPTY || line[7] !== EMPTY) {
                continue;
            }

            let checkpoint = true;

            for (let j = 2; j < 6; j++) {
                if (line[j] !== color) {
                    checkpoint = false;
                    break;
                }
            }

            if (checkpoint) {
                if (line[1] === EMPTY && line[6] === EMPTY) {
                    block++;
                }
                else if (line[1] === color && line[6] === EMPTY) {
                    wing++;
                }
                else if (line[1] === EMPTY && line[6] === color) {
                    wing++;
                }
                else {
                    mountain++;
                }
            }
        }

        return {wing, block, mountain};
    }
}
