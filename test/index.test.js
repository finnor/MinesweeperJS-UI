import AllUI from "../src/index";

describe("AllUI", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  test("clamps displayed time and formats it to three digits", () => {
    const ui = new AllUI({}, null, "Easy");
    document.body.innerHTML = '<div id="ms-js-timer"></div>';

    ui.setTime(42);
    expect(document.getElementById("ms-js-timer").textContent).toBe("042");

    ui.setTime(1200);
    expect(document.getElementById("ms-js-timer").textContent).toBe("999");
  });

  test("increments and decrements the mine counter", () => {
    const ui = new AllUI({}, null, "Easy");
    document.body.innerHTML = '<div id="ms-js-mines">10</div>';

    ui.setMineCount("-");
    expect(document.getElementById("ms-js-mines").textContent).toBe("09");
    ui.setMineCount("+");
    expect(document.getElementById("ms-js-mines").textContent).toBe("10");
  });

  test("marks outcome and solver guidance", () => {
    const ui = new AllUI({}, null, "Easy");
    document.body.innerHTML = [
      '<button id="ms-js-new-game"></button>',
      "<table><tr>",
      '<td id="ms-js-cell-2-3" class="cell-btn"></td>',
      '<td id="ms-js-cell-4-5" class="cell-btn disabled"></td>',
      "</tr></table>"
    ].join("");

    ui.announceOutcome(true);
    expect(document.getElementById("ms-js-new-game").classList.contains("win")).toBe(true);
    ui.announceOutcome(false);
    expect(document.getElementById("ms-js-new-game").classList.contains("win")).toBe(false);
    expect(document.getElementById("ms-js-new-game").classList.contains("loss")).toBe(true);

    ui.setClickable(2, 3);
    ui.setMineable(2, 3);
    expect(document.getElementById("ms-js-cell-2-3").classList.contains("clickable")).toBe(true);
    expect(document.getElementById("ms-js-cell-2-3").classList.contains("mineable")).toBe(true);

    ui.setClickable(4, 5);
    expect(document.getElementById("ms-js-cell-4-5").classList.contains("clickable")).toBe(false);
  });

  test("clears a solver warning when a board cell is played", () => {
    jest.useFakeTimers();
    try {
      const game = {
        getLength: () => 1,
        getWidth: () => 1,
        click: jest.fn(() => [])
      };
      const ui = new AllUI(game, {}, "Easy");
      document.body.appendChild(ui.create());
      const warning = document.getElementById("ms-js-no-move-warning");
      warning.textContent = "No moves";
      const cell = document.getElementById("ms-js-cell-0-0");
      cell.dispatchEvent(new MouseEvent("mouseover", {bubbles: true}));
      cell.dispatchEvent(new MouseEvent("mousedown", {bubbles: true, button: 0}));
      cell.dispatchEvent(new MouseEvent("mouseup", {bubbles: true, button: 0}));

      expect(warning.textContent).toBe("");
      ui.stopTimer();
    } finally {
      jest.useRealTimers();
    }
  });

  test("resetting a game clears the outcome and updates the board and solver", () => {
    const game = {
      getLength: () => 1,
      getWidth: () => 1,
      newGame: jest.fn()
    };
    const solver = {newGame: jest.fn()};
    const ui = new AllUI(game, solver, "Easy");
    document.body.appendChild(ui.create());
    ui.announceOutcome(false);

    ui.newGame(8, 8, 10);

    expect(game.newGame).toHaveBeenCalledWith(8, 8, 10);
    expect(solver.newGame).toHaveBeenCalledWith(game);
    expect(document.getElementById("ms-js-new-game").classList.contains("loss")).toBe(false);
    expect(document.getElementById("ms-js-timer").textContent).toBe("000");
    expect(document.getElementById("ms-js-mines").textContent).toBe("10");
    expect(document.querySelectorAll("#ms-js-board td")).toHaveLength(1);
    expect(document.querySelectorAll("#ms-js-solver")).toHaveLength(1);
  });
});
