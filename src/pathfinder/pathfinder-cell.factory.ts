import { Grid } from "../grid/grid.js";
import { Coords } from "../types.js";
import { GameEngine } from "../engine/game-engine.js";
import { Pathfinder } from "./pathfinder.js";
import { CellFactory } from "../grid/cell-factory.js";
import { PathfinderCell } from "./pathfinder-cell.js";

export class PathfinderCellFactory implements CellFactory<PathfinderCell> {

    constructor(private pathfinder: Pathfinder) { }

    make(coords: Coords, cellSize: number, grid: Grid<PathfinderCell>, engine: GameEngine) {
        return new PathfinderCell(coords, cellSize, grid, engine, this.pathfinder);
    }
}
