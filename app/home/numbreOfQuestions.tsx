"use client";

import type { ChangeEvent } from "react";

interface NumbreOfQuestionsProps {
  value: number;
  onChange: (value: number) => void;
}

const PRESETS = [10, 20, 30, 40, 50, 60];

export default function NumbreOfQuestions({
  value,
  onChange,
}: NumbreOfQuestionsProps) {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const val = Number.parseInt(e.target.value, 10);
    onChange(isNaN(val) ? 0 : Math.max(0, Math.min(200, val)));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor="numQuestions"
          className="text-xs sm:text-sm font-semibold text-zinc-200">
          Nombre de questions
        </label>
        <input
          type="number"
          min="1"
          max={200}
          step={1}
          value={value > 0 ? value : ""}
          onChange={handleChange}
          id="numQuestions"
          placeholder="Autre (1–200)"
          inputMode="numeric"
          className="w-28 px-3 py-1.5 bg-zinc-950 border border-zinc-700 rounded-[8px] text-center text-zinc-50 placeholder-zinc-500 text-xs sm:text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-500 transition-colors duration-150"
        />
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => onChange(preset)}
            className={`py-2.5 sm:py-2 px-3 rounded-[8px] text-xs sm:text-sm font-semibold tabular-nums transition-colors duration-150 cursor-pointer text-center touch-manipulation ${
              value === preset
                ? "bg-teal-500 text-zinc-950 font-bold"
                : "bg-zinc-800 text-zinc-200 hover:bg-zinc-700 border border-zinc-700/80"
            }`}>
            {preset} QCM
          </button>
        ))}
      </div>
    </div>
  );
}
