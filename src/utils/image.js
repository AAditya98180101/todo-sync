export function compressImageFile(file, maxDim = 640, maxBytes = 180 * 1024) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type?.startsWith("image/")) {
      reject(new Error("Please choose a valid image file."));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      // Keep small GIFs as-is if under limit so animation survives
      if (file.type === "image/gif" && file.size <= maxBytes) {
        resolve(dataUrl);
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error("Could not decode image."));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);

        let quality = 0.8;
        let out = canvas.toDataURL("image/jpeg", quality);
        while (out.length > maxBytes * 1.37 && quality > 0.35) {
          quality -= 0.15;
          out = canvas.toDataURL("image/jpeg", quality);
        }
        if (out.length > 350 * 1024) {
          reject(new Error("Image is still too large after compression. Try a smaller photo or URL."));
          return;
        }
        resolve(out);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
