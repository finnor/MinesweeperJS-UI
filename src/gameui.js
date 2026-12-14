import getNumberClass from "./number-class";

export default class GameUI {
  constructor(game, announceOutcome, toggleTimer, setMineCount, clearAlert) {
    this.game = game;
    this.announceOutcome = announceOutcome;
    this.toggleTimer = toggleTimer;
    this.setMineCount = setMineCount;
    this.clearAlert = clearAlert;
  }

  create() {
    const table = document.createElement("table");
    table.id = "ms-js-board";
    table.classList.add("board");
    table.setAttribute("cellspacing", "0");
    table.setAttribute("cellpadding", "0");
    for(let i=0; i<this.game.getLength(); i++) {
      table.appendChild(this.row(i));
    }
    let leftMouse = false;
    let rightMouse = false;
    let ctrlKey = false;
    let mouseWheel = false;
    let chordReleased = false;
    const releaseMouseButton = (button) => {
      if(button===0) {
        leftMouse = false;
      } else if(button===1) {
        mouseWheel = false;
      } else if(button===2) {
        rightMouse = false;
      }
    };
    table.addEventListener("contextmenu", (e) => { e.preventDefault(); return false; });
    table.addEventListener("mousewheel", (e) => { e.preventDefault(); return false; });
    table.addEventListener("mouseover", (e) => {
      // if button -> not the table
      if(e.target.classList.contains("cell-btn")) {
        // if left and right click, depress all neighboring cells
        if((leftMouse && rightMouse) || (mouseWheel) || (leftMouse && ctrlKey)) {
          // press cell and neighbors
          this.pressNeighbors(e.target);
        } else if (leftMouse && !e.target.classList.contains("disabled") && !e.target.classList.contains("flag")) {
          // press current cell
          e.target.classList.add("active");
        }
      }
    });
    table.addEventListener("mouseout", (e) => {
      if(e.target.classList.contains("cell-btn")) {
        if((leftMouse && rightMouse) || (mouseWheel) || (leftMouse && ctrlKey)) {
          // unpress cell and neighbors
          this.unpressNeighbors(e.target);
        } else if (leftMouse) {
          // unpress current cell
          e.target.classList.remove("active");
        }
      }
    });
    table.addEventListener("mouseleave", () => {
      leftMouse = false;
      rightMouse = false;
      mouseWheel = false;
      ctrlKey = false;
      chordReleased = false;
      table.querySelectorAll(".active").forEach(cell => cell.classList.remove("active"));
    });
    table.addEventListener("mousedown", (e) => {
      // if button -> not the table
      if(e.target.classList.contains("cell-btn")) {
        if(e.button===0) {
          leftMouse = true;
        } else if (e.button===1) {
          mouseWheel = true;
        } else if(e.button===2) {
          rightMouse = true;
        }
        ctrlKey = e.ctrlKey;
        if(leftMouse && rightMouse) {
          chordReleased = false;
        }

        if((leftMouse && rightMouse) || (mouseWheel) || (leftMouse && ctrlKey)) {
          // press cell and neighbors
          this.pressNeighbors(e.target);
        } else if (leftMouse && !e.target.classList.contains("disabled") && !e.target.classList.contains("flag")) {
          // press current cell
          e.target.classList.add("active");
        }
      }
    });

    let firstMove = true;
    table.addEventListener("mouseup", (e) => {
      if(!e.target.classList.contains("cell-btn")) {
        const chord = leftMouse && rightMouse && e.button!==1;
        releaseMouseButton(e.button);
        chordReleased = (chord || chordReleased) && (leftMouse || rightMouse);
        ctrlKey = e.ctrlKey;
        table.querySelectorAll(".active").forEach(cell => cell.classList.remove("active"));
        return;
      }
      if((e.button===0 && leftMouse) || (e.button===1 && mouseWheel) || (e.button===2 && rightMouse)) {
        const chord = leftMouse && rightMouse && e.button!==1;
        e.target.classList.remove("active");
        // A two-button chord is handled on the first release, not both.
        if(!chordReleased || e.button===1) {
          this.clearAlert();
          if(firstMove) {
            firstMove = false;
            this.toggleTimer();
          }
          this.processClick(e.target, leftMouse, rightMouse, mouseWheel, ctrlKey);
        }

        releaseMouseButton(e.button);
        if(chord) {
          chordReleased = true;
        } else if(!leftMouse && !rightMouse) {
          chordReleased = false;
        }
        ctrlKey = e.ctrlKey;
        return false;
      }
    });

    return table;
  }

