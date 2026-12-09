"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/db";
import { Eye, EyeOff, AlertCircle } from "lucide-react";
import { z } from "zod";
import Turnstile from "react-turnstile";

const signupSchema = z.object({
  fullName: z.string().min(3, "Full name must be at least 3 characters.").regex(/^[a-zA-Z\s'-]+$/, "Name can only contain letters, spaces, hyphens, and apostrophes."),
  phone: z.string().regex(/^[7][0-9]{8}$/, "Please enter a valid 9-digit Ugandan phone number (e.g., 771234567)."),
  username: z.string().min(3, "Username must be at least 3 characters.").regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores."),
  password: z.string().min(8, "Password must be at least 8 characters.").regex(/[A-Z]/, "Password must contain at least one uppercase letter.").regex(/[a-z]/, "Password must contain at least one lowercase letter.").regex(/[0-9]/, "Password must contain at least one number.").regex(/[^A-Za-z0-9]/, "Password must contain at least one special character."),
  email: z.string().email("Please enter a valid email address."),
  nin: z.string().regex(/^(CM|CF)[0-9A-Z]{12}$/, "NIN must start with CM or CF and be 14 characters total."),
  socialHandle: z.string().optional(),
});

function FormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const referrerId = searchParams.get("ref");
  const supabase = createClient();
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [nin, setNin] = useState("");
  const [socialHandle, setSocialHandle] = useState("");

  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  };

  const handleAppleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "apple",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!turnstileToken) {
      alert("Please complete the human verification check.");
      return;
    }
    
    setIsSubmitting(true);
    setErrorMsg("");

    try {
      signupSchema.parse({ fullName, phone, username, password, email, nin, socialHandle });
    } catch (error) {
      if (error instanceof z.ZodError) {
        setErrorMsg(`Error: ${error.issues[0].message}`);
        setIsSubmitting(false);
        return;
      }
    }

    const verifyRes = await fetch("/api/verify-turnstile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: turnstileToken }),
    });
    const verifyData = await verifyRes.json();

    if (!verifyData.success) {
      alert("Human verification failed. Please try again.");
      setIsSubmitting(false);
      return;
    }

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: undefined },
    });

    if (authError || !authData.user) {
      setErrorMsg(authError?.message || "Auth failed");
      setIsSubmitting(false);
      return;
    }

    const { error: dbError } = await supabase.from("profiles").upsert([{
      id: authData.user.id,
      full_name: fullName,
      phone: phone,
      username: username,
      email: email,
      nin: nin,
      social_handle: socialHandle,
      score: 200,
      team: "individual",
      referral_count: 0,
      completed_modules: [],
      referred_by: referrerId || null,
      kyc_status: "Pending",
    }]);

    if (dbError) {
      setErrorMsg(`DB Error: ${dbError.message}`);
      setIsSubmitting(false);
      return;
    }

    await supabase.from("score_history").insert([{ user_id: authData.user.id, score: 200 }]);
    window.location.href = "/dashboard";
  };

  return (
    <form onSubmit={handleSignup} className="space-y-6">

      {/* Social Logins (Icon Only) */}
      <div className="space-y-6 mb-6">
        <div className="flex gap-4">
          <button
            onClick={handleGoogleLogin}
            type="button"
            aria-label="Sign up with Google"
            className="flex-1 flex items-center justify-center bg-white text-black border border-gray-300 h-12 rounded-xl hover:bg-gray-50 transition-colors"
          >
            <svg className="w-6 h-6" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
          </button>

          <button
            onClick={handleAppleLogin}
            type="button"
            aria-label="Sign up with Apple"
            className="flex-1 flex items-center justify-center bg-black text-white border border-black h-12 rounded-xl hover:bg-gray-900 transition-colors"
          >
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
            </svg>
          </button>
        </div>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">Or sign up with email</span>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 bg-red-50 text-red-600 border border-red-200 rounded-md text-sm flex items-center gap-2">
          <AlertCircle className="size-4 shrink-0" />
          <p>{errorMsg}</p>
        </div>
      )}

      {/* Full Name */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Full Name</label>
        <input
          type="text"
          placeholder="As it appears on your National ID"
          className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
        <p className="text-xs text-muted-foreground">Must match your National ID exactly.</p>
      </div>

      {/* Phone Number */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Phone number</label>
        <div className="flex h-11 w-full rounded-md border border-input bg-background text-sm overflow-hidden">
          <div className="flex items-center px-3 border-r border-input bg-muted/50 text-muted-foreground">+256</div>
          <input
            type="tel"
            placeholder="7XX XXX XXX"
            className="flex-1 bg-transparent px-3 py-2 focus:outline-none"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
        </div>
      </div>

      {/* Username */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Username</label>
        <input
          type="text"
          placeholder="Choose a username"
          className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
      </div>

      {/* Password */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Password</label>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Create a strong password"
            className="flex h-11 w-full rounded-md border border-input bg-background px-3 pr-10 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        <p className="text-xs text-muted-foreground">Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char.</p>
      </div>

      {/* Email */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Email</label>
        <input
          type="email"
          placeholder="you@example.com"
          className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      {/* NIN */}
      <div className="space-y-2">
        <label className="text-sm font-medium">National Identification Number (NIN)</label>
        <input
          type="text"
          placeholder="e.g. CM1234567890AB"
          className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          value={nin}
          onChange={(e) => setNin(e.target.value.toUpperCase())}
          required
        />
        <p className="text-xs text-muted-foreground">Must start with CM or CF and be 14 characters.</p>
      </div>

      {/* Social Media */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Social Media Handle (optional)</label>
        <input
          type="text"
          placeholder="@yourhandle or link (X, TikTok, IG)"
          className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          value={socialHandle}
          onChange={(e) => setSocialHandle(e.target.value)}
        />
        <p className="text-xs text-muted-foreground">We'll follow you.</p>
      </div>

      {/* Checkboxes */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center gap-2">
          <input type="checkbox" id="terms" className="rounded border-gray-300" required />
          <label htmlFor="terms" className="text-sm text-muted-foreground">
            I agree to the{" "}
            <Link href="/terms" className="underline text-primary">Terms & Conditions</Link>
          </label>
        </div>
        <div className="flex items-center gap-2">
          <input type="checkbox" id="sim" className="rounded border-gray-300" required />
          <label htmlFor="sim" className="text-sm text-muted-foreground">
            I confirm I control this phone number
          </label>
        </div>
      </div>

      {/* Turnstile Human Verification */}
      <div className="flex justify-center pt-2">
        <Turnstile
          sitekey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
          onVerify={(token) => setTurnstileToken(token)}
          onExpire={() => setTurnstileToken(null)}
          theme="light"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting || !turnstileToken}
        className="w-full bg-[#1b4a3a] text-white hover:bg-[#153a2e] h-12 rounded-lg font-semibold text-lg flex items-center justify-center px-6 transition-colors disabled:opacity-50"
      >
        <span>{isSubmitting ? "Creating Account..." : "Create Account"}</span>
      </button>

      <div className="text-center text-sm mt-6">
        <p className="text-muted-foreground">
          Already have an account?{" "}
          <a href="/login" className="font-semibold underline text-[#1b4a3a]">Log in</a>
        </p>
      </div>
    </form>
  );
}

export function CreditScoreForm() {
  return (
    <Suspense fallback={<div className="text-center py-4 text-sm text-muted-foreground">Loading form...</div>}>
      <FormContent />
    </Suspense>
  );
}