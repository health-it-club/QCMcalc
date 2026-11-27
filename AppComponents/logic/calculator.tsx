"use client";

import { useState, useEffect, useMemo } from "react";
import AnswerGrille from "./AnswerGrille";
import ExamResults from "./ExamResults";
import {
  evaluateExam,
  type ScoringMethod,
  type ExamEvaluationResult,
  type ParsedAnswerKeyResult,
} from "@/lib/qcm-engine";
import {
  KeyRound,
  UserCheck,
  ArrowRight,
  ArrowLeft,
  Calculator as CalcIcon,
  Layers,
  X,
  AlertCircle,
} from "lucide-react";

interface CalculatorProps {
  numQuestions: number;
  testType: string;
  onResetParams?: () => void;
}

const SCORING_NAMES: Record<string, string> = {
  QCSs: "QCS (Choix Simple)",
  allOrNothing: "QCM Tout ou Rien",
  partiallyNegative: "Partielle (Constantine)",
  partiallyPositive: "Partielle Américaine",
};

const PRESET_GROUP_NAMES = ["Théorie", "Clinique", "Pratique"];

export default function Calculator({
  numQuestions,
  testType,
  onResetParams,
}: CalculatorProps) {
  const [activeTab, setActiveTab] = useState<"answers" | "key">("answers");
  const [correctAnswers, setCorrectAnswers] = useState<
    Record<number, string[]>
  >({});
  const [alternativeAnswers, setAlternativeAnswers] = useState<
    Record<number, string[][]>
  >({});
  const [userAnswers, setUserAnswers] = useState<Record<number, string[]>>({});
  const [removedQuestions, setRemovedQuestions] = useState<number[]>([]);
  const [questionGroups, setQuestionGroups] = useState<Record<number, string>>(
    {}
  );
  const [rangeStart, setRangeStart] = useState("1");
  const [rangeEnd, setRangeEnd] = useState(String(numQuestions));
  const [rangeGroup, setRangeGroup] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<ExamEvaluationResult | null>(
    null
  );

  useEffect(() => {
    setRangeEnd(String(numQuestions));
  }, [numQuestions]);

  const scoringMethod = (testType as ScoringMethod) || "partiallyNegative";
  const scoringName = SCORING_NAMES[testType] || testType;

  const removedSet = useMemo(
    () => new Set(removedQuestions),
    [removedQuestions]
  );

  const activeTotal = Math.max(0, numQuestions - removedSet.size);

  const keyCount = Array.from({ length: numQuestions }, (_, i) => i + 1)
    .filter((q) => !removedSet.has(q))
    .filter(
      (q) =>
        (correctAnswers[q] || []).length > 0 ||
        (alternativeAnswers[q] || []).some((set) => set.length > 0)
    ).length;

  const answersCount = Array.from({ length: numQuestions }, (_, i) => i + 1)
    .filter((q) => !removedSet.has(q))
    .filter((q) => (userAnswers[q] || []).length > 0).length;

  const groupSummaries = useMemo(() => {
    const map = new Map<string, number[]>();
    for (let q = 1; q <= numQuestions; q++) {
      const name = questionGroups[q]?.trim();
      if (!name) continue;
      const arr = map.get(name) || [];
      arr.push(q);
      map.set(name, arr);
    }
    return Array.from(map.entries()).map(([name, qs]) => ({
      name,
      count: qs.length,
      min: qs[0],
      max: qs[qs.length - 1],
    }));
  }, [numQuestions, questionGroups]);

  const handleToggleRemoved = (qNum: number) => {
    setRemovedQuestions((prev) =>
      prev.includes(qNum)
        ? prev.filter((item) => item !== qNum)
        : [...prev, qNum].sort((a, b) => a - b)
    );
  };

  const handleApplyParsedKey = (parsed: ParsedAnswerKeyResult) => {
    setNotice(null);
    setCorrectAnswers((prev) => {
      const next = { ...prev, ...parsed.answers };
      parsed.removedQuestions.forEach((q) => delete next[q]);
      return next;
    });
    setAlternativeAnswers((prev) => {
      const next = { ...prev };
      Object.keys(parsed.answers).forEach((q) => delete next[Number(q)]);
      Object.entries(parsed.alternatives).forEach(([q, sets]) => {
        next[Number(q)] = sets;
      });
      parsed.removedQuestions.forEach((q) => delete next[q]);
      return next;
    });
    setRemovedQuestions((prev) => {
      const nextSet = new Set(prev);
      Object.keys(parsed.answers).forEach((q) => nextSet.delete(Number(q)));
      parsed.removedQuestions.forEach((q) => nextSet.add(q));
      return Array.from(nextSet).sort((a, b) => a - b);
    });
  };

  const handleApplyRange = () => {
    const start = Number(rangeStart);
    const end = Number(rangeEnd);
    const name = rangeGroup.trim();
    if (
      !name ||
      !Number.isInteger(start) ||
      !Number.isInteger(end) ||
      start < 1 ||
      end < start ||
      end > numQuestions
    ) {
      setNotice("Plage invalide : vérifiez les numéros et le nom de section.");
      return;
    }
    setNotice(null);
    setQuestionGroups((previous) => {
      const next = { ...previous };
      for (let question = start; question <= end; question++) {
        next[question] = name;
      }
      return next;
    });
    setRangeGroup("");
  };

  const handleRemoveGroup = (groupName: string) => {
    setQuestionGroups((previous) => {
      const next: Record<number, string> = {};
      Object.entries(previous).forEach(([q, name]) => {
        if (name !== groupName) next[Number(q)] = name;
      });
      return next;
    });
  };

  const handleCalculate = () => {
    if (keyCount === 0) {
      setNotice(
        "Définissez d'abord au moins une réponse dans l'onglet Corrigé / Clé."
      );
      setActiveTab("key");
      return;
    }
    setNotice(null);

    const answersWithAlternatives: Record<number, string[] | string[][]> = {};
    for (let q = 1; q <= numQuestions; q++) {
      const base = correctAnswers[q] || [];
      const alts = (alternativeAnswers[q] || []).filter(
        (set) => set.length > 0
      );
      if (alts.length > 0) {
        answersWithAlternatives[q] = base.length > 0 ? [base, ...alts] : alts;
      } else if (base.length > 0) {
        answersWithAlternatives[q] = base;
      }
    }

    const result = evaluateExam(
      numQuestions,
      scoringMethod,
      answersWithAlternatives,
      userAnswers,
      removedQuestions,
      questionGroups
    );

    setEvaluation(result);
  };

  const handleResetAll = () => {
    setEvaluation(null);
    setCorrectAnswers({});
    setAlternativeAnswers({});
    setUserAnswers({});
    setRemovedQuestions([]);
    setQuestionGroups({});
    setNotice(null);
    if (onResetParams) {
      onResetParams();
    }
  };

  if (evaluation) {
    return (
      <ExamResults
        evaluation={evaluation}
        examTitle={`Examen (${numQuestions} questions)`}
        scoringMethodName={scoringName}
        onModifyAnswers={() => setEvaluation(null)}
        onReset={handleResetAll}
      />
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4">
      {/* Tab Switcher */}
      <div className="bg-zinc-900/90 border border-zinc-800 p-1.5 rounded-2xl">
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => {
              setActiveTab("answers");
              setNotice(null);
            }}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-[10px] text-xs sm:text-sm font-semibold transition-colors duration-150 cursor-pointer touch-manipulation ${
              activeTab === "answers"
                ? "bg-teal-500 text-zinc-950 font-bold"
                : "text-zinc-300 hover:text-zinc-50"
            }`}>
            <UserCheck className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>Vos réponses</span>
            <span
              className={`text-[11px] px-1.5 py-0.5 rounded-md tabular-nums ${
                activeTab === "answers"
                  ? "bg-teal-700/30 text-zinc-950 font-bold"
                  : "bg-zinc-800 text-zinc-300"
              }`}>
              {answersCount}/{activeTotal}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("key");
              setNotice(null);
            }}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-[10px] text-xs sm:text-sm font-semibold transition-colors duration-150 cursor-pointer touch-manipulation ${
              activeTab === "key"
                ? "bg-zinc-100 text-zinc-950 font-bold"
                : "text-zinc-300 hover:text-zinc-50"
            }`}>
            <KeyRound className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>Corrigé / Clé</span>
            <span
              className={`text-[11px] px-1.5 py-0.5 rounded-md tabular-nums ${
                activeTab === "key"
                  ? "bg-zinc-300 text-zinc-950 font-bold"
                  : "bg-zinc-800 text-zinc-300"
              }`}>
              {keyCount}/{activeTotal}
            </span>
          </button>
        </div>
      </div>

      {/* Inline validation notice */}
      {notice && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs font-medium text-amber-300 animate-in fade-in duration-150">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>{notice}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Fermer l'alerte"
            className="text-amber-300 hover:text-white p-0.5">
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>
      )}

      {/* Compact Section / Plage Configurator inside Key tab */}
      {activeTab === "key" && (
        <details className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-3.5 sm:p-4">
          <summary className="cursor-pointer text-xs sm:text-sm font-semibold text-zinc-100 flex items-center justify-between gap-2 list-none">
            <span className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-teal-400" strokeWidth={1.75} />
              <span>Sections (Théorie, Clinique...)</span>
            </span>
            <span className="text-xs font-normal text-zinc-400 tabular-nums">
              {groupSummaries.length} section
              {groupSummaries.length > 1 ? "s" : ""} · {removedQuestions.length}{" "}
              annulée{removedQuestions.length > 1 ? "s" : ""}
            </span>
          </summary>

          <div className="mt-3 pt-3 border-t border-zinc-800 space-y-3">
            <div className="flex items-center gap-1.5 flex-wrap">
              {PRESET_GROUP_NAMES.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setRangeGroup(preset)}
                  className={`px-2.5 py-1 rounded-[8px] text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                    rangeGroup === preset
                      ? "bg-teal-500 text-zinc-950"
                      : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                  }`}>
                  {preset}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <input
                aria-label="Début de plage"
                type="number"
                min="1"
                max={numQuestions}
                value={rangeStart}
                onChange={(event) => setRangeStart(event.target.value)}
                placeholder="De Q"
                className="rounded-[8px] border border-zinc-700 bg-zinc-950 p-2 text-xs text-zinc-100 tabular-nums"
              />
              <input
                aria-label="Fin de plage"
                type="number"
                min="1"
                max={numQuestions}
                value={rangeEnd}
                onChange={(event) => setRangeEnd(event.target.value)}
                placeholder="À Q"
                className="rounded-[8px] border border-zinc-700 bg-zinc-950 p-2 text-xs text-zinc-100 tabular-nums"
              />
              <input
                aria-label="Nom du groupe"
                value={rangeGroup}
                onChange={(event) => setRangeGroup(event.target.value)}
                placeholder="Nom de section"
                className="rounded-[8px] border border-zinc-700 bg-zinc-950 p-2 text-xs text-zinc-100"
              />
              <button
                type="button"
                onClick={handleApplyRange}
                className="rounded-[8px] bg-teal-500 px-3 py-2 text-xs font-bold text-zinc-950 hover:bg-teal-400 transition-colors duration-150 cursor-pointer">
                Appliquer
              </button>
            </div>

            {groupSummaries.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {groupSummaries.map((g) => (
                  <span
                    key={g.name}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-500/10 border border-teal-500/25 text-xs text-teal-300 font-semibold tabular-nums">
                    <span>
                      {g.name} (Q{g.min}–Q{g.max})
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveGroup(g.name)}
                      aria-label={`Supprimer ${g.name}`}
                      className="text-teal-300 hover:text-white">
                      <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </details>
      )}

      {/* Grille View */}
      {activeTab === "answers" ? (
        <AnswerGrille
          numQuestions={numQuestions}
          answers={userAnswers}
          onChange={setUserAnswers}
          label="Vos réponses"
          removedQuestions={removedQuestions}
          questionGroups={questionGroups}
          onCalculate={handleCalculate}
          calculateButtonLabel="Calculer ma note"
        />
      ) : (
        <AnswerGrille
          numQuestions={numQuestions}
          answers={correctAnswers}
          onChange={setCorrectAnswers}
          label="Clé de correction"
          removedQuestions={removedQuestions}
          onToggleRemoved={handleToggleRemoved}
          questionGroups={questionGroups}
          isAnswerKey
          alternativeAnswers={alternativeAnswers}
          onAlternativeAnswersChange={setAlternativeAnswers}
          onApplyParsedKey={handleApplyParsedKey}
          onCalculate={() => setActiveTab("answers")}
          calculateButtonLabel="Passer à mes réponses"
        />
      )}

      {/* Desktop/Tablet Calculate Footer */}
      <div className="hidden sm:flex items-center justify-between p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 text-xs text-zinc-400">
        <div>
          Barème : <span className="text-zinc-100 font-semibold">{scoringName}</span>
        </div>

        <div className="flex items-center gap-4">
          {activeTab === "answers" ? (
            <button
              type="button"
              onClick={() => setActiveTab("key")}
              className="text-zinc-200 hover:text-teal-400 flex items-center gap-1 font-semibold transition-colors duration-150 cursor-pointer">
              <span>Définir la clé</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setActiveTab("answers")}
              className="text-zinc-200 hover:text-teal-400 flex items-center gap-1 font-semibold transition-colors duration-150 cursor-pointer">
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Mes réponses</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCalculate}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-zinc-950 font-bold text-sm transition-colors duration-150 cursor-pointer">
            <CalcIcon className="w-4 h-4" strokeWidth={1.75} />
            <span>Calculer ma note</span>
          </button>
        </div>
      </div>
    </div>
  );
}
