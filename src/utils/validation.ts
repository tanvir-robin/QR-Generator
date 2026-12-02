export function validateInput(text: string): string | null {
  if (!text.trim()) return "Please enter text or a URL.";
  if (text.length > 4296) return "Input is too long for a QR code (max ~4000 characters).";
  return null;
}

const ALLOWED_LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_LOGO_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateLogo(file: File): string | null {
  if (!ALLOWED_LOGO_TYPES.includes(file.type)) return "Logo must be PNG, JPG, or WEBP.";
  if (file.size > MAX_LOGO_BYTES) return "Logo file is too large (max 5 MB).";
  return null;
}
