const DIFFICULTIES = ["easy", "medium", "hard"];

function clampDifficultyIndex(index) {
  return Math.max(0, Math.min(DIFFICULTIES.length - 1, index));
}

function buildMetrics(history, wasCorrect, responseTimeSeconds) {
  const combinedHistory = [
    ...history,
    {
      wasCorrect,
      responseTimeSeconds
    }
  ];

  const totalAnswers = combinedHistory.length || 1;
  const totalCorrect = combinedHistory.filter((item) => Boolean(item.wasCorrect)).length;
  const totalTime = combinedHistory.reduce(
    (sum, item) => sum + Number(item.responseTimeSeconds || 0),
    0
  );

  return {
    accuracy: Number((totalCorrect / totalAnswers).toFixed(2)),
    averageResponseTime: Number((totalTime / totalAnswers).toFixed(2))
  };
}

function localAdaptiveDecision(payload) {
  const {
    currentDifficulty = "medium",
    wasCorrect,
    responseTimeSeconds,
    history = []
  } = payload;

  const currentIndex = DIFFICULTIES.includes(currentDifficulty)
    ? DIFFICULTIES.indexOf(currentDifficulty)
    : 1;
  const { accuracy, averageResponseTime } = buildMetrics(
    history,
    wasCorrect,
    responseTimeSeconds
  );

  const speedThreshold = currentDifficulty === "hard" ? 30 : 20;
  const slowThreshold = 45;
  let nextIndex = currentIndex;
  let reason = "Performance steady; keep current difficulty";

  if (wasCorrect && accuracy >= 0.7 && responseTimeSeconds <= speedThreshold) {
    nextIndex += 1;
    reason = "Strong accuracy with confident pace";
  } else if (!wasCorrect && (accuracy < 0.5 || responseTimeSeconds >= slowThreshold)) {
    nextIndex -= 1;
    reason = "Accuracy dipped or response slowed";
  }

  return {
    nextDifficulty: DIFFICULTIES[clampDifficultyIndex(nextIndex)],
    accuracy,
    averageResponseTime,
    reason
  };
}

async function getAdaptiveDecision(payload) {
  if (!process.env.AI_SERVICE_URL) {
    return localAdaptiveDecision(payload);
  }

  try {
    const response = await fetch(`${process.env.AI_SERVICE_URL}/adaptive/next-difficulty`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`AI service returned ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    return localAdaptiveDecision(payload);
  }
}

module.exports = {
  DIFFICULTIES,
  localAdaptiveDecision,
  getAdaptiveDecision
};
