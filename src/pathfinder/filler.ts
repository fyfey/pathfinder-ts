import { Queue } from "../engine/queue.js";
import { Grid } from "../grid/grid.js";
import { CellType, PathfinderCell } from "./pathfinder-cell.js";

export class Filler {
    private seen = new Set<PathfinderCell>;
    private queue = new Queue<PathfinderCell>();
    private mode: CellType.Empty | CellType.Wall;
    private _status: "running" | "done" = "running";
    private stepsPerStep = 12;
    private currentStep = 0;

    constructor(initial: PathfinderCell, private grid: Grid<PathfinderCell>) {
        this.queue.enqueue(initial);
        this.seen.add(initial);
        this.mode = initial.isWall() ? CellType.Empty : CellType.Wall;
        this.fill(initial);
    }

    get status() {
        return this._status;
    }

    update(dt: number) {
        dt;
        this.currentStep++;
        while (this.currentStep % this.stepsPerStep !== 0) {
            const current = this.queue.dequeue();
            if (!current) {
                this._status = "done";
                return true;
            }

            const neighbours = this.grid.neighboursOf(current);

            neighbours
                .forEach((n) => {
                    if (!n || this.seen.has(n) || n.isStart() || n.isEnd() || n.getType() === this.mode) {
                        return;
                    }
                    this.seen.add(n);
                    this.queue.enqueue(n);
                    this.fill(n);
                });

            this.currentStep++;
        }
        return false;
    }

    private fill(cell: PathfinderCell) {
        if (this.mode === CellType.Wall) {
            cell.setWall();
        } else {
            cell.setEmpty();
        }
    }
}
