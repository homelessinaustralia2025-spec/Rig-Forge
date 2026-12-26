import { useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, Eye, EyeOff, Upload } from 'lucide-react';
import { buildStandaloneHtmlBundle } from '../engine/exporter';
import type { AvatarProfile } from '../engine/types';

interface ExportPanelProps {
  profile: AvatarProfile;
  onUpdateProfile: (next: AvatarProfile) => void;
  onDownloadHtml: (includeEditor: boolean) => void;
  onDownloadSvg: () => void;
}

export function ExportPanel({
  profile,
  onUpdateProfile,
  onDownloadHtml,
  onDownloadSvg,
}: ExportPanelProps) {
  const [includeEditor, setIncludeEditor] = useState(true);
  const [showPreviewFrame, setShowPreviewFrame] = useState(false);
  const [jsonText, setJsonText] = useState(() => JSON.stringify(profile, null, 2));
  const [jsonStatus, setJsonStatus] = useState('');
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const htmlBundle = useMemo(
    () => buildStandaloneHtmlBundle(profile, { includeEditor }),
    [profile, includeEditor]
  );

  const bundleSizeKb = useMemo(
    () => (new Blob([htmlBundle]).size / 1024).toFixed(1),
    [htmlBundle]
  );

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
    const blob = new Blob([JSON.stringify(profile, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${profile.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'avatar'}-profile.json`;
    a.click();
    URL.revokeObjectURL(url);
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
          behavior tree, lip-sync engine, and drag-and-drop styling. Zero external requests.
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
          rows={14}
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
