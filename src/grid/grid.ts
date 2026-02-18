import { Cell } from "./cell.js";
import { GameEngine } from "../engine/game-engine.js";
import { Coords } from "../types.js";
import { CellFactory } from "./cell-factory.js";
import colours from "../colours.js"
import config from "../config.js";

export class Grid<T extends Cell> {
    private cells: T[] = [];
    constructor(
        readonly width: number,
        readonly height: number,
        private cellSize: number,
        private cellFactory: CellFactory<T>,
        private game: GameEngine,
    ) {
        for (let i = 0; i < (this.width * this.height); i++) {
            this.cells.push(this.cellFactory.make(this.indexToCoord(i), this.cellSize, this, this.game));
        }
    }

    neighboursOf(cell: T): (T | undefined)[] {
        const [x, y] = [cell.x, cell.y];
        return [
            this.getCell(x, y - 1), // north
            this.getCell(x + 1, y), // east
            this.getCell(x, y + 1), // south
            this.getCell(x - 1, y), // west
        ].filter(Boolean)
    }

    // coordToIndex({ x, y }: Coords) {
    //     return (y - 1) * this.width + x - 1;
    // }

    indexToCoord(i: number): Coords {
        const y = Math.floor(((i + this.height) / this.height) - 1);
        const x = i - (y * this.width);

        return { x, y };
    }

    cellAtPixel(px: number, py: number): T | null {
        // translate by gutter
        const x0 = px - config.gutter;
        const y0 = py - config.gutter;

        const step = config.size + config.gap;

        const gx = Math.floor(x0 / step);
        const gy = Math.floor(y0 / step);

        if (gx < 0 || gx >= this.width || gy < 0 || gy >= this.height) return null;

        // reject clicks in the "gap"
        const inCellX = (x0 % step) < config.size;
        const inCellY = (y0 % step) < config.size;
        if (!inCellX || !inCellY) return null;

        return this.getCell(gx, gy)!;
    }

    getCell(x: number, y: number): T | undefined {
        if (x < 0 || x > this.width - 1 || y < 0 || y > this.height - 1) {
            return;
        }
        return this.cells[y * this.width + x];
    }

    *[Symbol.iterator]() {
        for (const cell of this.cells) {
            yield cell;
        }
    };

    draw() {
        const width =
            config.width * config.size +
            config.gutter * 2 +
            config.gap * (config.width - 1);
        const height =
            config.height * config.size +
            config.gutter * 2 +
            config.gap * (config.height - 1);
        this.game.draw.rect(0, 0, width, height, colours.border);
        for (const cell of this.cells) {
            cell.draw();
        }
    }
}
