const { calculateScore, summarizeResponses } = require("../src/utils/scoring");

describe("scoring utilities", () => {
  test("calculateScore returns a percentage", () => {
    expect(calculateScore(4, 5)).toBe(80);
  });

  test("summarizeResponses calculates totals and average time", () => {
    const summary = summarizeResponses([
      { is_correct: true, response_time_seconds: 10 },
      { is_correct: false, response_time_seconds: 20 },
      { is_correct: true, response_time_seconds: 30 }
    ]);

    expect(summary).toEqual({
      totalQuestions: 3,
      totalCorrect: 2,
      avgResponseTimeSeconds: 20,
      score: 66.67
    });
  });
});
