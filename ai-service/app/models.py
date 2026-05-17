from typing import Literal

from pydantic import BaseModel, Field

Difficulty = Literal["easy", "medium", "hard"]


class AnswerHistoryItem(BaseModel):
    wasCorrect: bool
    responseTimeSeconds: float = Field(ge=0)


class AdaptiveRequest(BaseModel):
    currentDifficulty: Difficulty = "medium"
    wasCorrect: bool
    responseTimeSeconds: float = Field(ge=0)
    history: list[AnswerHistoryItem] = Field(default_factory=list)


class AdaptiveDecision(BaseModel):
    nextDifficulty: Difficulty
    accuracy: float
    averageResponseTime: float
    reason: str
