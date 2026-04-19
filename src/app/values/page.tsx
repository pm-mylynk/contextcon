"use client";

import { useState, useEffect } from "react";
import { EliteButton } from "@/components/ui/elite-button";
import { EliteCard } from "@/components/ui/elite-card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Globe, Check, Plus, AlertCircle, Trash2, Building2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const STORAGE_KEY = "contextcon_company_values";

const DEFAULT_VALUES = [
  {
    title: "Innovation First",
    content: "We push boundaries and embrace new technologies to solve complex problems and deliver cutting-edge solutions.",
  },
  {
    title: "User-Centric Design",
    content: "Our users are at the heart of everything we build. We prioritize their needs and feedback in every decision.",
  },
  {
    title: "Integrity & Transparency",
    content: "We believe in honest communication and ethical behavior in all our interactions with colleagues and customers.",
  },
];

export default function ValuesPage() {
  const [url, setUrl] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [values, setValues] = useState<Array<{ title: string; content: string }>>([]);
  const [newValue, setNewValue] = useState({ title: "", content: "" });
  const [error, setError] = useState<string>();
  const { toast } = useToast();

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setValues(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse stored values", e);
        setValues(DEFAULT_VALUES);
      }
    } else {
      setValues(DEFAULT_VALUES);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_VALUES));
    }
  }, []);

  const handleExtractFromUrl = async () => {
    if (!url.trim()) return;

    setIsExtracting(true);
    setError(undefined);

    try {
      const response = await fetch("/api/values/extract", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        throw new Error("Failed to extract values");
      }

      const data = await response.json();

      if (data.values && data.values.length > 0) {
        const newValues = [...values, ...data.values];
        setValues(newValues);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newValues));
        
        toast({
          title: "Extraction Complete",
          description: `Identified ${data.values.length} core cultural dimensions.`,
        });
      } else {
        setError("Extraction algorithm could not identify structured values from the provided endpoint.");
      }
    } catch (err) {
      console.error("Extraction error:", err);
      setError("Connection failure. Please verify the target URL is accessible.");
    } finally {
      setIsExtracting(false);
    }
  };

  const handleAddValue = () => {
    if (newValue.title && newValue.content) {
      const updatedValues = [...values, newValue];
      setValues(updatedValues);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedValues));
      
      setNewValue({ title: "", content: "" });
      toast({
        title: "Dimension Added",
        description: newValue.title,
      });
    }
  };

  const handleRemoveValue = (index: number) => {
    const updatedValues = values.filter((_, i) => i !== index);
    setValues(updatedValues);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedValues));
  };

  const handleSaveValues = async () => {
    setIsSaving(true);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
      toast({
        title: "Protocol Saved",
        description: `Active matrix updated with ${values.length} cultural dimensions.`,
      });
    } catch (err) {
      console.error("Save error:", err);
      toast({
        title: "System Error",
        description: `Matrix synchronization failed: ${err instanceof Error ? err.message : "Unknown error"}`,
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Navigation Header */}
      <div className="flex items-center justify-between px-8 lg:px-16 h-20 border-b border-border/5">
        <div className="flex items-center gap-4">
          <Building2 className="h-5 w-5 text-primary" />
          <h1 className="text-sm uppercase font-bold tracking-widest text-foreground">
            Organizational Values Hub
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-1.5 w-1.5 rounded-full bg-primary" />
          <p className="metadata-label">Matrix Active • {values.length} Dimensions</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-8 lg:p-16">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-16">
          
          {/* Left Column: Input Forms */}
          <div className="lg:col-span-5 space-y-10">
            <header className="space-y-4">
              <h2 className="editorial-headline text-foreground">Define Culture Matrix</h2>
              <p className="text-lg text-muted-foreground">
                These dimensions form the baseline for our AI alignment scoring during candidate discovery.
              </p>
            </header>

            <Tabs defaultValue="extract" className="space-y-8">
              <TabsList className="grid w-full grid-cols-2 bg-surface-low p-1.5 rounded-xl h-auto">
                <TabsTrigger value="extract" className="rounded-lg px-4 py-3 text-sm font-bold tracking-wide data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-primary transition-all">Extract URL</TabsTrigger>
                <TabsTrigger value="manual" className="rounded-lg px-4 py-3 text-sm font-bold tracking-wide data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-primary transition-all">Manual Entry</TabsTrigger>
              </TabsList>

              {/* Extract from URL */}
              <TabsContent value="extract" className="animate-in fade-in slide-in-from-top-2">
                <EliteCard className="p-8 shadow-sm">
                  <div className="space-y-6">
                    <div className="space-y-1">
                      <h3 className="text-lg font-bold text-foreground">Semantic Extraction</h3>
                      <p className="text-sm text-muted-foreground font-medium">Target a public endpoint to automatically parse cultural directives.</p>
                    </div>
                    
                    <div className="space-y-4 pt-2">
                      <Input
                        placeholder="e.g. https://company.com/culture"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        className="h-12 rounded-xl bg-surface-low border-none focus-visible:ring-1 focus-visible:ring-primary/30 font-medium"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleExtractFromUrl();
                        }}
                      />
                      <EliteButton
                        onClick={handleExtractFromUrl}
                        disabled={isExtracting || !url.trim()}
                        className="w-full"
                      >
                        {isExtracting ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Parsing Endpoint...
                          </>
                        ) : (
                          <>
                            <Globe className="mr-2 h-4 w-4" />
                            Execute Extraction
                          </>
                        )}
                      </EliteButton>
                    </div>

                    {error && (
                      <div className="flex items-start gap-3 p-4 rounded-xl bg-destructive/10 text-destructive text-sm font-medium">
                        <AlertCircle className="h-5 w-5 flex-shrink-0" />
                        <p>{error}</p>
                      </div>
                    )}
                  </div>
                </EliteCard>
              </TabsContent>

              {/* Add Manually */}
              <TabsContent value="manual" className="animate-in fade-in slide-in-from-top-2">
                <EliteCard className="p-8 shadow-sm">
                  <div className="space-y-6">
                    <div className="space-y-1">
                      <h3 className="text-lg font-bold text-foreground">Manual Dimension Definition</h3>
                      <p className="text-sm text-muted-foreground font-medium">Directly input a key behavioral or organizational value.</p>
                    </div>

                    <div className="space-y-5 pt-2">
                      <div className="space-y-2">
                        <label className="metadata-label">Dimension Title</label>
                        <Input
                          placeholder="e.g., Radical Transparency"
                          value={newValue.title}
                          onChange={(e) => setNewValue({ ...newValue, title: e.target.value })}
                          className="h-12 rounded-xl bg-surface-low border-none focus-visible:ring-1 focus-visible:ring-primary/30 font-bold"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="metadata-label">Operational Definition</label>
                        <Textarea
                          placeholder="Describe how this manifests in daily execution..."
                          value={newValue.content}
                          onChange={(e) => setNewValue({ ...newValue, content: e.target.value })}
                          className="min-h-[120px] rounded-xl bg-surface-low border-none resize-none focus-visible:ring-1 focus-visible:ring-primary/30 font-medium"
                        />
                      </div>
                      <EliteButton 
                        variant="secondary"
                        onClick={handleAddValue} 
                        disabled={!newValue.title || !newValue.content}
                        className="w-full"
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Append to Matrix
                      </EliteButton>
                    </div>
                  </div>
                </EliteCard>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Column: Value List */}
          <div className="lg:col-span-7 space-y-8">
            <div className="flex items-center justify-between pb-4 border-b border-border/10">
              <h3 className="text-2xl font-bold text-foreground tracking-tight">Active Matrix ({values.length})</h3>
              <EliteButton 
                onClick={handleSaveValues}
                disabled={isSaving}
                size="sm"
              >
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Check className="h-4 w-4 mr-2" />
                )}
                Synchronize Values
              </EliteButton>
            </div>
            
            <div className="grid gap-4">
              {values.map((value, index) => (
                <div key={index} className="group relative bg-surface-low rounded-2xl p-6 transition-all hover:bg-white hover:shadow-lg hover:shadow-primary/5 border border-transparent hover:border-border/10">
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary/20 rounded-l-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2">
                      <h4 className="text-lg font-bold text-foreground tracking-tight">{value.title}</h4>
                      <p className="text-foreground/70 font-medium leading-relaxed">{value.content}</p>
                    </div>
                    <EliteButton
                      variant="ghost"
                      size="icon"
                      className="flex-shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      onClick={() => handleRemoveValue(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </EliteButton>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
