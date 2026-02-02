export class Input {
  constructor(target = window) {
    this._keysDown = new Set();
    this._justPressed = new Set();
    this._justReleased = new Set();

    this._mouse = { x: 0, y: 0, down: false };
    this._mouseJustPressed = false;
    this._mouseJustReleased = false;

    target.addEventListener('keydown', this._onKeyDown, { passive: true });
    target.addEventListener('keyup', this._onKeyUp, { passive: true });
  }

  _onKeyDown = (e) => {
    if (!this._keysDown.has(e.code)) this._justPressed.add(e.code);
    this._keysDown.add(e.code);
  };

  _onKeyUp = (e) => {
    console.log(e.code);
    if (this._keysDown.has(e.code)) this._justReleased.add(e.code);
    this._keysDown.delete(e.code);
  };

  attachMouse(canvas) {
    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      this._mouse.x = e.clientX - r.left;
      this._mouse.y = e.clientY - r.top;
    }, { passive: true });

    canvas.addEventListener('mousedown', () => {
      if (!this._mouse.down) this._mouseJustPressed = true;
      this._mouse.down = true;
    }, { passive: true });

    window.addEventListener('mouseup', () => {
      if (this._mouse.down) this._mouseJustReleased = true;
      this._mouse.down = false;
    }, { passive: true });
  }

  readFrame() {
    // Copy the sets *for this frame*
    const down = new Set(this._keysDown);
    const pressed = new Set(this._justPressed);
    const released = new Set(this._justReleased);

    // Build a read-only snapshot for the *current* frame
    const snapshot = {
      keys: {
        down: (code) => down.has(code),
        pressed: (code) => pressed.has(code),
        released: (code) => released.has(code),
      },
      mouse: {
        x: this._mouse.x,
        y: this._mouse.y,
        down: this._mouse.down,
        pressed: this._mouseJustPressed,
        released: this._mouseJustReleased,
      }
    };

    // Cleanup / rollover: input system owns this, not update()
    this._justPressed.clear();
    this._justReleased.clear();
    this._mouseJustPressed = false;
    this._mouseJustReleased = false;

    return snapshot;
  }
}
