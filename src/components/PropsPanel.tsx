import { useMemo, useState } from 'react';
import {
  Ban,
  Check,
  Copy,
  Crown,
  Download,
  Glasses,
  Hand,
  Search,
  Shirt,
  Shuffle,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import {
  buildPropsLibraryJson,
  countEquippedProps,
  filterPropsForSlot,
  formatPropPromptsForSlot,
  getFitTypeMeta,
  getPropById,
  getPropsForSlot,
  getSlotAnchor,
  getThemeMeta,
  PROP_CATALOG,
  PROP_SLOTS,
  PROP_THEMES,
  PROP_TINT_SWATCHES,
  randomizeEquippedProps,
  type PropTheme,
} from '../engine/propsEngine';
import type {
  AvatarProfile,
  EquippedPropsState,
  PropSlotId,
  SpeciesDefinition,
} from '../engine/types';

interface PropsPanelProps {
  profile: AvatarProfile;
  species: SpeciesDefinition;
  propsState: EquippedPropsState;
  onUpdateProps: (next: EquippedPropsState) => void;
  onClearAll: () => void;
}

const SLOT_ICONS: Record<PropSlotId, typeof Crown> = {
  head: Crown,
  face: Glasses,
  neck: Shirt,
  back: Wand2,
  hand: Hand,
  aura: Sparkles,
};

const COMPAT_BADGE_STYLES = {
  native: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  adapted: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  floating: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
};

export function PropsPanel({
  profile,
  species,
  propsState,
  onUpdateProps,
  onClearAll,
}: PropsPanelProps) {
  const [activeSlot, setActiveSlot] = useState<PropSlotId>('head');
  const [themeFilter, setThemeFilter] = useState<PropTheme | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const equippedCount = countEquippedProps(propsState);
  const currentMeta = PROP_SLOTS.find((s) => s.id === activeSlot) ?? PROP_SLOTS[0];
  const anchor = getSlotAnchor(species, activeSlot, profile.visual.proportions);
  const allSlotItems = useMemo(() => getPropsForSlot(activeSlot), [activeSlot]);
  const slotItems = useMemo(
    () => filterPropsForSlot(activeSlot, { theme: themeFilter, query: searchQuery }),
    [activeSlot, themeFilter, searchQuery]
  );
  const activeItemId = propsState.slots[activeSlot] ?? '';
  const activeItem = getPropById(activeItemId);

  const setSlotItem = (slot: PropSlotId, itemId: string | undefined) => {
    const nextSlots = { ...propsState.slots };
    if (!itemId) {
      delete nextSlots[slot];
    } else {
      nextSlots[slot] = itemId;
    }
    onUpdateProps({ ...propsState, slots: nextSlots });
  };

  const copyText = (text: string, key: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(key);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === key ? null : prev));
    }, 1400);
  };

  const exportLibraryJson = () => {
    const blob = new Blob([buildPropsLibraryJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rigforge-props-library.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-[var(--text-primary)] tracking-tight">
            Props &amp; Wearables
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">
            Auto-fitted to <span className="text-[var(--text-primary)] font-medium">{species.name}</span> ({species.bodyPlan} rig).{' '}
            <span className="font-mono text-[var(--text-muted)]">
              {PROP_CATALOG.length} props · {equippedCount}/6 equipped
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={exportLibraryJson}
            title="Download full props library JSON with visual prompts"
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] hover:bg-[var(--surface-hover)] px-2 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>
          <button
            type="button"
            onClick={() => onUpdateProps(randomizeEquippedProps(species, Date.now()))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:bg-[var(--surface-hover)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] cursor-pointer transition-colors"
          >
            <Shuffle className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>Randomize</span>
          </button>
          <button
            type="button"
            onClick={onClearAll}
            disabled={equippedCount === 0}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] hover:bg-[var(--surface-hover)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40 cursor-pointer transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Species-Aware Zone Tabs */}
      <div
        role="tablist"
        aria-label="Prop zones"
        className="grid grid-cols-3 sm:grid-cols-6 gap-1.5"
      >
        {PROP_SLOTS.map((slot) => {
          const Icon = SLOT_ICONS[slot.id];
          const selected = activeSlot === slot.id;
          const hasItem = Boolean(propsState.slots[slot.id]);
          return (
            <button
              key={slot.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveSlot(slot.id)}
              className={`relative flex flex-col items-center justify-center gap-1 rounded-lg border px-2 py-2 text-[11px] font-medium transition-colors cursor-pointer ${
                selected
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)]/65 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${selected ? 'text-[var(--accent)]' : ''}`} />
              <span>{slot.shortLabel}</span>
              {hasItem && (
                <span
                  aria-label="Equipped"
                  className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] absolute top-1.5 right-1.5"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Active Zone Catalog, Theme Filter & Search */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/65 p-3.5 flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                {currentMeta.label} ({allSlotItems.length})
              </h3>
              <span
                className={`rounded-md border px-1.5 py-0.5 text-[10px] font-mono uppercase tracking-wide ${COMPAT_BADGE_STYLES[anchor.compatibility]}`}
              >
                {anchor.compatibility}
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-1 leading-snug">
              {anchor.note}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => copyText(formatPropPromptsForSlot(activeSlot), `zone:${activeSlot}`)}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-panel)] hover:bg-[var(--surface-hover)] px-2 py-1 text-[10px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer transition-colors"
            >
              {copiedId === `zone:${activeSlot}` ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy Prompts</span>
                </>
              )}
            </button>
            <span className="text-[10px] font-mono text-[var(--text-muted)] tabular-nums">
              ({Math.round(anchor.x)}, {Math.round(anchor.y)}) · {anchor.scale.toFixed(2)}×
            </span>
          </div>
        </div>

        {/* Theme filter & search */}
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter props by theme">
            <button
              type="button"
              onClick={() => setThemeFilter('all')}
              aria-pressed={themeFilter === 'all'}
              className={`rounded-md border px-2 py-1 text-[10px] font-medium cursor-pointer transition-colors ${
                themeFilter === 'all'
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              All ({allSlotItems.length})
            </button>
            {PROP_THEMES.map((t) => {
              const count = allSlotItems.filter((item) => item.theme === t.id).length;
              const active = themeFilter === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setThemeFilter(t.id)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[10px] font-medium cursor-pointer transition-colors ${
                    active
                      ? t.badgeClass
                      : 'border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: t.swatch }}
                  />
                  <span>{t.shortLabel}</span>
                  <span className="font-mono opacity-75">{count}</span>
                </button>
              );
            })}
          </div>

          <label className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${currentMeta.shortLabel.toLowerCase()} props, fit type, or prompt...`}
              aria-label={`Search ${currentMeta.label}`}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] pl-8 pr-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[310px] overflow-y-auto pr-0.5">
          {themeFilter === 'all' && !searchQuery.trim() && (
            <button
              type="button"
              onClick={() => setSlotItem(activeSlot, undefined)}
              aria-pressed={activeItemId === ''}
              className={`flex flex-col items-start justify-center gap-1 rounded-lg border p-2.5 text-left transition-colors cursor-pointer ${
                activeItemId === ''
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-medium">
                <Ban className="w-3.5 h-3.5 opacity-70" />
                <span>None</span>
              </div>
              <span className="text-[10px] text-[var(--text-muted)]">Clear this fitted zone</span>
            </button>
          )}

          {slotItems.map((item) => {
            const isEquipped = activeItemId === item.id;
            const isRecommended = item.recommendedSpecies?.includes(species.id);
            const themeMeta = getThemeMeta(item.theme);
            const fitMeta = getFitTypeMeta(item.fitType);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSlotItem(activeSlot, item.id)}
                aria-pressed={isEquipped}
                className={`flex flex-col items-start gap-1.5 rounded-lg border p-2.5 text-left transition-colors cursor-pointer ${
                  isEquipped
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                }`}
              >
                <div className="w-full flex items-center justify-between gap-1.5">
                  <span className="text-xs font-medium text-[var(--text-primary)] truncate">
                    {item.label}
                  </span>
                  {isRecommended && (
                    <span className="text-[9px] font-mono uppercase text-[var(--accent)] shrink-0">
                      Fit
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-[var(--text-muted)] leading-snug line-clamp-2">
                  {item.tagline}
                </span>
                <div className="w-full flex items-center gap-1.5 pt-0.5">
                  <span
                    className={`rounded border px-1.5 py-0.5 text-[9px] font-mono uppercase tracking-wide ${themeMeta.badgeClass}`}
                  >
                    {themeMeta.shortLabel}
                  </span>
                  <span className="rounded border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-1.5 py-0.5 text-[9px] font-mono uppercase tracking-wide text-[var(--text-secondary)]">
                    {fitMeta.label}
                  </span>
                </div>
              </button>
            );
          })}

          {slotItems.length === 0 && (
            <div className="col-span-full rounded-lg border border-dashed border-[var(--border-subtle)] px-3 py-5 text-center text-xs text-[var(--text-muted)]">
              No {currentMeta.shortLabel.toLowerCase()} props match that filter.
            </div>
          )}
        </div>

        {/* Equipped Item Visual Prompt Inspector */}
        {activeItem && (() => {
          const themeMeta = getThemeMeta(activeItem.theme);
          const fitMeta = getFitTypeMeta(activeItem.fitType);
          return (
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3 flex flex-col gap-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      {activeItem.label}
                    </span>
                    <span className="text-[10px] font-mono uppercase text-[var(--text-muted)]">
                      {activeItem.slot.toUpperCase()}
                    </span>
                    <span
                      className={`rounded border px-1.5 py-0.5 text-[9px] font-mono uppercase ${themeMeta.badgeClass}`}
                    >
                      {themeMeta.label}
                    </span>
                    <span className="rounded border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-1.5 py-0.5 text-[9px] font-mono uppercase text-[var(--text-secondary)]">
                      {fitMeta.label} fit
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-1 leading-snug">
                    {activeItem.tagline}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(activeItem.visualPrompt, `item:${activeItem.id}`)}
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:bg-[var(--surface-hover)] px-2 py-1 text-[10px] font-medium text-[var(--text-primary)] cursor-pointer transition-colors shrink-0"
                >
                  {copiedId === `item:${activeItem.id}` ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 text-[var(--accent)]" />
                      <span>Copy Prompt</span>
                    </>
                  )}
                </button>
              </div>
              <div className="rounded-md border border-[var(--border-subtle)]/80 bg-[var(--surface-elevated)]/60 px-2.5 py-2">
                <div className="text-[9px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-0.5">
                  Visual Generation Prompt · {fitMeta.description}
                </div>
                <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                  {activeItem.visualPrompt}
                </p>
              </div>
            </div>
          );
        })()}
      </section>

      {/* Shared Tint, Scale & Spring Follow-Through */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/65 p-3.5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Styling &amp; Physics
          </h3>
          <button
            type="button"
            onClick={() => onUpdateProps({ ...propsState, springLag: !propsState.springLag })}
            aria-pressed={propsState.springLag}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium cursor-pointer transition-colors ${
              propsState.springLag
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
                : 'border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--text-secondary)]'
            }`}
          >
            Spring Lag {propsState.springLag ? 'On' : 'Off'}
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--text-secondary)]">Shared Prop Tint</span>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              {propsState.tintColor ? propsState.tintColor.toUpperCase() : 'Palette Accent'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {PROP_TINT_SWATCHES.map((sw) => {
              const active = propsState.tintColor.toLowerCase() === sw.color.toLowerCase();
              const previewHex = sw.color || profile.visual.palette.accent;
              return (
                <button
                  key={sw.id}
                  type="button"
                  title={sw.label}
                  aria-label={`Set prop tint to ${sw.label}`}
                  aria-pressed={active}
                  onClick={() => onUpdateProps({ ...propsState, tintColor: sw.color })}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] cursor-pointer transition-colors ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-white/20 shrink-0"
                    style={{ backgroundColor: previewHex }}
                  />
                  <span>{sw.id === 'accent' ? 'Auto' : sw.label.split(' ')[1]}</span>
                </button>
              );
            })}
            <label
              title="Custom tint color"
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-1.5 py-1 text-[11px] text-[var(--text-secondary)] cursor-pointer"
            >
              <input
                type="color"
                aria-label="Custom prop tint color"
                value={propsState.tintColor || profile.visual.palette.accent}
                onChange={(e) => onUpdateProps({ ...propsState, tintColor: e.target.value })}
                className="w-4 h-4 bg-transparent border-0 p-0 cursor-pointer"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="prop-scale-slider" className="text-[var(--text-secondary)]">
              Global Prop Scale
            </label>
            <span className="font-mono tabular-nums text-[var(--text-primary)]">
              {Math.round(propsState.scale * 100)}%
            </span>
          </div>
          <input
            id="prop-scale-slider"
            type="range"
            min={0.7}
            max={1.35}
            step={0.05}
            value={propsState.scale}
            onChange={(e) => onUpdateProps({ ...propsState, scale: Number(e.target.value) })}
            className="w-full accent-[var(--accent)] cursor-pointer"
          />
        </div>
      </section>

      {/* Active Loadout Strip */}
      <section className="flex flex-col gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          Active Loadout
        </h3>
        {equippedCount === 0 ? (
          <div className="rounded-lg border border-dashed border-[var(--border-subtle)] px-3 py-3 text-xs text-[var(--text-muted)] text-center">
            No props equipped yet. Pick a slot above or hit Randomize.
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {PROP_SLOTS.map((s) => {
              const item = getPropById(propsState.slots[s.id]);
              if (!item) return null;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSlotItem(s.id, undefined)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)] px-2.5 py-1 text-[11px] text-[var(--text-primary)] cursor-pointer transition-colors"
                >
                  <span className="text-[var(--text-muted)]">{s.shortLabel}:</span>
                  <span className="font-medium">{item.label}</span>
                  <X className="w-3 h-3 text-[var(--text-muted)] hover:text-[var(--text-primary)]" />
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
