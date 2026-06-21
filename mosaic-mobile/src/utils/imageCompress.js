import * as ImageManipulator from 'expo-image-manipulator';

/**
 * Resizes the image so its longest edge is at most `maxEdge` pixels and
 * compresses it to JPEG. Raw phone photos are 3-6MB; on event Wi-Fi this
 * is painfully slow. Compressed photos upload in well under a second.
 *
 * @param {string} uri - local file URI from expo-image-picker
 * @param {number} maxEdge - max pixels on long edge (default 800)
 * @param {number} quality - 0..1 JPEG quality (default 0.7)
 * @returns {Promise<{ uri: string, width: number, height: number }>}
 */
export async function compressImage(uri, maxEdge = 800, quality = 0.7) {
  // First read original dimensions by doing a no-op manipulation
  const info = await ImageManipulator.manipulateAsync(uri, [], { base64: false });
  const { width, height } = info;

  const longEdge = Math.max(width, height);
  const actions = [];

  if (longEdge > maxEdge) {
    // Preserve aspect ratio by only setting the longer side
    if (width >= height) {
      actions.push({ resize: { width: maxEdge } });
    } else {
      actions.push({ resize: { height: maxEdge } });
    }
  }

  const result = await ImageManipulator.manipulateAsync(uri, actions, {
    compress: quality,
    format: ImageManipulator.SaveFormat.JPEG,
  });

  return result;
}
