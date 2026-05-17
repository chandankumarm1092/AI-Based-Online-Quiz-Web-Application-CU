from app.models import AdaptiveDecision, AdaptiveRequest

DIFFICULTIES = ["easy", "medium", "hard"]


def clamp_index(index: int) -> int:
    return max(0, min(len(DIFFICULTIES) - 1, index))


def compute_metrics(payload: AdaptiveRequest) -> tuple[float, float]:
    combined = [*payload.history, payload]
    total_answers = len(combined) or 1
    total_correct = sum(1 for item in combined if item.wasCorrect)
    total_response_time = sum(item.responseTimeSeconds for item in combined)

    accuracy = round(total_correct / total_answers, 2)
    average_response_time = round(total_response_time / total_answers, 2)
    return accuracy, average_response_time


def compute_next_difficulty(payload: AdaptiveRequest) -> AdaptiveDecision:
    current_index = DIFFICULTIES.index(payload.currentDifficulty)
    accuracy, average_response_time = compute_metrics(payload)

    speed_threshold = 30 if payload.currentDifficulty == "hard" else 20
    slow_threshold = 45
    next_index = current_index
    reason = "Performance steady; keep current difficulty"

    if payload.wasCorrect and accuracy >= 0.7 and payload.responseTimeSeconds <= speed_threshold:
        next_index += 1
        reason = "Strong accuracy with confident pace"
    elif (not payload.wasCorrect) and (
        accuracy < 0.5 or payload.responseTimeSeconds >= slow_threshold
    ):
        next_index -= 1
        reason = "Accuracy dipped or response slowed"

    return AdaptiveDecision(
        nextDifficulty=DIFFICULTIES[clamp_index(next_index)],
        accuracy=accuracy,
        averageResponseTime=average_response_time,
        reason=reason,
    )
