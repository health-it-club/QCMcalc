"use client";

import { useState } from "react";
import {
  Award,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  RotateCcw,
  Edit3,
  Ban,
  Layers,
} from "lucide-react";
import type { ExamEvaluationResult } from "@/lib/qcm-engine";

interface ExamResultsProps {
  evaluation: ExamEvaluationResult;
  examTitle?: string;
  scoringMethodName?: string;
  onModifyAnswers: () => void;
  onReset: () => void;
}

function getGradeStyle(grade: number) {
  if (grade >= 16) {
    return {
      mention: "Très Bien — Admis",
      gradeColor: "text-emerald-400",
      gradeBg: "bg-emerald-500/10 border-emerald-500/25",
      strokeColor: "#10b981",
    };
  }
  if (grade >= 14) {
    return {
      mention: "Bien — Admis",
      gradeColor: "text-teal-400",
      gradeBg: "bg-teal-500/10 border-teal-500/25",
      strokeColor: "#14b8a6",
    };
  }
  if (grade >= 12) {
    return {
      mention: "Assez Bien — Admis",
      gradeColor: "text-teal-300",
      gradeBg: "bg-teal-500/10 border-teal-500/25",
      strokeColor: "#2dd4bf",
    };
  }
  if (grade >= 10) {
    return {
      mention: "Passable — Admis",
      gradeColor: "text-amber-400",
      gradeBg: "bg-amber-500/10 border-amber-500/25",
      strokeColor: "#f59e0b",
    };
  }
  return {
    mention: "Ajourné",
    gradeColor: "text-rose-400",
    gradeBg: "bg-rose-500/10 border-rose-500/25",
    strokeColor: "#f43f5e",
  };
}

