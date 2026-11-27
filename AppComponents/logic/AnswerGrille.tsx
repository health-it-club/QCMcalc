"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  ClipboardPaste,
  Trash2,
  ChevronRight,
  Ban,
  Plus,
  X,
  Layers,
  CheckCircle2,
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
  const [feedback, setFeedback] = useState<string | null>(null);
  const questionRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
  }, []);

  useEffect(() => {
    if (!feedback) return;
    const t = setTimeout(() => setFeedback(null), 2600);
    return () => clearTimeout(t);
  }, [feedback]);

  const removedSet = useMemo(
    () => new Set(removedQuestions),
    [removedQuestions]
  );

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
    const count = Object.keys(parsed).length;
    showFeedback(`${count} réponse${count > 1 ? "s" : ""} appliquée${count > 1 ? "s" : ""}`);
  };

  const handleApplyKeyWithFeedback = (parsed: ParsedAnswerKeyResult) => {
    onApplyParsedKey?.(parsed);
    const total =
      Object.keys(parsed.answers).length + parsed.removedQuestions.length;
    showFeedback(`${total} question${total > 1 ? "s" : ""} mise${total > 1 ? "s" : ""} à jour`);
  };

  const handleClearAll = () => {
    if (confirm("Effacer toutes les réponses de cette grille ?")) {
      onChange({});
      if (isAnswerKey) onAlternativeAnswersChange?.({});
      showFeedback("Grille vidée");
    }
  };

  return (
    <div className="w-full space-y-4 pb-24 sm:pb-4">
      <div className="w-full bg-zinc-900/90 border border-zinc-800 rounded-[24px] p-4 sm:p-6 shadow-xl space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-zinc-50 tracking-tight text-balance">
              {label}
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5 tabular-nums">
              <span className="text-zinc-200 font-semibold">{answeredCount}</span>
              /{activeTotal} cochées ({percentComplete}%)
              {removedSet.size > 0
                ? ` · ${removedSet.size} annulée${removedSet.size > 1 ? "s" : ""}`
                : ""}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPasteOpen(true)}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-[8px] text-xs font-semibold bg-zinc-800 text-zinc-100 hover:bg-zinc-700 transition-colors duration-150 border border-zinc-700 cursor-pointer touch-manipulation">
              <ClipboardPaste className="w-4 h-4 text-teal-400" strokeWidth={1.75} />
              <span>Saisie rapide</span>
            </button>

            {answeredCount > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="flex items-center justify-center gap-1 px-3 py-2 sm:py-1.5 rounded-[8px] text-xs text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors duration-150 border border-zinc-800 cursor-pointer touch-manipulation">
                <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                <span className="hidden sm:inline">Vider</span>
              </button>
            )}
          </div>
        </div>

        {/* Inline confirmation feedback (Principle 20) */}
        {feedback && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-[8px] bg-teal-500/10 border border-teal-500/25 text-xs font-semibold text-teal-300 animate-in fade-in duration-150">
            <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>{feedback}</span>
          </div>
        )}

        {/* Progress Bar */}
        <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-teal-500 h-full rounded-full transition-all duration-300"
            style={{ width: `${percentComplete}%` }}
          />
        </div>

        {/* Question Quick-Jump Strip */}
        <div
          aria-label="Navigation rapide par question"
          className="flex items-center gap-1.5 overflow-x-auto py-1 no-scrollbar touch-pan-x">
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
                className={`min-w-[34px] h-8 rounded-[8px] text-xs font-bold tabular-nums transition-colors duration-150 flex items-center justify-center shrink-0 select-none cursor-pointer touch-manipulation ${
                  isActive
                    ? "bg-teal-500 text-zinc-950"
                    : isRemoved
                    ? "bg-rose-950/60 text-rose-300 border border-rose-800/60 line-through"
                    : isFilled
                    ? "bg-zinc-800 text-zinc-100 border border-zinc-700"
                    : "bg-zinc-950 text-zinc-400 border border-zinc-800"
                }`}>
                {qNum}
              </button>
            );
          })}
        </div>

        {/* Questions Grouped by Section/Plage */}
        <div className="space-y-6">
          {sections.map((section) => (
            <div key={`${section.name}-${section.start}`} className="space-y-3">
              {section.name && (
                <div className="flex items-center justify-between px-3 py-2 rounded-[10px] bg-zinc-950 border border-zinc-800">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-teal-400" strokeWidth={1.75} />
                    <span className="text-xs sm:text-sm font-bold text-zinc-50">
                      {section.name}
                    </span>
                  </div>
                  <span className="text-xs text-zinc-400 tabular-nums">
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

                  if (!isAnswerKey && isRemoved) {
                    return (
                      <div
                        key={qNum}
                        ref={(el) => {
                          questionRefs.current[qNum] = el;
                        }}
                        className="flex items-center justify-between p-3 rounded-2xl border border-rose-900/40 bg-zinc-950/60">
                        <span className="text-xs font-bold tabular-nums px-2 py-1 rounded-[8px] bg-rose-950 text-rose-300 line-through">
                          Q{qNum < 10 ? `0${qNum}` : qNum}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-[8px] bg-rose-500/10 text-rose-300 border border-rose-500/20">
                          <Ban className="w-3.5 h-3.5" strokeWidth={1.75} />
                          Question annulée
                        </span>
                      </div>
                    );
                  }

                  if (isAnswerKey) {
                    return (
                      <div
                        key={qNum}
                        ref={(el) => {
                          questionRefs.current[qNum] = el;
                        }}
                        onClick={() => setActiveQuestion(qNum)}
                        className={`flex flex-col gap-2.5 p-3 rounded-2xl border transition-colors duration-150 cursor-pointer ${
                          isRemoved
                            ? "bg-rose-950/30 border-rose-800/60"
                            : isActive
                            ? "bg-zinc-800/90 border-teal-500"
                            : isAnswered
                            ? "bg-zinc-950/80 border-zinc-800 hover:border-zinc-700"
                            : "bg-zinc-950/40 border-zinc-800/80 hover:border-zinc-700"
                        }`}>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-xs font-bold tabular-nums px-2 py-0.5 rounded-[8px] ${
                              isRemoved
                                ? "bg-rose-900 text-rose-200 line-through"
                                : isActive
                                ? "bg-teal-500 text-zinc-950"
                                : isAnswered
                                ? "bg-zinc-800 text-zinc-100"
                                : "bg-zinc-900 text-zinc-400"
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
                                className="flex items-center gap-0.5 px-2 py-1 rounded-[8px] bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 border border-amber-500/25 text-xs font-semibold transition-colors duration-150 touch-manipulation">
                                <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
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
                                className={`flex items-center gap-1 px-2 py-1 rounded-[8px] text-xs font-semibold border transition-colors duration-150 touch-manipulation ${
                                  isRemoved
                                    ? "bg-rose-600 text-white border-rose-500"
                                    : "bg-zinc-800 text-zinc-300 hover:text-rose-300 border-zinc-700"
                                }`}>
                                <Ban className="w-3.5 h-3.5" strokeWidth={1.75} />
                                <span>{isRemoved ? "Annulée" : "Annuler"}</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {isRemoved ? (
                          <div className="py-1.5 px-2.5 rounded-[8px] bg-rose-500/10 border border-rose-500/20 text-center text-xs font-medium text-rose-300">
                            Question annulée (hors calcul)
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            {answerSets.map((set, setIndex) => (
                              <div
                                key={setIndex}
                                className="flex items-center justify-between gap-1.5">
                                {answerSets.length > 1 && (
                                  <span className="text-[11px] font-semibold text-amber-300 w-7 shrink-0">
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
                                        className={`flex-1 max-w-[42px] h-9 rounded-[8px] text-xs font-bold transition-colors duration-150 flex items-center justify-center select-none touch-manipulation cursor-pointer ${
                                          isChecked
                                            ? "bg-teal-500 text-zinc-950"
                                            : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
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
                                    className="p-1 text-zinc-400 hover:text-rose-400 touch-manipulation">
                                    <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  }

                  return (
                    <div
                      key={qNum}
                      ref={(el) => {
                        questionRefs.current[qNum] = el;
                      }}
                      onClick={() => setActiveQuestion(qNum)}
                      className={`flex items-center justify-between p-2.5 sm:p-3 rounded-2xl border transition-colors duration-150 cursor-pointer ${
                        isActive
                          ? "bg-zinc-800/90 border-teal-500"
                          : isAnswered
                          ? "bg-zinc-950/80 border-zinc-800 hover:border-zinc-700"
                          : "bg-zinc-950/40 border-zinc-800/80 hover:border-zinc-700"
                      }`}>
                      <span
                        className={`text-xs font-bold tabular-nums px-2 py-1 rounded-[8px] min-w-[44px] text-center ${
                          isActive
                            ? "bg-teal-500 text-zinc-950"
                            : isAnswered
                            ? "bg-zinc-800 text-zinc-100"
                            : "bg-zinc-900 text-zinc-400"
                        }`}>
                        Q{qNum < 10 ? `0${qNum}` : qNum}
                      </span>

                      <div className="flex items-center gap-1.5 flex-1 justify-end">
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
                              className={`w-9 h-10 sm:w-8 sm:h-9 rounded-[8px] text-xs sm:text-sm font-bold transition-colors duration-150 flex items-center justify-center select-none touch-manipulation cursor-pointer ${
                                isChecked
                                  ? "bg-teal-500 text-zinc-950"
                                  : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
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

      {/* Mobile Sticky Bottom Floating CTA */}
      {onCalculate && (
        <div className="fixed bottom-0 left-0 right-0 z-40 p-3 px-4 bg-zinc-950/95 border-t border-zinc-800 backdrop-blur-md sm:hidden flex items-center justify-between gap-3 shadow-2xl safe-area-bottom">
          <div className="text-xs font-semibold text-zinc-200 tabular-nums">
            {answeredCount}/{activeTotal} cochées
          </div>

          <button
            type="button"
            onClick={onCalculate}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-teal-500 hover:bg-teal-400 active:bg-teal-600 text-zinc-950 font-bold text-sm transition-colors duration-150 cursor-pointer touch-manipulation">
            <span>{calculateButtonLabel}</span>
            <ChevronRight className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>
      )}

      <QuickPasteModal
        isOpen={isPasteOpen}
        onClose={() => setIsPasteOpen(false)}
        onApply={handleApplyPaste}
        onApplyAnswerKey={
          onApplyParsedKey ? handleApplyKeyWithFeedback : undefined
        }
        isAnswerKey={isAnswerKey}
        totalQuestions={numQuestions}
        title={`Saisie rapide — ${label}`}
      />
    </div>
  );
}
