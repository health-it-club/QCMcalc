export type ScoringMethod =
  | "QCSs"
  | "allOrNothing"
  | "partiallyPositive"
  | "partiallyNegative";

export interface QuestionResult {
  questionNumber: number;
  userAnswers: string[];
  correctAnswers: string[][]; // Array of acceptable answer sets
  score: number;
  maxScore: number;
  status: "correct" | "partial" | "wrong" | "unanswered" | "removed";
  groupName: string;
  note?: string;
}

export interface QuestionGroupResult {
  name: string;
  totalScore: number;
  grade: number;
  countedQuestions: number;
  removedCount: number;
  correctCount: number;
  partialCount: number;
  wrongCount: number;
  unansweredCount: number;
}

export interface ExamEvaluationResult {
  totalScore: number;
  grade: number; // Scaled to /20
  totalQuestions: number;
  countedQuestions: number;
  removedCount: number;
  hasGroups: boolean;
  correctCount: number;
  partialCount: number;
  wrongCount: number;
  unansweredCount: number;
  questions: QuestionResult[];
  groups: QuestionGroupResult[];
}

export interface ParsedAnswerKeyResult {
  answers: Record<number, string[]>;
  alternatives: Record<number, string[][]>;
  removedQuestions: number[];
}

const REMOVED_TOKEN_REGEX = /^(?:x|annul[eé]e?s?|retir[eé]e?s?|-)$/i;

/**
 * Normalizes answer representation into an array of non-empty acceptable string arrays.
 * Supports:
 * - string format "A,B|C,D" (meaning either {A,B} or {C,D} is valid)
 * - array of strings ["A", "B"]
 * - array of arrays [["A"], ["B"]]
 */
export function normalizeAnswerSets(raw: unknown): string[][] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    if (raw.length === 0) return [];
    if (Array.isArray(raw[0])) {
      return (raw as unknown[])
        .map((set) =>
          Array.isArray(set)
            ? set
                .map((s) => String(s).trim().toUpperCase())
                .filter((s) => /^[A-E]$/.test(s))
            : []
        )
        .filter((set) => set.length > 0);
    }
    const single = raw
      .map((s) => String(s).trim().toUpperCase())
      .filter((s) => /^[A-E]$/.test(s));
    return single.length > 0 ? [single] : [];
  }
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    return trimmed
      .split("|")
      .map((set) =>
        set
          .split(",")
          .map((item) => item.trim().toUpperCase())
          .filter((s) => /^[A-E]$/.test(s))
      )
      .filter((set) => set.length > 0);
  }
  return [];
}

/**
 * Evaluates exam answers against the answer key.
 * When questionGroups defines at least one named section/plage, each section is graded independently out of 20.
 */
