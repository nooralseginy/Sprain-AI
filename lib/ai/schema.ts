import { z } from "zod";

export const BruisingStage = z.enum([
  "none",
  "acute_red",
  "purple_blue",
  "yellow_green",
  "resolved",
]);
export type BruisingStage = z.infer<typeof BruisingStage>;

export const Redness = z.enum(["none", "mild", "moderate", "concerning"]);
export type Redness = z.infer<typeof Redness>;

export const Confidence = z.enum(["low", "medium", "high"]);
export type Confidence = z.infer<typeof Confidence>;

export const PhotoAnalysisSchema = z.object({
  swellingObserved: z.number().int().min(0).max(10),
  swellingDescription: z.string(),
  bruisingStage: BruisingStage,
  bruisingDescription: z.string(),
  redness: Redness,
  asymmetry: z.string().nullable(),
  notableFindings: z.array(z.string()).max(6),
  comparisonToPrior: z.string().nullable(),
  reassuringSigns: z.array(z.string()).max(4),
  confidence: Confidence,
  disclaimer: z.string(),
});

export type PhotoAnalysis = z.infer<typeof PhotoAnalysisSchema>;

export type PhotoAnalysisContext = {
  injuryType: "lateral" | "highAnkle" | "postSurgical";
  injuryDate: string;
  weeksSinceInjury: number;
  phaseName: string;
  injuredSide: "L" | "R";
  latestPain?: number;
  latestSwellingSelfRating?: number;
  hasPriorPhoto: boolean;
  priorPhotoDaysAgo?: number;
};

export const PhotoAnalyzeRequestSchema = z.object({
  imageBase64: z.string().min(1),
  mediaType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  priorImageBase64: z.string().optional(),
  priorMediaType: z.enum(["image/jpeg", "image/png", "image/webp"]).optional(),
  context: z.object({
    injuryType: z.enum(["lateral", "highAnkle", "postSurgical"]),
    injuryDate: z.string(),
    weeksSinceInjury: z.number().int().min(0),
    phaseName: z.string(),
    injuredSide: z.enum(["L", "R"]),
    latestPain: z.number().min(0).max(10).optional(),
    latestSwellingSelfRating: z.number().min(0).max(10).optional(),
    hasPriorPhoto: z.boolean(),
    priorPhotoDaysAgo: z.number().int().min(0).optional(),
  }),
});

export type PhotoAnalyzeRequest = z.infer<typeof PhotoAnalyzeRequestSchema>;
