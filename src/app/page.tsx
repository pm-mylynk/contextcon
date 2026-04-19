"use client";

import { EliteButton } from "@/components/ui/elite-button";
import { EliteCard } from "@/components/ui/elite-card";
import { Search, ArrowRight, TrendingUp, Users, CheckCircle2, Clock } from "lucide-react";
import Link from "next/link";

export default function CommandCenterPage() {
  const recentSuccessfulQueries = [
    {
      title: "Product Director • Sustainable Tech",
      count: 8,
      status: "3 Hired",
      time: "15 days ago",
    },
    {
      title: "Head of Growth • Series B Healthcare",
      count: 12,
      status: "1 Hired",
      time: "2 days ago",
    },
    {
      title: "Legal Counsel • EMEA Compliance",
      count: 5,
      status: "Under Review",
      time: "4 hours ago",
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <div className="flex-1 p-8 lg:p-16 max-w-[1400px] mx-auto w-full space-y-16">
        
        {/* Header Section */}
        <header className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            <p className="metadata-label">System Active • High Fidelity Mode</p>
          </div>
          <div className="max-w-3xl space-y-6">
            <h1 className="editorial-display text-foreground">Command Center</h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Initiate a precision search across the unified talent ecosystem using conversational parameters or structured filters.
            </p>
          </div>
          <div className="flex gap-4 pt-4">
            <Link href="/search">
              <EliteButton className="shadow-lg shadow-primary/20">
                <Search className="mr-2 h-4 w-4" />
                Initiate New Search
                <ArrowRight className="ml-2 h-4 w-4" />
              </EliteButton>
            </Link>
            <Link href="/values">
              <EliteButton variant="ghost">
                <Users className="mr-2 h-4 w-4" />
                Configure Values
              </EliteButton>
            </Link>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Content: Recent Queries */}
          <div className="lg:col-span-2 space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold tracking-tight">Recent Successful Queries</h2>
              <EliteButton variant="link" size="sm" className="font-bold">
                VIEW ARCHIVE
              </EliteButton>
            </div>
            
            <div className="space-y-4">
              {recentSuccessfulQueries.map((query, i) => (
                <EliteCard key={i} className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <h3 className="text-lg font-bold">{query.title}</h3>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1.5 font-medium">
                          <Users className="h-3.5 w-3.5" />
                          {query.count} Matches Found
                        </span>
                        <span className="text-border">•</span>
                        <span className="flex items-center gap-1.5 font-medium text-primary">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {query.status}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground bg-surface-low px-3 py-1.5 rounded-full">
                      <Clock className="h-3 w-3" />
                      {query.time}
                    </div>
                  </div>
                </EliteCard>
              ))}
            </div>
          </div>

          {/* Sidebar Area: Market Insight */}
          <div className="space-y-8">
            <h2 className="text-xl font-bold tracking-tight">Market Analytics</h2>
            
            <EliteCard className="p-8 space-y-6 bg-primary text-white intent-bar-container before:bg-white/40">
              <div className="h-10 w-10 rounded-lg bg-white/20 flex items-center justify-center">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div className="space-y-4">
                <h3 className="text-lg font-bold">Talent Density Report</h3>
                <p className="text-sm leading-relaxed text-white/80 font-medium">
                  CTO compensation in the Nordic region has surged by 18% this quarter. Consider adjusting equity bands for mid-stage startups.
                </p>
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/60">Avg Time to Hire</p>
                    <p className="text-2xl font-bold">24d</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/60">Offer Ratio</p>
                    <p className="text-2xl font-bold">4.2:1</p>
                  </div>
                </div>
              </div>
            </EliteCard>

            <EliteCard className="p-6 bg-surface-low/50 border border-border/5">
              <h3 className="text-sm font-bold mb-3 uppercase tracking-wider text-muted-foreground">System Protocol</h3>
              <p className="text-sm text-foreground/80 font-medium leading-relaxed">
                All data points are distilled through the RecruitElite Intelligence Layer, ensuring 99.4% parity with organizational value sets.
              </p>
            </EliteCard>
          </div>
        </div>

        {/* Footer */}
        <footer className="pt-16 border-t border-border/10 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-xs font-medium text-muted-foreground/60 tracking-wider">
            © 2024 TALENTSCOPE INTELLIGENCE SYSTEMS
          </p>
          <div className="flex gap-8">
            <EliteButton variant="link" size="sm" className="text-xs text-muted-foreground/60 font-bold hover:text-primary">PRIVACY PROTOCOL</EliteButton>
            <EliteButton variant="link" size="sm" className="text-xs text-muted-foreground/60 font-bold hover:text-primary">SYSTEM STATUS</EliteButton>
            <EliteButton variant="link" size="sm" className="text-xs text-muted-foreground/60 font-bold hover:text-primary">V3.4.0-STABLE</EliteButton>
          </div>
        </footer>
      </div>
    </div>
  );
}
