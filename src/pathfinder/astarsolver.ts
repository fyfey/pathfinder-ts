import { Grid } from "../grid/grid.js";
import { PathfinderCell } from "./pathfinder-cell.js";
import { Heap } from "../min-heap/heap.js";

export class AStarSolver {
    private closedList = new Set<PathfinderCell>;
    private openList: Heap<PathfinderCell>;
    private _status: "solving" | "drawingPath" | "solved" | "unsolvable" = "solving";
    private cameFrom = new Map<PathfinderCell, PathfinderCell>();
    private current: PathfinderCell | undefined = undefined;
    private currentPathIdx = 0;
    private path: PathfinderCell[] = [];

    private pathInterval = 0.01;
    private stepInterval = 0.1;
    private stepAccumulator = 0;
    private maxFrameDt = 0.1; // 100ms

    constructor(private start: PathfinderCell, private end: PathfinderCell, private grid: Grid<PathfinderCell>) {
        this.openList = new Heap<PathfinderCell>([this.start], {
            comparator: (a, b) => {
                if (a.f < b.f) return -1;
                if (a.f > b.f) return 1;
                return 0;
            }
        });
    }

    get status() {
        return this._status;
    }

    update(dt: number) {
        dt = Math.min(dt, this.maxFrameDt);

        if (this.openList.size === 0 && this.status === "solving" || this._status === "solved") {
            this._status = "unsolvable"
            return this._status;
        }

        this.stepAccumulator += dt;

        if (this._status === "drawingPath") {
            if (this.stepAccumulator < this.pathInterval) {
                return this._status;
            }
            this.stepAccumulator -= this.pathInterval;

            return this.drawPath();
        }

        if (this.stepAccumulator < this.stepInterval) {
            return this._status;
        }

        this.stepAccumulator -= this.stepInterval;

        return this.step();
    }

    private step() {
        if (this.openList.size === 0 && this.status === "solving") {
            this._status = "unsolvable"
            return this._status;
        }
        if (this._status === "solved") {
            return this._status;
        }

        if (this._status === "drawingPath") {
            return this.drawPath();
        }

        if (this.current !== this.start) {
            this.current?.setVisited();
        }
        this.current = this.openList.poll();
        if (!this.current || this.current.isEnd()) {
            this._status = "drawingPath";
            return this._status;
        }
        if (this.current !== this.start) {
            this.current.setCurrent();
        }
        this.closedList.add(this.current);

        console.log(`[${this.current.x},${this.current.y}] - h: ${this.current.h}, g: ${this.current.g}, f: ${this.current.f}`);

        const neighbours = this.grid.neighboursOf(this.current);

        neighbours
            .forEach((n) => {
                if (!n || this.closedList.has(n) || n.isStart() || n.isWall()) {
                    return;
                }
                if (!this.openList.has(n)) {
                    n.setG(this.current!.g + 1);
                    n.calcH();
                    n.calcF();
                    this.openList.add(n);
                    if (!n.isEnd()) {
                        n.setOpen();
                    }
                    this.cameFrom.set(n, this.current!);
                }
            });

        return this._status;
    }

    drawPath() {
        console.log(`Path length: ${this.end.g}`);

        if (!this.path.length) {
            this.path = new Array(this.end.g);
            this.path[this.path.length - 1] = this.end;
            let currentPathCell = this.end;
            for (let i = this.path.length - 1; i > 0; i--) {
                const parent = this.cameFrom.get(currentPathCell);
                if (parent === this.start || !parent) {
                    break;
                }
                this.path[i - 1] = parent;
                currentPathCell = parent;
            }
        }

        if (this.path[this.currentPathIdx] === this.end) {
            this._status = "solved";
            return this._status;
        }

        const cell = this.path[this.currentPathIdx]
        cell?.setPath();
        this.currentPathIdx++;
        return;
    }
}
