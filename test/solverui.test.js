import SolverUI from "../src/solverui";

describe("SolverUI", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  test("renders flagged cells in the suggested moves", () => {
    const ui = new SolverUI({}, jest.fn(), jest.fn());
    const template = ui.createMoveTemplate([["F"]], {x: 0, y: 0, canMine: [], canClick: []});
    const cell = template.querySelector("td");

    expect(cell.classList.contains("cell-btn")).toBe(true);
    expect(cell.classList.contains("flag")).toBe(true);
  });

  test("clears old board focus without removing focus from the tip", () => {
    document.body.innerHTML = [
      '<table id="ms-js-board"><tr>',
      '<td id="ms-js-cell-0-0" class="solver-focus"></td>',
      '<td id="ms-js-cell-1-0" class="solver-focus"></td>',
      '<td id="ms-js-cell-2-0"></td>',
      '</tr></table><div id="tip-focus" class="solver-focus"></div>'
    ].join("");
    const ui = new SolverUI({}, jest.fn(), jest.fn());
    ui.addMoveToGameBoard({x: 2, y: 0, canClick: [], canMine: []});

    expect(document.getElementById("ms-js-board").querySelectorAll(".solver-focus")).toHaveLength(1);
    expect(document.getElementById("ms-js-cell-2-0").classList.contains("solver-focus")).toBe(true);
    expect(document.getElementById("tip-focus").classList.contains("solver-focus")).toBe(true);
  });

  test("fetches initial moves and restarts the cycle after the board changes", () => {
    const game = {over: false, lastXPlayed: 0, lastYPlayed: 0};
    let moves = [{id: 1}, {id: 2}];
    const solver = {
      game,
      lastXScouted: 0,
      lastYScouted: 0,
      getAllPlays: jest.fn(() => {
        solver.lastXScouted = game.lastXPlayed;
        solver.lastYScouted = game.lastYPlayed;
        return moves;
      })
    };
    const ui = new SolverUI(solver, jest.fn(), jest.fn());
    const displayMove = jest.spyOn(ui, "displayMove").mockImplementation(() => {});
    document.body.appendChild(ui.create());
    const button = document.querySelector(".solver-btn");

    button.click();
    button.click();
    expect(displayMove.mock.calls.map(call => call[0].id)).toEqual([1, 2]);
    expect(solver.getAllPlays).toHaveBeenCalledTimes(1);

    game.lastXPlayed = 1;
    moves = [{id: 3}, {id: 4}];
    button.click();
    expect(displayMove).toHaveBeenLastCalledWith(moves[0]);
    expect(solver.getAllPlays).toHaveBeenCalledTimes(2);
  });

  test("shows a suggested move on the board and in the tip", () => {
    const move = {x: 0, y: 0, ruleKey: -2, canClick: [{x: 1, y: 0}], canMine: []};
    const solver = {
      game: {over: false},
      getAllPlays: jest.fn(() => [move]),
      getArea: jest.fn(() => [["F", "?"]]),
      rules: {getRule: jest.fn(() => null)}
    };
    const setClickable = jest.fn();
    const ui = new SolverUI(solver, setClickable, jest.fn());
    document.body.innerHTML = '<table id="ms-js-board"><tr><td id="ms-js-cell-0-0"></td></tr></table>';
    document.body.appendChild(ui.create());

    document.querySelector(".solver-btn").click();

    expect(setClickable).toHaveBeenCalledWith(1, 0);
    expect(document.getElementById("ms-js-cell-0-0").classList.contains("solver-focus")).toBe(true);
    expect(document.querySelector("#ms-js-tip-move .flag")).not.toBeNull();
    expect(document.querySelector("#ms-js-tip-board-state .solver-focus")).not.toBeNull();
  });
});
