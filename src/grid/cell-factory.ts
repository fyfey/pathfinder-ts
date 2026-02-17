import { GameEngine } from "../engine/game-engine";
import { Coords } from "../types";
import { Cell } from "./cell";
import { Grid } from "./grid";

export abstract class CellFactory<T extends Cell> {
    abstract make(coords: Coords, cellSize: number, grid: Grid<T>, engine: GameEngine): T;
}
