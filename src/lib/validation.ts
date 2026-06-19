import { ACCEPTED_MIME, MAX_FILE_BYTES } from "./constants";

export interface FileCheck { ok: boolean; error?: string }

// Validation serveur d'un fichier image uploadé.
export function validateImageFile(file: File): FileCheck {
  if (!ACCEPTED_MIME.includes(file.type)) {
    return { ok: false, error: "Format non supporté. Utilise JPG, PNG ou WebP." };
  }
  if (file.size > MAX_FILE_BYTES) {
    return { ok: false, error: "Fichier trop lourd (10 Mo max)." };
  }
  if (file.size === 0) {
    return { ok: false, error: "Fichier vide." };
  }
  return { ok: true };
}
