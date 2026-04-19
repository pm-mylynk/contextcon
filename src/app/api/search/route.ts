import { NextRequest, NextResponse } from "next/server";
import { crustData, CrustPerson } from "@/lib/crust-data";
import { chatToFilters, scoreCandidateAgainstValues } from "@/lib/openai";
import { prisma } from "@/lib/prisma";

interface SearchRequest {
  query: string;
  userId?: string;
}

interface CandidateWithScore extends CrustPerson {
  valueScore?: number;
  valueReasoning?: string;
  rank?: number;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, userId }: SearchRequest = body;

    if (!query || typeof query !== "string") {
      return NextResponse.json(
        { error: "Query is required" },
        { status: 400 }
      );
    }

    // Step 1: Convert chat query to filters
    const { filters, explanation } = await chatToFilters(query);

    // Step 2: Search candidates using Crust Data
    const searchResults = await crustData.searchPeople(filters, 50);

    if (!searchResults.data || searchResults.data.length === 0) {
      return NextResponse.json({
        candidates: [],
        message: "No candidates found matching your criteria",
      });
    }

    // Step 3: Get company values for scoring (if user provided)
    let companyValues: Array<{ title: string; content: string }> = [];
    if (userId) {
      const storedValues = await prisma.companyValue.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
      });
      companyValues = storedValues.map((v) => ({
        title: v.title,
        content: v.content,
      }));
    }

    // Step 4: Enrich all candidates
    const personIds = searchResults.data
      .map((p) => p.id)
      .filter((id): id is string => !!id);

    const enrichedResults = await crustData.enrichBatch(personIds);

    // Step 5: Score candidates against values and rank
    const candidatesWithScores: CandidateWithScore[] = [];

    for (let i = 0; i < enrichedResults.length; i++) {
      const result = enrichedResults[i];
      if (result.status === "fulfilled" && result.value) {
        const enriched = result.value;

        // Score if we have company values
        if (companyValues.length > 0) {
          try {
            const scoreResult = await scoreCandidateAgainstValues(companyValues, {
              name: enriched.name?.full_name || `${enriched.name?.first_name || ""} ${enriched.name?.last_name || ""}`.trim(),
              bio: enriched.bio,
              currentTitle: enriched.current_title,
              currentCompany: enriched.current_company,
              experience: enriched.experience,
              education: enriched.education,
              skills: enriched.skills,
            });

            candidatesWithScores.push({
              ...enriched,
              valueScore: scoreResult.score,
              valueReasoning: scoreResult.reasoning,
            });
          } catch (scoreError) {
            console.error("Error scoring candidate:", scoreError);
            candidatesWithScores.push({ ...enriched, valueScore: 0 });
          }
        } else {
          candidatesWithScores.push({ ...enriched, valueScore: 0 });
        }
      }
    }

    // Step 6: Sort by value score (descending) and assign ranks
    candidatesWithScores.sort((a, b) => (b.valueScore || 0) - (a.valueScore || 0));

    candidatesWithScores.forEach((candidate, index) => {
      candidate.rank = index + 1;
    });

    // Step 7: Save search and candidates to database
    let searchId: string | undefined;
    if (userId) {
      const search = await prisma.search.create({
        data: {
          userId,
          chatQuery: query,
          filters,
          status: "completed",
        },
      });
      searchId = search.id;

      // Save top 50 candidates
      for (const candidate of candidatesWithScores) {
        await prisma.candidate.create({
          data: {
            searchId: searchId,
            crustPersonId: candidate.id,
            name: candidate.name?.full_name || `${candidate.name?.first_name || ""} ${candidate.name?.last_name || ""}`.trim(),
            email: candidate.email?.[0],
            phone: candidate.phone?.[0],
            currentTitle: candidate.current_title,
            currentCompany: candidate.current_company,
            location: candidate.location
              ? `${candidate.location.city || ""}, ${candidate.location.country || ""}`.trim()
              : undefined,
            linkedinUrl: candidate.linkedin,
            experience: candidate.experience,
            education: candidate.education,
            skills: candidate.skills || [],
            enrichedData: candidate,
            valueScore: candidate.valueScore,
            valueReasoning: candidate.valueReasoning,
            rank: candidate.rank,
          },
        });
      }
    }

    // Step 8: Return top 5 candidates
    const top5 = candidatesWithScores.slice(0, 5);

    return NextResponse.json({
      candidates: top5,
      total: candidatesWithScores.length,
      explanation,
      searchId,
    });
  } catch (error) {
    console.error("Error in /api/search:", error);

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
