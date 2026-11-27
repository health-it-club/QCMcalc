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

  // Compute summary ranges per group for compact chip display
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
      return;
    }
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
      alert(
        "Veuillez renseigner la clé de correction (onglet 'Corrigé / Clé')."
      );
      setActiveTab("key");
      return;
    }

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
    if (onResetParams) {
      onResetParams();
    }
  };

  if (evaluation) {
    return (
      <ExamResults
        evaluation={evaluation}
        examTitle={`Examen Personnalisé (${numQuestions} Questions)`}
        scoringMethodName={scoringName}
        onModifyAnswers={() => setEvaluation(null)}
        onReset={handleResetAll}
      />
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4">
      {/* Tab Switcher - Phone Ergonomic (50/50 split) */}
      <div className="bg-zinc-900/90 border border-zinc-800 p-1.5 rounded-2xl backdrop-blur-md shadow-lg">
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab("answers")}
            className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition active:scale-95 cursor-pointer ${
              activeTab === "answers"
                ? "bg-blue-600 text-white shadow-md shadow-blue-500/25"
                : "text-zinc-400 hover:text-white"
            }`}>
            <UserCheck className="w-4 h-4 shrink-0" />
            <span>Vos Réponses</span>
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                activeTab === "answers"
                  ? "bg-blue-700 text-white"
                  : "bg-zinc-800 text-zinc-400"
              }`}>
              {answersCount}/{activeTotal}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("key")}
            className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition active:scale-95 cursor-pointer ${
              activeTab === "key"
                ? "bg-amber-600 text-white shadow-md shadow-amber-500/25"
                : "text-zinc-400 hover:text-white"
            }`}>
            <KeyRound className="w-4 h-4 shrink-0" />
            <span>Corrigé / Clé</span>
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                activeTab === "key"
                  ? "bg-amber-700 text-white"
                  : "bg-zinc-800 text-zinc-400"
              }`}>
              {keyCount}/{activeTotal}
            </span>
          </button>
        </div>
      </div>

      {/* Compact Section / Plage Configurator inside Key tab */}
      {activeTab === "key" && (
        <details className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-3.5 sm:p-4">
          <summary className="cursor-pointer text-xs sm:text-sm font-bold text-white flex items-center justify-between gap-2 list-none">
            <span className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-400" />
              <span>Sections / Plages (Théorie, Clinique...)</span>
            </span>
            <span className="text-[11px] font-normal text-zinc-400">
              {groupSummaries.length} section
              {groupSummaries.length > 1 ? "s" : ""} ·{" "}
              {removedQuestions.length} annulée
              {removedQuestions.length > 1 ? "s" : ""}
            </span>
          </summary>

          <div className="mt-3 pt-3 border-t border-zinc-800 space-y-3">
            {/* Quick name preset chips */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] text-zinc-500">Suggestions :</span>
              {PRESET_GROUP_NAMES.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setRangeGroup(preset)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                    rangeGroup === preset
                      ? "bg-blue-600 text-white"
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
                className="rounded-xl border border-zinc-700 bg-zinc-950 p-2 text-xs text-white"
              />
              <input
                aria-label="Fin de plage"
                type="number"
                min="1"
                max={numQuestions}
                value={rangeEnd}
                onChange={(event) => setRangeEnd(event.target.value)}
                placeholder="À Q"
                className="rounded-xl border border-zinc-700 bg-zinc-950 p-2 text-xs text-white"
              />
              <input
                aria-label="Nom du groupe"
                value={rangeGroup}
                onChange={(event) => setRangeGroup(event.target.value)}
                placeholder="Ex: Théorie, Clinique..."
                className="rounded-xl border border-zinc-700 bg-zinc-950 p-2 text-xs text-white"
              />
              <button
                type="button"
                onClick={handleApplyRange}
                className="rounded-xl bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-500 active:scale-95 transition">
                Appliquer la plage
              </button>
            </div>

            {groupSummaries.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {groupSummaries.map((g) => (
                  <span
                    key={g.name}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/25 text-xs text-blue-300 font-semibold">
                    <span>
                      {g.name} (Q{g.min}–Q{g.max})
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveGroup(g.name)}
                      aria-label={`Supprimer ${g.name}`}
                      className="text-blue-400 hover:text-white">
                      <X className="w-3 h-3" />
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
          label="Vos Réponses Étudiant"
          badge={`${answersCount}/${activeTotal} cochées`}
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
          label="Clé de Correction Officielle"
          badge={`${keyCount}/${activeTotal} définies`}
          removedQuestions={removedQuestions}
          onToggleRemoved={handleToggleRemoved}
          questionGroups={questionGroups}
          isAnswerKey
          alternativeAnswers={alternativeAnswers}
          onAlternativeAnswersChange={setAlternativeAnswers}
          onApplyParsedKey={handleApplyParsedKey}
          onCalculate={() => setActiveTab("answers")}
          calculateButtonLabel="Valider la clé"
        />
      )}

      {/* Desktop/Tablet Calculate Footer */}
      <div className="hidden sm:flex items-center justify-between p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 text-xs text-zinc-400">
        <div>
          Barème : <b className="text-zinc-200">{scoringName}</b>
        </div>

        <div className="flex items-center gap-3">
          {activeTab === "answers" ? (
            <button
              type="button"
              onClick={() => setActiveTab("key")}
              className="text-amber-400 hover:underline flex items-center gap-1 font-semibold">
              Renseigner la clé de correction
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setActiveTab("answers")}
              className="text-blue-400 hover:underline flex items-center gap-1 font-semibold">
              <ArrowLeft className="w-3.5 h-3.5" />
              Retourner à mes réponses
            </button>
          )}

          <button
            type="button"
            onClick={handleCalculate}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-zinc-950 font-extrabold hover:from-emerald-400 hover:to-teal-400 transition shadow-lg shadow-emerald-500/20 cursor-pointer">
            <CalcIcon className="w-4 h-4" />
            <span>Calculer ma note</span>
          </button>
        </div>
      </div>
    </div>
  );
}
