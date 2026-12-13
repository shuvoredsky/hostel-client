"use client";

import { useState } from "react";
import { Check, Loader2, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { UseFormGetValues } from "react-hook-form";
import { CreateListingFormData } from "@/zod/listing.validation";
import {
  generateListingCopy,
  IListingCopyResult,
  isListingCopyEnabled,
} from "@/services/ai.services";
import {
  AdvanceOption,
  Amenity,
  GasType,
  GenderPreference,
  ListingType,
  NearbyLandmarkType,
} from "@/types/listing.types";

interface AiListingCopyHelperProps {
  getValues: UseFormGetValues<CreateListingFormData>;
  onConfirmApply: (copy: IListingCopyResult) => void;
}

export default function AiListingCopyHelper({
  getValues,
  onConfirmApply,
}: AiListingCopyHelperProps) {
  const [language, setLanguage] = useState<"en" | "bn">("en");
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<IListingCopyResult | null>(null);

  if (!isListingCopyEnabled) return null;

  const handleGenerate = async () => {
    const values = getValues();
    const area = values.area?.trim();

    if (!area) {
      toast.error("Please select an Area first so AI can write accurate copy.");
      return;
    }

    setLoading(true);
    setPreview(null);

    try {
      const numericPrice = values.price ? Number(values.price) : undefined;
      const totalRooms = values.totalRooms
        ? Number(values.totalRooms)
        : undefined;
      const totalSeats = values.totalSeats
        ? Number(values.totalSeats)
        : undefined;
      const studentDiscountPercent = values.studentDiscountPercent
        ? Number(values.studentDiscountPercent)
        : undefined;

      const result = await generateListingCopy({
        type: (values.type || "ROOM") as ListingType,
        area,
        address: values.address?.trim() || undefined,
        nearbyType: (values.nearbyType || undefined) as
          | NearbyLandmarkType
          | undefined,
        nearbyName: values.nearbyName?.trim() || undefined,
        price:
          numericPrice && Number.isFinite(numericPrice) && numericPrice > 0
            ? numericPrice
            : undefined,
        totalRooms:
          totalRooms && Number.isFinite(totalRooms) ? totalRooms : undefined,
        totalSeats:
          totalSeats && Number.isFinite(totalSeats) ? totalSeats : undefined,
        amenities: (values.amenities || []) as Amenity[],
        gasType: (values.gasType || undefined) as GasType | undefined,
        genderPreference: (values.genderPreference || undefined) as
          | GenderPreference
          | undefined,
        advanceOption: (values.advanceOption || undefined) as
          | AdvanceOption
          | undefined,
        allowHalfMonthlyPay: Boolean(values.allowHalfMonthlyPay),
        studentDiscountPercent:
          studentDiscountPercent && Number.isFinite(studentDiscountPercent)
            ? studentDiscountPercent
            : undefined,
        language,
      });

      setPreview(result);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "AI service is temporarily unavailable. Please try again later.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = () => {
    if (!preview) return;
    onConfirmApply(preview);
    setPreview(null);
    toast.success("AI title and description applied. Feel free to edit!");
  };

  return (
    <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/60 dark:bg-emerald-950/20 p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            AI Listing Copy Assistant
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setLanguage("en")}
              className={`px-2 py-1 rounded-md font-medium transition-colors ${
                language === "en"
                  ? "bg-emerald-600 text-white"
                  : "text-slate-600 dark:text-slate-300"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage("bn")}
              className={`px-2 py-1 rounded-md font-medium transition-colors ${
                language === "bn"
                  ? "bg-emerald-600 text-white"
                  : "text-slate-600 dark:text-slate-300"
              }`}
            >
              বাংলা
            </button>
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-medium transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                Generate with AI
              </>
            )}
          </button>
        </div>
      </div>

      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        Uses your selected area, type, price, and amenities to draft a title and
        description. Nothing is overwritten until you confirm.
      </p>

      {preview && (
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 space-y-2.5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Suggested Title
            </p>
            <p className="text-sm font-medium text-slate-900 dark:text-white mt-0.5">
              {preview.title}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Suggested Description
            </p>
            <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5 whitespace-pre-line">
              {preview.description}
            </p>
          </div>
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleConfirm}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              Use this copy
            </button>
            <button
              type="button"
              onClick={() => setPreview(null)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
