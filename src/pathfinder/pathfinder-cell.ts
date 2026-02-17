import { Cell } from "../grid/cell.js";
import colours from "../colours.js";
import { GameEngine } from "../engine/game-engine.js";
import { Grid } from "../grid/grid.js";
import { Coords } from "../types.js";
import { Pathfinder } from "./pathfinder.js";

export enum CellType {
    Empty,
    Start,
    End,
    Wall,
    Path,
    Visited
}

const colourMap = new Map<CellType, string>();

colourMap
    .set(CellType.Empty, colours.bg)
    .set(CellType.Start, colours.start)
    .set(CellType.End, colours.end)
    .set(CellType.Wall, colours.wall)
    .set(CellType.Visited, colours.visited)
    .set(CellType.Path, colours.path);

export class PathfinderCell extends Cell {
    private type: CellType = CellType.Empty;
    private mouseover = false;
    private _g = 0;

    constructor(
        override coords: Coords,
        override size: number,
        override grid: Grid<PathfinderCell>,
        override engine: GameEngine,
        private pathfinder: Pathfinder,
    ) {
        super(coords, size, grid, engine);
    }

    get g() {
        return this._g;
    }

    setG(g: number) {
        this._g = g;
    }

    get h() {
        if (!this.pathfinder.target) {
            return Infinity;
        }
        const xDiff = this.coords.x - this.pathfinder.target.x
        const yDiff = this.coords.y - this.pathfinder.target.y
        return Math.abs(xDiff) + Math.abs(yDiff);
    }

    get f() {
        return this.g + this.h;
    }


    handleClick(button: 0 | 2, mods: { shift: boolean; alt: boolean; ctrl: boolean, meta: boolean }) {
        this.pathfinder.handleCellClick({
            cell: this,
            button,
            ...mods,
        });
    }

    isType(type: CellType) {
        return this.type === type;
    }

    isWall() {
        return this.isType(CellType.Wall);
    }

    isEmpty() {
        return this.isType(CellType.Empty);
    }

    isStart() {
        return this.isType(CellType.Start);
    }

    isEnd() {
        return this.isType(CellType.End);
    }

    isPath() {
        return this.type === CellType.Path;
    }

    isVisited() {
        return this.type === CellType.Visited;
    }

    setEmpty() {
        this.type = CellType.Empty;
    }

    setStart() {
        this.type = CellType.Start;
    }

    setEnd() {
        this.type = CellType.End;
    }

    setWall() {
        this.type = CellType.Wall;
    }

    setVisited() {
        this.type = CellType.Visited;
    }

    setPath() {
        this.type = CellType.Path;
    }

    mouseOver() {
        this.mouseover = true;
    }

    mouseOut() {
        this.mouseover = false;
    }

    draw() {
        let bgColor;
        switch (this.type) {
            case CellType.Empty:
                bgColor = this.mouseover ? colours.bgHl : colours.bg;
                break;
            case CellType.Start:
                bgColor = this.mouseover ? colours.startHl : colours.start;
                break;
            case CellType.End:
                bgColor = this.mouseover ? colours.endHl : colours.end;
                break;
            case CellType.Wall:
                bgColor = this.mouseover ? colours.wallHl : colours.wall;
                break;
            case CellType.Path:
                bgColor = colours.path;
                break;
            case CellType.Visited:
                bgColor = colours.visited;
                break;

        }

        const { x, y } = this.getCoords();

        this.engine.draw.rect(x, y, this.size, this.size, bgColor);
    }

    getType() {
        return this.type;
    }
}
