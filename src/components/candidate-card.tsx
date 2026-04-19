"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Mail, Phone, Link2 as Linkedin, ExternalLink, MapPin, Building } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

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
  rank?: number;
}

interface CandidateCardProps {
  candidate: Candidate;
}

export function CandidateCard({ candidate }: CandidateCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const score = candidate.valueScore || 0;
  const scorePercentage = Math.round(score * 100);
  const initials = candidate.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .substring(0, 2) || "??";

  const getScoreColor = (score: number) => {
    if (score >= 0.8) return "text-green-600";
    if (score >= 0.6) return "text-yellow-600";
    return "text-orange-600";
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 0.8) return "bg-green-100 dark:bg-green-900/20";
    if (score >= 0.6) return "bg-yellow-100 dark:bg-yellow-900/20";
    return "bg-orange-100 dark:bg-orange-900/20";
  };

  return (
    <Card className={cn(
      "transition-all hover:shadow-lg",
      score >= 0.8 && "border-green-200 dark:border-green-800"
    )}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="h-14 w-14">
              <AvatarFallback className="text-lg font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2">
                <CardTitle className="text-xl">{candidate.name || "Unknown"}</CardTitle>
                {candidate.rank && candidate.rank <= 5 && (
                  <Badge variant="secondary" className="text-xs">
                    #{candidate.rank}
                  </Badge>
                )}
              </div>
              <CardDescription className="flex items-center gap-2 mt-1">
                <span>{candidate.currentTitle || "N/A"}</span>
                {candidate.currentCompany && (
                  <>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Building className="h-3 w-3" />
                      {candidate.currentCompany}
                    </span>
                  </>
                )}
              </CardDescription>
            </div>
          </div>

          {/* Value Score Badge */}
          <div className={cn(
            "flex flex-col items-end gap-1",
            getScoreBgColor(score)
          )}>
            <div className="flex items-center gap-1">
              <span className="text-2xl font-bold">{scorePercentage}%</span>
              <span className="text-xs text-muted-foreground">match</span>
            </div>
            <span className={cn("text-xs font-medium", getScoreColor(score))}>
              {score >= 0.8 ? "Excellent Fit" : score >= 0.6 ? "Good Fit" : "Potential Fit"}
            </span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Location */}
        {candidate.location && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            {candidate.location}
          </div>
        )}

        {/* Skills */}
        {candidate.skills && candidate.skills.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Key Skills</h4>
            <div className="flex flex-wrap gap-1">
              {candidate.skills.slice(0, isExpanded ? undefined : 5).map((skill, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {skill}
                </Badge>
              ))}
              {!isExpanded && candidate.skills.length > 5 && (
                <Badge variant="outline" className="text-xs">
                  +{candidate.skills.length - 5} more
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* AI Reasoning */}
        {candidate.valueReasoning && (
          <div className="rounded-md bg-muted p-3">
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">Why this match:</span> {candidate.valueReasoning}
            </p>
          </div>
        )}

        {/* Expandable Details */}
        {isExpanded && (
          <div className="space-y-4 pt-4">
            <Separator />

            {/* Contact Actions */}
            <div className="flex flex-wrap gap-2">
              {candidate.email && (
                <Button variant="outline" size="sm" asChild>
                  <a href={`mailto:${candidate.email}`}>
                    <Mail className="mr-2 h-4 w-4" />
                    Email
                  </a>
                </Button>
              )}
              {candidate.phone && (
                <Button variant="outline" size="sm" asChild>
                  <a href={`tel:${candidate.phone}`}>
                    <Phone className="mr-2 h-4 w-4" />
                    Call
                  </a>
                </Button>
              )}
              {candidate.linkedin && (
                <Button variant="outline" size="sm" asChild>
                  <a href={candidate.linkedin} target="_blank" rel="noopener noreferrer">
                    <Linkedin className="mr-2 h-4 w-4" />
                    LinkedIn
                  </a>
                </Button>
              )}
            </div>

            {/* Experience */}
            {candidate.experience && candidate.experience.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Experience</h4>
                <div className="space-y-2">
                  {candidate.experience.map((exp, index) => (
                    <div key={index} className="text-sm">
                      <div className="font-medium">{exp.title}</div>
                      <div className="text-muted-foreground">{exp.company}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Education */}
            {candidate.education && candidate.education.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Education</h4>
                <div className="space-y-2">
                  {candidate.education.map((edu, index) => (
                    <div key={index} className="text-sm">
                      <div className="font-medium">{edu.degree}</div>
                      <div className="text-muted-foreground">{edu.school}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Expand/Collapse Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full"
        >
          {isExpanded ? "Show Less" : "Show More Details"}
          <ExternalLink className="ml-2 h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  );
}
