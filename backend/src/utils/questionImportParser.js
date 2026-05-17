const { findMatchingOption, normalizeOptions } = require("./questionOptions");

const QUESTION_PREFIX_PATTERN = /^(?:question|q)\s*\d*(?:\s*[:.)-]\s*|\s+)(.+)$/i;
const NUMBERED_QUESTION_PATTERN = /^\d+\s*[.)]\s*(.+)$/;
const OPTION_PATTERN = /^([A-Ha-h])\s*[.)]\s*(.+)$/;
const BULLET_OPTION_PATTERN = /^[*\-]\s+(.+)$/;
const ANSWER_PATTERN = /^(?:answer|correct answer)\s*[:\-]\s*(.+)$/i;
const ANSWER_SEGMENT_PATTERN = /(?:answer|correct answer)\s*[:\-]\s*/i;
const DIFFICULTY_PATTERN = /^difficulty\s*[:\-]\s*(easy|medium|hard)\s*$/i;
const OPTIONS_HEADER_PATTERN = /^options?\s*[:\-]?\s*$/i;
const INLINE_OPTION_MARKER_PATTERN = /([A-Ha-h])\s*[.)]\s*/g;
const VALID_DIFFICULTIES = new Set(["easy", "medium", "hard"]);

class QuestionImportError extends Error {
  constructor(message, sourceName, lineNumber) {
    super(sourceName ? `${sourceName}${lineNumber ? ` line ${lineNumber}` : ""}: ${message}` : message);
    this.name = "QuestionImportError";
    this.sourceName = sourceName;
    this.lineNumber = lineNumber;
  }
}

function cleanText(value) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

