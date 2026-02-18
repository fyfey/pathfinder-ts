import { Cell } from "../grid/cell.js";
import colours from "../colours.js";
import { GameEngine } from "../engine/game-engine.js";
import { Grid } from "../grid/grid.js";
import { Coords } from "../types.js";
import { Pathfinder } from "./pathfinder.js";
import config from "../config.js";

export enum CellType {
    Empty,
    Start,
    End,
    Wall,
    Path,
    Open,
    Visited,
    Current,
}

const colourMap = new Map<CellType, string>();

colourMap
    .set(CellType.Empty, colours.bg)
    .set(CellType.Start, colours.start)
    .set(CellType.End, colours.end)
    .set(CellType.Wall, colours.wall)
    .set(CellType.Open, colours.open)
    .set(CellType.Visited, colours.visited)
    .set(CellType.Path, colours.path)
    .set(CellType.Current, colours.current);

export class PathfinderCell extends Cell {
    private type: CellType = CellType.Empty;
    private mouseover = false;
    private _g = 0;
    private _h = 0;
    private _f = 0;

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


    calcH() {
        if (!this.pathfinder.target) {
            this._h = Infinity;
            return;
        }
        const xDiff = this.coords.x - this.pathfinder.target.x
        const yDiff = this.coords.y - this.pathfinder.target.y

        this._h = Math.abs(xDiff) + Math.abs(yDiff);
    }

    get h() {
        return this._h;
    }

    calcF() {
        this._f = this.g + (this.h * 1.2);
    }

    get f() {
        return this._f;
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

    setOpen() {
        this.type = CellType.Open;
    }

    setCurrent() {
        this.type = CellType.Current;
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
            default:
                bgColor = colourMap.get(this.type);
                break;

        }

        const { x, y } = this.getCoords();

        this.engine.draw.rect(x, y, this.size, this.size, bgColor);

        if (config.drawStats) {
            if (this.h > 0) {
                this.engine.draw.text(this.h.toString(), x + 2, y + 8, "#000000");
            }
            if (this.g > 0) {
                this.engine.draw.text(this.g.toString(), x + 2, y + (this.size - 5), "#000000");
            }
            if (this.f > 0) {
                this.engine.draw.text(this.f.toString(), x + (this.size - 10), y + (this.size - 5), "#000000");
            }
        }
    }

    reset() {
        this._h = 0;
        this._g = 0;
        this._f = 0;
    }

    getType() {
        return this.type;
    }
}
