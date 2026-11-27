"use client";

import { useState } from "react";
import {
  parseAnswersText,
  parseAnswerKeyText,
  type ParsedAnswerKeyResult,
} from "@/lib/qcm-engine";
import { ClipboardPaste, Check, X, AlertCircle } from "lucide-react";

interface QuickPasteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (parsedAnswers: Record<number, string[]>) => void;
  onApplyAnswerKey?: (parsed: ParsedAnswerKeyResult) => void;
  isAnswerKey?: boolean;
  totalQuestions: number;
  title?: string;
  subtitle?: string;
}

export default function QuickPasteModal({
  isOpen,
  onClose,
  onApply,
  onApplyAnswerKey,
  isAnswerKey = false,
  totalQuestions,
  title = "Saisie rapide",
  subtitle,
}: QuickPasteModalProps) {
  const [rawText, setRawText] = useState("");

  if (!isOpen) return null;

  const defaultSubtitle = isAnswerKey
    ? "Utilisez « ou » pour les alternatives et « X » pour les annulées."
    : "Collez vos réponses (ex: 1: AC, 2: B ou AC, B, D).";

  const parsedKey = isAnswerKey
    ? parseAnswerKeyText(rawText, totalQuestions)
    : null;
  const parsedSimple = !isAnswerKey
    ? parseAnswersText(rawText, totalQuestions)
    : null;

  const answerCount = parsedKey
    ? Object.keys(parsedKey.answers).length
    : Object.keys(parsedSimple || {}).length;
  const altCount = parsedKey ? Object.keys(parsedKey.alternatives).length : 0;
  const removedCount = parsedKey ? parsedKey.removedQuestions.length : 0;
  const detectedCount = answerCount + removedCount;

  const handleApply = () => {
    if (isAnswerKey && parsedKey && onApplyAnswerKey) {
      onApplyAnswerKey(parsedKey);
    } else if (parsedKey) {
      onApply(parsedKey.answers);
    } else if (parsedSimple) {
      onApply(parsedSimple);
    }
    onClose();
  };

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setRawText(text);
    } catch {
      // Clipboard access denied or unsupported
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full sm:max-w-lg bg-zinc-900 border-t sm:border border-zinc-800 rounded-t-[24px] sm:rounded-[24px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="w-10 h-1 bg-zinc-700 rounded-full mx-auto mt-3 sm:hidden" />

        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-[8px] bg-teal-500/10 text-teal-400">
              <ClipboardPaste className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div>
              <h3 className="font-bold text-base text-zinc-50">{title}</h3>
              <p className="text-xs text-zinc-400">
                {subtitle || defaultSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="p-2 rounded-[8px] text-zinc-400 hover:text-zinc-50 hover:bg-zinc-800 transition-colors duration-150">
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-3 overflow-y-auto">
          <button
            type="button"
            onClick={handlePasteClipboard}
            className="w-full py-2.5 px-4 rounded-[8px] bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-100 flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold transition-colors duration-150 cursor-pointer touch-manipulation">
            <ClipboardPaste className="w-4 h-4 text-teal-400" strokeWidth={1.75} />
            <span>Coller du presse-papier</span>
          </button>

          <div className="bg-zinc-950 p-2.5 rounded-[8px] border border-zinc-800 text-xs text-zinc-400 space-y-1 font-mono">
            {isAnswerKey ? (
              <>
                <div>
                  <span className="text-zinc-200">1: A ou B, 2: AC, 56: X</span>
                </div>
                <div>
                  <span className="text-zinc-200">A, B ou C, X, DE</span>
                </div>
              </>
            ) : (
              <>
                <div>
                  <span className="text-zinc-200">1: A,B, 2: C, 3: D,E</span>
                </div>
                <div>
                  <span className="text-zinc-200">AC, B, DE, A, C</span>
                </div>
              </>
            )}
          </div>

          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={
              isAnswerKey
                ? "1: A ou B\n2: AC\n56: X"
                : "1: A, C\n2: B\n3: D, E"
            }
            rows={5}
            className="w-full p-3.5 bg-zinc-950 border border-zinc-800 rounded-[12px] text-zinc-50 placeholder-zinc-500 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
          />

          <div className="flex items-center justify-between text-xs px-1 tabular-nums">
            <div>
              {detectedCount > 0 ? (
                <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
                  <Check className="w-4 h-4 shrink-0" strokeWidth={2} />
                  <span>
                    {answerCount} réponse{answerCount > 1 ? "s" : ""}
                    {altCount > 0 ? ` (${altCount} avec « ou »)` : ""}
                    {removedCount > 0
                      ? ` · ${removedCount} annulée${removedCount > 1 ? "s" : ""} (X)`
                      : ""}
                  </span>
                </span>
              ) : rawText.trim() ? (
                <span className="text-amber-400 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" strokeWidth={1.75} />
                  Aucune réponse reconnue (A-E{isAnswerKey ? " ou X" : ""} requis)
                </span>
              ) : (
                <span className="text-zinc-400">Prêt à recevoir du texte</span>
              )}
            </div>

            {rawText && (
              <button
                type="button"
                onClick={() => setRawText("")}
                className="text-zinc-400 hover:text-zinc-100 underline text-xs cursor-pointer">
                Effacer
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 p-4 bg-zinc-950 border-t border-zinc-800 pb-6 sm:pb-4 safe-area-bottom">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 sm:flex-none px-4 py-2.5 text-xs sm:text-sm font-semibold text-zinc-300 hover:text-zinc-50 rounded-[8px] hover:bg-zinc-800 transition-colors duration-150 text-center cursor-pointer">
            Annuler
          </button>
          <button
            type="button"
            disabled={detectedCount === 0}
            onClick={handleApply}
            className={`flex-1 sm:flex-none px-6 py-2.5 text-xs sm:text-sm font-bold rounded-[8px] transition-colors duration-150 flex items-center justify-center gap-2 tabular-nums ${
              detectedCount > 0
                ? "bg-teal-500 hover:bg-teal-400 text-zinc-950 cursor-pointer"
                : "bg-zinc-800 text-zinc-500 cursor-not-allowed"
            }`}>
            <Check className="w-4 h-4" strokeWidth={2} />
            <span>Appliquer ({detectedCount})</span>
          </button>
        </div>
      </div>
    </div>
  );
}
