import { Input } from './input.js';

/**
 * A* pathfinding algorithm visualizer
 *
 * Controls:
 * - Click to set start, end, and walls
 * - <space> to start/pause solving
 * - <esc> to reset
 */

const config = {
    width: 10,
    height: 10,
    size: 32,
    gap: 2,
    gutter: 3,
    fps: 30,
    solveStepsPerSecond: 16,
};

const impact1 = new Audio("impact1.mp3");

const colours = {
    bg: "#7D7D7D",
    bgHl: "#A6A6A6",
    border: "#333333",
    wall: "#000000",
    wallHl: "#222222",
    start: "#02FF00",
    startHl: "#00CC00",
    end: "#FF0000",
    endHl: "#CC0000",
    path: "#E6E664",
    pathHl: "#CCCC44",
    visited: "#7381A8",
    visitedHl: "#5A6B8C",
}

const cellTypes = {
    empty: 'EMPTY',
    start: 'START',
    end: 'END',
    wall: 'WALL',
    path: 'PATH',
    visited: 'VISITED',
}

const states = {
    placingStart: 'PLACING_START',
    placingEnd: 'PLACING_END',
    placingWalls: 'PLACING_WALLS',
    solving: 'SOLVING',
    solved: 'SOLVED',
    startUnset: 'START_UNSET',
    endUnset: 'END_UNSET',
}

const cellColourMap = {
    [cellTypes.empty]: colours.bg,
    [cellTypes.start]: colours.start,
    [cellTypes.end]: colours.end,
    [cellTypes.wall]: colours.wall,
    [cellTypes.path]: colours.path,
    [cellTypes.visited]: colours.visited,
};
const cellColourMapHl = {
    [cellTypes.empty]: colours.bgHl,
    [cellTypes.start]: colours.startHl,
    [cellTypes.end]: colours.endHl,
    [cellTypes.wall]: colours.wallHl,
    [cellTypes.path]: colours.pathHl,
    [cellTypes.visited]: colours.visitedHl,
};

const width =
    config.width * config.size +
    config.gutter * 2 +
    config.gap * (config.width - 1);
const height =
    config.height * config.size +
    config.gutter * 2 +
    config.gap * (config.height - 1);

const state = {
    mode: states.placingStart,
    cells: new Map(),
    // Canvas context
    c: null,
    // Canvas rect
    rect: null,
    solveStepAcc: 0,
    input: new Input(),
    currentDrag: new Set(),
    dragging: false,
    dragMode: null,
    start: { x: 0, y: 0 },
    end: { x: 0, y: 0 },
};

function setCellState(x, y, _state) {
    const k = keyOf(x, y);
    const existing = state.cells.get(k) || {};
    state.cells.set(k, { ...existing, ..._state });
}
function getCellState(x, y) {
    const key = keyOf(x, y);
    return state.cells.get(key) || {};
}

