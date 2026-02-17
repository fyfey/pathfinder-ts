import { GameEngine } from "../engine/game-engine";
import { Grid } from "./grid.js";
import { Coords } from "../types";
import config from "../config.js";


export abstract class Cell {
    constructor(
        protected coords: Coords,
        protected size: number,
        protected grid: Grid<any>,
        protected engine: GameEngine
    ) {
        this.grid;
    }

    get x() {
        return this.coords.x;
    }

    get y() {
        return this.coords.y;
    }

    abstract draw(): void;

    getCoords() {
        return {
            x: this.coords.x * this.size + (config.gap * this.coords.x) + config.gutter,
            y: this.coords.y * this.size + (config.gap * this.coords.y) + config.gutter
        }
    }

    containsPoint(px: number, py: number) {
        const { x, y } = this.getCoords();
        return px >= x && px < x + this.size && py >= y && py < y + this.size;
    }
}
