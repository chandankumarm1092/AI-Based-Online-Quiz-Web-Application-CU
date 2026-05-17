function calculateScore(totalCorrect, totalQuestions) {
  if (!totalQuestions) {
    return 0;
  }

  return Number(((totalCorrect / totalQuestions) * 100).toFixed(2));
}

function summarizeResponses(responses) {
  const totalQuestions = responses.length;
  const totalCorrect = responses.filter((response) => Boolean(response.is_correct)).length;
  const totalResponseTime = responses.reduce(
    (sum, response) => sum + Number(response.response_time_seconds || 0),
    0
  );

  return {
    totalQuestions,
    totalCorrect,
    avgResponseTimeSeconds: totalQuestions
      ? Number((totalResponseTime / totalQuestions).toFixed(2))
      : 0,
    score: calculateScore(totalCorrect, totalQuestions)
  };
}

module.exports = {
  calculateScore,
  summarizeResponses
};