function stripOuterQuotes(value) {
  return cleanText(value)
    .replace(/^["']+/, "")
    .replace(/["']+$/, "")
    .trim();
}

function normalizeDifficulty(value, fallback = "medium") {
  const difficulty = cleanText(value).toLowerCase();
  return VALID_DIFFICULTIES.has(difficulty) ? difficulty : fallback;
}

function getQuestionTextFromLine(line) {
  const explicitQuestionMatch = line.match(QUESTION_PREFIX_PATTERN);
  if (explicitQuestionMatch) {
    return stripOuterQuotes(explicitQuestionMatch[1]);
  }

  const numberedQuestionMatch = line.match(NUMBERED_QUESTION_PATTERN);
  if (numberedQuestionMatch) {
    return stripOuterQuotes(numberedQuestionMatch[1]);
  }

  return null;
}

function normalizeQuestionText(value) {
  const text = cleanText(value);
  if (!text) {
    return "";
  }

  return stripOuterQuotes(getQuestionTextFromLine(text) || text);
}

function getOptionTextFromLine(line) {
  const labeledOptionMatch = line.match(OPTION_PATTERN);
  if (labeledOptionMatch) {
    return `${labeledOptionMatch[1].toUpperCase()}. ${stripOuterQuotes(labeledOptionMatch[2])}`;
  }

  const bulletOptionMatch = line.match(BULLET_OPTION_PATTERN);
  if (bulletOptionMatch) {
    return stripOuterQuotes(bulletOptionMatch[1]);
  }

  return null;
}

function getAnswerFromLine(line) {
  const answerMatch = line.match(ANSWER_PATTERN);
  return answerMatch ? stripOuterQuotes(answerMatch[1]) : null;
}

function splitAnswerSegment(line) {
  const answerMatch = ANSWER_SEGMENT_PATTERN.exec(line);
  if (!answerMatch) {
    return {
      beforeAnswer: cleanText(line),
      answerRaw: ""
    };
  }

  return {
    beforeAnswer: cleanText(line.slice(0, answerMatch.index)),
    answerRaw: stripOuterQuotes(line.slice(answerMatch.index + answerMatch[0].length))
  };
}

function getDifficultyFromLine(line) {
  const difficultyMatch = line.match(DIFFICULTY_PATTERN);
  return difficultyMatch ? difficultyMatch[1].toLowerCase() : null;
}

function getOptionLabel(value) {
  const labelMatch = cleanText(value).match(/^(?:option\s+)?([A-Ha-h])(?:\s*[.)].*)?$/i);
  return labelMatch ? labelMatch[1].toUpperCase() : null;
}

function resolveCorrectAnswer(options, rawAnswer) {
  const normalizedOptions = normalizeOptions(options);
  const matchedOption = findMatchingOption(normalizedOptions, rawAnswer);
  if (matchedOption) {
    return matchedOption;
  }

  const optionLabel = getOptionLabel(rawAnswer);
  if (!optionLabel) {
    return null;
  }

  return (
    normalizedOptions.find((option) => {
      const normalizedOption = cleanText(option).toUpperCase();
      return normalizedOption.startsWith(`${optionLabel}.`) || normalizedOption.startsWith(`${optionLabel})`);
    }) || null
  );
}

function getInlineOptionMatches(text) {
  const matches = [];
  const pattern = new RegExp(INLINE_OPTION_MARKER_PATTERN);
  let match = pattern.exec(text);

  while (match) {
    matches.push({
      label: match[1].toUpperCase(),
      index: match.index,
      markerEnd: pattern.lastIndex
    });
    match = pattern.exec(text);
  }

  return matches;
}

function parseInlineQuestionSegments(line) {
  const { beforeAnswer, answerRaw } = splitAnswerSegment(line);
  const optionMatches = getInlineOptionMatches(beforeAnswer);

  if (!optionMatches.length || (!answerRaw && optionMatches.length < 2)) {
    return null;
  }

  const questionPrefix = cleanText(beforeAnswer.slice(0, optionMatches[0].index));
  const startsNewQuestion = Boolean(getQuestionTextFromLine(questionPrefix));
  const questionText = normalizeQuestionText(questionPrefix);

  const options = optionMatches
    .map((match, index) => {
      const nextIndex = index + 1 < optionMatches.length ? optionMatches[index + 1].index : beforeAnswer.length;
      const optionText = stripOuterQuotes(beforeAnswer.slice(match.markerEnd, nextIndex));
      return optionText ? `${match.label}. ${optionText}` : "";
    })
    .filter(Boolean);

  if (!options.length) {
    return null;
  }

  return {
    questionText,
    options,
    answerRaw,
    startsNewQuestion
  };
}

function createQuestionDraft(defaultDifficulty, sourceName, lineNumber) {
  return {
    difficulty: defaultDifficulty,
    questionText: "",
    options: [],
    answerRaw: "",
    sourceName,
    lineNumber
  };
}

function parseQuestionDocumentText(rawText, options = {}) {
  const sourceName = options.sourceName || "document";
  const defaultDifficulty = normalizeDifficulty(options.defaultDifficulty, "medium");
  const lines = String(rawText ?? "")
    .replace(/\ufeff/g, "")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line, index) => ({
      lineNumber: index + 1,
      text: cleanText(line)
    }))
    .filter((line) => line.text);

  if (!lines.length) {
    throw new QuestionImportError("No readable question content was found in the uploaded file", sourceName);
  }

  const hasExplicitQuestionMarkers = lines.some((line) => Boolean(getQuestionTextFromLine(line.text)));
  const questions = [];
  let currentQuestion = null;
  let pendingDifficulty = defaultDifficulty;

  function finalizeCurrentQuestion() {
    if (!currentQuestion) {
      return;
    }

    const questionText = cleanText(currentQuestion.questionText);
    const normalizedOptions = normalizeOptions(currentQuestion.options);
    const answerRaw = cleanText(currentQuestion.answerRaw);

    if (!questionText) {
      throw new QuestionImportError("Question text is missing", currentQuestion.sourceName, currentQuestion.lineNumber);
    }

    if (normalizedOptions.length < 2) {
      throw new QuestionImportError(
        `Question "${questionText}" needs at least two options`,
        currentQuestion.sourceName,
        currentQuestion.lineNumber
      );
    }

    if (!answerRaw) {
      throw new QuestionImportError(
        `Question "${questionText}" is missing an Answer line`,
        currentQuestion.sourceName,
        currentQuestion.lineNumber
      );
    }

    const correctAnswer = resolveCorrectAnswer(normalizedOptions, answerRaw);
    if (!correctAnswer) {
      throw new QuestionImportError(
        `Question "${questionText}" has an answer that does not match any option`,
        currentQuestion.sourceName,
        currentQuestion.lineNumber
      );
    }

    questions.push({
      difficulty: normalizeDifficulty(currentQuestion.difficulty, defaultDifficulty),
      questionText,
      options: normalizedOptions,
      correctAnswer
    });

    currentQuestion = null;
  }

  function startQuestion(questionText, lineNumber) {
    currentQuestion = createQuestionDraft(pendingDifficulty, sourceName, lineNumber);
    currentQuestion.questionText = cleanText(questionText);
    pendingDifficulty = defaultDifficulty;
  }

  for (const line of lines) {
    const difficulty = getDifficultyFromLine(line.text);
    if (difficulty) {
      if (currentQuestion && currentQuestion.questionText && !currentQuestion.options.length && !currentQuestion.answerRaw) {
        currentQuestion.difficulty = difficulty;
      } else {
        pendingDifficulty = difficulty;
      }
      continue;
    }

    if (OPTIONS_HEADER_PATTERN.test(line.text)) {
      continue;
    }

    const inlineSegments = parseInlineQuestionSegments(line.text);
    if (inlineSegments) {
      if (inlineSegments.questionText) {
        if (!currentQuestion || currentQuestion.answerRaw || currentQuestion.options.length || inlineSegments.startsNewQuestion) {
          finalizeCurrentQuestion();
          startQuestion(inlineSegments.questionText, line.lineNumber);
        } else {
          currentQuestion.questionText = cleanText(`${currentQuestion.questionText} ${inlineSegments.questionText}`);
        }
      }

      if (!currentQuestion || !currentQuestion.questionText) {
        throw new QuestionImportError("Found an option before the question text", sourceName, line.lineNumber);
      }

      currentQuestion.options.push(...inlineSegments.options);

      if (inlineSegments.answerRaw) {
        currentQuestion.answerRaw = inlineSegments.answerRaw;
      }

      continue;
    }

    const answerValue = getAnswerFromLine(line.text);
    if (answerValue) {
      if (!currentQuestion || !currentQuestion.questionText) {
        throw new QuestionImportError("Found an Answer line before the question text", sourceName, line.lineNumber);
      }

      currentQuestion.answerRaw = answerValue;
      continue;
    }

    const optionValue = getOptionTextFromLine(line.text);
    if (optionValue) {
      if (!currentQuestion || !currentQuestion.questionText) {
        throw new QuestionImportError("Found an option before the question text", sourceName, line.lineNumber);
      }

      currentQuestion.options.push(optionValue);
      continue;
    }

    const explicitQuestionText = getQuestionTextFromLine(line.text);
    if (explicitQuestionText) {
      finalizeCurrentQuestion();
      startQuestion(explicitQuestionText, line.lineNumber);
      continue;
    }

    if (!currentQuestion) {
      if (hasExplicitQuestionMarkers) {
        continue;
      }

      startQuestion(line.text, line.lineNumber);
      continue;
    }

    if (currentQuestion.answerRaw) {
      finalizeCurrentQuestion();

      if (hasExplicitQuestionMarkers) {
        continue;
      }

      startQuestion(line.text, line.lineNumber);
      continue;
    }

    if (!currentQuestion.options.length) {
      currentQuestion.questionText = cleanText(`${currentQuestion.questionText} ${line.text}`);
      continue;
    }

    currentQuestion.options[currentQuestion.options.length - 1] = cleanText(
      `${currentQuestion.options[currentQuestion.options.length - 1]} ${line.text}`
    );
  }

  finalizeCurrentQuestion();

  if (!questions.length) {
    throw new QuestionImportError("No valid questions were found in the uploaded file", sourceName);
  }

  return questions;
}

module.exports = {
  QuestionImportError,
  normalizeDifficulty,
  parseQuestionDocumentText
};