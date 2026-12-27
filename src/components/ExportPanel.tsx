import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, Eye, EyeOff, Film, Grid3X3, Monitor, Upload } from 'lucide-react';
import { CreatureDnaPanel } from './CreatureDnaPanel';
import { buildTransparentOverlayBundle } from '../engine/creatureDna';
import { buildStandaloneHtmlBundle } from '../engine/exporter';
import {
  generateSpriteSheetPng,
  recordLoopClipWebm,
  triggerDownloadBlob,
  triggerDownloadDataUrl,
  type SpriteSheetCaptureResult,
} from '../engine/mediaExporter';
import type { AvatarProfile, EmotionId } from '../engine/types';
import type { VoiceProfile } from '../engine/voiceProfiles';

interface ExportPanelProps {
  profile: AvatarProfile;
  voiceOverride?: Partial<VoiceProfile>;
  svgRef: React.RefObject<SVGSVGElement | null>;
  currentEmotion: EmotionId;
  onSetPoseForCapture: (emotion: EmotionId) => void;
  onUpdateProfile: (next: AvatarProfile) => void;
  onApplyDecodedDna: (
    profile: AvatarProfile,
    voiceOverride?: Partial<VoiceProfile>,
    shortCode?: string
  ) => void;
  onDownloadHtml: (includeEditor: boolean) => void;
  onDownloadSvg: () => void;
}

const CHECKERBOARD_STYLE: React.CSSProperties = {
  backgroundColor: '#1a1e26',
  backgroundImage:
    'linear-gradient(45deg, #252a35 25%, transparent 25%), linear-gradient(-45deg, #252a35 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #252a35 75%), linear-gradient(-45deg, transparent 75%, #252a35 75%)',
  backgroundSize: '18px 18px',
  backgroundPosition: '0 0, 0 9px, 9px -9px, -9px 0',
};

