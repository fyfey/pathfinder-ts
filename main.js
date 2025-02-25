const config = {
    width: 10,
    height: 10,
    size: 20,
    gap: 3,
    gutter: 3,
}

const width = config.width * config.size + config.gutter * 2 + config.gap * (config.width - 1);
const height = config.height * config.size + config.gutter * 2 + config.gap * (config.height - 1);

let mouseX = 0
let mouseY = 0
let mouseDown = false;

document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX
    mouseY = e.clientY
})
document.addEventListener('mousedown', () => {
    mouseDown = true
})
document.addEventListener('mouseup', () => {
    mouseDown = false
})

const animations = {}

async function main() {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    content.appendChild(canvas);

    const c = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();

    let last = 0;
    function loop(t) {
        const d = t - last
        const mX = mouseX - rect.left;
        const mY = mouseY - rect.top;
        // console.log(d, t, { mX, mY, rect });
        const g = {
            mX, mY, d, t, mouseDown
        }
        drawBg(c);
        drawGrid(c, g);
        drawCoords(c, g);
        last = t
        requestAnimationFrame(loop)
    }

    requestAnimationFrame(loop);
}
main();

function drawBg(c) {
    c.fillStyle = '#222';
    c.fillRect(0, 0, width, height);
}

function drawCoords(c, g) {
    c.fillStyle = '#fff';
    c.fillText(`x: ${g.mX}, y: ${g.mY}`, width - 80, config.size);
}

function drawGrid(c, g) {
    for (let i = 0; i < config.width; i++) {
        for (let j = 0; j < config.height; j++) {
            c.fillStyle = getGridBg(i, j, g);
            c.fillRect(
                i * config.size + i * config.gap + config.gutter,
                j * config.size + j * config.gap + config.gutter,
                config.size,
                config.size
            );
        }
    }
}

function getGridBg(x, y, g) {
    if (isInGrid(x, y, g.mX, g.mY)) {
        animations[`${x}-${y}`] = g.t + 500;
        return g.mouseDown ? 'lime' : 'red';
    } else {
        if (`${x}-${y}` in animations && animations[`${x}-${y}`] > g.t) {
            return '#660000';
        } else {
            return '#000';
        }
    }
}

function isInGrid(x, y, mX, mY) {
    const minX = x * config.size + ((x * config.gap) - 1) + config.gutter;
    const maxX = minX + config.size;
    const minY = y * config.size + ((y * config.gap) - 1) + config.gutter;
    const maxY = minY + config.size;
    return mX >= minX && mX <= maxX && mY >= minY && mY <= maxY;
}
