"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Cookie, X, Settings, Check, Shield } from "lucide-react";

export function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Granular states
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("hati_cookie_consent");
    if (!consent) {
      const timer = setTimeout(() => setIsVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const saveConsent = (prefs: { essential: boolean; analytics: boolean; marketing: boolean }) => {
    localStorage.setItem("hati_cookie_consent", JSON.stringify(prefs));
    setIsVisible(false);
  };

  const handleAcceptAll = () => {
    saveConsent({ essential: true, analytics: true, marketing: true });
  };

  const handleDeclineAll = () => {
    saveConsent({ essential: true, analytics: false, marketing: false });
  };

  const handleSavePreferences = () => {
    saveConsent({ essential: true, analytics, marketing });
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[100] p-4 animate-in slide-in-from-bottom-5 duration-500">
      <div className="max-w-4xl mx-auto bg-[#1b4a3a] text-white rounded-2xl shadow-2xl p-6 border border-white/10">
        
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="bg-white/10 p-3 rounded-full shrink-0">
              <Cookie className="size-6 text-[#c4f080]" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">We value your privacy</h3>
              <p className="text-sm text-white/80 mt-1 max-w-xl">
                We use cookies to enhance your browsing experience, analyze site traffic, and personalize content. 
                You can choose which cookies to allow. Essential cookies are always active to keep you logged in.
                Read our{" "}
                <Link href="/legal/privacy" className="underline text-[#c4f080] hover:text-white transition-colors">
                  Privacy Policy
                </Link>.
              </p>
            </div>
          </div>
          <button onClick={handleDeclineAll} className="text-white/60 hover:text-white p-1">
            <X className="size-5" />
          </button>
        </div>

        {/* Granular Settings (Conditional) */}
        {showSettings && (
          <div className="mt-6 border-t border-white/10 pt-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Shield className="size-5 text-[#c4f080]" />
                <div>
                  <p className="font-medium text-sm">Strictly Necessary</p>
                  <p className="text-xs text-white/60">Required for authentication and security.</p>
                </div>
              </div>
              <span className="text-xs font-bold text-[#c4f080] bg-white/10 px-3 py-1 rounded-full">Always Active</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Settings className="size-5 text-[#c4f080]" />
                <div>
                  <p className="font-medium text-sm">Analytics</p>
                  <p className="text-xs text-white/60">Helps us understand how you use Hati.</p>
                </div>
              </div>
              <input 
                type="checkbox" 
                checked={analytics} 
                onChange={(e) => setAnalytics(e.target.checked)}
                className="size-5 accent-[#c4f080] rounded cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Check className="size-5 text-[#c4f080]" />
                <div>
                  <p className="font-medium text-sm">Marketing</p>
                  <p className="text-xs text-white/60">Used to show you relevant offers.</p>
                </div>
              </div>
              <input 
                type="checkbox" 
                checked={marketing} 
                onChange={(e) => setMarketing(e.target.checked)}
                className="size-5 accent-[#c4f080] rounded cursor-pointer"
              />
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 mt-6">
          {!showSettings ? (
            <>
              <button
                onClick={() => setShowSettings(true)}
                className="w-full sm:w-auto px-6 py-2.5 rounded-lg text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors"
              >
                Configure
              </button>
              <button
                onClick={handleDeclineAll}
                className="w-full sm:w-auto px-6 py-2.5 rounded-lg text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors"
              >
                Decline
              </button>
              <button
                onClick={handleAcceptAll}
                className="w-full sm:w-auto px-6 py-2.5 rounded-lg text-sm font-bold bg-[#c4f080] text-[#0a1f17] hover:bg-white transition-colors"
              >
                Accept All
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setShowSettings(false)}
                className="w-full sm:w-auto px-6 py-2.5 rounded-lg text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors"
              >
                Back
              </button>
              <button
                onClick={handleSavePreferences}
                className="w-full sm:w-auto px-6 py-2.5 rounded-lg text-sm font-bold bg-[#c4f080] text-[#0a1f17] hover:bg-white transition-colors"
              >
                Save Preferences
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}