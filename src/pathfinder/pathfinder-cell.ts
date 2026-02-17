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

    constructor(
        override coords: Coords,
        override size: number,
        override grid: Grid<PathfinderCell>,
        override engine: GameEngine,
        private pathfinder: Pathfinder,
    ) {
        super(coords, size, grid, engine);
    }

    handleClick(button: 0 | 2, mods: { shift: boolean; alt: boolean; ctrl: boolean, meta: boolean }) {
        this.pathfinder.handleCellClick({
            cell: this,
            button,
            ...mods,
        });
    }

    isWall() {
        return this.type === CellType.Wall;
    }

    isEmpty() {
        return this.type === CellType.Empty;
    }

    isStart() {
        return this.type === CellType.Start;
    }

    isEnd() {
        return this.type === CellType.End;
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

        }

        const { x, y } = this.getCoords();

        this.engine.draw.rect(x, y, this.size, this.size, bgColor);
    }
}
