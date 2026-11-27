"use client";

import { CustomAccodion } from "@/AppComponents/UI/CustomAccordion";
import Background from "../../AppComponents/UI/background";
import { BookOpen, CheckCircle, Calculator, HelpCircle } from "lucide-react";

export default function HowDoesItWorkLanding() {
  const steps = [
    {
      icon: BookOpen,
      title: "1. Choisissez votre mode",
      desc: "Sélectionnez une annale officielle de Constantine ou utilisez le calculateur libre dès l'accueil.",
    },
    {
      icon: CheckCircle,
      title: "2. Cochez ou collez vos réponses",
      desc: "Remplissez la grille lettre par lettre (A à E) au doigt ou au clavier, ou utilisez la Saisie rapide avec « ou » et « X ».",
    },
    {
      icon: Calculator,
      title: "3. Obtenez vos notes sur 20",
      desc: "Calcul automatique selon le barème (Partielle Constantine, Tout ou Rien, Américain, QCS), avec notes séparées par section.",
    },
  ];

  return (
    <div className="w-full min-h-[calc(100vh-64px)] py-8 px-4">
      <Background />

      <div className="relative z-10 w-full max-w-4xl mx-auto space-y-10">
        {/* Specific Headline */}
        <div className="space-y-2 max-w-2xl">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-zinc-50 tracking-tight text-balance">
            Comment QCMcalc note vos épreuves
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed text-pretty">
            QCMcalc est conçu par le club Health IT pour vérifier rapidement vos notes d&apos;examens médicaux selon les barèmes de la faculté.
          </p>
        </div>

        {/* 3 Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {steps.map((st) => {
            const Icon = st.icon;
            return (
              <div
                key={st.title}
                className="p-5 rounded-2xl bg-zinc-900/90 border border-zinc-800 space-y-3 shadow-xl">
                <div className="p-2.5 w-fit rounded-[8px] bg-teal-500/10 text-teal-400 border border-teal-500/20">
                  <Icon className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <h2 className="text-base font-bold text-zinc-50 text-balance">
                  {st.title}
                </h2>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed text-pretty">
                  {st.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* FAQ Section */}
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-[24px] p-5 sm:p-6 shadow-xl space-y-5">
          <div className="flex items-center gap-2.5 pb-4 border-b border-zinc-800">
            <HelpCircle className="w-5 h-5 text-teal-400" strokeWidth={1.75} />
            <h2 className="text-lg sm:text-xl font-bold text-zinc-50 text-balance">
              Questions fréquentes
            </h2>
          </div>

          <CustomAccodion />
        </div>
      </div>
    </div>
  );
}
