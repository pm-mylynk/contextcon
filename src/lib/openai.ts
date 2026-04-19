import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Chat to Filters - Convert natural language to Crust Data filters
export interface ChatToFiltersResponse {
  filters: Record<string, any>;
  explanation: string;
}

const CHAT_SYSTEM_PROMPT = `You are a recruiting assistant that helps construct candidate search filters for the Crust Data People Search API.

Convert the user's natural language request into structured filter parameters.

Available filter types for Crust Data People Search API:
- job_title: string or array of job titles
- current_title: string for current job title
- company_name: string or array of company names
- location: object with {country, city, state, radius_miles}
- skills: array of skill names
- experience: object with {min_years, max_years}
- education: object with {degree_type, field_of_study, school}
- industries: array of industry names
- languages: array of languages
- radius: number for location radius in miles

IMPORTANT: Return ONLY valid JSON. No markdown, no code blocks.
Response format:
{
  "filters": { /* Crust-compatible filters */ },
  "explanation": "Brief explanation of what will be searched"
}`;

export async function chatToFilters(
  userQuery: string
): Promise<ChatToFiltersResponse> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        { role: "system", content: CHAT_SYSTEM_PROMPT },
        { role: "user", content: userQuery },
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("No response from OpenAI");
    }

    return JSON.parse(content) as ChatToFiltersResponse;
  } catch (error) {
    console.error("Error in chatToFilters:", error);
    throw error;
  }
}

// Value Scoring - Score candidate against company values
export interface ValueScoreResponse {
  score: number; // 0-1
  reasoning: string;
  keyMatches: string[];
  concerns: string[];
}

const SCORING_SYSTEM_PROMPT = `You are an expert at evaluating cultural fit between candidates and organizations.

Given company values and a candidate profile, rate the candidate's alignment on a scale of 0-1.

Consider:
- Explicit mentions of aligned values in bio/experience
- Projects/companies that reflect similar values
- Communication style and priorities
- Evidence of value-driven decisions
- Skills and experiences that demonstrate value alignment

IMPORTANT: Return ONLY valid JSON. No markdown, no code blocks.

Response format:
{
  "score": 0.85,
  "reasoning": "Clear explanation of why this score was given...",
  "keyMatches": ["value1", "value2"],
  "concerns": ["potential issue if any"]
}`;

export async function scoreCandidateAgainstValues(
  companyValues: Array<{ title: string; content: string }>,
  candidateProfile: {
    name: string;
    bio?: string;
    currentTitle?: string;
    currentCompany?: string;
    experience?: Array<{ title: string; company: string; description?: string }>;
    education?: Array<{ school: string; degree: string; field?: string }>;
    skills?: string[];
  }
): Promise<ValueScoreResponse> {
  try {
    const valuesText = companyValues
      .map((v) => `${v.title}: ${v.content}`)
      .join("\n\n");

    const candidateText = `
Name: ${candidateProfile.name}
Current Role: ${candidateProfile.currentTitle || "N/A"} at ${candidateProfile.currentCompany || "N/A"}
Bio: ${candidateProfile.bio || "N/A"}
Skills: ${candidateProfile.skills?.join(", ") || "N/A"}
Experience: ${candidateProfile.experience?.map((e) => `${e.title} at ${e.company}`).join(", ") || "N/A"}
Education: ${candidateProfile.education?.map((e) => `${e.degree} from ${e.school}`).join(", ") || "N/A"}
    `.trim();

    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: SCORING_SYSTEM_PROMPT,
        },
        {
          role: "user",
          content: `Company Values:\n${valuesText}\n\nCandidate Profile:\n${candidateText}`,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("No response from OpenAI");
    }

    return JSON.parse(content) as ValueScoreResponse;
  } catch (error) {
    console.error("Error in scoreCandidateAgainstValues:", error);
    throw error;
  }
}

// Extract values from content (URL or document)
export interface ExtractedValue {
  title: string;
  content: string;
}

const EXTRACTION_SYSTEM_PROMPT = `You are an expert at identifying and extracting company values from text.

Extract the core company values from the provided content. Each value should have:
1. A clear, concise title (2-4 words)
2. A brief description of what that value means

IMPORTANT: Return ONLY valid JSON. No markdown, no code blocks.

Response format:
{
  "values": [
    {
      "title": "Innovation",
      "content": "We push boundaries and embrace new technologies to solve complex problems."
    }
  ]
}`;

export async function extractValuesFromContent(
  content: string
): Promise<ExtractedValue[]> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        { role: "system", content: EXTRACTION_SYSTEM_PROMPT },
        { role: "user", content: content },
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const result = JSON.parse(response.choices[0]?.message?.content || "{}");
    return result.values || [];
  } catch (error) {
    console.error("Error in extractValuesFromContent:", error);
    throw error;
  }
}
