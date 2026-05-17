const OPTION_SPLIT_PATTERN = /(?:^|\s)([A-Z][.)]\s*.*?)(?=\s+[A-Z][.)]\s+|$)/g;

function cleanText(value) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

function splitEnumeratedOptions(text) {
  return Array.from(text.matchAll(OPTION_SPLIT_PATTERN), (match) => cleanText(match[1])).filter(Boolean);
}

function normalizeOptions(rawOptions) {
  if (Array.isArray(rawOptions)) {
    return rawOptions.flatMap((option) => normalizeOptions(option));
  }

  const text = String(rawOptions ?? "")
    .replace(/\r\n/g, "\n")
    .trim();

  if (!text) {
    return [];
  }

  if (text.startsWith("[") && text.endsWith("]")) {
    try {
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) {
        return normalizeOptions(parsed);
      }
    } catch (error) {
      // Fall through and treat the value as plain text.
    }
  }

  return text
    .split("\n")
    .map((line) => cleanText(line))
    .filter(Boolean)
    .flatMap((line) => {
      const enumeratedOptions = splitEnumeratedOptions(line);
      if (enumeratedOptions.length > 1) {
        return enumeratedOptions;
      }

      if (line.includes(",")) {
        return line
          .split(",")
          .map((part) => cleanText(part))
          .filter(Boolean);
      }

      return [line];
    })
    .map((option) => cleanText(option))
    .filter(Boolean);
}

function normalizeAnswerValue(value) {
  return String(value ?? "")
    .replace(/^[A-Z][.)]\s*/i, "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function findMatchingOption(options, answer) {
  const normalizedOptions = normalizeOptions(options);
  const rawAnswer = cleanText(answer);

  if (!rawAnswer) {
    return null;
  }

  const exactMatch = normalizedOptions.find((option) => cleanText(option).toLowerCase() === rawAnswer.toLowerCase());
  if (exactMatch) {
    return exactMatch;
  }

  const canonicalAnswer = normalizeAnswerValue(rawAnswer);
  if (!canonicalAnswer) {
    return null;
  }

  return normalizedOptions.find((option) => normalizeAnswerValue(option) === canonicalAnswer) || null;
}

function answersMatch(left, right) {
  const normalizedLeft = cleanText(left);
  const normalizedRight = cleanText(right);

  if (!normalizedLeft || !normalizedRight) {
    return false;
  }

  if (normalizedLeft.toLowerCase() === normalizedRight.toLowerCase()) {
    return true;
  }

  return normalizeAnswerValue(normalizedLeft) === normalizeAnswerValue(normalizedRight);
}

module.exports = {
  normalizeOptions,
  normalizeAnswerValue,
  findMatchingOption,
  answersMatch
};