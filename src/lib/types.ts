// Types partagés FitLook AI.

export type GenerationStatus = "pending" | "processing" | "succeeded" | "failed";

export interface UserProfile {
  user_id: string;
  free_generations_used: number;
  free_generations_limit: number;
  has_byok: boolean; // dérivé côté serveur, jamais la clé elle-même
  created_at: string;
}

export interface Generation {
  id: string;
  user_id: string;
  status: GenerationStatus;
  source_image_path: string | null;
  result_image_path: string | null;
  result_image_url: string | null;
  params: GenerationParams;
  error: string | null;
  used_byok: boolean;
  created_at: string;
}

export interface ListingOutput {
  id: string;
  generation_id: string | null;
  user_id: string;
  title: string;
  description: string;
  hashtags: string[];
  category: string;
  suggested_price: string;
  condition: string;
  photo_tips: string;
  created_at: string;
}

export interface GenerationParams {
  provider: string; // ProviderId choisi par l'utilisateur (gemini, openai, fal, replicate, huggingface, mock)
  garmentType: string;
  mainColor: string;
  size: string;
  modelStyle: string;
  pose: string;
  background: string;
  format: string;
  customInstructions: string;
}
