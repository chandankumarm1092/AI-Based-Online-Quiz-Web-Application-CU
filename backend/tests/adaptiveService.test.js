const { localAdaptiveDecision } = require("../src/services/adaptiveService");

describe("adaptive difficulty service", () => {
  test("raises difficulty for strong performance", () => {
    const result = localAdaptiveDecision({
      currentDifficulty: "medium",
      wasCorrect: true,
      responseTimeSeconds: 12,
      history: [
        { wasCorrect: true, responseTimeSeconds: 18 },
        { wasCorrect: true, responseTimeSeconds: 17 }
      ]
    });

    expect(result.nextDifficulty).toBe("hard");
    expect(result.accuracy).toBe(1);
  });

  test("lowers difficulty for weak performance", () => {
    const result = localAdaptiveDecision({
      currentDifficulty: "medium",
      wasCorrect: false,
      responseTimeSeconds: 52,
      history: [
        { wasCorrect: false, responseTimeSeconds: 49 },
        { wasCorrect: true, responseTimeSeconds: 40 }
      ]
    });

    expect(result.nextDifficulty).toBe("easy");
    expect(result.reason).toMatch(/Accuracy dipped|response slowed/);
  });

  test("never exceeds the hard boundary", () => {
    const result = localAdaptiveDecision({
      currentDifficulty: "hard",
      wasCorrect: true,
      responseTimeSeconds: 9,
      history: []
    });

    expect(result.nextDifficulty).toBe("hard");
  });
});
