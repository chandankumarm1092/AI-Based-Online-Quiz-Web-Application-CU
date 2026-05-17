# Adaptive Difficulty Algorithm

## Goal

Adjust the next question difficulty in real time so students stay challenged without becoming overwhelmed.

## Inputs

- Current difficulty: `easy`, `medium`, or `hard`
- Whether the latest answer was correct
- Response time in seconds
- Recent answer history

## Rules

1. Every new attempt starts at `medium`.
2. If the student answers correctly and recent accuracy is strong, difficulty increases by one tier.
3. If the student answers incorrectly and recent accuracy is weak, difficulty decreases by one tier.
4. Slow response times dampen upward moves and strengthen downward moves.
5. Difficulty stays within `easy` and `hard`.
6. If no question exists at the recommended difficulty, backend chooses the nearest available tier.

## Rule-Based Scoring

```text
accuracy = recent_correct_answers / recent_total_answers
speed_threshold = 20 seconds
slow_threshold = 45 seconds

if correct and accuracy >= 0.70 and response_time <= speed_threshold:
    move difficulty up
elif wrong and (accuracy < 0.50 or response_time >= slow_threshold):
    move difficulty down
else:
    keep the same difficulty
```

## Why This Works

- Correctness captures immediate mastery.
- Rolling accuracy avoids overreacting to one answer.
- Response time acts as a confidence proxy.
- The rule set is transparent and easy to audit.

## Example

1. Student starts at `medium`.
2. Student answers correctly in 12 seconds.
3. Rolling accuracy stays above 70 percent.
4. Next question becomes `hard`.
5. Student then answers incorrectly in 58 seconds.
6. Next question drops to `medium`.

## Upgrade Path

This starter uses explainable rules. Later, the same service boundary can be upgraded to:

- Bayesian knowledge tracing
- Item response theory
- Reinforcement learning based sequencing
- Per-topic mastery models