function ScoreGauge({ grade }: { grade: number }) {
  const { gradeColor, strokeColor } = getGradeStyle(grade);
  const circleRadius = 48;
  const circumference = 2 * Math.PI * circleRadius;
  const percentage = Math.min(100, Math.max(0, (grade / 20) * 100));
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative flex flex-col items-center justify-center shrink-0">
      <svg className="w-32 h-32 sm:w-36 sm:h-36 transform -rotate-90">
        <circle
          cx="64"
          cy="64"
          r={circleRadius}
          stroke="#27272a"
          strokeWidth="8"
          fill="transparent"
        />
        <circle
          cx="64"
          cy="64"
          r={circleRadius}
          stroke={strokeColor}
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          className="transition-all duration-700 ease-out"
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center tabular-nums">
        <span
          className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${gradeColor}`}>
          {grade.toFixed(2)}
        </span>
        <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
          / 20
        </span>
        <span className="text-[11px] text-zinc-400">
          {percentage.toFixed(1)}%
        </span>
      </div>
    </div>
  );
}

export default function ExamResults({
  evaluation,
  examTitle = "Résultats",
  scoringMethodName,
  onModifyAnswers,
  onReset,
}: ExamResultsProps) {
  const [filter, setFilter] = useState<
    "all" | "wrong" | "partial" | "correct" | "removed"
  >("all");
  const [sectionFilter, setSectionFilter] = useState<string>("all");

  const {
    grade,
    totalScore,
    countedQuestions,
    removedCount,
    hasGroups,
    correctCount,
    partialCount,
    wrongCount,
    unansweredCount,
    questions,
    groups,
  } = evaluation;

  const { mention, gradeColor, gradeBg } = getGradeStyle(grade);

  const filteredQuestions = questions.filter((q) => {
    if (hasGroups && sectionFilter !== "all" && q.groupName !== sectionFilter) {
      return false;
    }
    if (filter === "correct") return q.status === "correct";
    if (filter === "partial") return q.status === "partial";
    if (filter === "removed") return q.status === "removed";
    if (filter === "wrong")
      return q.status === "wrong" || q.status === "unanswered";
    return true;
  });

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 pb-20 sm:pb-6">
      {/* Hero Card */}
      <div className="bg-zinc-900/90 border border-zinc-800 rounded-[24px] p-4 sm:p-6 shadow-xl">
        <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-6">
          <div className="text-center sm:text-left space-y-3 w-full sm:w-auto">
            {!hasGroups ? (
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${gradeBg} ${gradeColor}`}>
                <Award className="w-4 h-4" strokeWidth={1.75} />
                {mention}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border bg-teal-500/10 border-teal-500/25 text-teal-300">
                <Layers className="w-4 h-4" strokeWidth={1.75} />
                Notes indépendantes par section
              </span>
            )}

            <h2 className="text-xl sm:text-3xl font-extrabold text-zinc-50 tracking-tight text-balance">
              {examTitle}
            </h2>

            {scoringMethodName && (
              <p className="text-xs sm:text-sm text-zinc-300">
                Barème : <span className="font-semibold text-zinc-100">{scoringMethodName}</span>
              </p>
            )}

            <p className="text-xs text-zinc-400 tabular-nums">
              {countedQuestions} question{countedQuestions > 1 ? "s" : ""} comptabilisée{countedQuestions > 1 ? "s" : ""}
              {!hasGroups ? ` · ${totalScore.toFixed(2)} pts` : ""}
              {removedCount > 0
                ? ` · ${removedCount} annulée${removedCount > 1 ? "s" : ""}`
                : ""}
            </p>

            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <button
                type="button"
                onClick={onModifyAnswers}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-[8px] text-xs sm:text-sm font-semibold bg-teal-500 hover:bg-teal-400 text-zinc-950 transition-colors duration-150 cursor-pointer touch-manipulation">
                <Edit3 className="w-4 h-4" strokeWidth={1.75} />
                <span>Modifier mes réponses</span>
              </button>

              <button
                type="button"
                onClick={onReset}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-[8px] text-xs sm:text-sm font-semibold bg-zinc-800 text-zinc-100 hover:bg-zinc-700 transition-colors duration-150 border border-zinc-700 cursor-pointer touch-manipulation">
                <RotateCcw className="w-4 h-4 text-zinc-300" strokeWidth={1.75} />
                <span>Recommencer</span>
              </button>
            </div>
          </div>

          {!hasGroups && <ScoreGauge grade={grade} />}
        </div>

        {/* 2x2 Metric Cards when no sections */}
        {!hasGroups && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-6 pt-5 border-t border-zinc-800">
            <div className="p-3 rounded-2xl bg-zinc-950/70 border border-zinc-800 flex items-center gap-2.5">
              <div className="p-1.5 rounded-[8px] bg-emerald-500/10 text-emerald-400">
                <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
              </div>
              <div className="tabular-nums">
                <div className="text-base sm:text-lg font-bold text-zinc-50">
                  {correctCount}
                </div>
                <div className="text-xs text-zinc-400">Correctes</div>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-zinc-950/70 border border-zinc-800 flex items-center gap-2.5">
              <div className="p-1.5 rounded-[8px] bg-amber-500/10 text-amber-400">
                <AlertTriangle className="w-4 h-4" strokeWidth={1.75} />
              </div>
              <div className="tabular-nums">
                <div className="text-base sm:text-lg font-bold text-zinc-50">
                  {partialCount}
                </div>
                <div className="text-xs text-zinc-400">Partielles</div>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-zinc-950/70 border border-zinc-800 flex items-center gap-2.5">
              <div className="p-1.5 rounded-[8px] bg-rose-500/10 text-rose-400">
                <XCircle className="w-4 h-4" strokeWidth={1.75} />
              </div>
              <div className="tabular-nums">
                <div className="text-base sm:text-lg font-bold text-zinc-50">
                  {wrongCount}
                </div>
                <div className="text-xs text-zinc-400">Erreurs</div>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-zinc-950/70 border border-zinc-800 flex items-center gap-2.5">
              <div className="p-1.5 rounded-[8px] bg-zinc-800 text-zinc-300">
                <HelpCircle className="w-4 h-4" strokeWidth={1.75} />
              </div>
              <div className="tabular-nums">
                <div className="text-base sm:text-lg font-bold text-zinc-50">
                  {unansweredCount}
                </div>
                <div className="text-xs text-zinc-400">Vides</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Independent Section Results */}
      {hasGroups && groups.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {groups.map((group) => {
            const gStyle = getGradeStyle(group.grade);
            return (
              <div
                key={group.name}
                className="bg-zinc-900/90 border border-zinc-800 rounded-[24px] p-4 sm:p-5 shadow-xl flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${gStyle.gradeBg} ${gStyle.gradeColor}`}>
                      <Award className="w-3.5 h-3.5" strokeWidth={1.75} />
                      {gStyle.mention}
                    </span>
                    <h3 className="text-lg sm:text-xl font-bold text-zinc-50 text-balance">
                      {group.name}
                    </h3>
                    <p className="text-xs text-zinc-400 tabular-nums">
                      {group.totalScore.toFixed(2)} / {group.countedQuestions} pts
                      {group.removedCount > 0
                        ? ` · ${group.removedCount} annulée${group.removedCount > 1 ? "s" : ""}`
                        : ""}
                    </p>
                  </div>

                  <ScoreGauge grade={group.grade} />
                </div>

                <div className="grid grid-cols-4 gap-2 pt-3 border-t border-zinc-800 text-center tabular-nums">
                  <div className="p-2 rounded-[8px] bg-zinc-950/70">
                    <div className="text-sm font-bold text-emerald-400">
                      {group.correctCount}
                    </div>
                    <div className="text-[11px] text-zinc-400">Justes</div>
                  </div>
                  <div className="p-2 rounded-[8px] bg-zinc-950/70">
                    <div className="text-sm font-bold text-amber-400">
                      {group.partialCount}
                    </div>
                    <div className="text-[11px] text-zinc-400">Partielles</div>
                  </div>
                  <div className="p-2 rounded-[8px] bg-zinc-950/70">
                    <div className="text-sm font-bold text-rose-400">
                      {group.wrongCount}
                    </div>
                    <div className="text-[11px] text-zinc-400">Fautes</div>
                  </div>
                  <div className="p-2 rounded-[8px] bg-zinc-950/70">
                    <div className="text-sm font-bold text-zinc-300">
                      {group.unansweredCount}
                    </div>
                    <div className="text-[11px] text-zinc-400">Vides</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Review Section */}
      <div className="bg-zinc-900/90 border border-zinc-800 rounded-[24px] p-4 sm:p-6 shadow-xl space-y-4">
        <div className="space-y-3 pb-3 border-b border-zinc-800">
          <h3 className="text-base sm:text-lg font-bold text-zinc-50 text-balance">
            Détail par question
          </h3>

          {hasGroups && groups.length > 1 && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              <button
                type="button"
                onClick={() => setSectionFilter("all")}
                className={`px-3 py-1.5 text-xs font-semibold rounded-[8px] transition-colors duration-150 shrink-0 cursor-pointer ${
                  sectionFilter === "all"
                    ? "bg-teal-500 text-zinc-950 font-bold"
                    : "bg-zinc-950 text-zinc-300 border border-zinc-800"
                }`}>
                Toutes les sections
              </button>
              {groups.map((g) => (
                <button
                  key={g.name}
                  type="button"
                  onClick={() => setSectionFilter(g.name)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-[8px] transition-colors duration-150 shrink-0 cursor-pointer ${
                    sectionFilter === g.name
                      ? "bg-teal-500 text-zinc-950 font-bold"
                      : "bg-zinc-950 text-zinc-300 border border-zinc-800"
                  }`}>
                  {g.name}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 tabular-nums">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-[8px] transition-colors duration-150 shrink-0 cursor-pointer ${
                filter === "all"
                  ? "bg-zinc-100 text-zinc-950 font-bold"
                  : "bg-zinc-950 text-zinc-300 border border-zinc-800"
              }`}>
              Toutes ({questions.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter("wrong")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-[8px] transition-colors duration-150 shrink-0 cursor-pointer ${
                filter === "wrong"
                  ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                  : "bg-zinc-950 text-zinc-300 border border-zinc-800"
              }`}>
              Fautes ({wrongCount + unansweredCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter("partial")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-[8px] transition-colors duration-150 shrink-0 cursor-pointer ${
                filter === "partial"
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                  : "bg-zinc-950 text-zinc-300 border border-zinc-800"
              }`}>
              Partielles ({partialCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter("correct")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-[8px] transition-colors duration-150 shrink-0 cursor-pointer ${
                filter === "correct"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "bg-zinc-950 text-zinc-300 border border-zinc-800"
              }`}>
              Correctes ({correctCount})
            </button>
            {removedCount > 0 && (
              <button
                type="button"
                onClick={() => setFilter("removed")}
                className={`px-3 py-1.5 text-xs font-semibold rounded-[8px] transition-colors duration-150 shrink-0 cursor-pointer ${
                  filter === "removed"
                    ? "bg-zinc-700 text-zinc-100 border border-zinc-600"
                    : "bg-zinc-950 text-zinc-300 border border-zinc-800"
                }`}>
                Annulées ({removedCount})
              </button>
            )}
          </div>
        </div>

        {/* Questions Detailed List */}
        <div className="space-y-2.5">
          {filteredQuestions.length === 0 ? (
            <div className="p-8 text-center text-zinc-400 text-xs">
              Aucune question dans cette catégorie.
            </div>
          ) : (
            filteredQuestions.map((q) => {
              const formattedCorrect =
                q.correctAnswers.length > 0
                  ? q.correctAnswers.map((set) => set.join(", ")).join(" OU ")
                  : "—";

              const formattedUser =
                q.userAnswers.length > 0 ? q.userAnswers.join(", ") : "—";

              let badgeStyle = "bg-rose-500/10 text-rose-300 border-rose-500/30";
              let statusLabel = "0.0 pt";
              if (q.status === "removed") {
                badgeStyle = "bg-rose-950/60 text-rose-300 border-rose-800/60";
                statusLabel = "Question annulée";
              } else if (q.status === "correct") {
                badgeStyle =
                  "bg-emerald-500/10 text-emerald-300 border-emerald-500/30";
                statusLabel = "+1.0 pt";
              } else if (q.status === "partial") {
                badgeStyle =
                  "bg-amber-500/10 text-amber-300 border-amber-500/30";
                statusLabel = `+${q.score.toFixed(2)} pt`;
              } else if (q.status === "unanswered") {
                badgeStyle = "bg-zinc-800 text-zinc-300 border-zinc-700";
                statusLabel = "Non répondue";
              }

              return (
                <div
                  key={q.questionNumber}
                  className="p-3 rounded-2xl bg-zinc-950/70 border border-zinc-800 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs sm:text-sm text-zinc-100 tabular-nums">
                        Q{q.questionNumber < 10 ? `0${q.questionNumber}` : q.questionNumber}
                      </span>
                      {hasGroups && (
                        <span className="text-[11px] px-2 py-0.5 rounded-[6px] bg-zinc-800 text-zinc-300 font-medium">
                          {q.groupName}
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold border tabular-nums ${badgeStyle}`}>
                      {statusLabel}
                    </span>
                  </div>

                  {q.status === "removed" ? (
                    <div className="flex items-center gap-2 px-2.5 py-2 rounded-[8px] bg-zinc-900 border border-zinc-800 text-xs text-zinc-300">
                      <Ban className="w-3.5 h-3.5 text-rose-400 shrink-0" strokeWidth={1.75} />
                      <span>Exclue du calcul de la note</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3 px-2.5 py-2 rounded-[8px] bg-zinc-900 border border-zinc-800 text-xs tabular-nums">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-zinc-400">Vous :</span>
                        <span
                          className={`font-bold truncate ${
                            q.status === "correct"
                              ? "text-emerald-400"
                              : q.status === "partial"
                              ? "text-amber-300"
                              : "text-rose-400"
                          }`}>
                          {formattedUser}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-zinc-400">Clé :</span>
                        <span className="font-bold text-zinc-50">
                          {formattedCorrect}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
