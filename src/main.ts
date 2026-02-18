import { GameEngine } from "./engine/game-engine.js";
import config from "./config.js";
import { Pathfinder } from "./pathfinder/pathfinder.js";

async function main() {
    const width =
        config.width * config.size +
        config.gutter * 2 +
        config.gap * (config.width - 1);
    const height =
        config.height * config.size +
        config.gutter * 2 +
        config.gap * (config.height - 1);

    const engine = new GameEngine({
        width,
        height,
        parentEl: document.getElementById("content")!,
        fps: config.fps,
    });
    new Pathfinder(engine, {
        width: config.width,
        height: config.height,
        cellSize: config.size
    });

    engine.start();
}
main();
