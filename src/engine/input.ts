export enum MouseButton {
    // usually the left button or the un-initialized state
    Main,
    // usually the wheel button or the middle button (if present)
    Auxiliary,
    // usually the right button
    Secondary,
    // typically the Browser Back button
    Fourth,
    // typically the Browser Forward button
    Fifth
}

export type InputEvents = {
    keys: {
        down: (code: string) => boolean;
        pressed: (code: string) => boolean;
        released: (code: string) => boolean;
    },
    mouse: {
        x: number;
        y: number;
        down: boolean;
        pressed: boolean;
        released: boolean;
        button: MouseButton;
        alt: boolean;
        ctrl: boolean;
        meta: boolean;
        shift: boolean;
        enteredCanvas: boolean;
        leftCanvas: boolean;
        inCanvas: boolean;
    }
}

export class Input {
    private _keysDown = new Set();
    private _justPressed = new Set();
    private _justReleased = new Set();
    private _mouse = {
        x: 0,
        y: 0,
        button: 0,
        down: false,
        alt: false,
        ctrl: false,
        shift: false,
        meta: false,
    };
    private _mouseJustPressed = false;
    private _mouseJustReleased = false;
    private _justEnteredCanvas = false;
    private _justLeftCanvas = false;
    private _inCanvas = false;

    constructor(target = window) {
        target.addEventListener('keydown', this._onKeyDown, { passive: true });
        target.addEventListener('keyup', this._onKeyUp, { passive: true });
    }

    _onKeyDown = (e: KeyboardEvent) => {
        if (!this._keysDown.has(e.code)) {
            this._justPressed.add(e.code);
        }
        this._keysDown.add(e.code);
        if (e.code === "AltLeft" || e.code === "AltRight") {
            this._mouse.alt = true;
        }
        if (e.code === "ControlLeft" || e.code === "ControlRight") {
            this._mouse.ctrl = true;
        }
        if (e.code === "MetaLeft" || e.code === "MetaRight" || e.code === "OSLeft" || e.code === "OSRight") {
            this._mouse.meta = true;
        }
        if (e.code === "ShiftLeft" || e.code === "ShiftRight") {
            this._mouse.shift = true;
        }
    };

    _onKeyUp = (e: KeyboardEvent) => {
        if (this._keysDown.has(e.code)) {
            this._justReleased.add(e.code);
        }
        this._keysDown.delete(e.code);
        if (e.code === "AltLeft" || e.code === "AltRight") {
            this._mouse.alt = false;
        }
        if (e.code === "ControlLeft" || e.code === "ControlRight") {
            this._mouse.ctrl = false;
        }
        if (e.code === "MetaLeft" || e.code === "MetaRight" || e.code === "OSLeft" || e.code === "OSRight") {
            this._mouse.meta = false;
        }
        if (e.code === "ShiftLeft" || e.code === "ShiftRight") {
            this._mouse.shift = false;
        }
    };

    attachMouse(canvas: HTMLCanvasElement) {
        canvas.addEventListener('mousemove', (e) => {
            const r = canvas.getBoundingClientRect();
            this._mouse.x = e.clientX - r.left;
            this._mouse.y = e.clientY - r.top;
        }, { passive: true });

        canvas.addEventListener('mousedown', (e: MouseEvent) => {
            if (!this._mouse.down) {
                this._mouseJustPressed = true;
            }
            this._mouse.down = true;
            this._mouse.button = e.button;
        }, { passive: true });

        canvas.addEventListener("mouseover", () => {
            if (!this._justEnteredCanvas) {
                this._justEnteredCanvas = true;
            }
            this._inCanvas = true;
        });

        canvas.addEventListener("mouseout", () => {
            if (!this._justLeftCanvas) {
                this._justLeftCanvas = true;
            }
            this._inCanvas = false;
        }, { passive: true });

        window.addEventListener('mouseup', (e: MouseEvent) => {
            if (this._mouse.down) {
                this._mouseJustReleased = true;
            }
            this._mouse.down = false;
            this._mouse.button = e.button;
        }, { passive: true });
    }

    readFrame(): InputEvents {
        // Copy the sets *for this frame*
        const down = new Set(this._keysDown);
        const pressed = new Set(this._justPressed);
        const released = new Set(this._justReleased);

        // Build a read-only snapshot for the *current* frame
        const snapshot: InputEvents = {
            keys: {
                down: (code: string) => down.has(code),
                pressed: (code: string) => pressed.has(code),
                released: (code: string) => released.has(code),
            },
            mouse: {
                x: this._mouse.x,
                y: this._mouse.y,
                down: this._mouse.down,
                pressed: this._mouseJustPressed,
                released: this._mouseJustReleased,
                button: this._mouse.button as 0 | 2,
                alt: this._mouse.alt,
                ctrl: this._mouse.ctrl,
                meta: this._mouse.meta,
                shift: this._mouse.shift,
                enteredCanvas: this._justEnteredCanvas,
                leftCanvas: this._justLeftCanvas,
                inCanvas: this._inCanvas,
            }
        };

        // Cleanup / rollover: input system owns this, not update()
        this._justPressed.clear();
        this._justReleased.clear();
        this._mouseJustPressed = false;
        this._mouseJustReleased = false;
        this._justEnteredCanvas = false;
        this._justLeftCanvas = false;

        return snapshot;
    }
}
