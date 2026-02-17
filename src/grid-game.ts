import { Cell } from "./grid/cell.js";
import { MouseButton } from "./engine/input.js";

export type CellClick<T extends Cell> = {
    cell: T;
    button: MouseButton;
    alt: boolean;
    ctrl: boolean;
    meta: boolean;
    shift: boolean;
};

export abstract class GridGame<T extends Cell> {
    abstract handleCellClick(ev: CellClick<T>): void;
}
