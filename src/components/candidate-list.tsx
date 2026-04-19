"use client";

import { CandidateCard, Candidate } from "./candidate-card";
import { EliteCard } from "@/components/ui/elite-card";
import { EliteButton } from "@/components/ui/elite-button";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, SearchX } from "lucide-react";

interface CandidateListProps {
  candidates: Candidate[];
  isLoading?: boolean;
  total?: number;
}

export function CandidateList({ candidates, isLoading, total }: CandidateListProps) {
  if (isLoading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <EliteCard key={i} className="p-8">
            <div className="flex items-start gap-6">
              <Skeleton className="h-20 w-20 rounded-full bg-surface-high/50" />
              <div className="flex-1 space-y-4">
                <div className="space-y-2">
                  <Skeleton className="h-8 w-64 bg-surface-high/50" />
                  <Skeleton className="h-5 w-48 bg-surface-high/50" />
                </div>
                <div className="flex gap-3">
                  <Skeleton className="h-6 w-24 rounded-full bg-surface-high/50" />
                  <Skeleton className="h-6 w-32 rounded-full bg-surface-high/50" />
                </div>
                <Skeleton className="h-24 w-full rounded-xl bg-surface-high/50 mt-6" />
              </div>
            </div>
          </EliteCard>
        ))}
      </div>
    );
  }

  if (candidates.length === 0) {
    return (
      <EliteCard className="flex flex-col items-center justify-center py-24 text-center border-dashed border-2 border-border/20 bg-transparent shadow-none">
        <div className="h-20 w-20 rounded-full bg-surface-low flex items-center justify-center mb-6">
          <SearchX className="h-10 w-10 text-muted-foreground/50" />
        </div>
        <h3 className="editorial-headline text-foreground mb-3">No Talent Profiles Found</h3>
        <p className="text-lg text-muted-foreground max-w-md mx-auto mb-8">
          The current parameters did not yield candidates that meet both the technical threshold and your organizational value set.
        </p>
        <EliteButton variant="secondary" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          Adjust Discovery Parameters
        </EliteButton>
      </EliteCard>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-6">
        {candidates.map((candidate) => (
          <CandidateCard key={candidate.id} candidate={candidate} />
        ))}
      </div>

      {total && total > candidates.length && (
        <div className="text-center py-8">
          <p className="metadata-label">
            Limiting View to Top {candidates.length} Matches • {total - candidates.length} Below Threshold
          </p>
        </div>
      )}
    </div>
  );
}
