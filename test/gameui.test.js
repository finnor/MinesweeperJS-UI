import GameUI from "../src/gameui";

function makeGame(width = 3, length = 2) {
  return {
    getWidth: () => width,
    getLength: () => length,
    click: jest.fn(() => []),
    toggleFlag: jest.fn(() => []),
    clearNeighbors: jest.fn(() => [])
  };
}

describe("GameUI", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  test("creates a board with the game's dimensions", () => {
    const ui = new GameUI(makeGame(), jest.fn(), jest.fn(), jest.fn(), jest.fn());
    const board = ui.create();

    expect(board.id).toBe("ms-js-board");
    expect(board.querySelectorAll("tr")).toHaveLength(2);
    expect(board.querySelectorAll("td")).toHaveLength(6);
  });

  test("creates a cell with coordinates and button styling", () => {
    const ui = new GameUI(makeGame(), jest.fn(), jest.fn(), jest.fn(), jest.fn());
    const cell = ui.cell(2, 1);

    expect(cell.id).toBe("ms-js-cell-2-1");
    expect(cell.dataset.x).toBe("2");
    expect(cell.dataset.y).toBe("1");
  });

  test("processes a left click by revealing the selected cell", () => {
    const game = makeGame();
    const ui = new GameUI(game, jest.fn(), jest.fn(), jest.fn(), jest.fn());
    document.body.innerHTML = '<table><tr><td id="ms-js-cell-1-1" data-x="1" data-y="1" class="cell-btn"></td></tr></table>';
    const cell = document.getElementById("ms-js-cell-1-1");

    ui.processClick(cell, true, false, false, false);

    expect(game.click).toHaveBeenCalledWith(1, 1);
  });

  test("processes a right click by toggling a flag", () => {
    const game = makeGame();
    const ui = new GameUI(game, jest.fn(), jest.fn(), jest.fn(), jest.fn());
    document.body.innerHTML = '<table><tr><td id="ms-js-cell-1-1" data-x="1" data-y="1" class="cell-btn"></td></tr></table>';
    const cell = document.getElementById("ms-js-cell-1-1");

    ui.processClick(cell, false, true, false, false);

    expect(game.toggleFlag).toHaveBeenCalledWith(1, 1);
  });

  test("handles mouse clicks without a preceding mouseover", () => {
    const game = makeGame();
    const toggleTimer = jest.fn();
    const ui = new GameUI(game, jest.fn(), toggleTimer, jest.fn(), jest.fn());
    document.body.appendChild(ui.create());
    const cell = document.getElementById("ms-js-cell-1-1");

    cell.dispatchEvent(new MouseEvent("mousedown", {bubbles: true, button: 0}));
    cell.dispatchEvent(new MouseEvent("mouseup", {bubbles: true, button: 0}));

    expect(game.click).toHaveBeenCalledWith(1, 1);
    expect(toggleTimer).toHaveBeenCalledTimes(1);
    expect(cell.classList.contains("active")).toBe(false);
  });

  test("ignores a mouseup when no button was pressed on the board", () => {
    const game = makeGame();
    const toggleTimer = jest.fn();
    const ui = new GameUI(game, jest.fn(), toggleTimer, jest.fn(), jest.fn());
    document.body.appendChild(ui.create());
    const cell = document.getElementById("ms-js-cell-1-1");

    cell.dispatchEvent(new MouseEvent("mouseover", {bubbles: true}));
    cell.dispatchEvent(new MouseEvent("mouseup", {bubbles: true, button: 0}));

    expect(game.click).not.toHaveBeenCalled();
    expect(toggleTimer).not.toHaveBeenCalled();
  });

  test("clears pressed state when the pointer leaves the board", () => {
    const game = makeGame();
    const ui = new GameUI(game, jest.fn(), jest.fn(), jest.fn(), jest.fn());
    const board = ui.create();
    document.body.appendChild(board);
    const cell = document.getElementById("ms-js-cell-1-1");

    cell.dispatchEvent(new MouseEvent("mouseover", {bubbles: true}));
    cell.dispatchEvent(new MouseEvent("mousedown", {bubbles: true, button: 0}));
    board.dispatchEvent(new MouseEvent("mouseleave"));
    cell.dispatchEvent(new MouseEvent("mouseup", {bubbles: true, button: 0}));

    expect(cell.classList.contains("active")).toBe(false);
    expect(game.click).not.toHaveBeenCalled();
  });

  test("clears pressed state when releasing on the board outside a cell", () => {
    const game = makeGame();
    const ui = new GameUI(game, jest.fn(), jest.fn(), jest.fn(), jest.fn());
    const board = ui.create();
    document.body.appendChild(board);
    const cell = document.getElementById("ms-js-cell-1-1");

    cell.dispatchEvent(new MouseEvent("mousedown", {bubbles: true, button: 0}));
    board.dispatchEvent(new MouseEvent("mouseup", {bubbles: true, button: 0}));
    cell.dispatchEvent(new MouseEvent("mouseover", {bubbles: true}));
    cell.dispatchEvent(new MouseEvent("mouseup", {bubbles: true, button: 0}));

    expect(cell.classList.contains("active")).toBe(false);
    expect(game.click).not.toHaveBeenCalled();
  });

  test.each([[0, 2], [2, 0]])("performs a two-button chord only once when releasing %i then %i", (first, second) => {
    const game = makeGame();
    const ui = new GameUI(game, jest.fn(), jest.fn(), jest.fn(), jest.fn());
    document.body.appendChild(ui.create());
    const cell = document.getElementById("ms-js-cell-1-1");

    for(const [type, button] of [["mousedown", first], ["mousedown", second], ["mouseup", first], ["mouseup", second]]) {
      cell.dispatchEvent(new MouseEvent(type, {bubbles: true, button}));
    }

    expect(game.clearNeighbors).toHaveBeenCalledTimes(1);
    expect(game.clearNeighbors).toHaveBeenCalledWith(1, 1);
    expect(game.click).not.toHaveBeenCalled();
    expect(game.toggleFlag).not.toHaveBeenCalled();
  });

  test("does not click a cell after releasing a chord outside it", () => {
    const game = makeGame();
    const ui = new GameUI(game, jest.fn(), jest.fn(), jest.fn(), jest.fn());
    const board = ui.create();
    document.body.appendChild(board);
    const cell = document.getElementById("ms-js-cell-1-1");

    cell.dispatchEvent(new MouseEvent("mousedown", {bubbles: true, button: 0}));
    cell.dispatchEvent(new MouseEvent("mousedown", {bubbles: true, button: 2}));
    board.dispatchEvent(new MouseEvent("mouseup", {bubbles: true, button: 2}));
    cell.dispatchEvent(new MouseEvent("mouseup", {bubbles: true, button: 0}));

    expect(game.clearNeighbors).not.toHaveBeenCalled();
    expect(game.click).not.toHaveBeenCalled();
    expect(game.toggleFlag).not.toHaveBeenCalled();
  });

  test("applies reveal, flag, win, and loss outcomes", () => {
    const announceOutcome = jest.fn();
    const toggleTimer = jest.fn();
    const setMineCount = jest.fn();
    const ui = new GameUI(makeGame(), announceOutcome, toggleTimer, setMineCount, jest.fn());
    document.body.innerHTML = [
      "<table><tr>",
      '<td id="ms-js-cell-0-0" data-x="0" data-y="0" class="cell-btn"></td>',
      '<td id="ms-js-cell-1-1" data-x="1" data-y="1" class="cell-btn"></td>',
      "</tr></table>"
    ].join("");

    ui.processOutcome({x: 0, y: 0, value: 2});
    ui.processOutcome({x: 0, y: 0, value: true});
    ui.processOutcome({x: 0, y: 0, value: false});
    ui.processOutcome({x: 0, y: 0, state: "WIN"});
    ui.processOutcome({x: 1, y: 1, state: "LOSE"});

    const revealed = document.getElementById("ms-js-cell-0-0");
    const losing = document.getElementById("ms-js-cell-1-1");
    expect(revealed.innerHTML).toBe("2");
    expect(revealed.classList.contains("two")).toBe(true);
    expect(revealed.classList.contains("disabled")).toBe(true);
    expect(revealed.classList.contains("flag")).toBe(false);
    expect(setMineCount).toHaveBeenCalledWith("-");
    expect(setMineCount).toHaveBeenCalledWith("+");
    expect(announceOutcome).toHaveBeenCalledWith(true);
    expect(announceOutcome).toHaveBeenCalledWith(false);
    expect(losing.classList.contains("mine")).toBe(true);
    expect(toggleTimer).toHaveBeenCalledTimes(2);
  });

  test("returns the matching number classes", () => {
    const ui = new GameUI(makeGame(), jest.fn(), jest.fn(), jest.fn(), jest.fn());

    expect(ui.getNumberClass(0)).toBe("zero");
    expect(ui.getNumberClass(8)).toBe("eight");
  });
});
