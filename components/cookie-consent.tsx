"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Cookie, X } from "lucide-react";

export function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if user has already consented
    const consent = localStorage.getItem("hati_cookie_consent");
    if (!consent) {
      // Small delay so it doesn't pop up instantly on load
      const timer = setTimeout(() => setIsVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem("hati_cookie_consent", "accepted");
    setIsVisible(false);
  };

  const handleDecline = () => {
    localStorage.setItem("hati_cookie_consent", "declined");
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[100] p-4 animate-in slide-in-from-bottom-5 duration-500">
      <div className="max-w-4xl mx-auto bg-[#1b4a3a] text-white rounded-2xl shadow-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-white/10">
        
        <div className="flex items-start gap-4">
          <div className="bg-white/10 p-3 rounded-full shrink-0">
            <Cookie className="size-6 text-[#c4f080]" />
          </div>
          <div>
            <h3 className="font-semibold text-lg">We value your privacy</h3>
            <p className="text-sm text-white/80 mt-1 max-w-xl">
              We use cookies to enhance your browsing experience, analyze site traffic, and personalize content. 
              By clicking "Accept All", you consent to our use of cookies in accordance with our{" "}
              <Link href="/legal/privacy" className="underline text-[#c4f080] hover:text-white transition-colors">
                Privacy Policy
              </Link>.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto shrink-0 mt-2 md:mt-0">
          <button
            onClick={handleDecline}
            className="flex-1 md:flex-none px-6 py-2.5 rounded-lg text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            Decline
          </button>
          <button
            onClick={handleAccept}
            className="flex-1 md:flex-none px-6 py-2.5 rounded-lg text-sm font-bold bg-[#c4f080] text-[#0a1f17] hover:bg-white transition-colors"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}