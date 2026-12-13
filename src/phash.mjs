// Perceptual hashing (dHash) for duplicate / reused photo detection.
// Works on raw RGBA pixels so it runs the same in browsers (Canvas
// ImageData) and in Node (tests, servers). Zero dependencies.

export function toGrayscale(rgba, width, height) {
  const gray = new Float64Array(width * height);
  for (let i = 0; i < width * height; i++) {
    const r = rgba[i * 4];
    const g = rgba[i * 4 + 1];
    const b = rgba[i * 4 + 2];
    gray[i] = 0.299 * r + 0.587 * g + 0.114 * b;
  }
  return gray;
}

// Box-average resize of a grayscale buffer.
export function resizeGray(gray, width, height, targetWidth, targetHeight) {
  const out = new Float64Array(targetWidth * targetHeight);
  for (let y = 0; y < targetHeight; y++) {
    const y0 = Math.floor((y * height) / targetHeight);
    const y1 = Math.max(y0 + 1, Math.floor(((y + 1) * height) / targetHeight));
    for (let x = 0; x < targetWidth; x++) {
      const x0 = Math.floor((x * width) / targetWidth);
      const x1 = Math.max(x0 + 1, Math.floor(((x + 1) * width) / targetWidth));
      let sum = 0;
      let count = 0;
      for (let yy = y0; yy < y1; yy++) {
        for (let xx = x0; xx < x1; xx++) {
          sum += gray[yy * width + xx];
          count++;
        }
      }
      out[y * targetWidth + x] = sum / count;
    }
  }
  return out;
}

// 64-bit difference hash, returned as a 16-char hex string.
// Two photos of the same scene (recompressed, resized, lightly edited,
// or a photo of a screen showing the original) land close together.
export function dhash(rgba, width, height) {
  const small = resizeGray(toGrayscale(rgba, width, height), width, height, 9, 8);
  let bits = 0n;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      bits <<= 1n;
      if (small[y * 9 + x] > small[y * 9 + x + 1]) bits |= 1n;
    }
  }
  return bits.toString(16).padStart(16, "0");
}

export function hammingDistance(hexA, hexB) {
  let xor = BigInt("0x" + hexA) ^ BigInt("0x" + hexB);
  let distance = 0;
  while (xor > 0n) {
    distance += Number(xor & 1n);
    xor >>= 1n;
  }
  return distance;
}

// Threshold 10/64 is a practical default for "same photo, reused".
export function isNearDuplicate(hexA, hexB, threshold = 10) {
  return hammingDistance(hexA, hexB) <= threshold;
}
