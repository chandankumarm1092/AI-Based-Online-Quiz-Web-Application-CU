from fastapi import FastAPI

from app.adaptive import compute_next_difficulty
from app.models import AdaptiveDecision, AdaptiveRequest

app = FastAPI(title="Quiz AI Adaptive Engine", version="1.0.0")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "ai-service"}


@app.post("/adaptive/next-difficulty", response_model=AdaptiveDecision)
def next_difficulty(payload: AdaptiveRequest) -> AdaptiveDecision:
    return compute_next_difficulty(payload)
