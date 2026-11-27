"use client";

import { Check } from "lucide-react";

interface TypeOfCorrectionProps {
  value: string;
  onChange: (value: string) => void;
}

const SYSTEMS = [
  {
    id: "partiallyNegative",
    title: "Partielle (Constantine)",
    desc: "Toute erreur annule la question (0 pt). Points partiels sinon.",
  },
  {
    id: "allOrNothing",
    title: "Tout ou Rien",
    desc: "1 pt uniquement pour la combinaison exacte, 0 pt sinon.",
  },
  {
    id: "partiallyPositive",
    title: "Système Américain",
    desc: "Points positifs par bonne réponse, pénalité par erreur.",
  },
  {
    id: "QCSs",
    title: "QCS (Choix Unique)",
    desc: "1 pt dès qu'au moins une réponse juste est cochée.",
  },
];

export default function TypeOfCorrection({
  value,
  onChange,
}: TypeOfCorrectionProps) {
  return (
    <div className="space-y-3">
      <div className="text-xs sm:text-sm font-semibold text-zinc-200">
        Barème de correction
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {SYSTEMS.map((sys) => {
          const isSelected = value === sys.id;
          return (
            <button
              key={sys.id}
              type="button"
              onClick={() => onChange(sys.id)}
              className={`p-3 rounded-[10px] border text-left cursor-pointer transition-colors duration-150 touch-manipulation ${
                isSelected
                  ? "bg-zinc-800 border-teal-500"
                  : "bg-zinc-950/60 border-zinc-800 hover:border-zinc-700"
              }`}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-xs sm:text-sm text-zinc-50">
                  {sys.title}
                </span>
                {isSelected && (
                  <span className="p-0.5 rounded-full bg-teal-500 text-zinc-950">
                    <Check className="w-3 h-3" strokeWidth={2.5} />
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                {sys.desc}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
