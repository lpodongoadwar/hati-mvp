"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

export function useSurveyTimer(secondsPerQuestion = 30, maxViolations = 2) {
  const router = useRouter();
  const [timeLeft, setTimeLeft] = useState(secondsPerQuestion);
  const [violations, setViolations] = useState(0);
  const [warning, setWarning] = useState("");
  const [suspiciousFlags, setSuspiciousFlags] = useState(0);

  // 1. Countdown Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setSuspiciousFlags((f) => f + 1);
          return secondsPerQuestion; // Reset for next question
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [secondsPerQuestion]);

  // 2. Tab-Exit Detection
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        setViolations((prev) => {
          const newCount = prev + 1;
          if (newCount >= maxViolations) {
            alert("Survey terminated: You switched tabs too many times. Please restart.");
            router.push("/survey");
          } else {
            setWarning(`Warning: Do not switch tabs. This is violation ${newCount} of ${maxViolations}.`);
            setTimeout(() => setWarning(""), 5000);
          }
          return newCount;
        });
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [router, maxViolations]);

  // 3. Reset timer when a question is answered
  const resetTimer = useCallback(() => {
    setTimeLeft(secondsPerQuestion);
  }, [secondsPerQuestion]);

  return {
    timeLeft,
    violations,
    warning,
    suspiciousFlags,
    resetTimer,
  };
}