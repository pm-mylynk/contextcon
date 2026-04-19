"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Globe, FileText, Check, Plus, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function ValuesPage() {
  const [url, setUrl] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [values, setValues] = useState<Array<{ title: string; content: string }>>([]);
  const [newValue, setNewValue] = useState({ title: "", content: "" });
  const [error, setError] = useState<string>();
  const { toast } = useToast();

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
        setValues(data.values);
        toast({
          title: "Success",
          description: `Extracted ${data.values.length} company values`,
        });
      } else {
        setError("Could not extract values from this URL. Try adding them manually.");
      }
    } catch (err) {
      console.error("Extraction error:", err);
      setError("Failed to extract values. Please check the URL and try again.");
    } finally {
      setIsExtracting(false);
    }
  };

  const handleAddValue = () => {
    if (newValue.title && newValue.content) {
      setValues([...values, newValue]);
      setNewValue({ title: "", content: "" });
      toast({
        title: "Value Added",
        description: newValue.title,
      });
    }
  };

  const handleRemoveValue = (index: number) => {
    setValues(values.filter((_, i) => i !== index));
  };

  const handleSaveValues = async () => {
    setIsSaving(true);

    try {
      const response = await fetch("/api/values", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ values }),
      });

      if (!response.ok) {
        throw new Error("Failed to save values");
      }

      toast({
        title: "Values Saved",
        description: `Saved ${values.length} company values`,
      });
    } catch (err) {
      console.error("Save error:", err);
      toast({
        title: "Error",
        description: "Failed to save values",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="flex h-16 items-center px-8">
          <div className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-primary" />
            <h1 className="text-xl font-semibold">Company Values</h1>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-2">Define Your Company Values</h2>
            <p className="text-muted-foreground">
              Extract values from your company website or add them manually. These will be used to match candidates who align with your culture.
            </p>
          </div>

          <Tabs defaultValue="extract" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="extract">Extract from URL</TabsTrigger>
              <TabsTrigger value="manual">Add Manually</TabsTrigger>
            </TabsList>

            {/* Extract from URL */}
            <TabsContent value="extract" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Extract from Website</CardTitle>
                  <CardDescription>
                    Paste a link to your company's values page, about page, or careers page
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <Input
                        placeholder="https://yourcompany.com/values"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleExtractFromUrl();
                        }}
                      />
                      <Button
                        onClick={handleExtractFromUrl}
                        disabled={isExtracting || !url.trim()}
                      >
                        {isExtracting ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Extracting
                          </>
                        ) : (
                          <>
                            <Globe className="mr-2 h-4 w-4" />
                            Extract
                          </>
                        )}
                      </Button>
                    </div>

                    {error && (
                      <div className="flex items-start gap-2 p-3 rounded-md bg-destructive/10 text-destructive text-sm">
                        <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                        <p>{error}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Add Manually */}
            <TabsContent value="manual" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Add Value Manually</CardTitle>
                  <CardDescription>
                    Add your company values one at a time
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    placeholder="Value title (e.g., Innovation)"
                    value={newValue.title}
                    onChange={(e) => setNewValue({ ...newValue, title: e.target.value })}
                  />
                  <Textarea
                    placeholder="Describe what this value means to your company..."
                    value={newValue.content}
                    onChange={(e) => setNewValue({ ...newValue, content: e.target.value })}
                    className="min-h-24"
                  />
                  <Button onClick={handleAddValue} disabled={!newValue.title || !newValue.content}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Value
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Display Extracted/Added Values */}
          {values.length > 0 && (
            <div className="mt-8 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">Your Company Values ({values.length})</h3>
                <Button onClick={handleSaveValues} disabled={isSaving}>
                  {isSaving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving
                    </>
                  ) : (
                    <>
                      <Check className="mr-2 h-4 w-4" />
                      Save Values
                    </>
                  )}
                </Button>
              </div>
              <div className="grid gap-4">
                {values.map((value, index) => (
                  <Card key={index}>
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-lg">{value.title}</CardTitle>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveValue(index)}
                        >
                          Remove
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{value.content}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
