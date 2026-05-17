const { QuestionImportError, parseQuestionDocumentText } = require("../src/utils/questionImportParser");

describe("parseQuestionDocumentText", () => {
  it("parses numbered questions with labeled answers", () => {
    const questions = parseQuestionDocumentText(
      `1. What is an example of AI?
Difficulty: easy
A. Calculator
B. Washing Machine
C. Voice Assistant (like Siri)
D. Keyboard
Answer: C

2. ML stands for?
A. Manual Logic
B. Machine Learning
C. Massive Language
D. Memory Link
Answer: B`,
      { sourceName: "quiz.docx", defaultDifficulty: "medium" }
    );

    expect(questions).toEqual([
      {
        difficulty: "easy",
        questionText: "What is an example of AI?",
        options: ["A. Calculator", "B. Washing Machine", "C. Voice Assistant (like Siri)", "D. Keyboard"],
        correctAnswer: "C. Voice Assistant (like Siri)"
      },
      {
        difficulty: "medium",
        questionText: "ML stands for?",
        options: ["A. Manual Logic", "B. Machine Learning", "C. Massive Language", "D. Memory Link"],
        correctAnswer: "B. Machine Learning"
      }
    ]);
  });

  it("supports question and option text that continue on the next line", () => {
    const questions = parseQuestionDocumentText(
      `Question: Which statement best describes adaptive quizzes
for classroom use?
Options:
A. They always use the same question order
B. They change the next question
based on the student's last answer
Answer: B`,
      { sourceName: "adaptive.txt", defaultDifficulty: "hard" }
    );

    expect(questions).toEqual([
      {
        difficulty: "hard",
        questionText: "Which statement best describes adaptive quizzes for classroom use?",
        options: [
          "A. They always use the same question order",
          "B. They change the next question based on the student's last answer"
        ],
        correctAnswer: "B. They change the next question based on the student's last answer"
      }
    ]);
  });

  it("parses collapsed docx text where options and answer are on one line", () => {
    const questions = parseQuestionDocumentText(
      `Question What does AI stand for?a) Automated Intelligenceb) Artificial Intelligencec) Advanced Internetd) Algorithmic InterfaceAnswer: b`,
      { sourceName: "AI_ML_Quiz_Questions.docx", defaultDifficulty: "medium" }
    );

    expect(questions).toEqual([
      {
        difficulty: "medium",
        questionText: "What does AI stand for?",
        options: [
          "A. Automated Intelligence",
          "B. Artificial Intelligence",
          "C. Advanced Internet",
          "D. Algorithmic Interface"
        ],
        correctAnswer: "B. Artificial Intelligence"
      }
    ]);
  });

  it("supports the answer sharing a line with the final option", () => {
    const questions = parseQuestionDocumentText(
      `Question: Which tool can act like AI?
A. Calculator
B. Voice Assistant Answer: B`,
      { sourceName: "mixed.txt", defaultDifficulty: "easy" }
    );

    expect(questions).toEqual([
      {
        difficulty: "easy",
        questionText: "Which tool can act like AI?",
        options: ["A. Calculator", "B. Voice Assistant"],
        correctAnswer: "B. Voice Assistant"
      }
    ]);
  });

  it("throws a readable error when an answer is missing", () => {
    expect(() =>
      parseQuestionDocumentText(
        `Question: What is AI?
A. Calculator
B. Voice Assistant`,
        { sourceName: "broken.docx", defaultDifficulty: "medium" }
      )
    ).toThrow(QuestionImportError);

    expect(() =>
      parseQuestionDocumentText(
        `Question: What is AI?
A. Calculator
B. Voice Assistant`,
        { sourceName: "broken.docx", defaultDifficulty: "medium" }
      )
    ).toThrow('broken.docx line 1: Question "What is AI?" is missing an Answer line');
  });
});