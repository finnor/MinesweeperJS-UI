import HeaderUI from "../src/headerui";

describe("HeaderUI", () => {
  test("uses a named initial difficulty", () => {
    const header = new HeaderUI(jest.fn(), "Hard");

    expect(header.selectedDifficulty).toBe(2);
  });

  test("falls back to easy for an unknown difficulty", () => {
    const header = new HeaderUI(jest.fn(), "Impossible");

    expect(header.selectedDifficulty).toBe(0);
  });

  test("creates metrics, restart button, and difficulty select", () => {
    const header = new HeaderUI(jest.fn(), "Medium");
    const element = header.create();

    expect(element.classList.contains("header")).toBe(true);
    expect(element.querySelector("#ms-js-mines").textContent).toBe("40");
    expect(element.querySelector("#ms-js-timer").textContent).toBe("000");
    expect(element.querySelectorAll("#ms-js-difficulty option")).toHaveLength(3);
  });

  test("starts a selected difficulty and updates the mine count", () => {
    const newGame = jest.fn();
    const header = new HeaderUI(newGame, "Easy");
    const element = header.create();
    const select = element.querySelector("#ms-js-difficulty");

    select.value = "1";
    select.dispatchEvent(new Event("change"));

    expect(newGame).toHaveBeenCalledWith(16, 16, 40);
    expect(header.selectedDifficulty).toBe(1);
  });

  test("restart button starts the selected difficulty", () => {
    const newGame = jest.fn();
    const header = new HeaderUI(newGame, "Hard");
    const element = header.create();

    element.querySelector("#ms-js-new-game").click();

    expect(newGame).toHaveBeenCalledWith(30, 16, 99);
  });

  test("clears the previous outcome when changing difficulty", () => {
    const header = new HeaderUI(jest.fn(), "Easy");
    const element = header.create();
    const button = element.querySelector("#ms-js-new-game");
    const select = element.querySelector("#ms-js-difficulty");
    button.classList.add("loss");

    select.value = "1";
    select.dispatchEvent(new Event("change"));

    expect(button.classList.contains("loss")).toBe(false);
  });
});
