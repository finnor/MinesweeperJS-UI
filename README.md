# MinesweeperJS-UI
A UI constructed in vanilla JS and Sass to display and style the content of a minesweeper game.

The engine is used in [MinesweeperJS](https://github.com/finnor/MinesweeperJS) to display the game!

## Usage
Create a UI with a compatible game engine, an optional solver, and an initial
difficulty (`Easy`, `Medium`, or `Hard`). Append the result of `create()` to
the document:

```js
import MinesweeperUI from "minesweeperjs-ui";

const ui = new MinesweeperUI(game, solver, "Easy");
document.getElementById("game").appendChild(ui.create());
```

Pass `null` for the solver to omit the help panel. The UI calls the supplied
game and solver; it does not implement the game rules itself.

## Development
Use Node.js 22.13 or later in the 22.x series, or 24 or later.
Run `npm install` to install dependencies and set up Git hooks. Source files live
in `src/` and Jest tests in `test/`. Before each commit, the pre-commit hook
auto-fixes staged JavaScript in those directories and runs related Jest tests.
The hook does not check other file types or configuration changes. Run
`npm run lint:check` and `npm test` for the full checks.

The game uses the SVG icons in `src/assets/icons/`. The set includes
happy, surprised, win, and loss faces; normal and exploded mines; and extra
armed and defused mine variants for reuse.
