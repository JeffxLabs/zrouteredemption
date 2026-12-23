/**
 * Browser-only zero-mod-APK media scanner:
 * - Screen recording (.mp4/.mov/.webm) -> deduplicated keyframes via offscreen canvas
 * - Image decoding & gentle contrast upscaling for sharp OCR
 * - Local hero portrait signature builder (matches assets/heroes/heads/*.webp)
 * - Lazy opt-in on-device Tesseract.js WASM OCR (loaded ONLY when invoked)
 */

const TESSERACT_CDN = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
let ocrWorkerPromise = null;

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load image: ${src}`));
    img.src = src;
  });
}

export async function imageFileToItem(file, idx = 0) {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(url);
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    const canvas = createCanvas(w, h);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);

    // Build compact thumbnail preview so large 4K phone screenshots stay light in memory
    const thumbScale = Math.min(1, 220 / Math.max(w, h));
    const thumbCanvas = createCanvas(w * thumbScale, h * thumbScale);
    thumbCanvas.getContext('2d').drawImage(canvas, 0, 0, thumbCanvas.width, thumbCanvas.height);

    return {
      id: `img-${Date.now()}-${idx}`,
      kind: 'image',
      name: file.name || `Screenshot ${idx + 1}`,
      width: w,
      height: h,
      thumbUrl: thumbCanvas.toDataURL('image/jpeg', 0.8),
      canvas,
      status: 'queued',
      ocrText: '',
      findingsCount: 0,
      screenTag: 'Queued',
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function lumaFingerprint(canvas) {
  const small = createCanvas(16, 16);
  const sctx = small.getContext('2d');
  sctx.drawImage(canvas, 0, 0, 16, 16);
  const { data } = sctx.getImageData(0, 0, 16, 16);
  const out = new Uint8Array(256);
  for (let i = 0; i < 256; i++) {
    const p = i * 4;
    out[i] = Math.round(0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2]);
  }
  return out;
}

function lumaDiff(a, b) {
  if (!a || !b) return 255;
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += Math.abs(a[i] - b[i]);
  return sum / a.length;
}

export async function extractVideoFrames(file, { intervalSec = 1.2, maxFrames = 36, minDiff = 7.5, onProgress } = {}) {
  const url = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';

  try {
    await new Promise((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () => reject(new Error(`Unsupported video format: ${file.name}`));
      video.src = url;
    });

    const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 10;
    const step = Math.max(intervalSec, duration / maxFrames);
    const items = [];
    let prevFp = null;

    const totalSteps = Math.max(1, Math.ceil(duration / step));
    let stepIdx = 0;

    for (let t = 0.2; t < duration && items.length < maxFrames; t += step) {
      stepIdx++;
      if (onProgress) onProgress(Math.min(1, stepIdx / totalSteps));
      await new Promise(resolve => {
        video.onseeked = () => resolve();
        video.currentTime = Math.min(duration - 0.05, t);
      });

      const w = video.videoWidth || 720;
      const h = video.videoHeight || 1280;
      const canvas = createCanvas(w, h);
      canvas.getContext('2d').drawImage(video, 0, 0, w, h);

      const fp = lumaFingerprint(canvas);
      if (prevFp && lumaDiff(fp, prevFp) < minDiff) continue;
      prevFp = fp;

      const thumbScale = Math.min(1, 220 / Math.max(w, h));
      const thumbCanvas = createCanvas(w * thumbScale, h * thumbScale);
      thumbCanvas.getContext('2d').drawImage(canvas, 0, 0, thumbCanvas.width, thumbCanvas.height);

      items.push({
        id: `vid-${Date.now()}-${items.length}`,
        kind: 'video-frame',
        name: `${file.name} @ ${t.toFixed(1)}s`,
        width: w,
        height: h,
        thumbUrl: thumbCanvas.toDataURL('image/jpeg', 0.8),
        canvas,
        status: 'queued',
        ocrText: '',
        findingsCount: 0,
        screenTag: 'Keyframe',
      });
    }
    return items;
  } finally {
    video.src = '';
    URL.revokeObjectURL(url);
  }
}

export async function buildHeroPortraitIndex(heroes = [], basePath = '../') {
  const index = [];
  const sample = createCanvas(12, 12);
  const ctx = sample.getContext('2d');

  await Promise.all(
    heroes.map(async h => {
      if (!h.head) return;
      const rel = h.head.replace(/^\.\.\//, '');
      try {
        const img = await loadImageElement(basePath + rel);
        ctx.clearRect(0, 0, 12, 12);
        ctx.drawImage(img, 0, 0, 12, 12);
        const { data } = ctx.getImageData(0, 0, 12, 12);
        const vec = new Float32Array(12 * 12 * 3);
        for (let i = 0, p = 0; i < 144; i++, p += 4) {
          vec[i * 3] = data[p] / 255;
          vec[i * 3 + 1] = data[p + 1] / 255;
          vec[i * 3 + 2] = data[p + 2] / 255;
        }
        index.push({ id: h.id, name: h.display_name || h.name, vec });
      } catch (_) {}
    })
  );
  return index;
}

export function estimateGoldStarsFromStrip(canvas, yFracStart = 0.72, yFracEnd = 0.88) {
  const w = canvas.width, h = canvas.height;
  const y0 = Math.floor(h * yFracStart), y1 = Math.floor(h * yFracEnd);
  const ctx = canvas.getContext('2d');
  const bandH = Math.max(1, y1 - y0);
  const { data } = ctx.getImageData(0, y0, w, bandH);
  const cols = new Uint8Array(w);
  for (let y = 0; y < bandH; y++) {
    for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4;
      const r = data[p], g = data[p + 1], b = data[p + 2];
      // Bright yellow/gold star pixels
      if (r > 205 && g > 155 && b < 95) cols[x] = 1;
    }
  }
  let clusters = 0;
  let inRun = false;
  let runLen = 0;
  const minRun = Math.max(4, Math.floor(w * 0.015));
  for (let x = 0; x < w; x++) {
    if (cols[x]) {
      inRun = true;
      runLen++;
    } else if (inRun) {
      if (runLen >= minRun) clusters++;
      inRun = false;
      runLen = 0;
    }
  }
  if (inRun && runLen >= minRun) clusters++;
  return Math.min(5, clusters);
}

function prepareOcrCanvas(sourceCanvas) {
  const scale = sourceCanvas.width < 1200 ? Math.min(2.2, 1200 / sourceCanvas.width) : 1;
  const out = createCanvas(sourceCanvas.width * scale, sourceCanvas.height * scale);
  const ctx = out.getContext('2d');
  ctx.filter = 'contrast(1.18) saturate(0.85)';
  ctx.drawImage(sourceCanvas, 0, 0, out.width, out.height);
  return out;
}

async function getOcrWorker(onProgress) {
  if (!ocrWorkerPromise) {
    ocrWorkerPromise = (async () => {
      if (typeof globalThis.Tesseract === 'undefined') {
        await new Promise((resolve, reject) => {
          const s = document.createElement('script');
          s.src = TESSERACT_CDN;
          s.onload = () => resolve();
          s.onerror = () => reject(new Error('The text reader could not load. Check your connection or paste the text instead.'));
          document.head.appendChild(s);
        });
      }
      const T = globalThis.Tesseract;
      if (!T?.createWorker) throw new Error('The text reader could not load. Check your connection or paste the text instead.');
      const worker = await T.createWorker('eng', 1, {
        logger: m => {
          if (onProgress && typeof m.progress === 'number') onProgress(m);
        },
      });
      return worker;
    })().catch(err => {
      ocrWorkerPromise = null;
      throw err;
    });
  }
  return ocrWorkerPromise;
}

export async function runOnDeviceOcr(canvas, { onProgress } = {}) {
  const worker = await getOcrWorker(onProgress);
  const prepared = prepareOcrCanvas(canvas);
  const res = await worker.recognize(prepared);
  return res?.data?.text || '';
}
