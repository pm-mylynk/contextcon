import axios, { AxiosInstance } from "axios";

const CRUST_BASE_URL = "https://api.crustdata.com";

// Types for Crust Data API responses
export interface CrustPerson {
  id: string;
  name?: {
    first_name?: string;
    last_name?: string;
    full_name?: string;
  };
  email?: string[];
  phone?: string[];
  location?: {
    country?: string;
    city?: string;
    state?: string;
  };
  current_title?: string;
  current_company?: string;
  linkedin?: string;
  skills?: string[];
  experience?: Array<{
    title: string;
    company: string;
    start_date?: string;
    end_date?: string;
    description?: string;
  }>;
  education?: Array<{
    school: string;
    degree: string;
    field_of_study?: string;
    start_date?: string;
    end_date?: string;
  }>;
  [key: string]: any;
}

export interface CrustSearchResponse {
  data: CrustPerson[];
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
  };
}

export interface CrustEnrichedPerson extends CrustPerson {
  // Enriched data may include additional fields
  bio?: string;
  social_profiles?: {
    linkedin?: string;
    twitter?: string;
    github?: string;
  };
  [key: string]: any;
}

export interface CrustWebFetchResponse {
  content?: string;
  title?: string;
  url?: string;
  [key: string]: any;
}

export class CrustDataService {
  private client: AxiosInstance | null = null;

  constructor(apiKey?: string) {
    // Lazy initialization - only create client when first used
    if (apiKey || process.env.CRUST_DATA_API_KEY) {
      this.client = axios.create({
        baseURL: CRUST_BASE_URL,
        headers: {
          "X-API-Key": apiKey || process.env.CRUST_DATA_API_KEY,
          "Content-Type": "application/json",
        },
      });
    }
  }

  private ensureClient() {
    if (!this.client) {
      throw new Error("Crust Data API key is required. Set CRUST_DATA_API_KEY in your environment.");
    }
    return this.client;
  }

  /**
   * Search for people using the Crust Data People Search API
   * @param filters - Search filters for the people search
   * @param limit - Maximum number of results (default: 50)
   * @returns Search results with person data
   */
  async searchPeople(
    filters: Record<string, any>,
    limit = 50
  ): Promise<CrustSearchResponse> {
    try {
      const client = this.ensureClient();
      const response = await client.post<CrustSearchResponse>(
        "/person/search",
        {
          ...filters,
          limit,
        }
      );
      return response.data;
    } catch (error) {
      console.error("Error in Crust searchPeople:", error);
      if (axios.isAxiosError(error)) {
        throw new Error(
          `Crust Data search failed: ${error.response?.data?.message || error.message}`
        );
      }
      throw error;
    }
  }

  /**
   * Enrich a single person's profile using the Crust Data Enrichment API
   * @param personId - The person's ID from Crust Data
   * @returns Enriched person data
   */
  async enrichPerson(personId: string): Promise<CrustEnrichedPerson> {
    try {
      const client = this.ensureClient();
      const response = await client.get<CrustEnrichedPerson>(
        `/person/${personId}/enrich`
      );
      return response.data;
    } catch (error) {
      console.error("Error in Crust enrichPerson:", error);
      if (axios.isAxiosError(error)) {
        throw new Error(
          `Crust Data enrichment failed: ${error.response?.data?.message || error.message}`
        );
      }
      throw error;
    }
  }

  /**
   * Enrich multiple people in batch
   * @param personIds - Array of person IDs to enrich
   * @returns Array of settled promises with enriched data or errors
   */
  async enrichBatch(
    personIds: string[]
  ): Promise<Array<{ status: "fulfilled" | "rejected"; value?: CrustEnrichedPerson; reason?: any }>> {
    const promises = personIds.map((id) =>
      this.enrichPerson(id).then(
        (data) => ({ status: "fulfilled" as const, value: data }),
        (error) => ({ status: "rejected" as const, reason: error })
      )
    );

    return Promise.all(promises);
  }

  /**
   * Fetch content from a URL using the Crust Data Web Fetch API
   * @param url - The URL to fetch content from
   * @returns Fetched content with metadata
   */
  async fetchCompanyInfo(url: string): Promise<CrustWebFetchResponse> {
    try {
      const client = this.ensureClient();
      const response = await client.post<CrustWebFetchResponse>(
        "/web/fetch",
        { url }
      );
      return response.data;
    } catch (error) {
      console.error("Error in Crust fetchCompanyInfo:", error);
      if (axios.isAxiosError(error)) {
        throw new Error(
          `Crust Data web fetch failed: ${error.response?.data?.message || error.message}`
        );
      }
      throw error;
    }
  }

  /**
   * Get a person by ID
   * @param personId - The person's ID from Crust Data
   * @returns Person data
   */
  async getPerson(personId: string): Promise<CrustPerson> {
    try {
      const client = this.ensureClient();
      const response = await client.get<CrustPerson>(`/person/${personId}`);
      return response.data;
    } catch (error) {
      console.error("Error in Crust getPerson:", error);
      if (axios.isAxiosError(error)) {
        throw new Error(
          `Crust Data get person failed: ${error.response?.data?.message || error.message}`
        );
      }
      throw error;
    }
  }
}

// Export a function to get the singleton instance
let crustDataInstance: CrustDataService | null = null;

export function getCrustDataService(): CrustDataService {
  if (!crustDataInstance) {
    crustDataInstance = new CrustDataService();
  }
  return crustDataInstance;
}

// Export a convenience getter
export const crustData = new Proxy({} as CrustDataService, {
  get(_target, prop) {
    return getCrustDataService()[prop as keyof CrustDataService];
  },
});
