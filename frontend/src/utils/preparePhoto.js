export const jpegPrefix = "data:image/jpeg;base64,";
export const photoTypes = ["image/jpeg", "image/png", "image/webp"];

export async function preparePhoto(file, { maxDimension = 384, maxLength = 65_536 } = {}) {
  if (!photoTypes.includes(file.type)) {
    throw new Error("Choose a JPEG, PNG, or WebP photo.");
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error("Choose a photo smaller than 15 MB.");
  }

  let image;
  try {
    image = await createImageBitmap(file);
  } catch {
    throw new Error("This image could not be opened. Choose another photo.");
  }

  try {
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));

    const context = canvas.getContext("2d", { alpha: false });
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    for (const quality of [0.85, 0.65, 0.45]) {
      const photo = canvas.toDataURL("image/jpeg", quality);
      if (photo.startsWith(jpegPrefix) && photo.length <= maxLength) return photo;
    }
    throw new Error("This photo is too large after resizing. Choose another photo.");
  } finally {
    image.close();
  }
}