export function evaluateExam(
  numQuestions: number,
  scoringMethod: ScoringMethod,
  correctAnswersMap: Record<number, unknown>,
  userAnswersMap: Record<number, string[]>,
  removedQuestions: number[] = [],
  questionGroups: Record<number, string> = {}
): ExamEvaluationResult {
  let totalScore = 0;
  let countedQuestions = 0;
  let removedCount = 0;
  let correctCount = 0;
  let partialCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;

  const questions: QuestionResult[] = [];
  const removedQuestionSet = new Set(removedQuestions);
  const groupResults = new Map<string, QuestionGroupResult>();
  const hasGroups = Object.values(questionGroups).some((name) =>
    Boolean(name && name.trim())
  );

  const ensureGroup = (groupName: string): QuestionGroupResult => {
    let group = groupResults.get(groupName);
    if (!group) {
      group = {
        name: groupName,
        totalScore: 0,
        grade: 0,
        countedQuestions: 0,
        removedCount: 0,
        correctCount: 0,
        partialCount: 0,
        wrongCount: 0,
        unansweredCount: 0,
      };
      groupResults.set(groupName, group);
    }
    return group;
  };

  for (let i = 1; i <= numQuestions; i++) {
    const rawCorrect = correctAnswersMap[i];
    const correctSets = normalizeAnswerSets(rawCorrect);
    const userAns = (userAnswersMap[i] || [])
      .map((a) => a.trim().toUpperCase())
      .filter((a) => /^[A-E]$/.test(a));
    const assignedGroup = questionGroups[i]?.trim();
    const groupName =
      assignedGroup || (hasGroups ? "Non classée" : "Général");

    if (removedQuestionSet.has(i)) {
      removedCount++;
      if (hasGroups) {
        const group = ensureGroup(groupName);
        group.removedCount++;
      }
      questions.push({
        questionNumber: i,
        userAnswers: userAns,
        correctAnswers: correctSets,
        score: 0,
        maxScore: 0,
        status: "removed",
        groupName,
        note: "Question annulée",
      });
      continue;
    }

    if (
      correctSets.length === 0 ||
      correctSets.every((set) => set.length === 0)
    ) {
      continue;
    }

    countedQuestions++;
    const group = ensureGroup(groupName);
    group.countedQuestions++;
    const maxScore = 1;
    let questionScore = 0;
    const isUnanswered = userAns.length === 0;

    if (isUnanswered) {
      unansweredCount++;
      questions.push({
        questionNumber: i,
        userAnswers: [],
        correctAnswers: correctSets,
        score: 0,
        maxScore,
        status: "unanswered",
        groupName,
        note: "Non répondue",
      });
      group.unansweredCount++;
      continue;
    }

    switch (scoringMethod) {
      case "QCSs": {
        const matched = correctSets.some((set) =>
          userAns.some((ans) => set.includes(ans))
        );
        questionScore = matched ? 1 : 0;
        break;
      }

      case "allOrNothing": {
        const matched = correctSets.some((set) => {
          if (set.length !== userAns.length) return false;
          return (
            set.every((ans) => userAns.includes(ans)) &&
            userAns.every((ans) => set.includes(ans))
          );
        });
        questionScore = matched ? 1 : 0;
        break;
      }

      case "partiallyNegative": {
        questionScore = Math.max(
          ...correctSets.map((set) => {
            if (set.length === 0) return 0;
            const hasWrong = userAns.some((ans) => !set.includes(ans));
            if (hasWrong) return 0;
            const correctPicked = userAns.filter((ans) =>
              set.includes(ans)
            ).length;
            return correctPicked / set.length;
          })
        );
        break;
      }

      case "partiallyPositive": {
        questionScore = Math.max(
          ...correctSets.map((set) => {
            if (set.length === 0) return 0;
            let score = 0;
            for (const ans of userAns) {
              if (set.includes(ans)) {
                score += 1 / set.length;
              } else {
                score -= 1 / set.length;
              }
            }
            return score;
          })
        );
        break;
      }
    }

    questionScore = Math.max(0, questionScore);
    totalScore += questionScore;
    group.totalScore += questionScore;

    let status: QuestionResult["status"] = "wrong";
    if (questionScore >= 0.999) {
      status = "correct";
      correctCount++;
      group.correctCount++;
    } else if (questionScore > 0) {
      status = "partial";
      partialCount++;
      group.partialCount++;
    } else {
      status = "wrong";
      wrongCount++;
      group.wrongCount++;
    }

    questions.push({
      questionNumber: i,
      userAnswers: userAns,
      correctAnswers: correctSets,
      score: questionScore,
      maxScore,
      status,
      groupName,
    });
  }

  const gradePerQuestion = countedQuestions > 0 ? 20 / countedQuestions : 0;
  const grade = Number((totalScore * gradePerQuestion).toFixed(2));
  const groups = Array.from(groupResults.values()).map((group) => ({
    ...group,
    totalScore: Number(group.totalScore.toFixed(2)),
    grade:
      group.countedQuestions > 0
        ? Number(((group.totalScore * 20) / group.countedQuestions).toFixed(2))
        : 0,
  }));

  return {
    totalScore: Number(totalScore.toFixed(2)),
    grade,
    totalQuestions: numQuestions,
    countedQuestions,
    removedCount,
    hasGroups,
    correctCount,
    partialCount,
    wrongCount,
    unansweredCount,
    questions,
    groups,
  };
}

function extractAnswerLetters(segment: string): string[] {
  return segment
    .toUpperCase()
    .replace(/[^A-E]/g, "")
    .split("")
    .filter((v, i, a) => a.indexOf(v) === i)
    .sort();
}

