const {
  normalizeOptions,
  findMatchingOption,
  answersMatch
} = require("../src/utils/questionOptions");

describe("question option utilities", () => {
  test("splits a single labelled line into distinct answer choices", () => {
    expect(
      normalizeOptions(["A. Calculator B. Washing Machine C. Voice Assistant (like Siri) D. Keyboard"])
    ).toEqual([
      "A. Calculator",
      "B. Washing Machine",
      "C. Voice Assistant (like Siri)",
      "D. Keyboard"
    ]);
  });

  test("matches a shorter stored correct answer to the full option text", () => {
    const options = normalizeOptions(["A. Calculator B. Washing Machine C. Voice Assistant (like Siri) D. Keyboard"]);

    expect(findMatchingOption(options, "C. Voice Assistant")).toBe("C. Voice Assistant (like Siri)");
  });

  test("treats labelled variants as the same answer when grading", () => {
    expect(answersMatch("C. Voice Assistant (like Siri)", "C. Voice Assistant")).toBe(true);
  });
});