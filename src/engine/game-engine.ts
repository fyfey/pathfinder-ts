import { Input } from "./input.js";
import { Draw } from "./draw.js";

export type GameEngineOpts = {
    width: number;
    height: number;
    parentEl: HTMLElement;
    fps: number;
    onUpdate?: (dt: number) => void;
    onDraw?: () => void;
}

export class GameEngine {
    readonly draw: Draw;
    readonly input: Input;
    private canvas: HTMLCanvasElement;
    private step: number;
    private last = 0;
    private acc = 0;
    private updateFn: null | ((ts: number) => void) = null;
    private drawFn: null | (() => void) = null;

    constructor(private opts: GameEngineOpts) {
        this.canvas = document.createElement("canvas");
        this.canvas.width = this.opts.width;
        this.canvas.height = this.opts.height;
        this.canvas.id = "mainCanvas";
        const ctx = this.canvas.getContext("2d");

        this.draw = new Draw(ctx!);
        this.input = new Input();
        this.input.attachMouse(this.canvas);

        this.step = 1 / this.opts.fps;
        this.updateFn = this.opts?.onUpdate ?? null;
        this.drawFn = this.opts?.onDraw ?? null;
    }

    start() {
        this.opts.parentEl.appendChild(this.canvas);
        requestAnimationFrame(this.loop.bind(this))
    }

    private loop(t: number) {
        const timeMs = t / 1000;
        let dt = timeMs - this.last;
        this.last = timeMs;

        // avoid spiral of death
        if (dt > 0.25) {
            dt = 0.25;
        }

        this.acc += dt;
        while (this.acc >= this.step) {
            this.update(this.step);
            this.acc -= this.step;
        }
        this.doDraw();

        requestAnimationFrame(this.loop.bind(this))
    }

    onUpdate(updateFn: (ts: number) => void) {
        this.updateFn = updateFn;
    }

    onDraw(drawFn: () => void) {
        this.drawFn = drawFn;
    }

    private update(dt: number) {
        this.updateFn?.(dt);
    }

    private doDraw() {
        this.drawFn?.();
    }
}