  /**
   * Presses down on the current cell and all neighbors
   * @param {HTMLElement} cell
   */
  pressNeighbors(cell) {
    const x = parseInt(cell.dataset.x);
    const y = parseInt(cell.dataset.y);
    this.getNeighbors(x, y).forEach((cell) => {
      if(!cell.classList.contains("disabled") && !cell.classList.contains("flag")) {
        cell.classList.add("active");
      }
    });
  }

  /**
   * Releases the current cell and all neighbors
   * @param {HTMLElement} cell
   */
  unpressNeighbors(cell) {
    const x = parseInt(cell.dataset.x);
    const y = parseInt(cell.dataset.y);
    this.getNeighbors(x, y).forEach((cell) => {
      cell.classList.remove("active");
    });
  }

  /**
   * Returns this cell and all its neighbors
   * @param {Number} x
   * @param {Number} y
   */
  getNeighbors(x, y) {
    const neighbors = [];
    for(let i=Math.max(0, y-1); i<Math.min(this.game.getLength(), y+2); i++) {
      for(let j=Math.max(0, x-1); j<Math.min(this.game.getWidth(), x+2); j++) {
        neighbors.push(document.getElementById("ms-js-cell-" + j + "-" + i));
      }
    }
    return neighbors;
  }

  /**
   * Controller for what actions should be taken for a click on a cell
   * @param {HTMLElement} cell
   * @param {Boolean} leftMouse
   * @param {Boolean} rightMouse
   * @param {Boolean} mouseWheel
   * @param {Boolean} ctrlKey
   */
  processClick(cell, leftMouse, rightMouse, mouseWheel, ctrlKey) {
    let outcomes = [];
    const x = parseInt(cell.dataset.x);
    const y = parseInt(cell.dataset.y);

    // if both click, mousewheel click, or left+ctrl click, then clear all neighbors
    if((leftMouse && rightMouse) || (mouseWheel) || (leftMouse && ctrlKey)) {
      this.unpressNeighbors(cell);
      outcomes = this.game.clearNeighbors(x, y);
    } else if (leftMouse) {
      if(!cell.classList.contains("disabled") && !cell.classList.contains("flag")) {
        outcomes = this.game.click(x, y);
      }
    } else if (rightMouse) {
      if(!cell.classList.contains("disabled")) {
        outcomes = this.game.toggleFlag(x, y);
      }
    }

    // process outcomes
    outcomes.forEach(outcome => {
      this.processOutcome(outcome);
    });
  }

  /**
   * Makes the adjustment to the board indicated by
   * the outcome of a click in the game
   * @param {Object} outcome
   */
  processOutcome(outcome) {
    if(outcome.state) {
      if(outcome.state==="LOSE") {
        const cell = document.getElementById("ms-js-cell-"+outcome.x+"-"+outcome.y);
        cell.classList.add("mine", "losing-move", "disabled");
        this.announceOutcome(false);
      } else if(outcome.state==="WIN") {
        this.announceOutcome(true);
      }
      this.toggleTimer();
      return;
    }

    const cell = document.getElementById("ms-js-cell-"+outcome.x+"-"+outcome.y);
    if(typeof outcome.value==="boolean") {
      cell.classList.toggle("flag", outcome.value);
      this.setMineCount(outcome.value ? "-" : "+");
    } else if(outcome.value==="X") {
      cell.classList.add("mine", "disabled");
    } else if(outcome.value===0) {
      cell.classList.add("zero", "disabled");
    } else {
      cell.classList.add(this.getNumberClass(outcome.value), "disabled");
      cell.textContent = outcome.value;
    }
  }

  /**
   * Returns the style class for a cell value
   * @param {Number} number
   */
  getNumberClass(number) {
    return getNumberClass(number);
  }

  /**
   * Creates a cell row in the ui
   * @param {Number} y
   */
  row(y) {
    const row = document.createElement("tr");
    for(let i=0; i<this.game.getWidth(); i++) {
      row.appendChild(this.cell(i, y));
    }
    return row;
  }

  /**
   * Creates a cell in the ui
   * @param {Number} x
   * @param {Number} y
   */
  cell(x, y) {
    const cell = document.createElement("td");
    cell.id = "ms-js-cell-" + x + "-" + y;
    cell.dataset.x = x;
    cell.dataset.y = y;
    cell.classList = "cell-btn";

    return cell;
  }
}