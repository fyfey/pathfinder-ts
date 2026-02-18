import { GameEngine } from "../engine/game-engine.js";
import { InputEvents } from "../engine/input.js";
import { CellClick, GridGame } from "../grid-game.js";
import { Grid } from "../grid/grid.js";
import { CellType, PathfinderCell } from "./pathfinder-cell.js";
import { PathfinderCellFactory } from "./pathfinder-cell.factory.js"
import { Filler } from "./filler.js";
import { AStarSolver } from "./astarsolver.js";

export enum RunMode {
    Editing = "EDITING",
    Solving = "SOLVING",
    Solved = "SOLVED",
    Unsolvable = "UNSOLVABLE",
}

export enum EditTool {
    PlaceStart = "PLACE_START",
    PlaceEnd = "PLACE_END",
    Walls = "WALLS",
}

export type PathfinderOpts = {
    width: number;
    height: number;
    cellSize: number;
}

export class Pathfinder implements GridGame<PathfinderCell> {
    runMode: RunMode = RunMode.Editing;
    tool: EditTool = EditTool.PlaceStart;
    startCell: PathfinderCell | null = null;
    endCell: PathfinderCell | null = null;
    grid: Grid<PathfinderCell>;

    dragging = false;
    currentDrag = new Set<PathfinderCell>();
    dragMode: CellType.Empty | CellType.Wall | null = null;

    hoveredCell: PathfinderCell | null = null;
    filler: Filler | null = null;
    solver: AStarSolver | null = null;

    constructor(private game: GameEngine, opts: PathfinderOpts) {
        const factory = new PathfinderCellFactory(this);
        this.grid = new Grid<PathfinderCell>(opts.width, opts.height, opts.cellSize, factory, this.game);

        this.game.onUpdate(this.update.bind(this));
        this.game.onDraw(this.draw.bind(this));
    }

    get needsStart() {
        return !this.startCell;
    }

    get needsEnd() {
        return !this.endCell;
    }

    get target() {
        return this.endCell;
    }

    update(dt: number) {
        const events = this.game.input.readFrame();

        this.handleDrag(events);
        this.handleClick(events);
        this.handleHover(events);
        this.handleFill(events, dt);
        this.handleReset(events, dt);

        this.handleSolve(events, dt);
    }

    draw() {
        this.grid.draw();
    }

    handleDrag(events: InputEvents) {
        if (this.runMode !== RunMode.Editing || this.tool !== EditTool.Walls || events.mouse.meta) {
            return;
        }
        if (events.mouse.released) {
            this.dragging = false;
            this.dragMode = null;
            this.currentDrag.clear();
            return;
        }
        if (!events.mouse.down) {
            return;
        }

        const cell = this.grid.cellAtPixel(events.mouse.x, events.mouse.y);
        if (cell === null || cell.isStart() || cell.isEnd() || this.currentDrag.has(cell)) {
            return;
        }

        if (!this.dragging) {
            this.dragging = true;
            this.currentDrag.clear();
        }

        this.currentDrag.add(cell);
        if (cell.isEmpty()) {
            if (this.dragMode === null) {
                this.dragMode = CellType.Wall;
            }
            if (this.runMode === RunMode.Editing && this.dragMode === CellType.Wall) {
                cell.setWall();
            }
        } else if (cell.isWall()) {
            if (this.dragMode === null) {
                this.dragMode = CellType.Empty;
            }
            if (this.runMode === RunMode.Editing && this.dragMode === CellType.Empty) {
                cell.setEmpty();
            }
        }
    }

    handleClick(events: InputEvents) {
        if (events.mouse.released && this.tool !== EditTool.Walls) {
            const cell = this.grid.cellAtPixel(events.mouse.x, events.mouse.y);
            if (cell === null) {
                return;
            }
            this.handleCellClick({
                cell,
                button: events.mouse.button,
                alt: events.mouse.alt,
                ctrl: events.mouse.ctrl,
                meta: events.mouse.meta,
                shift: events.mouse.shift,
            });
        }
    }

    handleHover(events: InputEvents) {
        if (this.runMode !== RunMode.Editing) {
            return;
        }
        const cell = this.grid.cellAtPixel(events.mouse.x, events.mouse.y);
        if (cell !== null && events.mouse.inCanvas) {
            this.handleCellMouseOver(cell);
        } else {
            this.handleCellMouseOut();
        }
        if (events.mouse.leftCanvas || this.runMode !== RunMode.Editing) {
            this.handleCellMouseOut();
        }
    }

