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
  solveStepsPerSecond: 2,
};

const COLOUR_BG = "#7D7D7D";
const COLOUR_BG_HL = "#A6A6A6";
const COLOUR_BORDER = "#333333";
const COLOUR_WALL = "#000000";
const COLOUR_WALL_HL = "#222222";
const COLOUR_START = "#02FF00";
const COLOUR_START_HL = "#00CC00";
const COLOUR_END = "#FF0000";
const COLOUR_END_HL = "#CC0000";
const COLOUR_PATH = "#E6E664";
const COLOUR_PATH_HL = "#CCCC44";
const COLOUR_VISITED = "#7381A8";
const COLOUR_VISITED_HL = "#5A6B8C";

const CELL_EMPTY = 0;
const CELL_START = 1;
const CELL_END = 2;
const CELL_WALL = 3;
const CELL_PATH = 4;
const CELL_VISITED = 5;

const STATE_PLACING_START = 0;
const STATE_PLACING_END = 1;
const STATE_PLACING_WALLS = 2;
const STATE_SOLVING = 3;
const STATE_SOLVED = 4;

const cellColourMap = {
  [CELL_EMPTY]: COLOUR_BG,
  [CELL_START]: COLOUR_START,
  [CELL_END]: COLOUR_END,
  [CELL_WALL]: COLOUR_WALL,
  [CELL_PATH]: COLOUR_PATH,
  [CELL_VISITED]: COLOUR_VISITED,
};
const cellColourMapHl = {
  [CELL_EMPTY]: COLOUR_BG_HL,
  [CELL_START]: COLOUR_START_HL,
  [CELL_END]: COLOUR_END_HL,
  [CELL_WALL]: COLOUR_WALL_HL,
  [CELL_PATH]: COLOUR_PATH_HL,
  [CELL_VISITED]: COLOUR_VISITED_HL,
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
  // raw mouse X coord
  mouseX: 0,
  // raw mouse Y coord
  mouseY: 0,
  // mouse X relative to canvas
  mX: 0,
  // mouse Y relative to canvas
  mY: 0,
  mouseDown: false,
  state: STATE_PLACING_START,
  cells: new Map(),
  // Canvas context
  c: null,
  // Canvas rect
  rect: null,
  solveStepAcc: 0,
};

function setCellState(x, y, _state) {
  const key = `${x}-${y}`;
  state.cells.set(key, _state);
}
function getCellState(x, y) {
  const key = `${x}-${y}`;
  return state.cells.get(key) || {};
}

document.addEventListener("keyup", (e) => {
  if (e.code === "Space") {
    // Start/pause solving
    state.isSolving = !state.isSolving;
  } else if (e.code === "Escape") {
    // Reset
    state.state = STATE_PLACING_START;
    state.cells.clear();
  }
});
document.addEventListener("mousemove", (e) => {
  state.mouseX = e.clientX;
  state.mouseY = e.clientY;
  state.mX = state.mouseX - state.rect.left;
  state.mY = state.mouseY - state.rect.top;
});
document.addEventListener("mousedown", () => {
  state.mouseDown = true;

  if (state.state === STATE_SOLVING) {
    return;
  }

  handleClickCell();
});
document.addEventListener("mouseup", () => {
  state.mouseDown = false;
});

const animations = {};

async function main() {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  content.appendChild(canvas);

  state.c = canvas.getContext("2d");
  state.rect = canvas.getBoundingClientRect();

  const step = 1000 / config.fps;
  let last = 0;
  let acc = 0;
  let prevState = {};
  function loop(t) {
    const dt = t - last;
    last = t;

    // avoid spiral of death
    if (dt > 250) {
      dt = 250;
    }

    acc += dt;

    while (acc >= step) {
      update(dt);
      acc -= step;
    }
    render();

    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
}
main();

function update(dt) {
  switch (state.state) {
    case STATE_PLACING_START:
      break;
    case STATE_PLACING_END:
      break;
    case STATE_PLACING_WALLS:
      break;
    case STATE_SOLVING:
      break;
    case STATE_SOLVED:
      break;
  }
  if (state.isSolving && !state.prevIsSolving) {
    // Started solving
    console.log("Started solving");
  }
}

function solve() {}

function render() {
  drawBg();
  drawGrid();
  drawCoords();
}

function coordToCell(x, y) {
  const cellX = Math.floor((x - config.gutter) / (config.size + config.gap));
  const cellY = Math.floor((y - config.gutter) / (config.size + config.gap));
  return { cellX, cellY };
}

function drawBg() {
  state.c.fillStyle = COLOUR_BORDER;
  state.c.fillRect(0, 0, width, height);
}

function drawCoords() {
  state.c.fillStyle = "#fff";
  state.c.fillText(`x: ${state.mX}, y: ${state.mY}`, width - 80, config.size);
}

function drawGrid() {
  for (let i = 0; i < config.width; i++) {
    for (let j = 0; j < config.height; j++) {
      state.c.fillStyle = getGridBg(i, j);
      state.c.fillRect(
        i * config.size + i * config.gap + config.gutter,
        j * config.size + j * config.gap + config.gutter,
        config.size,
        config.size,
      );
    }
  }
}

function getGridBg(x, y) {
  const cellState = getCellState(x, y);
  const cellType = cellState.type || CELL_EMPTY;
  if (isInGrid(x, y, state.mX, state.mY) && !state.isSolving) {
    return cellColourMapHl[cellType];
  }
  return cellColourMap[cellType];
  //   return g.mouseDown ? "lime" : "red";
  // } else {
  //   if (`${x}-${y}` in animations && animations[`${x}-${y}`] > g.t) {
  //     return "#660000";
  //   } else {
  //     return "#000";
  //   }
  // }
}

function isInGrid(x, y, mX, mY) {
  const minX = x * config.size + (x * config.gap - 1) + config.gutter;
  const maxX = minX + config.size;
  const minY = y * config.size + (y * config.gap - 1) + config.gutter;
  const maxY = minY + config.size;
  return mX >= minX && mX <= maxX && mY >= minY && mY <= maxY;
}

function handleClickCell() {
  const { cellX, cellY } = coordToCell(state.mX, state.mY);
  const cellState = getCellState(cellX, cellY);
  const currentType = cellState.type || CELL_EMPTY;
  if (
    cellX >= 0 &&
    cellX < config.width &&
    cellY >= 0 &&
    cellY < config.height
  ) {
    let newType;
    switch (currentType) {
      case CELL_EMPTY:
        if (!state.startSet) {
          newType = CELL_START;
          state.startSet = true;
        } else if (!state.endSet) {
          newType = CELL_END;
          state.endSet = true;
        } else {
          newType = CELL_WALL;
        }
        break;
      case CELL_WALL:
        newType = CELL_EMPTY;
        break;
      case CELL_START:
        newType = CELL_EMPTY;
        state.startSet = false;
        break;
      case CELL_END:
        newType = CELL_EMPTY;
        state.endSet = false;
        break;
      default:
        newType = currentType;
        break;
    }
    setCellState(cellX, cellY, { type: newType });
  }
}
