export class Draw {
    constructor(private context: CanvasRenderingContext2D) { }

    rect(x: number, y: number, width: number, height: number, bgColor?: string) {
        if (bgColor) {
            this.context.fillStyle = bgColor;
        }
        this.context.fillRect(x, y, width, height);
    }

    text(text: string, x: number, y: number, color?: string, maxWidth?: number) {
        if (color) {
            this.context.fillStyle = color;
        }
        this.context.fillText(text, x, y, maxWidth);
    }
}
