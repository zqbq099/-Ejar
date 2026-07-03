/**
 * Image Cleaning Filter for Ejar
 * Automates cropping and overlaying images to remove watermarks and unify style.
 */
export async function cleanImage(imageUrl: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error("Canvas context failed"));
        return;
      }

      // 1. Defined Crop: 7% from each side to remove common watermark positions
      const cropPercent = 0.07;
      const sourceX = img.width * cropPercent;
      const sourceY = img.height * cropPercent;
      const sourceWidth = img.width * (1 - 2 * cropPercent);
      const sourceHeight = img.height * (1 - 2 * cropPercent);

      // Set canvas size to the cropped dimensions
      canvas.width = sourceWidth;
      canvas.height = sourceHeight;

      // Draw the cropped image
      ctx.drawImage(
        img,
        sourceX, sourceY, sourceWidth, sourceHeight,
        0, 0, sourceWidth, sourceHeight
      );

      // 2. Artistic Overlay: 1% dark tint for unique branding feel
      ctx.fillStyle = "rgba(5, 11, 24, 0.01)"; // Brand Navy with 1% alpha
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Return as Base64/DataURL
      resolve(canvas.toDataURL('image/jpeg', 0.9));
    };
    img.onerror = () => reject(new Error("Failed to load image for cleaning"));
    img.src = imageUrl;
  });
}
