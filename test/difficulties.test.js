import difficulties from "../src/config/difficulties";

describe("game difficulties", () => {
  test("defines easy, medium, and hard boards", () => {
    expect(difficulties).toEqual([
      {name: "Easy", x: 8, y: 8, mines: 10},
      {name: "Medium", x: 16, y: 16, mines: 40},
      {name: "Hard", x: 30, y: 16, mines: 99}
    ]);
  });
});
