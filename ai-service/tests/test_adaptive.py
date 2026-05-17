from app.adaptive import compute_next_difficulty
from app.models import AdaptiveRequest


def test_promotes_when_accuracy_and_speed_are_strong() -> None:
    payload = AdaptiveRequest(
        currentDifficulty="medium",
        wasCorrect=True,
        responseTimeSeconds=14,
        history=[
            {"wasCorrect": True, "responseTimeSeconds": 12},
            {"wasCorrect": True, "responseTimeSeconds": 18},
        ],
    )

    decision = compute_next_difficulty(payload)

    assert decision.nextDifficulty == "hard"
    assert decision.accuracy == 1.0


def test_demotes_when_accuracy_or_speed_are_weak() -> None:
    payload = AdaptiveRequest(
        currentDifficulty="medium",
        wasCorrect=False,
        responseTimeSeconds=52,
        history=[
            {"wasCorrect": False, "responseTimeSeconds": 49},
            {"wasCorrect": True, "responseTimeSeconds": 40},
        ],
    )

    decision = compute_next_difficulty(payload)

    assert decision.nextDifficulty == "easy"
    assert "Accuracy dipped" in decision.reason


def test_stays_within_bounds() -> None:
    payload = AdaptiveRequest(
        currentDifficulty="easy",
        wasCorrect=False,
        responseTimeSeconds=80,
        history=[],
    )

    decision = compute_next_difficulty(payload)

    assert decision.nextDifficulty == "easy"
