"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  ClipboardPaste,
  Trash2,
  ChevronRight,
  Hash,
  Ban,
  Plus,
  X,
  Layers,
} from "lucide-react";
import QuickPasteModal from "./QuickPasteModal";
import type { ParsedAnswerKeyResult } from "@/lib/qcm-engine";

interface AnswerGrilleProps {
  numQuestions: number;
  answers: Record<number, string[]>;
  onChange: (answers: Record<number, string[]>) => void;
  label?: string;
  badge?: string;
  onCalculate?: () => void;
  calculateButtonLabel?: string;
  removedQuestions?: number[];
  onToggleRemoved?: (qNum: number) => void;
  questionGroups?: Record<number, string>;
  isAnswerKey?: boolean;
  alternativeAnswers?: Record<number, string[][]>;
  onAlternativeAnswersChange?: (answers: Record<number, string[][]>) => void;
  onApplyParsedKey?: (parsed: ParsedAnswerKeyResult) => void;
}

const LETTERS = ["A", "B", "C", "D", "E"];

export default function AnswerGrille({
  numQuestions,
  answers,
  onChange,
  label = "Vos Réponses",
  badge,
  onCalculate,
  calculateButtonLabel = "Calculer ma note",
  removedQuestions = [],
  onToggleRemoved,
  questionGroups = {},
  isAnswerKey = false,
  alternativeAnswers = {},
  onAlternativeAnswersChange,
  onApplyParsedKey,
}: AnswerGrilleProps) {
  const [activeQuestion, setActiveQuestion] = useState<number>(1);
  const [isPasteOpen, setIsPasteOpen] = useState(false);
  const questionRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const pagerRef = useRef<HTMLDivElement>(null);

  const removedSet = useMemo(
    () => new Set(removedQuestions),
    [removedQuestions]
  );

  // Build contiguous question sections/plages when groups are defined
  const sections = useMemo(() => {
    const hasGroups = Object.values(questionGroups).some((g) =>
      Boolean(g && g.trim())
    );
    if (!hasGroups) {
      return [
        {
          name: "",
          start: 1,
          end: numQuestions,
          questions: Array.from({ length: numQuestions }, (_, i) => i + 1),
        },
      ];
    }

    const blocks: Array<{
      name: string;
      start: number;
      end: number;
      questions: number[];
    }> = [];

    for (let q = 1; q <= numQuestions; q++) {
      const gName = questionGroups[q]?.trim() || "Non classée";
      const last = blocks[blocks.length - 1];
      if (last && last.name === gName) {
        last.end = q;
        last.questions.push(q);
      } else {
        blocks.push({ name: gName, start: q, end: q, questions: [q] });
      }
    }
    return blocks;
  }, [numQuestions, questionGroups]);

  // Toggle single letter for question with tactile haptic feedback
  const toggleLetter = useCallback(
    (qNum: number, letter: string) => {
      if (!isAnswerKey && removedSet.has(qNum)) return;

      if (typeof window !== "undefined" && "vibrate" in navigator) {
        try {
          navigator.vibrate(10);
        } catch {
          // Ignore if blocked
        }
      }

      const current = answers[qNum] || [];
      let updated: string[];
      if (current.includes(letter)) {
        updated = current.filter((l) => l !== letter);
      } else {
        updated = [...current, letter].sort();
      }
      onChange({
        ...answers,
        [qNum]: updated,
      });
    },
    [answers, isAnswerKey, onChange, removedSet]
  );

  const toggleAlternativeLetter = (
    qNum: number,
    setIndex: number,
    letter: string
  ) => {
    const sets = [...(alternativeAnswers[qNum] || [])].map((set) => [...set]);
    const current = sets[setIndex] || [];
    sets[setIndex] = current.includes(letter)
      ? current.filter((item) => item !== letter)
      : [...current, letter].sort();
    onAlternativeAnswersChange?.({ ...alternativeAnswers, [qNum]: sets });
  };

  const addAlternative = (qNum: number) => {
    onAlternativeAnswersChange?.({
      ...alternativeAnswers,
      [qNum]: [...(alternativeAnswers[qNum] || []), []],
    });
  };

  const removeAlternative = (qNum: number, setIndex: number) => {
    const sets = [...(alternativeAnswers[qNum] || [])];
    sets.splice(setIndex, 1);
    onAlternativeAnswersChange?.({ ...alternativeAnswers, [qNum]: sets });
  };

  const scrollToQuestion = (qNum: number) => {
    setActiveQuestion(qNum);
    const elem = questionRefs.current[qNum];
    if (elem) {
      elem.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable
      ) {
        return;
      }

      const key = e.key.toUpperCase();

      if (LETTERS.includes(key)) {
        if (!isAnswerKey && removedSet.has(activeQuestion)) return;
        e.preventDefault();
        toggleLetter(activeQuestion, key);
        return;
      }

      const numMap: Record<string, string> = {
        "1": "A",
        "2": "B",
        "3": "C",
        "4": "D",
        "5": "E",
      };
      if (numMap[key]) {
        if (!isAnswerKey && removedSet.has(activeQuestion)) return;
        e.preventDefault();
        toggleLetter(activeQuestion, numMap[key]);
        return;
      }

      if (e.key === "ArrowDown" || e.key === "Enter") {
        e.preventDefault();
        setActiveQuestion((prev) => (prev < numQuestions ? prev + 1 : prev));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveQuestion((prev) => (prev > 1 ? prev - 1 : prev));
      } else if (e.key === "Backspace" || e.key === "Delete") {
        if (!isAnswerKey && removedSet.has(activeQuestion)) return;
        e.preventDefault();
        onChange({
          ...answers,
          [activeQuestion]: [],
        });
        if (isAnswerKey && onAlternativeAnswersChange) {
          onAlternativeAnswersChange({
            ...alternativeAnswers,
            [activeQuestion]: [],
          });
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    activeQuestion,
    answers,
    alternativeAnswers,
    isAnswerKey,
    numQuestions,
    onAlternativeAnswersChange,
    onChange,
    removedSet,
    toggleLetter,
  ]);

  const activeTotal = Math.max(0, numQuestions - removedSet.size);
  const answeredCount = Array.from({ length: numQuestions }, (_, i) => i + 1)
    .filter((qNum) => !removedSet.has(qNum))
    .filter(
      (qNum) =>
        (answers[qNum] || []).length > 0 ||
        (alternativeAnswers[qNum] || []).some((set) => set.length > 0)
    ).length;

  const percentComplete =
    activeTotal > 0 ? Math.round((answeredCount / activeTotal) * 100) : 0;

  const handleApplyPaste = (parsed: Record<number, string[]>) => {
    onChange({
      ...answers,
      ...parsed,
    });
    if (isAnswerKey && onAlternativeAnswersChange) {
      const updatedAlternatives = { ...alternativeAnswers };
      Object.keys(parsed).forEach(
        (question) => delete updatedAlternatives[Number(question)]
      );
      onAlternativeAnswersChange(updatedAlternatives);
    }
  };

  const handleClearAll = () => {
    if (confirm("Effacer toutes les réponses de cette grille ?")) {
      onChange({});
      if (isAnswerKey) onAlternativeAnswersChange?.({});
    }
  };

  return (
    <div className="w-full space-y-3 pb-20 sm:pb-4">
      <div className="w-full bg-zinc-900/90 border border-zinc-800 rounded-3xl p-3.5 sm:p-6 backdrop-blur-md shadow-xl space-y-4">
        {/* Header with Stats & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800/80">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-xl font-bold text-white tracking-tight">
                {label}
              </h3>
              {badge && (
                <span className="text-[11px] px-2.5 py-0.5 rounded-full font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  {badge}
                </span>
              )}
              {removedSet.size > 0 && (
                <span className="text-[11px] px-2.5 py-0.5 rounded-full font-semibold bg-rose-500/10 text-rose-300 border border-rose-500/20">
                  {removedSet.size} annulée{removedSet.size > 1 ? "s" : ""}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-zinc-400">
                <b>{answeredCount}</b> sur {activeTotal} cochées ({percentComplete}
                %)
              </span>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPasteOpen(true)}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-xl text-xs font-semibold bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 transition border border-blue-500/20 cursor-pointer active:scale-95">
              <ClipboardPaste className="w-4 h-4" />
              <span>Saisie Rapide</span>
            </button>

            {answeredCount > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="flex items-center justify-center gap-1 px-3 py-2 sm:py-1.5 rounded-xl text-xs text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition border border-zinc-800 cursor-pointer active:scale-95">
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Vider</span>
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full rounded-full transition-all duration-300"
            style={{ width: `${percentComplete}%` }}
          />
        </div>

        {/* Phone Question Navigator Strip */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] text-zinc-500 px-1">
            <span className="flex items-center gap-1">
              <Hash className="w-3 h-3" />
              Accès rapide :
            </span>
            <span>
              Question {activeQuestion} sur {numQuestions}
            </span>
          </div>

          <div
            ref={pagerRef}
            className="flex items-center gap-1.5 overflow-x-auto py-1 px-0.5 no-scrollbar touch-pan-x">
            {Array.from({ length: numQuestions }, (_, idx) => {
              const qNum = idx + 1;
              const isFilled =
                (answers[qNum] || []).length > 0 ||
                (alternativeAnswers[qNum] || []).some((s) => s.length > 0);
              const isActive = activeQuestion === qNum;
              const isRemoved = removedSet.has(qNum);

              return (
                <button
                  key={qNum}
                  type="button"
                  onClick={() => scrollToQuestion(qNum)}
                  className={`min-w-[34px] h-8 rounded-lg text-xs font-bold transition-all flex items-center justify-center shrink-0 select-none ${
                    isActive
                      ? "bg-blue-600 text-white ring-2 ring-blue-400 shadow-md scale-105"
                      : isRemoved
                      ? "bg-rose-950/70 text-rose-300 border border-rose-800/70 line-through"
                      : isFilled
                      ? "bg-zinc-800 text-zinc-200 border border-zinc-700"
                      : "bg-zinc-950/60 text-zinc-500 border border-zinc-900"
                  }`}>
                  {qNum}
                </button>
              );
            })}
          </div>
        </div>

        {/* Questions Grouped by Section/Plage */}
        <div className="space-y-5 pt-1">
          {sections.map((section) => (
            <div key={`${section.name}-${section.start}`} className="space-y-2.5">
              {section.name && (
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-zinc-950/80 border border-zinc-800/90">
                  <div className="flex items-center gap-2">
                    <Layers className="w-3.5 h-3.5 text-blue-400" />
                    <span className="text-xs sm:text-sm font-bold text-white">
                      {section.name}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-zinc-400">
                    Q{section.start} – Q{section.end}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {section.questions.map((qNum) => {
                  const userChoices = answers[qNum] || [];
                  const isAnswered =
                    userChoices.length > 0 ||
                    (alternativeAnswers[qNum] || []).some(
                      (set) => set.length > 0
                    );
                  const isActive = activeQuestion === qNum;
                  const isRemoved = removedSet.has(qNum);
                  const answerSets = isAnswerKey
                    ? [userChoices, ...(alternativeAnswers[qNum] || [])]
                    : [userChoices];

                  // Student view for an annulled question: locked & clearly labeled
                  if (!isAnswerKey && isRemoved) {
                    return (
                      <div
                        key={qNum}
                        ref={(el) => {
                          questionRefs.current[qNum] = el;
                        }}
                        className="flex items-center justify-between p-2.5 sm:p-3 rounded-2xl border border-rose-900/40 bg-zinc-950/40 opacity-75">
                        <span className="text-xs font-mono font-bold px-2 py-1 rounded-lg bg-rose-950/80 text-rose-300 line-through">
                          Q{qNum < 10 ? `0${qNum}` : qNum}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-xl bg-rose-500/10 text-rose-300 border border-rose-500/20">
                          <Ban className="w-3.5 h-3.5" />
                          Question annulée
                        </span>
                      </div>
                    );
                  }

                  // Answer Key view (phone-first stacked layout for controls + bubbles)
                  if (isAnswerKey) {
                    return (
                      <div
                        key={qNum}
                        ref={(el) => {
                          questionRefs.current[qNum] = el;
                        }}
                        onClick={() => setActiveQuestion(qNum)}
                        className={`flex flex-col gap-2 p-3 rounded-2xl border transition-all cursor-pointer ${
                          isRemoved
                            ? "bg-rose-950/30 border-rose-800/60"
                            : isActive
                            ? "bg-zinc-800/90 border-blue-500 shadow-md ring-1 ring-blue-500/30"
                            : isAnswered
                            ? "bg-zinc-950/70 border-zinc-800 hover:border-zinc-700"
                            : "bg-zinc-950/40 border-zinc-800/60 hover:border-zinc-700"
                        }`}>
                        {/* Top row: Q badge + OU / Annulée toggles */}
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-xs font-mono font-bold px-2 py-0.5 rounded-lg ${
                              isRemoved
                                ? "bg-rose-900 text-rose-200 line-through"
                                : isActive
                                ? "bg-blue-500 text-white"
                                : isAnswered
                                ? "bg-zinc-800 text-zinc-200"
                                : "bg-zinc-900 text-zinc-500"
                            }`}>
                            Q{qNum < 10 ? `0${qNum}` : qNum}
                          </span>

                          <div className="flex items-center gap-1.5">
                            {!isRemoved && (
                              <button
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setActiveQuestion(qNum);
                                  addAlternative(qNum);
                                }}
                                className="flex items-center gap-0.5 px-2 py-1 rounded-lg bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/20 text-[11px] font-bold transition touch-manipulation">
                                <Plus className="w-3 h-3" />
                                <span>OU</span>
                              </button>
                            )}

                            {onToggleRemoved && (
                              <button
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  onToggleRemoved(qNum);
                                }}
                                className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold border transition touch-manipulation ${
                                  isRemoved
                                    ? "bg-rose-600 text-white border-rose-500"
                                    : "bg-zinc-800/80 text-zinc-400 hover:text-rose-300 border-zinc-700"
                                }`}>
                                <Ban className="w-3 h-3" />
                                <span>{isRemoved ? "Annulée" : "Annuler"}</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {isRemoved ? (
                          <div className="py-1.5 px-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-center text-xs font-semibold text-rose-300">
                            Question annulée (hors calcul)
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            {answerSets.map((set, setIndex) => (
                              <div
                                key={setIndex}
                                className="flex items-center justify-between gap-1.5">
                                {answerSets.length > 1 && (
                                  <span className="text-[10px] font-bold text-amber-400 w-7 shrink-0">
                                    {setIndex === 0 ? "Clé" : "OU"}
                                  </span>
                                )}
                                <div className="flex items-center gap-1.5 flex-1 justify-end">
                                  {LETTERS.map((letter) => {
                                    const isChecked = set.includes(letter);
                                    return (
                                      <button
                                        key={letter}
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setActiveQuestion(qNum);
                                          if (setIndex > 0)
                                            toggleAlternativeLetter(
                                              qNum,
                                              setIndex - 1,
                                              letter
                                            );
                                          else toggleLetter(qNum, letter);
                                        }}
                                        className={`flex-1 max-w-[42px] h-9 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center select-none active:scale-90 touch-manipulation cursor-pointer ${
                                          isChecked
                                            ? "bg-blue-600 text-white shadow-md shadow-blue-500/40 ring-1 ring-blue-400"
                                            : "bg-zinc-800/80 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200"
                                        }`}>
                                        {letter}
                                      </button>
                                    );
                                  })}
                                </div>
                                {setIndex > 0 && (
                                  <button
                                    type="button"
                                    aria-label="Supprimer cette alternative"
                                    onClick={(event) => {
                                      event.stopPropagation();
                                      removeAlternative(qNum, setIndex - 1);
                                    }}
                                    className="p-1 text-zinc-500 hover:text-rose-400 touch-manipulation">
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  }

                  // Normal Student Answer Card (compact thumb-friendly row)
                  return (
                    <div
                      key={qNum}
                      ref={(el) => {
                        questionRefs.current[qNum] = el;
                      }}
                      onClick={() => setActiveQuestion(qNum)}
                      className={`flex items-center justify-between p-2.5 sm:p-3 rounded-2xl border transition-all cursor-pointer ${
                        isActive
                          ? "bg-zinc-800/90 border-blue-500 shadow-md ring-1 ring-blue-500/30"
                          : isAnswered
                          ? "bg-zinc-950/70 border-zinc-800 hover:border-zinc-700"
                          : "bg-zinc-950/40 border-zinc-800/60 hover:border-zinc-700"
                      }`}>
                      <div className="flex items-center gap-2 min-w-[46px]">
                        <span
                          className={`text-xs font-mono font-bold px-2 py-1 rounded-lg ${
                            isActive
                              ? "bg-blue-500 text-white"
                              : isAnswered
                              ? "bg-zinc-800 text-zinc-200"
                              : "bg-zinc-900 text-zinc-500"
                          }`}>
                          Q{qNum < 10 ? `0${qNum}` : qNum}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 sm:gap-2 flex-1 justify-end">
                        {LETTERS.map((letter) => {
                          const isChecked = userChoices.includes(letter);
                          return (
                            <button
                              key={letter}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveQuestion(qNum);
                                toggleLetter(qNum, letter);
                              }}
                              className={`w-9 h-10 sm:w-8 sm:h-9 rounded-xl text-xs sm:text-sm font-extrabold transition-all flex items-center justify-center select-none active:scale-90 touch-manipulation cursor-pointer ${
                                isChecked
                                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/40 ring-1 ring-blue-400 scale-105"
                                  : "bg-zinc-800/80 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200"
                              }`}>
                              {letter}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile Sticky Bottom Floating Bar for Thumb Submission */}
      {onCalculate && (
        <div className="fixed bottom-0 left-0 right-0 z-40 p-3 px-4 bg-zinc-950/95 border-t border-zinc-800/90 backdrop-blur-xl sm:hidden flex items-center justify-between gap-3 shadow-2xl safe-area-bottom">
          <div className="flex flex-col">
            <span className="text-[11px] text-zinc-400">Progression</span>
            <span className="text-xs font-bold text-white">
              {answeredCount}/{activeTotal} répondue
              {answeredCount > 1 ? "s" : ""}
            </span>
          </div>

          <button
            type="button"
            onClick={onCalculate}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-zinc-950 font-extrabold text-sm shadow-lg shadow-emerald-500/25 active:scale-95 transition cursor-pointer">
            <span>{calculateButtonLabel}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Saisie Rapide Modal */}
      <QuickPasteModal
        isOpen={isPasteOpen}
        onClose={() => setIsPasteOpen(false)}
        onApply={handleApplyPaste}
        onApplyAnswerKey={onApplyParsedKey}
        isAnswerKey={isAnswerKey}
        totalQuestions={numQuestions}
        title={`Saisie Rapide - ${label}`}
      />
    </div>
  );
}
