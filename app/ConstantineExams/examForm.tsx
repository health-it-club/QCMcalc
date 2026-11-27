"use client";

import { useState, useMemo } from "react";
import type { ExamPreset } from "@/data/exams";
import AnswerGrille from "@/AppComponents/logic/AnswerGrille";
import ExamResults from "@/AppComponents/logic/ExamResults";
import {
  evaluateExam,
  type ScoringMethod,
  type ExamEvaluationResult,
} from "@/lib/qcm-engine";
import { ArrowLeft, Calculator, AlertCircle, X } from "lucide-react";

interface PresetQuizFormProps {
  exam: ExamPreset;
  onBack: () => void;
}

const SCORING_LABELS: Record<string, string> = {
  QCSs: "QCS (Choix Simple)",
  allOrNothing: "QCM Tout ou Rien",
  partiallyNegative: "Partielle (Constantine)",
  partiallyPositive: "Partielle Américaine",
};

export default function ExamForm({ exam, onBack }: PresetQuizFormProps) {
  const [userAnswers, setUserAnswers] = useState<Record<number, string[]>>({});
  const [warnEmpty, setWarnEmpty] = useState(false);
  const [evaluation, setEvaluation] = useState<ExamEvaluationResult | null>(
    null
  );

  const numQuestions =
    typeof exam.numQuestions === "string"
      ? parseInt(exam.numQuestions, 10)
      : exam.numQuestions;

  const scoringMethod = (exam.testType as ScoringMethod) || "partiallyNegative";
  const scoringName = SCORING_LABELS[exam.testType] || exam.testType;

  const removedSet = useMemo(
    () => new Set(exam.removedQuestions || []),
    [exam.removedQuestions]
  );

  const activeTotal = Math.max(0, numQuestions - removedSet.size);

  const answeredCount = Array.from({ length: numQuestions }, (_, i) => i + 1)
    .filter((q) => !removedSet.has(q))
    .filter((q) => (userAnswers[q] || []).length > 0).length;

  const handleCalculate = () => {
    if (answeredCount === 0 && !warnEmpty) {
      setWarnEmpty(true);
      return;
    }
    setWarnEmpty(false);

    const result = evaluateExam(
      numQuestions,
      scoringMethod,
      exam.correctAnswers,
      userAnswers,
      exam.removedQuestions || [],
      exam.questionGroups || {}
    );

    setEvaluation(result);
  };

  const handleReset = () => {
    setEvaluation(null);
    setUserAnswers({});
    setWarnEmpty(false);
  };

  if (evaluation) {
    return (
      <ExamResults
        evaluation={evaluation}
        examTitle={exam.name}
        scoringMethodName={scoringName}
        onModifyAnswers={() => setEvaluation(null)}
        onReset={handleReset}
      />
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4">
      {/* Exam Header */}
      <div className="bg-zinc-900/90 border border-zinc-800 p-4 sm:p-5 rounded-[20px] shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Retour aux annales"
            className="p-2.5 rounded-[8px] bg-zinc-800 text-zinc-200 hover:bg-zinc-700 transition-colors duration-150 border border-zinc-700 cursor-pointer shrink-0">
            <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
          </button>
          <div className="space-y-1">
            <div className="text-xs font-medium text-zinc-400 tabular-nums">
              {exam.year}
              {exam.session ? ` · ${exam.session}` : ""}
              {exam.speciality ? ` · ${exam.speciality}` : ""}
            </div>
            <h1 className="text-lg sm:text-2xl font-bold text-zinc-50 tracking-tight leading-snug text-balance">
              {exam.name}
            </h1>
            <p className="text-xs text-zinc-400">
              Barème : <span className="text-zinc-200">{scoringName}</span>
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center">
          <button
            type="button"
            onClick={handleCalculate}
            className="flex items-center gap-2 px-6 py-2.5 rounded-[10px] text-sm font-bold bg-teal-500 hover:bg-teal-400 text-zinc-950 transition-colors duration-150 cursor-pointer">
            <Calculator className="w-4 h-4" strokeWidth={1.75} />
            <span>Calculer ma note</span>
          </button>
        </div>
      </div>

      {warnEmpty && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs font-medium text-amber-300 animate-in fade-in duration-150">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>
              Aucune réponse cochée. Cochez vos réponses ou cliquez à nouveau sur Calculer pour afficher 0/20.
            </span>
          </div>
          <button
            type="button"
            aria-label="Fermer"
            onClick={() => setWarnEmpty(false)}
            className="text-amber-300 hover:text-white p-0.5">
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>
      )}

      <AnswerGrille
        numQuestions={numQuestions}
        answers={userAnswers}
        onChange={(next) => {
          setWarnEmpty(false);
          setUserAnswers(next);
        }}
        label={`Feuille de réponse (${activeTotal} QCM)`}
        removedQuestions={exam.removedQuestions}
        questionGroups={exam.questionGroups}
        onCalculate={handleCalculate}
        calculateButtonLabel="Calculer ma note"
      />
    </div>
  );
}
