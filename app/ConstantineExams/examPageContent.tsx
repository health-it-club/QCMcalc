"use client";

import { useState, useEffect, useMemo } from "react";
import { type ExamPreset } from "@/data/exams";
import { fetchExams } from "@/AppComponents/logic/fetchExams";
import Background from "@/AppComponents/UI/background";
import PresetQuizForm from "./examForm";
import { Search, X, ChevronRight } from "lucide-react";

const SCORING_SHORT: Record<string, string> = {
  partiallyNegative: "Partielle Constantine",
  allOrNothing: "Tout ou Rien",
  partiallyPositive: "Système Américain",
  QCSs: "QCS",
};

export default function ExamPageContent() {
  const [exams, setExams] = useState<ExamPreset[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedExam, setSelectedExam] = useState<ExamPreset | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [selectedSession, setSelectedSession] = useState<string>("all");

  useEffect(() => {
    async function loadAll() {
      setLoading(true);
      try {
        const data = await fetchExams();
        setExams(data);
      } catch (err) {
        console.error("Failed to load exams:", err);
      } finally {
        setLoading(false);
      }
    }
    loadAll();
  }, []);

  const uniqueYears = useMemo(() => {
    const set = new Set(exams.map((e) => e.year?.toString()).filter(Boolean));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [exams]);

  const filteredExams = useMemo(() => {
    return exams.filter((exam) => {
      const query = searchQuery.toLowerCase().trim();
      if (query) {
        const matchesName = exam.name?.toLowerCase().includes(query);
        const matchesSubject = exam.subject?.toLowerCase().includes(query);
        const matchesSpeciality = exam.speciality?.toLowerCase().includes(query);
        const matchesYear = exam.year?.toString().includes(query);
        if (!matchesName && !matchesSubject && !matchesSpeciality && !matchesYear) {
          return false;
        }
      }

      if (selectedYear !== "all" && exam.year?.toString() !== selectedYear)
        return false;
      if (selectedSession !== "all" && exam.session !== selectedSession)
        return false;

      return true;
    });
  }, [exams, searchQuery, selectedYear, selectedSession]);

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedYear("all");
    setSelectedSession("all");
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedYear !== "all" ||
    selectedSession !== "all";

  return (
    <div className="w-full min-h-[calc(100vh-64px)] py-6 sm:py-8 px-3 sm:px-4">
      <Background />

      <div className="relative z-10 w-full max-w-4xl mx-auto space-y-6">
        {!selectedExam ? (
          <>
            {/* Specific Headline */}
            <div className="space-y-2 max-w-2xl">
              <h1 className="text-2xl sm:text-4xl font-extrabold text-zinc-50 tracking-tight text-balance">
                Annales QCM — Médecine Constantine
              </h1>
              <p className="text-sm text-zinc-400 text-pretty">
                Choisissez une épreuve passée pour cocher vos réponses et obtenir votre note selon le corrigé officiel.
              </p>
            </div>

            {/* Filter and Search Bar */}
            <div className="bg-zinc-900/90 border border-zinc-800 rounded-[20px] p-3 sm:p-4 shadow-xl space-y-3">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3"
                  strokeWidth={1.75}
                />
                <input
                  type="text"
                  placeholder="Rechercher un module (ex: Chimie, Cardio, 2025)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-9 py-2.5 bg-zinc-950 border border-zinc-800 rounded-[10px] text-zinc-50 placeholder-zinc-500 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 transition-colors duration-150"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Effacer la recherche"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-2.5 text-zinc-400 hover:text-zinc-100 p-1">
                    <X className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 text-xs touch-pan-x tabular-nums">
                <button
                  type="button"
                  onClick={() => setSelectedYear("all")}
                  className={`px-3 py-1.5 rounded-[8px] transition-colors duration-150 font-semibold shrink-0 cursor-pointer ${
                    selectedYear === "all"
                      ? "bg-teal-500 text-zinc-950 font-bold"
                      : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                  }`}>
                  Toutes années
                </button>
                {uniqueYears.map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setSelectedYear(yr)}
                    className={`px-3 py-1.5 rounded-[8px] transition-colors duration-150 font-semibold shrink-0 cursor-pointer ${
                      selectedYear === yr
                        ? "bg-teal-500 text-zinc-950 font-bold"
                        : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                    }`}>
                    {yr}
                  </button>
                ))}

                <div className="w-[1px] h-4 bg-zinc-800 shrink-0 mx-1" />

                {["all", "Normal", "Rattrapage"].map((sess) => (
                  <button
                    key={sess}
                    type="button"
                    onClick={() => setSelectedSession(sess)}
                    className={`px-3 py-1.5 rounded-[8px] transition-colors duration-150 font-semibold shrink-0 cursor-pointer ${
                      selectedSession === sess
                        ? "bg-teal-500 text-zinc-950 font-bold"
                        : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                    }`}>
                    {sess === "all" ? "Toutes sessions" : sess}
                  </button>
                ))}

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="ml-auto text-teal-400 hover:text-teal-300 text-xs font-semibold shrink-0 pl-2 cursor-pointer">
                    Réinitialiser
                  </button>
                )}
              </div>
            </div>

            {/* Results Grid */}
            <div className="space-y-3">
              {!loading && (
                <div className="text-xs text-zinc-400 px-1 tabular-nums">
                  <span className="font-semibold text-zinc-200">
                    {filteredExams.length}
                  </span>{" "}
                  sujet{filteredExams.length > 1 ? "s" : ""} disponible
                  {filteredExams.length > 1 ? "s" : ""}
                </div>
              )}

              {loading ? (
                /* Skeleton loaders matching card geometry (Principle 19) */
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {Array.from({ length: 6 }, (_, idx) => (
                    <div
                      key={idx}
                      className="p-4 sm:p-5 rounded-2xl bg-zinc-900/90 border border-zinc-800 space-y-3 animate-pulse">
                      <div className="h-3 w-36 bg-zinc-800 rounded" />
                      <div className="h-5 w-3/4 bg-zinc-800 rounded" />
                      <div className="h-3 w-full bg-zinc-800/70 rounded" />
                      <div className="pt-3 border-t border-zinc-800 flex justify-between">
                        <div className="h-3 w-28 bg-zinc-800 rounded" />
                        <div className="h-3 w-20 bg-zinc-800 rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredExams.length === 0 ? (
                <div className="p-8 text-center bg-zinc-900/60 border border-zinc-800 rounded-2xl space-y-3">
                  <p className="text-zinc-200 font-semibold text-sm">
                    Aucun examen ne correspond à votre recherche.
                  </p>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="px-4 py-2 rounded-[8px] text-xs font-semibold bg-zinc-800 text-zinc-100 hover:bg-zinc-700 transition-colors duration-150 cursor-pointer">
                    Effacer les filtres
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {filteredExams.map((exam) => (
                    <button
                      key={exam.id}
                      type="button"
                      onClick={() => setSelectedExam(exam)}
                      className="group text-left p-4 sm:p-5 rounded-2xl bg-zinc-900/90 border border-zinc-800 hover:border-teal-500/60 hover:bg-zinc-900 transition-colors duration-150 cursor-pointer flex flex-col justify-between gap-3 shadow-lg touch-manipulation">
                      <div className="space-y-1.5">
                        <div className="text-xs font-medium text-zinc-400 tabular-nums">
                          {exam.year}
                          {exam.session ? ` · ${exam.session}` : ""}
                          {` · ${exam.numQuestions} QCM`}
                        </div>

                        <h2 className="text-sm sm:text-base font-bold text-zinc-50 group-hover:text-teal-400 transition-colors duration-150 leading-snug text-balance">
                          {exam.name}
                        </h2>

                        <p className="text-xs text-zinc-400 line-clamp-1">
                          {exam.description || `Module ${exam.subject}`}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-zinc-800 text-xs">
                        <span className="text-zinc-400 font-medium">
                          {SCORING_SHORT[exam.testType] || exam.testType}
                        </span>

                        <span className="flex items-center gap-1 text-teal-400 font-semibold group-hover:translate-x-0.5 transition-transform duration-150">
                          <span>Commencer</span>
                          <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          <PresetQuizForm
            exam={selectedExam}
            onBack={() => setSelectedExam(null)}
          />
        )}
      </div>
    </div>
  );
}
