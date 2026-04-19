import { NextRequest, NextResponse } from "next/server";
import { crustData } from "@/lib/crust-data";
import { extractValuesFromContent } from "@/lib/openai";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url, content } = body;

    let textContent = content;

    // If URL is provided, fetch content using Crust Data
    if (url && !content) {
      try {
        const fetchedData = await crustData.fetchCompanyInfo(url);
        textContent = fetchedData.content || "";
      } catch (error) {
        console.error("Error fetching URL:", error);
        return NextResponse.json(
          { error: "Failed to fetch content from URL" },
          { status: 400 }
        );
      }
    }

    if (!textContent || typeof textContent !== "string") {
      return NextResponse.json(
        { error: "Content is required" },
        { status: 400 }
      );
    }

    // Limit content length to avoid excessive token usage
    const maxLength = 15000; // characters
    const trimmedContent = textContent.length > maxLength
      ? textContent.substring(0, maxLength)
      : textContent;

    // Extract values using GPT-4
    const values = await extractValuesFromContent(trimmedContent);

    return NextResponse.json({
      values,
      source: url ? "website" : "document",
      sourceUrl: url || null,
    });
  } catch (error) {
    console.error("Error in /api/values/extract:", error);

    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
