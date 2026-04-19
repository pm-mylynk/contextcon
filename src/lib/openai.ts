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

Your task is to extract ONLY the technical and factual criteria from the user's request (e.g., job titles, skills, location, company names).

CRITICAL: Ignore any mention of company values or traits. 

The output must follow this exact structure:
{
  "filters": {
    "op": "and",
    "conditions": [
      {
        "field": "experience.employment_details.current.title",
        "type": "(.)",
        "value": "Senior"
      },
      {
        "field": "skills.professional_network_skills",
        "type": "in",
        "value": ["React"]
      }
    ]
  },
  "explanation": "Brief explanation"
}

Rules:
1. Use "op": "and" or "op": "or" for logical groups.
2. Use "type" for individual field operators (e.g., "(.)", "in", "=").
3. Field names:
   - experience.employment_details.current.title
   - experience.employment_details.current.company_name
   - skills.professional_network_skills
   - basic_profile.location.full_location
   - basic_profile.location.country

Operators (use in the "type" field):
- "(.)": Substring/Regex match
- "in": Match against an array of strings
- "=": Exact equality

IMPORTANT: Return ONLY valid JSON.`;

export async function chatToFilters(
  userQuery: string
): Promise<ChatToFiltersResponse> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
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
  valueBreakdown?: Record<string, number>;
}

const SCORING_SYSTEM_PROMPT = `You are an expert at evaluating cultural fit between candidates and organizations.

Given company values and a candidate profile, rate the candidate's alignment on a scale of 0-1 for both an overall score and a breakdown per value.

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
  "concerns": ["potential issue if any"],
  "valueBreakdown": {
    "Innovation First": 0.9,
    "User-Centric Design": 0.8
  }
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
Skills: ${Array.isArray(candidateProfile.skills) ? candidateProfile.skills.join(", ") : "N/A"}
Experience: ${Array.isArray(candidateProfile.experience) ? candidateProfile.experience.map((e) => `${e.title} at ${e.company}`).join(", ") : "N/A"}
Education: ${Array.isArray(candidateProfile.education) ? candidateProfile.education.map((e) => `${e.degree} from ${e.school}`).join(", ") : "N/A"}
    `.trim();

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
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
      model: "gpt-4o",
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