    handleFill(events: InputEvents, dt: number) {
        if (this.filler && this.filler.status === "running") {
            this.filler.update(dt);
        } else if (this.filler && this.filler.status === "done") {
            this.filler = null;
        } else if (!this.filler && this.runMode === RunMode.Editing && events.mouse.released && events.mouse.meta) {
            const cell = this.grid.cellAtPixel(events.mouse.x, events.mouse.y);
            if (!cell || !(cell.isWall() || cell.isEmpty())) {
                return;
            }
            this.filler = new Filler(cell, this.grid);
        }
    }

    handleSolve(events: InputEvents, dt: number) {
        if (this.runMode !== RunMode.Editing && events.keys.released('Space')) {
            this.runMode = RunMode.Editing;
            // reset all visited & paths back to empty;
            for (const cell of this.grid) {
                if (!cell.isStart() && !cell.isEnd() && !cell.isWall()) {
                    cell.setEmpty();
                    cell.reset();
                }
            }
        } else if (this.solver && this.runMode !== RunMode.Editing) {
            this.handleCellMouseOut();
            const status = this.solver.update(dt);
            if (status === "solved") {
                this.solver = null;
                this.runMode = RunMode.Solved;
            }
            if (status === "unsolvable") {
                this.solver = null;
                this.runMode = RunMode.Unsolvable;
                alert("Not solvable!");
            }
        } else if (this.runMode === RunMode.Editing && events.keys.released('Space') && this.startCell && this.endCell) {
            this.runMode = RunMode.Solving;
            this.solver = new AStarSolver(this.startCell, this.endCell, this.grid);
            console.log("start solving")
        }
    }

    handleReset(events: InputEvents, dt: number) {
        if (events.keys.pressed('Escape')) {
            for (const cell of this.grid) {
                cell.setEmpty();
                cell.reset();
            }
            this.startCell = null;
            this.endCell = null;
            this.runMode = RunMode.Editing;
            this.tool = EditTool.PlaceStart;
        }
        dt;
    }

    handleCellClick(ev: CellClick<PathfinderCell>) {
        if (this.runMode === RunMode.Solving) {
            return;
        }

        const cell = ev.cell;
        const tool = this.resolveTool();

        switch (tool) {
            case EditTool.PlaceStart:
                this.setStart(cell);
                break;
            case EditTool.PlaceEnd:
                this.setEnd(cell);
                break;
            case EditTool.Walls:
                this.toggleWall(cell);
                break;
        }
        this.resolveTool();
    }

    handleCellMouseOver(cell: PathfinderCell) {
        if (this.hoveredCell === cell) {
            return;
        }
        this.handleCellMouseOut();
        this.hoveredCell = cell;
        cell.mouseOver();
    }

    handleCellMouseOut() {
        if (this.hoveredCell === null) {
            return;
        }
        this.hoveredCell.mouseOut();
        this.hoveredCell = null;
    }

    setStart(cell: PathfinderCell) {
        if (cell === this.endCell) {
            this.endCell = null;
        }
        if (cell.isWall()) {
            cell.setEmpty();
        }

        this.startCell?.setEmpty();
        this.startCell = cell;
        cell.setStart();
    }

    setEnd(cell: PathfinderCell) {
        if (cell === this.startCell) {
            this.startCell = null;
        }
        if (cell.isWall()) {
            cell.setEmpty();
        }
        this.endCell?.setEmpty();
        this.endCell = cell;
        cell.setEnd();
    }

    toggleWall(cell: PathfinderCell) {
        if (cell === this.startCell) {
            this.startCell.setEmpty();
            this.startCell = null;
            return;
        }
        if (cell === this.endCell) {
            this.endCell.setEmpty();
            this.endCell = null;
            return;
        }
        cell.isWall() ? cell.setEmpty() : cell.setWall();
    }

    private resolveTool(): EditTool {
        let tool: EditTool;
        if (this.needsStart) {
            tool = EditTool.PlaceStart;
        } else if (this.needsEnd) {
            tool = EditTool.PlaceEnd;
        } else {
            tool = EditTool.Walls;
        }
        this.tool = tool;

        return tool;
    }
}
