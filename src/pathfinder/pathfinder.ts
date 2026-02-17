import { GameEngine } from "../engine/game-engine.js";
import { InputEvents } from "../engine/input.js";
import { CellClick, GridGame } from "../grid-game.js";
import { Grid } from "../grid/grid.js";
import { CellType, PathfinderCell } from "./pathfinder-cell.js";
import { PathfinderCellFactory } from "./pathfinder-cell.factory.js"

export enum RunMode {
    Editing = "EDITING",
    Solving = "SOLVING",
    Solved = "SOLVED",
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

    update(dt: number) {
        const events = this.game.input.readFrame();

        // Handle dragging when editing walls
        if (this.runMode === RunMode.Editing && this.tool === EditTool.Walls) {
            if (events.mouse.down) {
                if (!this.dragging) {
                    this.dragging = true;
                    this.currentDrag.clear();
                }
                this.handleDrag(events);
            }
            if (events.mouse.released) {
                this.dragging = false;
                this.dragMode = null;
                this.currentDrag.clear();
            }
        }

        // Handle clicks
        if (events.mouse.released && this.tool !== EditTool.Walls) {
            const cell = this.grid.cellAtPixel(events.mouse.x, events.mouse.y);
            if (cell !== null) {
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

        // Handle hover
        if (this.runMode === RunMode.Editing) {
            const cell = this.grid.cellAtPixel(events.mouse.x, events.mouse.y);
            if (cell !== null && events.mouse.inCanvas) {
                this.handleCellMouseOver(cell);
            } else {
                this.handleCellMouseOut();
            }
        }

        if (events.mouse.leftCanvas) {
            this.handleCellMouseOut();
        }

        if (this.runMode === RunMode.Solving && events.keys.released('Space')) {
            this.runMode = RunMode.Editing;
            console.log("interrupt solving");
        } else if (this.runMode === RunMode.Editing && events.keys.released('Space') && this.startCell && this.endCell) {
            this.runMode = RunMode.Solving;
            console.log("start solving")
        }

        dt;
    }

    draw() {
        this.grid.draw();
    }

    handleDrag(events: InputEvents) {





        const cell = this.grid.cellAtPixel(events.mouse.x, events.mouse.y);
        if (cell === null || this.currentDrag.has(cell)) {
            return;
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
