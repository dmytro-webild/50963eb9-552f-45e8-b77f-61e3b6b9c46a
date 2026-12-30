const DEFAULT_MAX_DIMENSION = 320;
const DEFAULT_JPEG_QUALITY = 0.85;

export type ImageUploadOptions = {
  maxDimension?: number;
  quality?: number;
  mimeType?: "image/jpeg" | "image/webp";
};

/**
 * Reads an uploaded image file and resizes/compresses it into a compact data URL
 * so images fit reliably in browser localStorage.
 */
export function readCmsImageFile(
  file: File,
  options: ImageUploadOptions = {},
): Promise<string> {
  const maxDimension = options.maxDimension ?? DEFAULT_MAX_DIMENSION;
  const quality = options.quality ?? DEFAULT_JPEG_QUALITY;
  const mimeType = options.mimeType ?? "image/jpeg";

  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Please select a valid image file."));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.onload = () => {
      const source = typeof reader.result === "string" ? reader.result : "";
      if (!source) {
        reject(new Error("Image data was empty."));
        return;
      }

      // Preserve small SVGs directly
      if (file.type === "image/svg+xml") {
        resolve(source);
        return;
      }

      const image = new Image();
      image.onerror = () => reject(new Error("Could not process the selected image."));
      image.onload = () => {
        const { width, height } = image;
        const scale = Math.min(1, maxDimension / Math.max(width, height, 1));
        const targetWidth = Math.max(1, Math.round(width * scale));
        const targetHeight = Math.max(1, Math.round(height * scale));

        const canvas = document.createElement("canvas");
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(source);
          return;
        }

        ctx.drawImage(image, 0, 0, targetWidth, targetHeight);
        try {
          resolve(canvas.toDataURL(mimeType, quality));
        } catch {
          resolve(source);
        }
      };
      image.src = source;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Reads an uploaded player portrait file and resizes it into a compact data URL
 * so multiple player portraits fit reliably in browser localStorage.
 */
export function readPortraitFile(file: File): Promise<string> {
  return readCmsImageFile(file, {
    maxDimension: DEFAULT_MAX_DIMENSION,
    quality: DEFAULT_JPEG_QUALITY,
    mimeType: "image/jpeg",
  });
}
