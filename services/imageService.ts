/**
 * Compresses and resizes an image file to a 200x200px Base64 JPEG.
 */
export const compressImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject('Canvas context error');
          return;
        }

        // Target dimensions
        const TARGET_SIZE = 200;
        canvas.width = TARGET_SIZE;
        canvas.height = TARGET_SIZE;

        // Calculate aspect ratio to crop center
        const scale = Math.max(TARGET_SIZE / img.width, TARGET_SIZE / img.height);
        const x = (TARGET_SIZE - img.width * scale) / 2;
        const y = (TARGET_SIZE - img.height * scale) / 2;

        ctx.drawImage(img, x, y, img.width * scale, img.height * scale);

        // Compress to JPEG with 0.7 quality
        const base64 = canvas.toDataURL('image/jpeg', 0.7);
        resolve(base64);
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
};