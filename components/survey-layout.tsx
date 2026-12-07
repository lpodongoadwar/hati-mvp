"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Clock, AlertTriangle } from "lucide-react";
import { useSurveyTimer } from "@/lib/use-survey-timer";

interface SurveyLayoutProps {
  title: string;
  subtitle: string;
  backHref?: string;
  onAnswerChange?: (answeredCount: number) => void;
  children: ReactNode;
}

export function SurveyLayout({ 
  title, 
  subtitle, 
  backHref = "/survey", 
  children 
}: SurveyLayoutProps) {
  const { timeLeft, warning } = useSurveyTimer();

  return (
    <main className="min-h-screen bg-background text-foreground pb-20 font-sans">
      <div className="bg-card border-b border-border/80 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link href={backHref} className="flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="mr-2 size-4" /> Back to Surveys
          </Link>

          <div className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm transition-colors ${
            timeLeft <= 10 ? "bg-red-100 text-red-700 animate-pulse" : "bg-[#1b4a3a]/10 text-[#1b4a3a]"
          }`}>
            <Clock className="size-4" />
            <span>{timeLeft}s</span>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 pt-12 space-y-8">
        {warning && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-center gap-3 animate-in fade-in">
            <AlertTriangle className="size-6 shrink-0" />
            <p className="font-semibold text-sm">{warning}</p>
          </div>
        )}

        <div>
          <p className="text-sm font-semibold text-[#1b4a3a] uppercase tracking-wider mb-2">Partner Survey</p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{title}</h1>
          <p className="mt-2 text-gray-600">{subtitle}</p>
        </div>

        {children}
      </div>
    </main>
  );
}