function splitNumberedEntries(
  cleaned: string,
  maxQuestions: number
): Array<{ qNum: number; rawValue: string }> {
  const headerRegex = /(?:^|[\s,;])(?:Q|q)?\s*(\d{1,3})\s*[:.\-)\/]\s*/g;
  const matches: Array<{ qNum: number; valueStart: number; matchStart: number }> = [];
  let m: RegExpExecArray | null;

  while ((m = headerRegex.exec(cleaned)) !== null) {
    const qNum = parseInt(m[1], 10);
    if (qNum > 0 && qNum <= maxQuestions) {
      matches.push({
        qNum,
        matchStart: m.index,
        valueStart: m.index + m[0].length,
      });
    }
  }

  if (matches.length === 0) return [];

  return matches.map((entry, idx) => {
    const nextStart =
      idx + 1 < matches.length ? matches[idx + 1].matchStart : cleaned.length;
    const rawValue = cleaned
      .slice(entry.valueStart, nextStart)
      .replace(/[\s,;]+$/g, "")
      .trim();
    return { qNum: entry.qNum, rawValue };
  });
}

/**
 * Parses an answer key supporting:
 * - Alternatives via "ou" or "|": e.g. "1: A ou B", "2: AC | BD"
 * - Removed/annulled questions via "X", "annulée", "-": e.g. "56: X"
 * - Sequential comma/newline lists: e.g. "A, B ou C, X, DE"
 */
export function parseAnswerKeyText(
  text: string,
  maxQuestions = 200
): ParsedAnswerKeyResult {
  const answers: Record<number, string[]> = {};
  const alternatives: Record<number, string[][]> = {};
  const removedSet = new Set<number>();

  if (!text || !text.trim()) {
    return { answers, alternatives, removedQuestions: [] };
  }

  const cleaned = text.trim();
  const numberedEntries = splitNumberedEntries(cleaned, maxQuestions);

  const processEntry = (qNum: number, rawValue: string) => {
    const val = rawValue.replace(/[\s,;]+$/g, "").trim();
    if (!val) return;

    if (REMOVED_TOKEN_REGEX.test(val)) {
      removedSet.add(qNum);
      delete answers[qNum];
      delete alternatives[qNum];
      return;
    }

    const segments = val
      .split(/\s*\|\s*|\s+\bou\b\s+/i)
      .map((seg) => extractAnswerLetters(seg))
      .filter((letters) => letters.length > 0);

    if (segments.length > 0) {
      removedSet.delete(qNum);
      answers[qNum] = segments[0];
      if (segments.length > 1) {
        alternatives[qNum] = segments.slice(1);
      } else {
        delete alternatives[qNum];
      }
    }
  };

  if (numberedEntries.length > 0) {
    for (const entry of numberedEntries) {
      processEntry(entry.qNum, entry.rawValue);
    }
  } else {
    const tokens = cleaned
      .split(/[\n,;]+/)
      .map((t) => t.trim())
      .filter(Boolean);

    let currentQuestion = 1;
    for (const token of tokens) {
      if (currentQuestion > maxQuestions) break;
      processEntry(currentQuestion, token);
      currentQuestion++;
    }
  }

  return {
    answers,
    alternatives,
    removedQuestions: Array.from(removedSet).sort((a, b) => a - b),
  };
}

/**
 * Parses student answers text input into question answers map.
 * Ignores "X" / "annulée" tokens so letters like "A" inside "annulée" are never extracted.
 */
export function parseAnswersText(
  text: string,
  maxQuestions = 200
): Record<number, string[]> {
  const result: Record<number, string[]> = {};
  if (!text || !text.trim()) return result;

  const cleaned = text.trim();
  const numberedEntries = splitNumberedEntries(cleaned, maxQuestions);

  if (numberedEntries.length > 0) {
    for (const entry of numberedEntries) {
      if (REMOVED_TOKEN_REGEX.test(entry.rawValue)) continue;
      const firstSegment = entry.rawValue.split(/\s*\|\s*|\s+\bou\b\s+/i)[0];
      const letters = extractAnswerLetters(firstSegment);
      if (letters.length > 0) {
        result[entry.qNum] = letters;
      }
    }
    return result;
  }

  const tokens = cleaned
    .split(/[\n,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  let currentQuestion = 1;
  for (const token of tokens) {
    if (currentQuestion > maxQuestions) break;
    if (!REMOVED_TOKEN_REGEX.test(token)) {
      const letters = extractAnswerLetters(token);
      if (letters.length > 0) {
        result[currentQuestion] = letters;
      }
    }
    currentQuestion++;
  }

  return result;
}
