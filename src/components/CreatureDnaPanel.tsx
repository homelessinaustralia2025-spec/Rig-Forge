import { useMemo, useState } from 'react';
import { Check, Copy, Dna, Sparkles } from 'lucide-react';
import { decodeCreatureDna, encodeCreatureDna } from '../engine/creatureDna';
import type { AvatarProfile } from '../engine/types';
import type { VoiceProfile } from '../engine/voiceProfiles';

interface CreatureDnaPanelProps {
  profile: AvatarProfile;
  voiceOverride?: Partial<VoiceProfile>;
  onApplyDecodedDna: (profile: AvatarProfile, voiceOverride?: Partial<VoiceProfile>, shortCode?: string) => void;
}

export function CreatureDnaPanel({
  profile,
  voiceOverride,
  onApplyDecodedDna,
}: CreatureDnaPanelProps) {
  const dna = useMemo(
    () => encodeCreatureDna(profile, voiceOverride),
    [profile, voiceOverride]
  );

  const [pasteInput, setPasteInput] = useState('');
  const [status, setStatus] = useState<{ kind: 'ok' | 'err'; msg: string } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedToken, setCopiedToken] = useState(false);
  const [showToken, setShowToken] = useState(false);

  const copyText = async (text: string, which: 'code' | 'token') => {
    try {
      await navigator.clipboard.writeText(text);
      if (which === 'code') {
        setCopiedCode(true);
        window.setTimeout(() => setCopiedCode(false), 1600);
      } else {
        setCopiedToken(true);
        window.setTimeout(() => setCopiedToken(false), 1600);
      }
      setStatus({
        kind: 'ok',
        msg: which === 'code' ? 'Copied short DNA code.' : 'Copied full portable DNA token.',
      });
    } catch {
      if (which === 'token') setShowToken(true);
      setStatus({
        kind: 'err',
        msg: 'Clipboard unavailable — select and copy directly below.',
      });
    }
  };

  const handleDecodeApply = () => {
    const res = decodeCreatureDna(pasteInput, profile.id);
    if (!res.ok) {
      setStatus({ kind: 'err', msg: res.error });
      return;
    }
    onApplyDecodedDna(res.profile, res.voiceOverride, res.shortCode);
    setStatus({
      kind: 'ok',
      msg: `Loaded DNA ${res.shortCode} (checksum ${res.checksum} verified).`,
    });
  };

  return (
    <div
      data-testid="creature-dna-panel"
      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/65 p-4 flex flex-col gap-3.5"
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <Dna className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
            <h2 className="text-xs font-semibold text-[var(--text-primary)]">
              Unified Creature DNA
            </h2>
          </div>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)] leading-relaxed">
            Single checksummed code packing species, style, props, habitat, lighting, springs, gaze, bond, and voice.
          </p>
        </div>
        <span className="font-mono tabular-nums text-[10px] text-[var(--text-muted)] shrink-0 pt-0.5">
          {(dna.payloadBytes / 1024).toFixed(1)} KB
        </span>
      </div>

      {/* Deterministic Short DNA Code */}
      <div className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-3 py-2">
        <code
          data-testid="creature-dna-code"
          className="font-mono text-[11px] text-[#9ec2ff] break-all flex-1 min-w-0"
        >
          {dna.shortCode}
        </code>
        <button
          type="button"
          onClick={() => copyText(dna.shortCode, 'code')}
          aria-label="Copy short DNA code"
          className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:bg-[var(--surface-hover)] px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0 cursor-pointer"
        >
          {copiedCode ? <Check className="w-3 h-3 text-[#4ecb8d]" /> : <Copy className="w-3 h-3" />}
          {copiedCode ? 'Copied' : 'Code'}
        </button>
      </div>

      {/* Compact 8-layer DNA readout */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
        {dna.summary.map((item) => (
          <div
            key={item.label}
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-canvas)]/70 px-2.5 py-1.5 min-w-0"
          >
            <div className="text-[10px] text-[var(--text-muted)] truncate">{item.label}</div>
            <div className="text-[11px] font-medium text-[var(--text-primary)] capitalize truncate">
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {/* Portable Token Actions */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => copyText(dna.token, 'token')}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-3 py-1.5 text-xs font-medium text-white transition-colors cursor-pointer"
        >
          {copiedToken ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copiedToken ? 'Copied DNA Token' : 'Copy Full DNA Token'}
        </button>
        <button
          type="button"
          onClick={() => setShowToken((v) => !v)}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:bg-[var(--surface-hover)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          {showToken ? 'Hide Token' : 'View Token'}
        </button>
        <button
          type="button"
          onClick={() => {
            setPasteInput(dna.token);
            setStatus({ kind: 'ok', msg: 'Filled current DNA token into import box.' });
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:bg-[var(--surface-hover)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          <Sparkles className="w-3 h-3" />
          Load Current
        </button>
      </div>

      {showToken && (
        <textarea
          readOnly
          rows={3}
          aria-label="Full portable Creature DNA token"
          value={dna.token}
          onFocus={(e) => e.currentTarget.select()}
          className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-2.5 font-mono text-[10px] leading-relaxed text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent)]"
        />
      )}

      {/* Decode / Restore DNA */}
      <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-col gap-2">
        <label
          htmlFor="dna-decode-input"
          className="text-[11px] font-medium text-[var(--text-secondary)]"
        >
          Restore from DNA Token
        </label>
        <div className="flex items-stretch gap-2">
          <input
            id="dna-decode-input"
            type="text"
            value={pasteInput}
            onChange={(e) => setPasteInput(e.target.value)}
            placeholder="Paste rf1:<checksum>:<data> token..."
            spellCheck={false}
            className="flex-1 min-w-0 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
          />
          <button
            type="button"
            onClick={handleDecodeApply}
            className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] hover:bg-[var(--surface-hover)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] shrink-0 cursor-pointer"
          >
            Decode
          </button>
        </div>
        {status && (
          <p
            role="status"
            data-testid="creature-dna-status"
            className={`text-[11px] leading-snug ${
              status.kind === 'ok' ? 'text-[#5cd69a]' : 'text-[#ef8484]'
            }`}
          >
            {status.msg}
          </p>
        )}
      </div>
    </div>
  );
}
