import browserClient from "@/lib/browserClient";
import {
  AdvanceOption,
  Amenity,
  GasType,
  GenderPreference,
  IListingFilters,
  ListingType,
  NearbyLandmarkType,
} from "@/types/listing.types";

export const isSmartSearchEnabled =
  process.env.NEXT_PUBLIC_AI_SMART_SEARCH === "true";

export const isListingCopyEnabled =
  process.env.NEXT_PUBLIC_AI_LISTING_COPY === "true";

export interface ISmartSearchResponse {
  filters: IListingFilters;
  usedAI: boolean;
}

export interface IListingCopyInput {
  type: ListingType;
  area: string;
  address?: string;
  nearbyType?: NearbyLandmarkType;
  nearbyName?: string;
  price?: number;
  totalRooms?: number;
  totalSeats?: number;
  amenities?: Amenity[];
  gasType?: GasType;
  genderPreference?: GenderPreference;
  advanceOption?: AdvanceOption;
  allowHalfMonthlyPay?: boolean;
  studentDiscountPercent?: number;
  language: "en" | "bn";
  tone?: "friendly" | "professional" | "concise";
}

export interface IListingCopyResult {
  title: string;
  description: string;
}

export const parseSmartSearch = async (
  query: string
): Promise<ISmartSearchResponse> => {
  const trimmed = query.trim();
  const fallback: ISmartSearchResponse = {
    filters: { search: trimmed },
    usedAI: false,
  };

  if (!trimmed || !isSmartSearchEnabled) {
    return fallback;
  }

  try {
    const response = await browserClient.post(
      "/ai/parse-search",
      { query: trimmed },
      { timeout: 10000 }
    );
    const data = response.data?.data;
    if (data && typeof data === "object" && data.filters) {
      return {
        filters: data.filters as IListingFilters,
        usedAI: Boolean(data.usedAI),
      };
    }
    return fallback;
  } catch {
    return fallback;
  }
};

export const generateListingCopy = async (
  payload: IListingCopyInput
): Promise<IListingCopyResult> => {
  try {
    const response = await browserClient.post("/ai/listing-copy", payload, {
      timeout: 12000,
    });
    const data = response.data?.data;
    if (!data?.title || !data?.description) {
      throw new Error("Invalid AI response");
    }
    return {
      title: String(data.title),
      description: String(data.description),
    };
  } catch (err: unknown) {
    const serverMsg = (
      err as { response?: { data?: { message?: string } } }
    )?.response?.data?.message;
    throw new Error(
      serverMsg ||
        "AI service is temporarily unavailable. Please try again later."
    );
  }
};
