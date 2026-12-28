/** Make a picture small enough to keep. Drawing it again also removes the place and time that a camera hides in it. */
export async function shrink(file, longest = 640, quality = 0.75) {
  const img = await createImageBitmap(file);
  const k = Math.min(1, longest / Math.max(img.width, img.height));
  const c = Object.assign(document.createElement("canvas"), { width: Math.round(img.width * k), height: Math.round(img.height * k) });
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  let url = c.toDataURL("image/jpeg", quality);
  // The account takes pictures up to 400,000 characters. A very busy picture gets a little less sharp to fit.
  for (let q = quality; url.length > 390000 && q > 0.2; ) url = c.toDataURL("image/jpeg", (q -= 0.1));
  return url;
}
