export type TierKey = "easy" | "medium" | "hard";

export type VocabEntry = {
  word: string;
  synonyms: string[];
};

export type VocabBank = {
  easy: VocabEntry[];
  medium: VocabEntry[];
  hard: VocabEntry[];
};

export type Scene = {
  scene_id: string;
  display_name: string;
  image_prompt: string;
  explanation: string;
  vocab_bank: VocabBank;
  actions: string[];
};

export type Category = {
  category: string;
  tier_available_in: string[];
  style_prefix?: string | undefined;
  scenes: Scene[];
};
