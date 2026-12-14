module.exports = {
  testEnvironment: "jsdom",
  clearMocks: true,
  testMatch: ["<rootDir>/test/**/*.test.js"],
  moduleNameMapper: {
    "\\.(css|scss)$": "<rootDir>/test/styleMock.js"
  }
};
