import { Grid } from "../grid/grid.js";
import { PathfinderCell } from "./pathfinder-cell.js";
import { Heap } from "../min-heap/heap.js";

export class AStarSolver {
    private closedList = new Set<PathfinderCell>;
    private openList: Heap<PathfinderCell>;
    private _status: "solving" | "drawingPath" | "solved" | "unsolvable" = "solving";
    private cameFrom = new Map<PathfinderCell, PathfinderCell>();
    private currentPathIdx = 0;
    private path: PathfinderCell[] = [];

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
        dt;
        this.end;
        this.cameFrom;

        if (this.openList.size === 0 && this.status === "solving") {
            this._status = "unsolvable"
            return this._status;
        }

        if (this._status === "solved") {
            return this._status;
        }

        if (this._status === "drawingPath") {
            console.log(`Path length: ${this.end.g}`);

            this.path = new Array(this.end.g);
            this.path[this.path.length - 1] = this.end;
            let currentPathCell = this.end;
            for (let i = this.path.length - 1; i > 0; i--) {
                const parent = this.cameFrom.get(currentPathCell);
                if (parent === this.start || !parent) {
                    break;
                }
                this.path[i] = parent;
                currentPathCell = parent;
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

        const current = this.openList.poll();
        if (!current || current.isEnd()) {
            this._status = "drawingPath";
            return this._status;
        }

        console.log(`[${current.x},${current.y}] - h: ${current.h}, g: ${current.g}, f: ${current.f}`);

        const neighbours = this.grid.neighboursOf(current);

        neighbours
            .forEach((n) => {
                if (!n || this.closedList.has(n) || n.isStart() || n.isWall()) {
                    return;
                }
                n.setG(current.g + 1);
                this.closedList.add(n);
                this.openList.add(n);
                this.cameFrom.set(n, current);
                if (!n.isEnd()) {
                    this.visited(n);
                }
            });

        return this._status;
    }

    visited(cell: PathfinderCell) {
        cell.setVisited();
    }
}
