import { z } from "zod";

import type { Category } from "./types";

const vocabEntrySchema = z.object({
  word: z.string(),
  synonyms: z.array(z.string()),
});

const vocabBankSchema = z.object({
  easy: z.array(vocabEntrySchema),
  medium: z.array(vocabEntrySchema),
  hard: z.array(vocabEntrySchema),
});

const sceneSchema = z.object({
  scene_id: z.string(),
  display_name: z.string(),
  image_prompt: z.string(),
  explanation: z.string(),
  vocab_bank: vocabBankSchema,
  actions: z.array(z.string()),
});

const categorySchema = z.object({
  category: z.string(),
  tier_available_in: z.array(z.string()),
  style_prefix: z.string().optional(),
  scenes: z.array(sceneSchema),
});

const modules = import.meta.glob("./*.json", {
  eager: true,
  import: "default",
}) as Record<string, unknown>;

export const categories: Category[] = Object.values(modules).map((data) =>
  categorySchema.parse(data)
);
