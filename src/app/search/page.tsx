"use client";

import { useState } from "react";
import { EliteButton } from "@/components/ui/elite-button";
import { EliteCard } from "@/components/ui/elite-card";
import { Textarea } from "@/components/ui/textarea";
import { CandidateList } from "@/components/candidate-list";
import { Send, ArrowLeft, Sparkles, Search, Compass, Zap, Building } from "lucide-react";
import type { Candidate } from "@/components/candidate-card";
import { cn } from "@/lib/utils";

export default function DiscoveryPage() {
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [total, setTotal] = useState<number>();
  const [explanation, setExplanation] = useState<string>();
  const [hasSearched, setHasSearched] = useState(false);

  const suggestionPills = [
    { text: "Senior engineers • SF • React", icon: Zap },
    { text: "Product Managers • Innovation", icon: Compass },
    { text: "Fintech Designers • Figma", icon: Building },
  ];

  const handleSearch = async () => {
    if (!query.trim()) return;

    setIsLoading(true);
    setHasSearched(true);
    setCandidates([]);
    setExplanation(undefined);

    try {
      const storedValues = localStorage.getItem("contextcon_company_values");
      const companyValues = storedValues ? JSON.parse(storedValues) : [];

      const response = await fetch("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          query,
          companyValues
        }),
      });

      if (!response.ok) {
        throw new Error("Search failed");
      }

      const data = await response.json();
      setCandidates(data.candidates || []);
      setTotal(data.total);
      setExplanation(data.explanation);
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const resetSearch = () => {
    setQuery("");
    setCandidates([]);
    setHasSearched(false);
    setExplanation(undefined);
    setTotal(undefined);
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Navigation Header */}
      <div className="flex items-center justify-between px-8 lg:px-16 h-20 border-b border-border/5">
        <div className="flex items-center gap-4">
          {hasSearched ? (
            <EliteButton variant="ghost" size="sm" onClick={resetSearch} className="h-8 w-8 p-0 rounded-full">
              <ArrowLeft className="h-4 w-4" />
            </EliteButton>
          ) : (
            <Search className="h-5 w-5 text-primary" />
          )}
          <h1 className="text-sm uppercase font-bold tracking-widest text-foreground">
            {hasSearched ? "Search Analysis" : "Candidate Discovery"}
          </h1>
        </div>
        {!hasSearched && (
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
            <p className="metadata-label">Crust Data Unified Feed • LIVE</p>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-8 lg:p-16">
        {!hasSearched ? (
          <div className="max-w-4xl mx-auto space-y-12">
            <header className="space-y-4">
              <h2 className="editorial-headline text-foreground">Initiate Precision Search</h2>
              <p className="text-lg text-muted-foreground max-w-2xl">
                Describe the specific persona, technical depth, and cultural alignment you require. Our intelligence layer will distill these into structured Crust Data parameters.
              </p>
            </header>

            <div className="space-y-8">
              {/* Search Initiation Card */}
              <EliteCard className="p-8 space-y-6 shadow-xl shadow-primary/5">
                <Textarea
                  placeholder="e.g. Find senior backend engineers with experience scaling distributed systems. Must be experts in Go/Rust and value autonomy and remote-first collaboration..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="editorial-body min-h-[160px] resize-none border-none p-0 focus-visible:ring-0 text-xl bg-transparent placeholder:text-muted-foreground/30"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSearch();
                    }
                  }}
                />
                <div className="flex items-center justify-between pt-6 border-t border-border/5">
                  <div className="flex gap-2">
                    {suggestionPills.map((pill, i) => (
                      <button
                        key={i}
                        onClick={() => setQuery(pill.text)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-low text-[10px] font-bold uppercase tracking-wider text-muted-foreground hover:bg-primary/5 hover:text-primary transition-colors"
                      >
                        <pill.icon className="h-3 w-3" />
                        {pill.text}
                      </button>
                    ))}
                  </div>
                  <EliteButton
                    onClick={handleSearch}
                    disabled={!query.trim() || isLoading}
                    className="gap-2"
                  >
                    {isLoading ? "Analyzing Feed..." : "Search Feed"}
                    <Send className={cn("h-4 w-4", isLoading && "animate-pulse")} />
                  </EliteButton>
                </div>
              </EliteCard>

              {/* Status Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <EliteCard className="p-6 bg-surface-low/30 border border-border/5 flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-white shadow-sm">
                    <Sparkles className="h-5 w-5 text-primary" />
                  </div>
                  <div className="space-y-1">
                    <p className="metadata-label">AI Logic</p>
                    <p className="text-sm text-foreground/80 font-medium leading-relaxed">
                      Matches are scored against your organization's specific value set to ensure cultural resonance beyond technical skills.
                    </p>
                  </div>
                </EliteCard>
                <EliteCard className="p-6 bg-surface-low/30 border border-border/5 flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-white shadow-sm">
                    <Zap className="h-5 w-5 text-primary" />
                  </div>
                  <div className="space-y-1">
                    <p className="metadata-label">Real-time Data</p>
                    <p className="text-sm text-foreground/80 font-medium leading-relaxed">
                      Sourcing directly from 450M+ Crust Data profiles with live enrichment of contact and career history.
                    </p>
                  </div>
                </EliteCard>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-5xl mx-auto space-y-12">
            {/* Header / Stats */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-border/10">
              <div className="space-y-4">
                <h2 className="editorial-headline text-foreground">Discovery Analysis</h2>
                {explanation && (
                  <div className="flex items-center gap-3 px-4 py-2 bg-surface-low rounded-lg inline-flex">
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Protocol:</p>
                    <p className="text-sm font-semibold text-foreground">{explanation}</p>
                  </div>
                )}
              </div>
              <div className="flex gap-4">
                <div className="text-right">
                  <p className="metadata-label mb-1">Ranked Results</p>
                  <p className="text-3xl font-bold text-foreground">{total || candidates.length}</p>
                </div>
              </div>
            </div>

            {/* Results Grid */}
            <div className="relative">
              {isLoading && (
                <div className="absolute inset-0 bg-background/50 backdrop-blur-sm z-10 flex items-center justify-center">
                  <div className="flex flex-col items-center gap-4">
                    <div className="h-12 w-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                    <p className="metadata-label animate-pulse">Enriching Profiles...</p>
                  </div>
                </div>
              )}
              <CandidateList
                candidates={candidates}
                isLoading={isLoading}
                total={total}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

