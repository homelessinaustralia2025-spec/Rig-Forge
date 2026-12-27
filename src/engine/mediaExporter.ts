import { computeSpriteSheetLayout, type SpriteSheetLayout } from './creatureDna';
import type { EmotionId } from './types';

export interface SpriteSheetCaptureResult {
  dataUrl: string;
  blob: Blob | null;
  layout: SpriteSheetLayout;
  width: number;
  height: number;
}

export interface LoopClipResult {
  ok: boolean;
  blob?: Blob;
  url?: string;
  mimeType?: string;
  durationMs: number;
  error?: string;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to rasterize SVG frame'));
    img.src = src;
  });
}

function serializeSvgElement(svgEl: SVGSVGElement, width: number, height: number): string {
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));
  if (!clone.getAttribute('viewBox')) {
    clone.setAttribute('viewBox', '0 0 400 400');
  }
  const serializer = new XMLSerializer();
  return serializer.serializeToString(clone);
}

/** Rasterizes the live SVG element to an Image via a local Blob URL (zero network). */
async function rasterizeSvgFrame(
  svgEl: SVGSVGElement,
  size: number
): Promise<HTMLImageElement> {
  const markup = serializeSvgElement(svgEl, size, size);
  const blob = new Blob([markup], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    return await loadImage(url);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function waitFrames(count: number): Promise<void> {
  return new Promise((resolve) => {
    let left = Math.max(1, count);
    const step = () => {
      left -= 1;
      if (left <= 0) resolve();
      else requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

/**
 * Generates a stitched multi-pose PNG sprite sheet directly from the live SVG rig.
 * Cycles through distinct emotions using the supplied callback so every tile captures
 * a unique expression, then restores the starting emotion cleanly.
 */
export async function generateSpriteSheetPng(params: {
  svgEl: SVGSVGElement;
  frameCount: number;
  frameSize: number;
  transparent: boolean;
  backgroundColor: string;
  originalEmotion: EmotionId;
  onSetPose: (emotion: EmotionId) => void;
  onProgress?: (current: number, total: number, label: string) => void;
}): Promise<SpriteSheetCaptureResult> {
  const layout = computeSpriteSheetLayout(params.frameCount, params.frameSize);
  const canvas = document.createElement('canvas');
  canvas.width = layout.width;
  canvas.height = layout.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable.');
  }

  if (!params.transparent) {
    ctx.fillStyle = params.backgroundColor;
    ctx.fillRect(0, 0, layout.width, layout.height);
  } else {
    ctx.clearRect(0, 0, layout.width, layout.height);
  }

  try {
    for (const cell of layout.cells) {
      params.onProgress?.(cell.index + 1, layout.frameCount, cell.label);
      params.onSetPose(cell.emotion);
      // Allow React + animation loop a brief settle so SVG DOM reflects the pose
      await waitFrames(4);
      const img = await rasterizeSvgFrame(params.svgEl, cell.size);
      ctx.drawImage(img, cell.x, cell.y, cell.size, cell.size);
    }
  } finally {
    params.onSetPose(params.originalEmotion);
  }

  const dataUrl = canvas.toDataURL('image/png');
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png')
  );

  return {
    dataUrl,
    blob,
    layout,
    width: layout.width,
    height: layout.height,
  };
}

/**
 * Records a short looping WebM clip from the live SVG rig via canvas.captureStream
 * and MediaRecorder. Returns a clean error result if unsupported in this browser.
 */
export async function recordLoopClipWebm(params: {
  svgEl: SVGSVGElement;
  size: number;
  durationMs: number;
  fps: number;
  transparent: boolean;
  backgroundColor: string;
  onProgress?: (pct: number) => void;
}): Promise<LoopClipResult> {
  const safeDuration = Math.max(1000, Math.min(6000, Math.round(params.durationMs)));
  if (typeof MediaRecorder === 'undefined') {
    return {
      ok: false,
      durationMs: safeDuration,
      error: 'MediaRecorder is not supported in this browser.',
    };
  }

  const canvas = document.createElement('canvas');
  canvas.width = params.size;
  canvas.height = params.size;
  const ctx = canvas.getContext('2d');
  if (!ctx || typeof canvas.captureStream !== 'function') {
    return {
      ok: false,
      durationMs: safeDuration,
      error: 'Canvas stream recording is unavailable in this browser.',
    };
  }

  const mimeCandidates = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) ?? '';
  if (!mimeType) {
    return {
      ok: false,
      durationMs: safeDuration,
      error: 'No WebM recording codec is supported in this browser.',
    };
  }

  const stream = canvas.captureStream(params.fps);
  const recorder = new MediaRecorder(stream, { mimeType });
  const chunks: BlobPart[] = [];

  const done = new Promise<LoopClipResult>((resolve) => {
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };
    recorder.onerror = () => {
      resolve({
        ok: false,
        durationMs: safeDuration,
        error: 'Recording failed unexpectedly.',
      });
    };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType });
      const url = URL.createObjectURL(blob);
      resolve({
        ok: true,
        blob,
        url,
        mimeType,
        durationMs: safeDuration,
      });
    };
  });

  const intervalMs = Math.max(40, Math.round(1000 / Math.max(8, Math.min(30, params.fps))));
  const startMs = performance.now();
  recorder.start();

  while (performance.now() - startMs < safeDuration) {
    const elapsed = performance.now() - startMs;
    params.onProgress?.(Math.min(99, Math.round((elapsed / safeDuration) * 100)));
    try {
      const img = await rasterizeSvgFrame(params.svgEl, params.size);
      ctx.clearRect(0, 0, params.size, params.size);
      if (!params.transparent) {
        ctx.fillStyle = params.backgroundColor;
        ctx.fillRect(0, 0, params.size, params.size);
      }
      ctx.drawImage(img, 0, 0, params.size, params.size);
    } catch {
      // Keep previous frame if an intermediate rasterize fails
    }
    await new Promise((r) => window.setTimeout(r, intervalMs));
  }

  params.onProgress?.(100);
  recorder.stop();
  stream.getTracks().forEach((t) => t.stop());
  return done;
}

export function triggerDownloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 400);
}

export function triggerDownloadDataUrl(dataUrl: string, filename: string): void {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  a.click();
}
