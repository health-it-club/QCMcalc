"use client";

import { useState } from "react";
import Background from "../../AppComponents/UI/background";
import NumbreOfQuestions from "./numbreOfQuestions";
import TypeOfCorrection from "./typeOfCorrection";
import QuizForm from "../../AppComponents/logic/calculator";
import { SlidersHorizontal, ChevronDown } from "lucide-react";

const SCORING_SHORT_LABELS: Record<string, string> = {
  partiallyNegative: "Partielle (Constantine)",
  allOrNothing: "Tout ou Rien",
  partiallyPositive: "Système Américain",
  QCSs: "QCS (Choix Unique)",
};

export default function MainSection() {
  const [numQuestions, setNumQuestions] = useState<number>(30);
  const [testType, setTestType] = useState<string>("partiallyNegative");
  const [showSettings, setShowSettings] = useState<boolean>(false);

  const safeNumQuestions = numQuestions > 0 ? numQuestions : 1;

  return (
    <div className="w-full min-h-[calc(100vh-64px)] py-6 sm:py-8 px-3 sm:px-4">
      <Background />

      <div className="relative z-10 w-full max-w-4xl mx-auto space-y-6">
        {/* Specific headline (Principle 9 & 16) */}
        <div className="space-y-2 max-w-2xl">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-zinc-50 tracking-tight leading-tight text-balance">
            Corrigez vos QCM de médecine sur 20
          </h1>
          <p className="text-sm text-zinc-400 leading-relaxed text-pretty">
            Entrez la clé officielle et vos réponses ci-dessous, ou collez directement votre corrigé.
          </p>
        </div>

        {/* Compact Mobile-First Exam Parameters Bar */}
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-[20px] p-3 sm:p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <SlidersHorizontal
                className="w-4 h-4 text-teal-400 shrink-0"
                strokeWidth={1.75}
              />
              <div className="text-xs sm:text-sm font-semibold text-zinc-100 truncate tabular-nums">
                {safeNumQuestions} questions ·{" "}
                <span className="text-zinc-300 font-medium">
                  {SCORING_SHORT_LABELS[testType] || testType}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowSettings((prev) => !prev)}
              aria-expanded={showSettings}
              className="flex items-center gap-1.5 px-3 py-2 rounded-[8px] bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-100 transition-colors duration-150 shrink-0 cursor-pointer touch-manipulation">
              <span>{showSettings ? "Fermer" : "Paramètres"}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  showSettings ? "rotate-180" : ""
                }`}
                strokeWidth={1.75}
              />
            </button>
          </div>

          {showSettings && (
            <div className="mt-4 pt-4 border-t border-zinc-800 space-y-6">
              <NumbreOfQuestions
                value={numQuestions}
                onChange={setNumQuestions}
              />
              <TypeOfCorrection
                value={testType}
                onChange={setTestType}
              />
            </div>
          )}
        </div>

        {/* Actual Product Immediately Visible (Principle 6 & 7) */}
        <QuizForm
          numQuestions={safeNumQuestions}
          testType={testType}
        />
      </div>
    </div>
  );
}
