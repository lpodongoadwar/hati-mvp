"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { User, Mail, Phone, ArrowRight, HelpCircle, AlertCircle } from 'lucide-react'
import { siInstagram, siX, siTiktok } from 'simple-icons'
import Link from 'next/link'
import { createClient } from "@/lib/db";

import { CampusBlitzBanner } from '@/components/campus-blitz-banner'
import { DashboardRoadmap } from '@/components/dashboard-roadmap'
import { HatiScoreGauge } from '@/components/hati-score-gauge'
import { SwetSimulator } from "@/components/swet-simulator";
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function DashboardPage() {
  const router = useRouter();
  const supabase = createClient();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      let { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        await new Promise(resolve => setTimeout(resolve, 500));
        const retry = await supabase.auth.getUser();
        user = retry.data.user;
      }

      if (!user) {
        router.replace('/login');
        return;
      }

      // Add a small delay to ensure Supabase has finished writing the upsert from the previous page
      await new Promise(resolve => setTimeout(resolve, 300));

      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profileData) {
        setProfile(profileData);
      } else {
        // Create initial profile for Google/Apple user
        const fullName = user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0];
        const avatarUrl = user.user_metadata?.avatar_url || null;
        const safeUsername = user.email?.split('@')[0] + "_" + Math.floor(Math.random() * 10000);

        const { data: newProfile, error: insertError } = await supabase
          .from("profiles")
          .insert([{
            id: user.id,
            email: user.email,
            full_name: fullName,
            username: safeUsername,
            avatar_url: avatarUrl,
            score: 200,
            kyc_status: "Pending",
            completed_modules: [],
            referral_count: 0,
            phone_verified: false,
          }])
          .select()
          .single();
          
        if (insertError) {
          console.error("Insert failed:", insertError);
        }
        if (newProfile) setProfile(newProfile);
      }
      setLoading(false);
    }
    loadUser();
  }, [router, supabase]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-background text-foreground">Loading your profile...</div>;
  }

  // Trigger only if they haven't completed the form yet
  const needsProfileCompletion = !profile?.phone || !profile?.nin;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-5 sm:px-8 lg:px-12">
        <div className="flex flex-1 flex-col gap-8 pb-8 pt-7 sm:gap-10 sm:pb-10 sm:pt-10">
          
          {/* NEW RESPONSIVE GRID FOR SCORE + SIMULATOR */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* 1. Hati Trust Score Card */}
            <section aria-labelledby="score-title">
              <Card className="h-full rounded-[26px] border-border/80 bg-card shadow-[0_24px_70px_-44px_rgba(27,74,58,0.3)] sm:[--card-spacing:--spacing(6)] flex flex-col">
               <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle
                    aria-level={2}
                    className="text-xl font-semibold tracking-[-0.04em]"
                    id="score-title"
                    role="heading"
                  >
                    {needsProfileCompletion ? "Complete Your Profile" : "Hati Trust Score"}
                  </CardTitle>
                  <Link 
                    href="/score-guide" 
                    className="text-muted-foreground hover:text-[#1b4a3a] transition-colors"
                    aria-label="Learn more about your Hati Score"
                  >
                    <HelpCircle className="size-5" />
                  </Link>
                </CardHeader>
                <CardContent className="pb-6 flex-1 flex flex-col justify-between">
                  
                  {/* CONDITIONAL RENDERING */}
                  {needsProfileCompletion ? (
                    <div className="flex flex-col items-center justify-center py-8 text-center space-y-4">
                      <div className="bg-yellow-100 p-4 rounded-full text-yellow-600">
                        <AlertCircle className="size-10" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">Action Required</h3>
                        <p className="text-sm text-muted-foreground max-w-xs mx-auto mt-1">
                          Since you signed up with Google/Apple, we need a few more details to build your Hati Score.
                        </p>
                      </div>
                      <Link 
                        href="/dashboard/complete-profile" 
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1b4a3a] px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#153a2e] mt-4"
                      >
                        Complete Profile <ArrowRight className="size-4" />
                      </Link>
                    </div>
                  ) : (
                    <>
                      <HatiScoreGauge score={profile?.score || 200} />
                      <div className="mt-6">
                        <Link 
                          href="/participate" 
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1b4a3a] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#153a2e]"
                        >
                          Start Building Your Score <ArrowRight className="size-4" />
                        </Link>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </section>

            {/* 2. SWET Simulator Component */}
            <section aria-labelledby="swet-title">
              <SwetSimulator />
            </section>
            
          </div>
          
          <DashboardRoadmap score={profile?.score || 200} />
          
          <CampusBlitzBanner />
        </div>

        <footer className="mt-12 border-t border-border/80 py-10 text-sm text-muted-foreground">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            
            {/* Column 1: Hati, Inc. (Navigation) */}
            <div className="space-y-3">
              <h3 className="text-base font-semibold text-[#1b4a3a]">Hati, Inc.</h3>
             <ul className="space-y-2 text-xs">
                <li><Link href="/about" className="transition-colors hover:text-[#1b4a3a]">About Hati</Link></li>
                <li><Link href="/team" className="transition-colors hover:text-[#1b4a3a]">Our Team</Link></li>
                <li><Link href="/help" className="transition-colors hover:text-[#1b4a3a]">Help Center</Link></li>
                <li><Link href="/faq" className="transition-colors hover:text-[#1b4a3a]">FAQs</Link></li>
                <li><Link href="/partner" className="transition-colors hover:text-[#1b4a3a]">Become A Partner</Link></li>
              </ul>
            </div>

            {/* Column 2: Resources */}
            <div className="space-y-3">
              <h3 className="text-base font-semibold text-[#1b4a3a]">Resources</h3>
              <ul className="space-y-2 text-xs">
                <li><a href="https://nilepost.co.ug/opinions/367159/credit-is-not-the-enemy-borrow-to-build-wealth" target="_blank" rel="noreferrer" className="transition-colors hover:text-[#1b4a3a]">Why Credit is Not the Enemy</a></li>
                <li><a href="https://www.monitor.co.ug/uganda/business/markets/-the-double-squeeze-rising-prices-costly-loans-and-pressure-on-growth-5660888#story" target="_blank" rel="noreferrer" className="transition-colors hover:text-[#1b4a3a]">The Macroeconomic Squeeze in Uganda</a></li>
                <li><a href="https://nilepost.co.ug/businesses/382203/centenary-airtel-money-launch-kwaata-sente-digital-loan-product" target="_blank" rel="noreferrer" className="transition-colors hover:text-[#1b4a3a]">The Digital Lending Landscape in Uganda</a></li>
                <li><a href="https://observer.ug/education/broken-dreams-and-budget-limits-inside-ugandas-48-9-higher-education-loan-surge/#google_vignette" target="_blank" rel="noreferrer" className="transition-colors hover:text-[#1b4a3a]">The Education Financing Crisis in Uganda</a></li>
                <li><a href="https://nilepost.co.ug/business/371825/minister-musasizi-urges-banks-to-cut-lending-rates-to-support-economic-growth" target="_blank" rel="noreferrer" className="transition-colors hover:text-[#1b4a3a]">Minister Musasizi on Credit & Lending Rates</a></li>
                <li><a href="https://nilepost.co.ug/businesses/382217/startup-uganda-builds-momentum-for-five-day-innovation-week" target="_blank" rel="noreferrer" className="transition-colors hover:text-[#1b4a3a]">Uganda Startup Innovation Week</a></li>
                <li><a href="https://nilepost.co.ug/businesses/389318/mtn-airtel-tell-nabbanja-they-are-only-conduits-as-government-moves-to-amend-mobile-money-law" target="_blank" rel="noreferrer" className="transition-colors hover:text-[#1b4a3a]">Prime Minister Seeks to Amend Mobile Money Law</a></li>
              </ul>
            </div>

            {/* Column 3: Contact & Socials */}
            <div className="space-y-4">
              <h3 className="text-base font-semibold text-[#1b4a3a]">Contact Us</h3>
              <div className="space-y-2 text-xs">
                <a href="mailto:info@hatiinc.com" className="flex items-center gap-2 transition-colors hover:text-[#1b4a3a]"><Mail className="size-4" /> info@hatiinc.com</a>
                <a href="tel:+256778490232" className="flex items-center gap-2 transition-colors hover:text-[#1b4a3a]"><Phone className="size-4" /> +256 778 490 232</a>
              </div>

              <div className="flex items-center gap-4 pt-2">
                <a href="https://x.com/hatiincnet" target="_blank" rel="noreferrer" aria-label="Hati on X" className="transition-opacity hover:opacity-80">
                  <svg role="img" viewBox="0 0 24 24" className="size-5 fill-current text-muted-foreground hover:fill-[#1b4a3a]" xmlns="http://www.w3.org/2000/svg"><path d={siX.path} /></svg>
                </a>
                <a href="https://www.instagram.com/hati.inc?rpxt=b2U2Zmd3N2lvbDlh" target="_blank" rel="noreferrer" aria-label="Hati on Instagram" className="transition-opacity hover:opacity-80">
                  <svg role="img" viewBox="0 0 24 24" className="size-5 fill-current text-muted-foreground hover:fill-[#1b4a3a]" xmlns="http://www.w3.org/2000/svg"><path d={siInstagram.path} /></svg>
                </a>
                <a href="https://tiktok.com/@hati.inc" target="_blank" rel="noreferrer" aria-label="Hati on TikTok" className="transition-opacity hover:opacity-80">
                  <svg role="img" viewBox="0 0 24 24" className="size-5 fill-current text-muted-foreground hover:fill-[#1b4a3a]" xmlns="http://www.w3.org/2000/svg"><path d={siTiktok.path} /></svg>
                </a>
              </div>
            </div>
            
          </div>

                    {/* Legal & Regulatory Disclosure */}
          <div className="mb-8 pt-6 border-t border-border/40">
            <p className="text-[10px] text-muted-foreground leading-relaxed">
              <strong>Hati Innovations Uganda Limited</strong> is a technology company registered in the Republic of Uganda with Entity Registration Number 80047708777480. We operate the Hati brand, including the Hati, Inc. trade name, under license. Hati is a credit-scoring and financial infrastructure aggregator. We are <strong>not a bank, a microfinance institution, or a licensed money lender</strong>. The Hati Trust Score is an illustrative behavioural metric and does not constitute a statutory credit score or a guarantee of credit approval. Any lending decisions are made at the sole discretion of our partner financial institutions.
            </p>
            <p className="text-[10px] text-muted-foreground leading-relaxed mt-2">
              The Hati platform and its underlying technology, are the intellectual property of Hati Innovations Uganda Limited and its licensors. No part of this platform may be copied, reproduced, or distributed without our express written permission.
            </p>
            <p className="text-[10px] text-muted-foreground leading-relaxed mt-2">
              <strong>Regulatory & Compliance Notice:</strong> Hati Innovations Uganda Limited processes personal data in accordance with the Uganda Data Protection and Privacy Act (Cap. 97). We are in the process of registering with the Personal Data Protection Office (PDPO). Our operations are subject to the National Payment Systems Act, 2020, and the Financial Institutions Act. For inquiries regarding our regulatory status, data protection practices, or to exercise your rights under the DPPA, please contact <a href="mailto:info@hatiinc.com" className="underline hover:text-foreground transition-colors">info@hatiinc.com</a>.
            </p>
          </div>

          {/* Copyright Bar */}
          <div className="flex flex-col items-center justify-between gap-4 border-t border-border/40 pt-8 text-xs md:flex-row">
            <p>© 2026 Hati, Inc. All Rights Reserved.</p>
            <div className="flex gap-4">
              <Link href="/legal" className="transition-colors hover:text-[#1b4a3a]">Legal Hub</Link>
              <Link href="/legal/privacy" className="transition-colors hover:text-[#1b4a3a]">Privacy Policy</Link>
              <Link href="/legal/terms" className="transition-colors hover:text-[#1b4a3a]">Terms & Conditions</Link>
            </div>
          </div>
        </footer>
      </div>
    </main>
  )
}