"use client";

import { EliteCard } from "@/components/ui/elite-card";
import { EliteButton } from "@/components/ui/elite-button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Mail, 
  Phone, 
  Link2 as Linkedin, 
  MapPin, 
  Building, 
  ChevronDown, 
  ChevronUp, 
  Sparkles,
  ArrowUpRight
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  ResponsiveContainer 
} from "recharts";

export interface Candidate {
  id: string;
  name?: string;
  currentTitle?: string;
  currentCompany?: string;
  location?: string;
  email?: string;
  phone?: string;
  linkedin?: string;
  skills?: string[];
  experience?: Array<{ title: string; company: string; description?: string }>;
  education?: Array<{ school: string; degree: string; field?: string }>;
  valueScore?: number;
  valueReasoning?: string;
  valueBreakdown?: Record<string, number>;
  rank?: number;
}

interface CandidateCardProps {
  candidate: Candidate;
}

export function CandidateCard({ candidate }: CandidateCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const score = candidate.valueScore || 0;
  const scorePercentage = Math.round(score * 100);
  const initials = (candidate.name || "??")
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .substring(0, 2) || "??";

  const radarData = candidate.valueBreakdown 
    ? Object.entries(candidate.valueBreakdown).map(([key, value]) => ({
        subject: key,
        score: Math.round(value * 100),
        fullMark: 100,
      }))
    : [];

  return (
    <EliteCard className="overflow-hidden shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all">
      <div className="p-8 space-y-8">
        {/* Header: Name and Score */}
        <div className="flex flex-col md:flex-row justify-between items-start gap-6">
          <div className="flex items-start gap-6">
            <div className="relative">
              <Avatar className="h-20 w-20 ring-4 ring-surface-low shadow-inner">
                <AvatarFallback className="bg-surface-low text-primary text-2xl font-bold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              {candidate.rank && (
                <div className="absolute -top-2 -left-2 bg-primary text-white text-[10px] font-bold px-2 py-1 rounded-md shadow-md">
                  RANK {candidate.rank}
                </div>
              )}
            </div>
            <div className="space-y-2">
              <div className="space-y-1">
                <h3 className="editorial-headline text-2xl text-foreground">{candidate.name || "Unknown Candidate"}</h3>
                <p className="text-lg font-medium text-primary leading-tight">
                  {candidate.currentTitle || "N/A"}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground font-medium">
                {candidate.currentCompany && (
                  <span className="flex items-center gap-1.5">
                    <Building className="h-4 w-4" />
                    {candidate.currentCompany}
                  </span>
                )}
                {candidate.location && (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" />
                    {candidate.location}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            <div className="relative flex items-center justify-center h-20 w-20">
              <svg className="h-20 w-20 -rotate-90">
                <circle
                  cx="40"
                  cy="40"
                  r="36"
                  fill="transparent"
                  stroke="currentColor"
                  strokeWidth="4"
                  className="text-surface-high"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="36"
                  fill="transparent"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeDasharray={226}
                  strokeDashoffset={226 - (226 * scorePercentage) / 100}
                  className="text-primary transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-xl font-bold text-foreground leading-none">{scorePercentage}%</span>
                <span className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground mt-0.5">Match</span>
              </div>
            </div>
            <div className="metadata-label text-primary font-bold">
              {score >= 0.8 ? "EXCELLENT FIT" : score >= 0.6 ? "STRONG FIT" : "POTENTIAL FIT"}
            </div>
          </div>
        </div>

        {/* AI Insight Section */}
        {isExpanded && candidate.valueBreakdown && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-surface-low rounded-xl p-6 border border-border/5">
                <div className="h-[250px] w-full flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                            <PolarGrid stroke="#e2e8f0" />
                            <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }} />
                            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                            <Radar name={candidate.name} dataKey="score" stroke="#375df1" fill="#375df1" fillOpacity={0.2} />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
                <div className="flex flex-col justify-center space-y-4">
                  <div className="flex gap-4 items-start">
                    <div className="p-2 rounded-lg bg-white shadow-sm flex-shrink-0">
                      <Sparkles className="h-4 w-4 text-primary" />
                    </div>
                    <div className="space-y-1.5">
                      <p className="metadata-label">AI Alignment Analysis</p>
                      <p className="text-sm text-foreground/80 font-medium leading-relaxed italic">
                        "{candidate.valueReasoning}"
                      </p>
                    </div>
                  </div>
                </div>
            </div>
        )}

        {!isExpanded && candidate.valueReasoning && (
          <div className="bg-surface-low rounded-xl p-6 flex gap-4 items-start border border-border/5">
            <div className="p-2 rounded-lg bg-white shadow-sm flex-shrink-0">
              <Sparkles className="h-4 w-4 text-primary" />
            </div>
            <div className="space-y-1.5">
              <p className="metadata-label">AI Alignment Analysis</p>
              <p className="text-sm text-foreground/80 font-medium leading-relaxed italic line-clamp-2">
                "{candidate.valueReasoning}"
              </p>
            </div>
          </div>
        )}

        {/* Key Skills */}
        {candidate.skills && candidate.skills.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {candidate.skills.slice(0, 8).map((skill, i) => (
              <span key={i} className="px-3 py-1.5 rounded-full bg-white border border-border/10 text-xs font-bold text-foreground/70 uppercase tracking-wider">
                {skill}
              </span>
            ))}
            {candidate.skills.length > 8 && (
              <span className="px-3 py-1.5 rounded-full bg-surface-low text-xs font-bold text-muted-foreground uppercase tracking-wider">
                +{candidate.skills.length - 8} MORE
              </span>
            )}
          </div>
        )}

        {/* Expandable Content */}
        {isExpanded && (
          <div className="pt-8 border-t border-border/10 space-y-10 animate-in fade-in slide-in-from-top-4 duration-300">
            {/* Contact Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {candidate.email && (
                <EliteButton variant="ghost" asChild className="justify-start gap-3">
                  <a href={`mailto:${candidate.email}`}>
                    <Mail className="h-4 w-4" />
                    <span>Send Message</span>
                  </a>
                </EliteButton>
              )}
              {candidate.linkedin && (
                <EliteButton variant="ghost" asChild className="justify-start gap-3">
                  <a href={candidate.linkedin} target="_blank" rel="noopener noreferrer">
                    <Linkedin className="h-4 w-4" />
                    <span>View Profile</span>
                    <ArrowUpRight className="h-3 w-3 ml-auto opacity-50" />
                  </a>
                </EliteButton>
              )}
              {candidate.phone && (
                <EliteButton variant="ghost" asChild className="justify-start gap-3">
                  <a href={`tel:${candidate.phone}`}>
                    <Phone className="h-4 w-4" />
                    <span>Direct Call</span>
                  </a>
                </EliteButton>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Experience */}
              {candidate.experience && candidate.experience.length > 0 && (
                <div className="space-y-6">
                  <h4 className="metadata-label">Career Progression</h4>
                  <div className="space-y-6 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-border/20">
                    {candidate.experience.map((exp, i) => (
                      <div key={i} className="relative pl-8 space-y-1">
                        <div className="absolute left-0 top-1.5 w-6 h-6 rounded-full bg-white border border-border/10 flex items-center justify-center">
                          <div className="w-2 h-2 rounded-full bg-primary/40" />
                        </div>
                        <p className="font-bold text-foreground leading-tight">{exp.title}</p>
                        <p className="text-sm font-medium text-muted-foreground">{exp.company}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Education */}
              {candidate.education && candidate.education.length > 0 && (
                <div className="space-y-6">
                  <h4 className="metadata-label">Academic Foundations</h4>
                  <div className="space-y-6">
                    {candidate.education.map((edu, i) => (
                      <div key={i} className="space-y-1">
                        <p className="font-bold text-foreground leading-tight">{edu.degree}</p>
                        <p className="text-sm font-medium text-muted-foreground">{edu.school}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer Toggle */}
        <EliteButton 
          variant="secondary" 
          className="w-full h-10 rounded-xl"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          {isExpanded ? (
            <>Hide Detailed Specifications <ChevronUp className="ml-2 h-4 w-4" /></>
          ) : (
            <>Analyze Full Data Profile <ChevronDown className="ml-2 h-4 w-4" /></>
          )}
        </EliteButton>
      </div>
    </EliteCard>
  );
}

