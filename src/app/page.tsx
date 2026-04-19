"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CandidateList } from "@/components/candidate-list";
import { Send, Sparkles, ArrowLeft } from "lucide-react";
import type { Candidate } from "@/components/candidate-card";

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [total, setTotal] = useState<number>();
  const [explanation, setExplanation] = useState<string>();
  const [hasSearched, setHasSearched] = useState(false);

  const suggestions = [
    "Senior engineers with React experience in San Francisco",
    "Product managers who value innovation and user-centric design",
    "Designers with experience in fintech companies",
    "Full-stack developers with Python and TypeScript skills",
  ];

  const handleSearch = async () => {
    if (!query.trim()) return;

    setIsLoading(true);
    setHasSearched(true);
    setCandidates([]);
    setExplanation(undefined);

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query }),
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

  const handleNewSearch = () => {
    setQuery("");
    setCandidates([]);
    setHasSearched(false);
    setExplanation(undefined);
    setTotal(undefined);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="flex h-16 items-center px-8">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <h1 className="text-xl font-semibold">
              {hasSearched ? "Search Results" : "New Search"}
            </h1>
          </div>
          {hasSearched && (
            <Button variant="ghost" size="sm" onClick={handleNewSearch} className="ml-auto">
              <ArrowLeft className="mr-2 h-4 w-4" />
              New Search
            </Button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-8">
        {!hasSearched ? (
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold mb-2">Find Your Perfect Candidate</h2>
              <p className="text-muted-foreground">
                Describe your ideal candidate in natural language. AI will match them to your company values.
              </p>
            </div>

            {/* Suggestions */}
            <div className="mb-6">
              <p className="text-sm text-muted-foreground mb-3">Try these examples:</p>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((suggestion, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="cursor-pointer hover:bg-accent transition-colors px-3 py-1"
                    onClick={() => setQuery(suggestion)}
                  >
                    {suggestion}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Chat Input */}
            <Card>
              <CardHeader>
                <CardTitle>Describe Your Ideal Candidate</CardTitle>
                <CardDescription>
                  Include skills, experience, location, and any cultural values you're looking for
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Textarea
                    placeholder="e.g., I'm looking for senior software engineers with 5+ years of experience in React and Node.js. They should be located in San Francisco or open to remote work. I value candidates who prioritize work-life balance and continuous learning..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="min-h-32 resize-none"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSearch();
                      }
                    }}
                  />
                  <div className="flex justify-end">
                    <Button
                      onClick={handleSearch}
                      disabled={!query.trim() || isLoading}
                      size="lg"
                    >
                      {isLoading ? (
                        <>Searching...</>
                      ) : (
                        <>
                          <Send className="mr-2 h-4 w-4" />
                          Search Candidates
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto">
            {/* Search Explanation */}
            {explanation && (
              <Card className="mb-6">
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">Searching for:</span> {explanation}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Results */}
            <CandidateList
              candidates={candidates}
              isLoading={isLoading}
              total={total}
            />
          </div>
        )}
      </div>
    </div>
  );
}
