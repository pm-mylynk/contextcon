import { NextRequest, NextResponse } from "next/server";
import { crustData, CrustPerson } from "@/lib/crust-data";
import { chatToFilters, scoreCandidateAgainstValues } from "@/lib/openai";

interface SearchRequest {
  query: string;
  userId?: string;
  companyValues?: Array<{ title: string; content: string }>;
}

interface CandidateWithScore extends CrustPerson {
  valueScore?: number;
  valueReasoning?: string;
  rank?: number;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, companyValues: providedValues }: SearchRequest = body;

    if (!query || typeof query !== "string") {
      return NextResponse.json(
        { error: "Query is required" },
        { status: 400 }
      );
    }

    // Step 1: Convert chat query to filters
    const { filters, explanation } = await chatToFilters(query);
    console.log("Generated Filters:", JSON.stringify(filters, null, 2));

    // Step 2: Search candidates using Crust Data
    const searchResults = await crustData.searchPeople(filters, 50);
    console.log(`Found ${searchResults.data?.length || 0} candidates`);

    if (!searchResults.data || searchResults.data.length === 0) {
      return NextResponse.json({
        candidates: [],
        message: "No candidates found matching your criteria",
      });
    }

    // Step 4: Get company values for scoring
    const companyValues = providedValues || [];

    // Step 5: Score and Map candidates directly from search results
    const BATCH_SIZE = 10;
    const candidatesWithScores: CandidateWithScore[] = [];

    for (let i = 0; i < searchResults.data.length; i += BATCH_SIZE) {
      const batch = searchResults.data.slice(i, i + BATCH_SIZE);
      const batchPromises = batch.map(async (enriched) => {
        try {
          const currentPos = enriched.experience?.employment_details?.current?.[0];
          
          // Score logic
          let scoreResult = { score: 0, reasoning: "No values provided for scoring" };
          if (companyValues.length > 0 && (enriched.basic_profile || enriched.experience)) {
            scoreResult = await scoreCandidateAgainstValues(companyValues, {
              name: enriched.basic_profile?.name || "Unknown",
              currentTitle: currentPos?.title || enriched.basic_profile?.headline || "",
              currentCompany: currentPos?.company_name || "",
              skills: enriched.skills?.professional_network_skills || [],
              experience: [
                ...(Array.isArray(enriched.experience?.employment_details?.current) 
                  ? enriched.experience.employment_details.current 
                  : []).map((e: any) => ({ title: e.title, company: e.company_name, description: e.description })),
                ...(Array.isArray(enriched.experience?.employment_details?.past) 
                  ? enriched.experience.employment_details.past 
                  : []).map((e: any) => ({ title: e.title, company: e.company_name, description: e.description }))
              ],
              education: (Array.isArray(enriched.education?.schools) 
                ? enriched.education.schools 
                : []).map((e: any) => ({ school: e.school, degree: e.degree || "" })),
            });
          }

          // Map to frontend 'Candidate' interface
          return {
            id: enriched.crustdata_person_id || Math.random().toString(36).substring(7),
            name: enriched.basic_profile?.name || "Unknown Candidate",
            currentTitle: currentPos?.title || enriched.basic_profile?.headline || "N/A",
            currentCompany: currentPos?.company_name || "",
            location: enriched.basic_profile?.location 
              ? `${enriched.basic_profile.location.city || ""}${enriched.basic_profile.location.city && enriched.basic_profile.location.country ? ", " : ""}${enriched.basic_profile.location.country || ""}`
              : "Unknown",
            skills: enriched.skills?.professional_network_skills || [],
            linkedin: enriched.social_handles?.professional_network_identifier?.profile_url || "",
            valueScore: scoreResult.score,
            valueReasoning: scoreResult.reasoning,
            valueBreakdown: scoreResult.valueBreakdown,
            experience: [
              ...(Array.isArray(enriched.experience?.employment_details?.current) 
                ? enriched.experience.employment_details.current 
                : []).map((e: any) => ({ title: e.title, company: e.company_name, description: e.description })),
              ...(Array.isArray(enriched.experience?.employment_details?.past) 
                ? enriched.experience.employment_details.past 
                : []).map((e: any) => ({ title: e.title, company: e.company_name, description: e.description }))
            ],
            education: (Array.isArray(enriched.education?.schools) 
              ? enriched.education.schools 
              : []).map((e: any) => ({ school: e.school, degree: e.degree || "" })),
          };
        } catch (error) {
          console.error("Error processing candidate:", error);
          return null;
        }
      });

      const batchResults = await Promise.all(batchPromises);
      candidatesWithScores.push(...(batchResults.filter(c => c !== null) as CandidateWithScore[]));
    }

    // Step 6: Sort by value score (descending) and assign ranks
    candidatesWithScores.sort((a, b) => (b.valueScore || 0) - (a.valueScore || 0));

    candidatesWithScores.forEach((candidate, index) => {
      candidate.rank = index + 1;
    });

    // Step 7: Return top 5 candidates
    const top5 = candidatesWithScores.slice(0, 5);

    return NextResponse.json({
      candidates: top5,
      total: candidatesWithScores.length,
      explanation,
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