async function main() {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.id = "mainCanvas";

    state.input.attachMouse(canvas);

    content.appendChild(canvas);

    state.c = canvas.getContext("2d");
    state.rect = canvas.getBoundingClientRect();

    const STEP = 1 / config.fps; // seconds per update
    let last = 0;
    let acc = 0;
    function loop(t) {
        const timeMs = t/1000;
        let dt = timeMs - last;
        last = timeMs;

        // avoid spiral of death
        if (dt > 0.25) {
            dt = 0.25;
        }

        acc += dt;
        while (acc >= STEP) {
            update(dt);
            acc -= STEP;
        }
        render();

        requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
}
main();

function update(dt) {
    const i = state.input.readFrame();

    state.mX = i.mouse.x;
    state.mY = i.mouse.y;

    if (i.keys.released("Space")) {
        if (state.mode === states.solving) {
            // Pause
            state.mode = states.placingWalls;
        } else if (state.mode === states.placingWalls) {
            startSolving();
        }
    }
    if (i.keys.released("Escape")) {
        state.mode = states.placingStart;
        state.cells.clear();
    }

    switch (state.mode) {
        case states.placingStart:
            if (i.mouse.released) {
                handleClickCell();
            }
            break;
        case states.placingEnd:
            if (i.mouse.released) {
                handleClickCell();
            }
            break;
        case states.placingWalls:
            if (i.mouse.down) {
                if (!state.dragging) {
                    state.dragging = true;
                    state.currentDrag.clear();
                }
                handleDrag();
            }
            if (i.mouse.released) {
                state.dragging = false;
                state.dragMode = null;
                state.currentDrag.clear();
            }
            break;
        case states.solving:
            state.solveStepAcc += config.solveStepsPerSecond * dt;

            while (state.solveStepAcc >= 1) {
                const res = state.solver.step();
                state.solveStepAcc -= 1;

                if (res.status !== "RUNNING") {
                    state.mode = states.solved;
                    break;
                }
            }
            break;
        case states.solved:
            break;
    }
}

function startSolving() {
    state.solver = makeAStarSolver({
        cells: state.cells,
        width: config.width,
        height: config.height,
        start: state.start,
        end: state.end,
    });
    state.mode = states.solving;
    state.solveStepAcc = 0;
}

function render() {
    drawBg();
    drawGrid();
    drawOverlay();
}

function coordToCell(x, y) {
    const cellX = Math.floor((x - config.gutter) / (config.size + config.gap));
    const cellY = Math.floor((y - config.gutter) / (config.size + config.gap));
    return { cellX, cellY };
}

function drawBg() {
    state.c.fillStyle = colours.border;
    state.c.fillRect(0, 0, width, height);
}

function drawOverlay() {
    state.c.fillStyle = "#fff";
    state.c.fillText(
        `x: ${state.mX}, y: ${state.mY}, state: ${state.mode}`,
        10,
        config.size,
    );
}

function drawGrid() {
    for (let i = 0; i < config.width; i++) {
        for (let j = 0; j < config.height; j++) {
            state.c.fillStyle = getCellBg(i, j);
            state.c.fillRect(
                i * config.size + i * config.gap + config.gutter,
                j * config.size + j * config.gap + config.gutter,
                config.size,
                config.size,
            );
        }
    }
}

function getCellBg(x, y) {
    const cellState = getCellState(x, y);
    const cellType = cellState.type || cellTypes.empty;
    if (isInGrid(x, y, state.mX, state.mY) && !state.mode === states.solving) {
        return cellColourMapHl[cellType];
    }
    const colour = cellColourMap[cellType];

    return colour;
}

function isInGrid(x, y, mX, mY) {
    const minX = x * config.size + (x * config.gap - 1) + config.gutter;
    const maxX = minX + config.size;
    const minY = y * config.size + (y * config.gap - 1) + config.gutter;
    const maxY = minY + config.size;
    return mX >= minX && mX <= maxX && mY >= minY && mY <= maxY;
}

function handleDrag() {
    const { cellX, cellY } = coordToCell(state.mX, state.mY);
    const cellState = getCellState(cellX, cellY);
    const currentType = cellState.type || cellTypes.empty;
    if (
        cellX < 0 ||
        cellX > config.width ||
        cellY < 0 ||
        cellY > config.height
    ) {
        return;
    }

    const key = `${cellX}-${cellY}`;
    if (state.currentDrag.has(key)) {
        return;
    }
    state.currentDrag.add(key);
    switch (currentType) {
        case cellTypes.empty:
        case cellTypes.visited:
        case cellTypes.path:
            if (!state.dragMode) {
                state.dragMode = cellTypes.wall;
            }
            if (state.mode === states.placingWalls && state.dragMode === cellTypes.wall) {
                setCellState(cellX, cellY, { type: cellTypes.wall });
            }
            break;
        case cellTypes.wall:
            if (!state.dragMode) {
                state.dragMode = cellTypes.empty;
            }
            if (state.mode === states.placingWalls && state.dragMode === cellTypes.empty) {
                setCellState(cellX, cellY, { type: cellTypes.empty });
            }
            break;
    }
}

function handleClickCell() {
    const { cellX, cellY } = coordToCell(state.mX, state.mY);
    const cellState = getCellState(cellX, cellY);
    const currentType = cellState.type || cellTypes.empty;
    if (
        cellX < 0 ||
        cellX > config.width ||
        cellY < 0 ||
        cellY > config.height
    ) {
        return;
    }
    let newType;
    switch (currentType) {
        case cellTypes.visited:
        case cellTypes.path:
        case cellTypes.empty:
            switch (state.mode) {
                case states.placingStart:
                    // impact1.cloneNode(true).play();
                    newType = cellTypes.start;
                    state.mode = states.placingEnd;
                    state.start = { x: cellX, y: cellY };
                    break;
                case states.placingEnd:
                    // impact1.cloneNode(true).play();
                    newType = cellTypes.end;
                    state.mode = states.placingWalls;
                    state.end = { x: cellX, y: cellY };
                    break;
                case states.placingWalls:
                    // impact1.cloneNode(true).play();
                    newType = cellTypes.wall;
                    break;
                case states.startUnset:
                    newType = cellTypes.start;
                    state.mode = states.placingWalls;
                    state.start = { x: cellX, y: cellY };
                    break;
                case states.endUnset:
                    newType = cellTypes.end;
                    state.mode = states.placingWalls;
                    state.end = { x: cellX, y: cellY };
                    break;
            }
            break;
        case cellTypes.wall:
            if (state.mode === states.startUnset) {
                newType = cellTypes.start;
                state.mode = states.placingWalls;
                state.start = { x: cellX, y: cellY };
            } else if (state.mode === states.endUnset) {
                newType = cellTypes.end;
                state.mode = states.placingWalls;
                state.end = { x: cellX, y: cellY };
            } else {
                newType = cellTypes.empty;
            }
            break;
        case cellTypes.start:
            if (state.mode === states.placingEnd) {
                state.mode = states.placingStart;
                newType = cellTypes.empty;
            } else if (state.mode === states.endUnset) {
                state.mode = states.startUnset;
                newType = cellTypes.end;
                state.end = { x: cellX, y: cellY };
            } else {
                state.mode = states.startUnset;
                newType = cellTypes.empty;
            }
            break;
        case cellTypes.end:
            if (state.mode === states.startUnset) {
                state.mode = states.endUnset;
                newType = cellTypes.start;
                state.start = { x: cellX, y: cellY };
            } else {
                state.mode = states.endUnset;
                newType = cellTypes.empty;
            }
            break;
        default:
            newType = currentType;
            break;
    }
    setCellState(cellX, cellY, { type: newType });
}

function keyOf(x, y) {
    return `${x}-${y}`;
}
function isWalkableCellType(type) {
    return type !== cellTypes.wall;
}


function makeAStarSolver({ cells, width, height, start, end }) {
    console.log({ width, height});
    const inBounds = (x, y) => x >= 0 && y >= 0 && x < width && y < height;

    const startKey = keyOf(start.x, start.y);
    const endKey = keyOf(end.x, end.y);

    let currentKey = startKey;

    function setCellType(x, y, type) {
        setCellState(x, y, { type });
    }

    function parseKey(k) {
        const [xStr, yStr] = k.split('-');
        return { x: Number(xStr), y: Number(yStr) };
    }

    // neighboursOf returns walkable neighbours. East, South, West, North
    function neighboursOf(x, y) {
        return [
            { name: 'east', x: x + 1, y }, // East
            { name: 'south', x, y: y + 1 }, // South
            { name: 'west', x: x - 1, y }, // West
            { name: 'north', x, y: y - 1 }, // North
        ].filter(p => inBounds(p.x, p.y));
    }

    return {
        step() {
            console.log("A* step", currentKey);
            const { x: cx, y: cy } = parseKey(currentKey);
            const neighbours = neighboursOf(cx, cy);
            const east = neighbours[0];

            setCellType(east.x, east.y, cellTypes.visited);

            currentKey = keyOf(east.x, east.y);

            return { status: currentKey === endKey ? "SOLVED" : "RUNNING" }
        }
    };
}