export function ExportPanel({
  profile,
  voiceOverride,
  svgRef,
  currentEmotion,
  onSetPoseForCapture,
  onUpdateProfile,
  onApplyDecodedDna,
  onDownloadHtml,
  onDownloadSvg,
}: ExportPanelProps) {
  const [includeEditor, setIncludeEditor] = useState(true);
  const [showPreviewFrame, setShowPreviewFrame] = useState(false);
  const [jsonText, setJsonText] = useState(() => JSON.stringify(profile, null, 2));
  const [jsonStatus, setJsonStatus] = useState('');
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Transparent OBS Overlay controls
  const [overlayTransparent, setOverlayTransparent] = useState(true);
  const [overlayGlow, setOverlayGlow] = useState(false);
  const [overlayMirror, setOverlayMirror] = useState(false);
  const [overlayBadge, setOverlayBadge] = useState(false);
  const [overlayScale, setOverlayScale] = useState(1.0);
  const [showOverlayPreview, setShowOverlayPreview] = useState(false);
  const [overlaySvgSnapshot, setOverlaySvgSnapshot] = useState('');

  // Sprite Sheet controls
  const [sheetFrameCount, setSheetFrameCount] = useState<4 | 6 | 8>(6);
  const [sheetFrameSize, setSheetFrameSize] = useState<256 | 384 | 512>(256);
  const [sheetTransparent, setSheetTransparent] = useState(true);
  const [sheetBusy, setSheetBusy] = useState(false);
  const [sheetProgress, setSheetProgress] = useState('');
  const [sheetError, setSheetError] = useState('');
  const [sheetResult, setSheetResult] = useState<SpriteSheetCaptureResult | null>(null);

  // Animated Loop Capture controls
  const [loopDurationSec, setLoopDurationSec] = useState<2 | 3 | 4>(3);
  const [loopTransparent, setLoopTransparent] = useState(false);
  const [loopBusy, setLoopBusy] = useState(false);
  const [loopPct, setLoopPct] = useState(0);
  const [loopError, setLoopError] = useState('');
  const [loopUrl, setLoopUrl] = useState<string | null>(null);
  const [loopBlob, setLoopBlob] = useState<Blob | null>(null);

  useEffect(() => {
    return () => {
      if (loopUrl) URL.revokeObjectURL(loopUrl);
    };
  }, [loopUrl]);

  const slugName = profile.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'avatar';

  const htmlBundle = useMemo(
    () => buildStandaloneHtmlBundle(profile, { includeEditor }),
    [profile, includeEditor]
  );

  const bundleSizeKb = useMemo(
    () => (new Blob([htmlBundle]).size / 1024).toFixed(1),
    [htmlBundle]
  );

  const captureSvgMarkup = (): string => {
    if (!svgRef.current) return '';
    const clone = svgRef.current.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    if (!clone.getAttribute('viewBox')) clone.setAttribute('viewBox', '0 0 400 400');
    return new XMLSerializer().serializeToString(clone);
  };

  const overlayHtml = useMemo(() => {
    if (!showOverlayPreview && !overlaySvgSnapshot) return '';
    const markup = overlaySvgSnapshot || '';
    return buildTransparentOverlayBundle(profile, markup, {
      transparent: overlayTransparent,
      includeHabitatBackdrop: overlayGlow,
      mirrorHorizontal: overlayMirror,
      showNameBadge: overlayBadge,
      scale: overlayScale,
    });
  }, [
    showOverlayPreview,
    overlaySvgSnapshot,
    profile,
    overlayTransparent,
    overlayGlow,
    overlayMirror,
    overlayBadge,
    overlayScale,
  ]);

  const overlayPreviewSrcDoc = useMemo(() => {
    if (!overlayHtml) return '';
    return overlayHtml.replace(
      '<meta charset="UTF-8" />',
      '<meta charset="UTF-8" /><meta name="color-scheme" content="dark" />'
    );
  }, [overlayHtml]);

  const handleToggleOverlayPreview = () => {
    if (!showOverlayPreview) {
      setOverlaySvgSnapshot(captureSvgMarkup());
    }
    setShowOverlayPreview((prev) => !prev);
  };

  const handleDownloadOverlay = () => {
    const markup = captureSvgMarkup();
    if (!markup) return;
    const html = buildTransparentOverlayBundle(profile, markup, {
      transparent: overlayTransparent,
      includeHabitatBackdrop: overlayGlow,
      mirrorHorizontal: overlayMirror,
      showNameBadge: overlayBadge,
      scale: overlayScale,
    });
    triggerDownloadBlob(
      new Blob([html], { type: 'text/html;charset=utf-8' }),
      `${slugName}-overlay.html`
    );
  };

  const handleGenerateSpriteSheet = async () => {
    if (!svgRef.current || sheetBusy) return;
    setSheetBusy(true);
    setSheetError('');
    setSheetProgress('Preparing…');
    try {
      const res = await generateSpriteSheetPng({
        svgEl: svgRef.current,
        frameCount: sheetFrameCount,
        frameSize: sheetFrameSize,
        transparent: sheetTransparent,
        backgroundColor: profile.visual.palette.background,
        originalEmotion: currentEmotion,
        onSetPose: onSetPoseForCapture,
        onProgress: (curr, total, label) => setSheetProgress(`Frame ${curr}/${total} (${label})`),
      });
      setSheetResult(res);
      setSheetProgress('');
    } catch (err) {
      setSheetError(err instanceof Error ? err.message : 'Failed to generate sprite sheet.');
      setSheetProgress('');
    } finally {
      setSheetBusy(false);
    }
  };

  const handleRecordLoop = async () => {
    if (!svgRef.current || loopBusy) return;
    setLoopBusy(true);
    setLoopError('');
    setLoopPct(0);
    if (loopUrl) {
      URL.revokeObjectURL(loopUrl);
      setLoopUrl(null);
      setLoopBlob(null);
    }
    try {
      const res = await recordLoopClipWebm({
        svgEl: svgRef.current,
        size: 384,
        durationMs: loopDurationSec * 1000,
        fps: 15,
        transparent: loopTransparent,
        backgroundColor: profile.visual.palette.background,
        onProgress: (p) => setLoopPct(p),
      });
      if (!res.ok || !res.url || !res.blob) {
        setLoopError(res.error ?? 'Loop recording failed.');
      } else {
        setLoopUrl(res.url);
        setLoopBlob(res.blob);
      }
    } catch (err) {
      setLoopError(err instanceof Error ? err.message : 'Loop recording failed.');
    } finally {
      setLoopBusy(false);
    }
  };

  const handleApplyJson = () => {
    try {
      const parsed = JSON.parse(jsonText) as AvatarProfile;
      if (!parsed.visual || !parsed.personality || !parsed.movement || !parsed.voice) {
        setJsonStatus('Missing required sections (visual, personality, movement, voice).');
        return;
      }
      onUpdateProfile({
        ...parsed,
        updatedAt: new Date().toISOString(),
      });
      setJsonStatus('Applied profile JSON to live avatar.');
    } catch (err) {
      setJsonStatus(err instanceof Error ? `Invalid JSON: ${err.message}` : 'Invalid JSON.');
    }
  };

  const handleCopyJson = async () => {
    const formatted = JSON.stringify(profile, null, 2);
    setJsonText(formatted);
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setJsonStatus('Clipboard unavailable; select and copy from the editor.');
    }
  };

  const handleDownloadJson = () => {
    triggerDownloadBlob(
      new Blob([JSON.stringify(profile, null, 2)], { type: 'application/json' }),
      `${slugName}-profile.json`
    );
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result ?? '');
        const parsed = JSON.parse(text) as AvatarProfile;
        if (!parsed.visual || !parsed.personality) {
          setJsonStatus('Selected file is not a valid avatar profile JSON.');
          return;
        }
        onUpdateProfile(parsed);
        setJsonText(JSON.stringify(parsed, null, 2));
        setJsonStatus(`Imported ${file.name}.`);
      } catch {
        setJsonStatus('Failed to parse uploaded JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex flex-col gap-5 animate-panel-in">
      {/* Unified Creature DNA */}
      <CreatureDnaPanel
        profile={profile}
        voiceOverride={voiceOverride}
        onApplyDecodedDna={onApplyDecodedDna}
      />

      {/* Single-file Deployment Bundle */}
      <div className="border-b border-[var(--border-subtle)] pb-5">
        <div className="flex items-baseline justify-between gap-2 mb-1.5">
          <h2 className="text-xs font-semibold text-[var(--text-primary)]">
            Single-File Offline HTML Bundle
          </h2>
          <span className="font-mono tabular-nums text-[11px] text-[var(--text-muted)]">
            {bundleSizeKb} KB
          </span>
        </div>
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-3.5">
          Exports a self-contained HTML file with inline CSS, SVG style factory, 2D bone rig,
          behavior tree, lip-sync engine, and embedded Creature DNA. Zero external requests.
        </p>

        <label className="flex items-center gap-2 text-xs text-[var(--text-primary)] mb-3.5 cursor-pointer">
          <input
            type="checkbox"
            checked={includeEditor}
            onChange={(e) => setIncludeEditor(e.target.checked)}
            className="accent-[var(--accent)]"
          />
          Include interactive character editor & JSON panel inside export
        </label>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onDownloadHtml(includeEditor)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-3.5 py-2 text-xs font-medium text-white transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download Single HTML
          </button>
          <button
            type="button"
            onClick={onDownloadSvg}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:bg-[var(--surface-hover)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Save SVG Frame
          </button>
          <button
            type="button"
            onClick={() => setShowPreviewFrame((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:bg-[var(--surface-hover)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            {showPreviewFrame ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showPreviewFrame ? 'Hide Preview' : 'Preview Bundle'}
          </button>
        </div>

        {showPreviewFrame && (
          <div className="mt-3.5 rounded-lg border border-[var(--border-subtle)] overflow-hidden bg-[var(--surface-canvas)]">
            <div className="px-3 py-1.5 text-[11px] text-[var(--text-muted)] border-b border-[var(--border-subtle)]">
              Sandboxed Offline Bundle Preview
            </div>
            <iframe
              title="Offline HTML bundle preview"
              sandbox="allow-scripts"
              srcDoc={htmlBundle}
              className="w-full h-[360px] border-0 bg-[#101216]"
            />
          </div>
        )}
      </div>

      {/* Extra Export Targets: OBS Transparent Overlay */}
      <div className="border-b border-[var(--border-subtle)] pb-5 flex flex-col gap-3">
        <div>
          <div className="flex items-center gap-1.5">
            <Monitor className="w-3.5 h-3.5 text-[var(--accent)]" />
            <h2 className="text-xs font-semibold text-[var(--text-primary)]">
              Transparent OBS / Stream Overlay HTML
            </h2>
          </div>
          <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
            Lightweight zero-chrome browser-source file with breathing motion and click-to-bounce reaction.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs text-[var(--text-primary)]">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={overlayTransparent}
              onChange={(e) => setOverlayTransparent(e.target.checked)}
              className="accent-[var(--accent)]"
            />
            Transparent background
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={overlayGlow}
              onChange={(e) => setOverlayGlow(e.target.checked)}
              className="accent-[var(--accent)]"
            />
            Accent halo glow
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={overlayMirror}
              onChange={(e) => setOverlayMirror(e.target.checked)}
              className="accent-[var(--accent)]"
            />
            Mirror horizontally
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={overlayBadge}
              onChange={(e) => setOverlayBadge(e.target.checked)}
              className="accent-[var(--accent)]"
            />
            Show name badge
          </label>
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="overlay-scale" className="text-[11px] text-[var(--text-secondary)] shrink-0">
            Overlay Scale
          </label>
          <input
            id="overlay-scale"
            type="range"
            min={0.6}
            max={1.3}
            step={0.05}
            value={overlayScale}
            onChange={(e) => setOverlayScale(Number(e.target.value))}
            className="flex-1 accent-[var(--accent)]"
          />
          <span className="font-mono tabular-nums text-[11px] text-[var(--text-primary)] w-10 text-right">
            {Math.round(overlayScale * 100)}%
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadOverlay}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border-strong)] hover:bg-[var(--surface-hover)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download Overlay HTML
          </button>
          <button
            type="button"
            onClick={handleToggleOverlayPreview}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:bg-[var(--surface-hover)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            {showOverlayPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showOverlayPreview ? 'Hide Overlay' : 'Preview Overlay'}
          </button>
        </div>

        {showOverlayPreview && (
          <div
            data-testid="overlay-preview-frame"
            className="rounded-lg border border-[var(--border-subtle)] overflow-hidden"
            style={CHECKERBOARD_STYLE}
          >
            <div className="px-3 py-1 text-[10px] text-[var(--text-muted)] border-b border-[var(--border-subtle)] bg-[var(--surface-canvas)]/90">
              Checkerboard shows alpha transparency
            </div>
            <iframe
              title="Transparent overlay preview"
              sandbox="allow-scripts"
              srcDoc={overlayPreviewSrcDoc}
              style={{ colorScheme: 'dark', backgroundColor: 'transparent' }}
              className="w-full h-[260px] border-0 bg-transparent"
            />
          </div>
        )}
      </div>

      {/* Extra Export Targets: Multi-Pose Sprite Sheet PNG */}
      <div className="border-b border-[var(--border-subtle)] pb-5 flex flex-col gap-3">
        <div>
          <div className="flex items-center gap-1.5">
            <Grid3X3 className="w-3.5 h-3.5 text-[var(--accent)]" />
            <h2 className="text-xs font-semibold text-[var(--text-primary)]">
              Multi-Pose Sprite Sheet (PNG)
            </h2>
          </div>
          <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
            Captures distinct facial expressions from the live rig and stitches them into a game-ready PNG sheet.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
            Frames
            <select
              aria-label="Sprite sheet frame count"
              value={sheetFrameCount}
              onChange={(e) => setSheetFrameCount(Number(e.target.value) as 4 | 6 | 8)}
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2 py-1 text-xs text-[var(--text-primary)]"
            >
              <option value={4}>4 (4×1)</option>
              <option value={6}>6 (3×2)</option>
              <option value={8}>8 (4×2)</option>
            </select>
          </label>
          <label className="flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
            Tile
            <select
              aria-label="Sprite sheet tile size"
              value={sheetFrameSize}
              onChange={(e) => setSheetFrameSize(Number(e.target.value) as 256 | 384 | 512)}
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2 py-1 text-xs text-[var(--text-primary)]"
            >
              <option value={256}>256 px</option>
              <option value={384}>384 px</option>
              <option value={512}>512 px</option>
            </select>
          </label>
          <label className="flex items-center gap-1.5 text-xs text-[var(--text-primary)] cursor-pointer">
            <input
              type="checkbox"
              checked={sheetTransparent}
              onChange={(e) => setSheetTransparent(e.target.checked)}
              className="accent-[var(--accent)]"
            />
            Transparent PNG
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={sheetBusy}
            onClick={handleGenerateSpriteSheet}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-60 px-3 py-1.5 text-xs font-medium text-white transition-colors cursor-pointer"
          >
            <Grid3X3 className="w-3.5 h-3.5" />
            {sheetBusy ? sheetProgress || 'Capturing…' : 'Generate Sprite Sheet'}
          </button>
          {sheetResult && (
            <button
              type="button"
              onClick={() =>
                sheetResult.blob
                  ? triggerDownloadBlob(sheetResult.blob, `${slugName}-spritesheet.png`)
                  : triggerDownloadDataUrl(sheetResult.dataUrl, `${slugName}-spritesheet.png`)
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] hover:bg-[var(--surface-hover)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download PNG
            </button>
          )}
        </div>

        {sheetError && (
          <p className="text-[11px] text-[#ef8484]">{sheetError}</p>
        )}

        {sheetResult && (
          <div
            data-testid="spritesheet-preview"
            className="rounded-lg border border-[var(--border-subtle)] overflow-hidden"
            style={CHECKERBOARD_STYLE}
          >
            <div className="px-3 py-1 text-[10px] font-mono tabular-nums text-[var(--text-muted)] border-b border-[var(--border-subtle)] bg-[var(--surface-canvas)]/90 flex items-center justify-between gap-2">
              <span>
                {sheetResult.width}×{sheetResult.height} px · {sheetResult.layout.columns}×
                {sheetResult.layout.rows} grid
              </span>
              <span>{sheetResult.layout.cells.map((c) => c.label).join(' · ')}</span>
            </div>
            <img
              src={sheetResult.dataUrl}
              alt={`${profile.name} sprite sheet preview`}
              className="w-full h-auto block"
            />
          </div>
        )}
      </div>

      {/* Extra Export Targets: Animated Loop Capture (WebM) */}
      <div className="border-b border-[var(--border-subtle)] pb-5 flex flex-col gap-3">
        <div>
          <div className="flex items-center gap-1.5">
            <Film className="w-3.5 h-3.5 text-[var(--accent)]" />
            <h2 className="text-xs font-semibold text-[var(--text-primary)]">
              Animated Loop Capture (WebM)
            </h2>
          </div>
          <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
            Records a short looping video of your live animated character directly in the browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
            Duration
            <select
              aria-label="Loop capture duration"
              value={loopDurationSec}
              onChange={(e) => setLoopDurationSec(Number(e.target.value) as 2 | 3 | 4)}
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2 py-1 text-xs text-[var(--text-primary)]"
            >
              <option value={2}>2 sec</option>
              <option value={3}>3 sec</option>
              <option value={4}>4 sec</option>
            </select>
          </label>
          <label className="flex items-center gap-1.5 text-xs text-[var(--text-primary)] cursor-pointer">
            <input
              type="checkbox"
              checked={loopTransparent}
              onChange={(e) => setLoopTransparent(e.target.checked)}
              className="accent-[var(--accent)]"
            />
            Transparent backdrop
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={loopBusy}
            onClick={handleRecordLoop}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] hover:bg-[var(--surface-hover)] disabled:opacity-60 px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <Film className="w-3.5 h-3.5" />
            {loopBusy ? `Recording… ${loopPct}%` : 'Record Loop Clip'}
          </button>
          {loopBlob && (
            <button
              type="button"
              onClick={() => triggerDownloadBlob(loopBlob, `${slugName}-loop.webm`)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-3 py-1.5 text-xs font-medium text-white transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download WebM
            </button>
          )}
        </div>

        {loopBusy && (
          <div className="h-1.5 w-full rounded-full bg-[var(--surface-canvas)] overflow-hidden">
            <div
              className="h-full bg-[var(--accent)] transition-all duration-150"
              style={{ width: `${loopPct}%` }}
            />
          </div>
        )}

        {loopError && <p className="text-[11px] text-[#ef8484]">{loopError}</p>}

        {loopUrl && (
          <div className="rounded-lg border border-[var(--border-subtle)] overflow-hidden bg-[var(--surface-canvas)]">
            <video
              src={loopUrl}
              autoPlay
              loop
              muted
              playsInline
              className="w-full max-h-[240px] object-contain mx-auto block"
            />
          </div>
        )}
      </div>

      {/* Live JSON Profile Schema Editor */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <h2 className="text-xs font-semibold text-[var(--text-primary)]">
            Character Definition JSON
          </h2>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setJsonText(JSON.stringify(profile, null, 2))}
              className="px-2 py-1 rounded text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] cursor-pointer"
            >
              Sync
            </button>
            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] cursor-pointer"
            >
              {copied ? <Check className="w-3 h-3 text-[#4ecb8d]" /> : <Copy className="w-3 h-3" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] cursor-pointer"
            >
              <Upload className="w-3 h-3" />
              Import
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportJson}
              className="hidden"
            />
          </div>
        </div>

        <textarea
          rows={10}
          aria-label="Character profile JSON editor"
          value={jsonText}
          onChange={(e) => setJsonText(e.target.value)}
          spellCheck={false}
          className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-3 font-mono text-[11px] leading-relaxed text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent)]"
        />

        <div className="flex items-center justify-between gap-2 mt-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleApplyJson}
              className="rounded-lg bg-[var(--surface-elevated)] border border-[var(--border-strong)] hover:bg-[var(--surface-hover)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] cursor-pointer"
            >
              Apply JSON
            </button>
            <button
              type="button"
              onClick={handleDownloadJson}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:bg-[var(--surface-hover)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Download JSON
            </button>
          </div>
          {jsonStatus && (
            <span className="text-[11px] text-[var(--text-secondary)] truncate">{jsonStatus}</span>
          )}
        </div>
      </div>
    </div>
  );
}
