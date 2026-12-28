"use client";

import { useState } from "react";
import {
  Coins,
  Sparkles,
  TrendingUp,
  ArrowUpRight,
  ChevronLeft,
  Bell,
  Eye,
  EyeOff,
  ChevronDown,
  Check,
  User,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type View = "home" | "save" | "pay";

type Vendor = {
  id: string;
  name: string;
  category: string;
  location: string;
  initials: string;
  products: { id: string; name: string; price: number }[];
};

type Profile = {
  full_name?: string | null;
  avatar_url?: string | null;
};

const VENDORS: Vendor[] = [
  {
    id: "jane",
    name: "Jane Investments",
    category: "Wholesale & Retail",
    location: "Kampala Road",
    initials: "JI",
    products: [
      { id: "j1", name: "Sugar (1kg)", price: 4500 },
      { id: "j2", name: "Cooking Oil (1L)", price: 8000 },
      { id: "j3", name: "Rice (1kg)", price: 6000 },
    ],
  },
  {
    id: "pearl",
    name: "Pearl General Stores",
    category: "Groceries",
    location: "Ntinda",
    initials: "PG",
    products: [
      { id: "p1", name: "Soda (500ml)", price: 1500 },
      { id: "p2", name: "Bread (Loaf)", price: 3000 },
      { id: "p3", name: "Meat (1kg)", price: 12000 },
    ],
  },
  {
    id: "kato",
    name: "Kato Hardware",
    category: "Building Supplies",
    location: "Nakawa",
    initials: "KH",
    products: [
      { id: "k1", name: "Cement (Bag)", price: 35000 },
      { id: "k2", name: "Nails (1kg)", price: 7000 },
      { id: "k3", name: "Paint (5L)", price: 45000 },
    ],
  },
  {
    id: "mama",
    name: "Mama Rose's Kitchen",
    category: "Food & Drinks",
    location: "Wandegeya",
    initials: "MR",
    products: [
      { id: "m1", name: "Rolex (Chapati & Egg)", price: 3000 },
      { id: "m2", name: "Matooke Plate", price: 7000 },
      { id: "m3", name: "Chapati", price: 1000 },
    ],
  },
];

const SAVE_AMOUNTS = [100, 500, 1000, 5000];

// Tier thresholds (in UGX of vault balance)
const TIER_II_THRESHOLD = 10000; // 3–6 months consistent savings; score 400–550
const TIER_III_THRESHOLD = 50000; // 6+ months; score 550+; clean repayment

function getInitials(name?: string | null) {
  if (!name) return "";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function SwetSimulator({ profile }: { profile?: Profile | null }) {
  // ---- Shared state across all three views ----
  const [view, setView] = useState<View>("home");
  const [vaultBalance, setVaultBalance] = useState(0);
  const [creditScore, setCreditScore] = useState(350);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [balanceHidden, setBalanceHidden] = useState(false);

  // ---- Save view state ----
  const [selectedSaveAmount, setSelectedSaveAmount] = useState(500);

  // ---- Pay view state ----
  const [selectedVendorId, setSelectedVendorId] = useState<string | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedMicroSave, setSelectedMicroSave] = useState(100);
  const [paidAmount, setPaidAmount] = useState(0);

  const selectedVendor = VENDORS.find((v) => v.id === selectedVendorId) ?? null;
  const selectedProduct =
    selectedVendor?.products.find((p) => p.id === selectedProductId) ?? null;

  // ---- Profile-derived display values ----
  const displayName = profile?.full_name?.trim() || "";
  const initials = getInitials(displayName);
  const avatarUrl = profile?.avatar_url || null;

  // ---- Loan eligibility logic ----
  // Tier II: 50% of vault, requires vault >= TIER_II_THRESHOLD
  // Tier III: 65% of vault, requires vault >= TIER_III_THRESHOLD
  // Below Tier II: no loan (NPL clearance / save more required)
  let tierLabel = "No Loan Tier Yet";
  let tierColor = "text-white/60";
  let tierBg = "bg-white/10";
  let eligibleLoan = 0;
  let tierProgress = 0;
  let tierNote = "Save UGX 10,000 to unlock Tier II";

  if (vaultBalance >= TIER_III_THRESHOLD) {
    tierLabel = "Tier III";
    tierColor = "text-[#c4f080]";
    tierBg = "bg-[#c4f080]/15";
    eligibleLoan = Math.floor(vaultBalance * 0.65);
    tierProgress = 100;
    tierNote = "65% of collateral · clean NPL record required";
  } else if (vaultBalance >= TIER_II_THRESHOLD) {
    tierLabel = "Tier II";
    tierColor = "text-[#c4f080]";
    tierBg = "bg-[#c4f080]/15";
    eligibleLoan = Math.floor(vaultBalance * 0.5);
    tierProgress = Math.min(
      100,
      Math.floor(((vaultBalance - TIER_II_THRESHOLD) / (TIER_III_THRESHOLD - TIER_II_THRESHOLD)) * 100)
    );
    tierNote = "50% of collateral · clean NPL record required";
  } else {
    tierLabel = "No Loan Tier Yet";
    tierColor = "text-white/60";
    tierBg = "bg-white/10";
    eligibleLoan = 0;
    tierProgress = Math.min(
      100,
      Math.floor((vaultBalance / TIER_II_THRESHOLD) * 100)
    );
    tierNote = "No new credit until NPLs cleared + Tier II unlocked";
  }

  // ---- Toast helper ----
  const fireToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // ---- Shared scoring logic ----
  const bumpScore = () => Math.floor(Math.random() * 11) + 5;

  // ---- SAVE view handler ----
  const handleSave = () => {
    const newBalance = vaultBalance + selectedSaveAmount;
    const newScore = creditScore + bumpScore();
    setVaultBalance(newBalance);
    setCreditScore(newScore);
    fireToast(
      `Success! You saved UGX ${selectedSaveAmount.toLocaleString()}. Your score jumped to ${newScore}!`
    );
    setView("home");
  };

  // ---- PAY view handler ----
  const handlePay = () => {
    if (!selectedVendor || !selectedProduct) return;
    const total = selectedProduct.price;
    const newBalance = vaultBalance + selectedMicroSave;
    const newScore = creditScore + bumpScore();
    setVaultBalance(newBalance);
    setCreditScore(newScore);
    setPaidAmount((prev) => prev + total);
    fireToast(
      `Paid UGX ${total.toLocaleString()} to ${selectedVendor.name}. UGX ${selectedMicroSave} auto-saved. Score: ${newScore}!`
    );
    setSelectedProductId(null);
    setSelectedVendorId(null);
    setSelectedMicroSave(100);
    setView("home");
  };

  return (
    <Card className="h-full flex flex-col bg-[#fcfaf6] border-[#e5e1d8] shadow-sm rounded-[26px] overflow-hidden relative">
      {/* ===== Shared Toast ===== */}
      {toastMessage && (
        <div className="absolute top-4 left-4 right-4 z-50 bg-[#1b4a3a] text-white p-3 rounded-xl shadow-lg flex items-start gap-2 animate-in fade-in slide-in-from-top-4 duration-300">
          <Sparkles className="size-5 shrink-0 text-[#c4f080]" />
          <p className="text-sm font-medium">{toastMessage}</p>
        </div>
      )}

      {/* ===== Header ===== */}
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-semibold tracking-[-0.04em] flex items-center gap-2 text-[#1b4a3a]">
            <Coins className="size-6" />
            Hati Market Simulator
          </CardTitle>
          {view !== "home" && (
            <button
              onClick={() => setView("home")}
              className="inline-flex items-center gap-1 rounded-full bg-[#fcfaf6] border border-[#e5e1d8] px-2 py-1 text-xs font-medium text-gray-600 hover:bg-white"
              aria-label="Back to wallet"
            >
              <ChevronLeft className="size-3.5" />
              Back
            </button>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          Learn how transactions build your credit.
        </p>
      </CardHeader>

      {/* ===== VIEW: HOME ===== */}
      {view === "home" && (
        <CardContent className="flex-1 flex flex-col justify-between space-y-6 pt-4">
          {/* Wallet card */}
          <div className="bg-[#1b4a3a] p-6 rounded-2xl text-white shadow-inner relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarUrl}
                    alt={displayName || "User avatar"}
                    className="size-10 rounded-full object-cover ring-2 ring-white/20"
                  />
                ) : initials ? (
                  <div className="flex size-10 items-center justify-center rounded-full bg-[#c4f080] text-sm font-bold text-[#0a1f17]">
                    {initials}
                  </div>
                ) : (
                  <div className="flex size-10 items-center justify-center rounded-full bg-white/10 text-white/70">
                    <User className="size-5" />
                  </div>
                )}

                <div className="leading-tight">
                  <p className="text-xs text-white/60">Good morning</p>
                  {displayName && (
                    <p className="text-sm font-semibold">{displayName}</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                aria-label="Notifications"
                className="relative flex size-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
              >
                <Bell className="size-5" />
                <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-[#c4f080]" />
              </button>
            </div>

            <div className="mt-6 flex flex-col items-center text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80">
                <span className="size-1.5 rounded-full bg-[#c4f080]" />
                UGX Wallet
                <ChevronDown className="size-3.5" />
              </span>

              <div className="mt-3 flex items-center gap-3">
                <p className="text-[2.5rem] font-bold leading-none tracking-tight">
                  {balanceHidden ? "UGX ••••" : `UGX ${vaultBalance.toLocaleString()}`}
                </p>
                <button
                  type="button"
                  onClick={() => setBalanceHidden((v) => !v)}
                  aria-label={balanceHidden ? "Show balance" : "Hide balance"}
                  className="flex size-8 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"
                >
                  {balanceHidden ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>

              {/* Score pill on Home */}
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/90">
                <TrendingUp className="size-3.5 text-[#c4f080]" />
                Simulated Score: {creditScore}
              </div>
            </div>

            {/* Loan Eligibility Bar */}
            <div className="mt-5 rounded-xl bg-white/10 p-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-medium text-white/80">
                  Loan Eligibility
                </span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${tierBg} ${tierColor}`}>
                  {tierLabel}
                </span>
              </div>

              <div className="flex items-baseline justify-between mb-2">
                <span className="text-2xl font-bold">
                  {eligibleLoan > 0
                    ? `UGX ${eligibleLoan.toLocaleString()}`
                    : "Locked"}
                </span>
                {eligibleLoan === 0 ? (
                  <Lock className="size-4 text-white/60" />
                ) : (
                  <ShieldCheck className="size-4 text-[#c4f080]" />
                )}
              </div>

              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#c4f080] transition-all duration-500"
                  style={{ width: `${tierProgress}%` }}
                />
              </div>

              <p className="mt-2 text-[10px] text-white/60">{tierNote}</p>
            </div>

            {/* Save / Pay actions */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setView("save")}
                className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#fcfaf6] font-semibold text-[#1b4a3a] transition-transform active:scale-[0.98]"
              >
                <Coins className="size-5" />
                Save
              </button>
              <button
                type="button"
                onClick={() => setView("pay")}
                className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#c4f080] font-semibold text-[#0a1f17] transition-transform active:scale-[0.98]"
              >
                <ArrowUpRight className="size-5" />
                Pay
              </button>
            </div>
          </div>
        </CardContent>
      )}

      {/* ===== VIEW: SAVE ===== */}
      {view === "save" && (
        <CardContent className="flex-1 flex flex-col justify-between space-y-6 pt-4">
          <div className="bg-[#1b4a3a] p-6 rounded-2xl text-white text-center shadow-inner relative overflow-hidden">
            <div className="absolute top-0 right-0 p-3 opacity-10">
              <TrendingUp className="size-24" />
            </div>
            <p className="text-xs font-medium uppercase tracking-widest text-[#c4f080] mb-1">
              Simulated Vault
            </p>
            <h3 className="text-3xl font-bold">UGX {vaultBalance.toLocaleString()}</h3>
            <div className="mt-3 inline-flex items-center gap-1 bg-white/10 px-3 py-1 rounded-full text-xs">
              <span>Simulated Score: {creditScore}</span>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-medium text-gray-700">Select Transaction Amount:</p>
            <div className="grid grid-cols-4 gap-2">
              {SAVE_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  onClick={() => setSelectedSaveAmount(amt)}
                  className={`py-2 text-xs font-semibold rounded-lg border transition-all ${
                    selectedSaveAmount === amt
                      ? "bg-[#1b4a3a] text-white border-[#1b4a3a] shadow-md scale-105"
                      : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  {amt}
                </button>
              ))}
            </div>
          </div>

          <Button
            onClick={handleSave}
            className="w-full bg-[#1b4a3a] hover:bg-[#153a2e] text-white h-12 rounded-xl text-sm font-semibold transition-all active:scale-95"
          >
            Simulate Transaction & Save
          </Button>
        </CardContent>
      )}

      {/* ===== VIEW: PAY ===== */}
      {view === "pay" && (
        <CardContent className="flex-1 flex flex-col justify-between space-y-4 pt-2">
          {/* Vault snapshot */}
          <div className="bg-[#1b4a3a] p-4 rounded-2xl text-white flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-[#c4f080]">Simulated Vault</p>
              <p className="text-xl font-bold">UGX {vaultBalance.toLocaleString()}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-widest text-white/60">Score</p>
              <p className="text-xl font-bold">{creditScore}</p>
            </div>
          </div>

          {/* Vendor list */}
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {VENDORS.map((vendor) => {
              const isSelected = selectedVendorId === vendor.id;
              return (
                <button
                  key={vendor.id}
                  onClick={() => {
                    setSelectedVendorId(vendor.id);
                    setSelectedProductId(null);
                  }}
                  className={`w-full flex items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                    isSelected
                      ? "border-[#1b4a3a] bg-[#1b4a3a]/5 shadow-sm"
                      : "border-[#e5e1d8] bg-white hover:bg-[#fcfaf6]"
                  }`}
                >
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#fcfaf6] text-xs font-bold text-[#1b4a3a]">
                    {vendor.initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#1b4a3a] truncate">{vendor.name}</p>
                    <p className="text-xs text-gray-500 truncate">
                      {vendor.category} · {vendor.location}
                    </p>
                  </div>
                  <div
                    className={`flex size-6 items-center justify-center rounded-full border ${
                      isSelected
                        ? "border-[#1b4a3a] bg-[#1b4a3a] text-white"
                        : "border-gray-300 text-transparent"
                    }`}
                  >
                    <Check className="size-4" />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Product selection */}
          {selectedVendor && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-gray-600">
                Select a product from {selectedVendor.name}:
              </p>
              <div className="grid grid-cols-1 gap-2">
                {selectedVendor.products.map((product) => {
                  const isSelected = selectedProductId === product.id;
                  return (
                    <button
                      key={product.id}
                      onClick={() => setSelectedProductId(product.id)}
                      className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-sm transition-all ${
                        isSelected
                          ? "border-[#1b4a3a] bg-[#1b4a3a]/5"
                          : "border-[#e5e1d8] bg-white hover:bg-[#fcfaf6]"
                      }`}
                    >
                      <span className="font-medium text-[#1b4a3a]">{product.name}</span>
                      <span className="text-xs font-semibold text-gray-600">
                        UGX {product.price.toLocaleString()}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Micro-save selector (user selectable) */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-gray-600">Micro-save per transaction:</p>
            <div className="grid grid-cols-4 gap-2">
              {SAVE_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  onClick={() => setSelectedMicroSave(amt)}
                  className={`py-2 text-xs font-semibold rounded-lg border transition-all ${
                    selectedMicroSave === amt
                      ? "bg-[#1b4a3a] text-white border-[#1b4a3a]"
                      : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  {amt}
                </button>
              ))}
            </div>
          </div>

          {/* Pay & Save button */}
          <Button
            disabled={!selectedVendor || !selectedProduct}
            onClick={handlePay}
            className="w-full bg-[#1b4a3a] hover:bg-[#153a2e] text-white h-12 rounded-xl text-sm font-semibold transition-all active:scale-95 disabled:opacity-50"
          >
            {selectedProduct
              ? `Pay UGX ${selectedProduct.price.toLocaleString()} & Save UGX ${selectedMicroSave}`
              : "Select a vendor to continue"}
          </Button>

          {paidAmount > 0 && (
            <p className="text-[11px] text-center text-gray-500">
              Session spend: UGX {paidAmount.toLocaleString()}
            </p>
          )}
        </CardContent>
      )}

      <CardFooter className="pt-2 pb-4">
        <p className="text-[10px] text-center w-full text-gray-400">
          This is a simulation. No real money is involved.
        </p>
      </CardFooter>
    </Card>
  );
}