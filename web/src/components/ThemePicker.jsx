// Copyright (c) 2026 PaperAxis. All rights reserved.
import { useState } from 'react';
import { Check, ChevronDown, ChevronRight } from 'lucide-react';
import {
  CATEGORY_LABELS,
  CUSTOM_CATEGORIES,
  getTheme,
  resolveThemeId,
  themeGroup,
  themeHex,
  themesByCategory,
} from '../lib/appearance/themes.js';

const BY_CATEGORY = themesByCategory();
const BRAND_THEMES = BY_CATEGORY.paperaxis;
const CUSTOM_FOLDERS = CUSTOM_CATEGORIES.map((key) => [key, BY_CATEGORY[key]]);
const CUSTOM_COUNT = CUSTOM_FOLDERS.reduce((n, [, themes]) => n + themes.length, 0);

function Swatch({ theme, selected, wide, onSelect }) {
  return (
    <button
      type="button"
      title={theme.label}
      aria-label={theme.label}
      aria-pressed={selected}
      className={`theme-swatch ${selected ? 'selected' : ''}`}
      style={{ background: theme.appBg }}
      onClick={() => onSelect(theme.id)}
    >
      <span className="theme-swatch-card" style={{ background: themeHex(theme.vars.surface) }}>
        <span className="theme-swatch-dot" style={{ background: themeHex(theme.vars.brand) }} />
      </span>
      {wide && (
        <span className="theme-swatch-name" style={{ color: themeHex(theme.vars.fg) }}>
          {theme.label}
        </span>
      )}
      {selected && (
        <span className="theme-swatch-check">
          <Check size={12} strokeWidth={3} aria-hidden="true" />
        </span>
      )}
    </button>
  );
}

function Folder({ label, count, open, onToggle, className = '', children }) {
  const Toggle = open ? ChevronDown : ChevronRight;
  return (
    <div className={`theme-cat ${className}`}>
      <button type="button" className="theme-cat-head" aria-expanded={open} onClick={onToggle}>
        <span>{label}</span>
        <span className="theme-cat-meta">
          <span className="theme-cat-count">{count}</span>
          <Toggle size={18} aria-hidden="true" />
        </span>
      </button>
      {open && children}
    </div>
  );
}

// PaperAxis brand themes stay in view; every other palette (plain, gradient,
// accessible) lives in one "Özel" folder with a sub-folder per category.
export default function ThemePicker({ value, onSelect }) {
  const current = getTheme(resolveThemeId(value));
  const inCustom = themeGroup(current.category) === 'custom';
  const [customOpen, setCustomOpen] = useState(inCustom);
  const [openCategory, setOpenCategory] = useState(inCustom ? current.category : null);

  return (
    <div className="theme-picker">
      <p className="theme-current">
        <span className="pa-label">Seçili</span> {current.label}
      </p>

      <div className="theme-group">
        <span className="pa-label">PaperAxis</span>
        <div className="theme-grid theme-grid-wide">
          {BRAND_THEMES.map((t) => (
            <Swatch key={t.id} theme={t} wide selected={t.id === current.id} onSelect={onSelect} />
          ))}
        </div>
      </div>

      <Folder
        label="Özel"
        count={CUSTOM_COUNT}
        open={customOpen}
        onToggle={() => setCustomOpen(!customOpen)}
      >
        <div className="theme-custom">
          <p className="muted theme-custom-note">
            PaperAxis paleti dışındaki renk, gradyan ve erişilebilir temalar.
          </p>
          {CUSTOM_FOLDERS.map(([key, themes]) => {
            const open = openCategory === key;
            return (
              <Folder
                key={key}
                label={CATEGORY_LABELS[key]}
                count={themes.length}
                open={open}
                onToggle={() => setOpenCategory(open ? null : key)}
                className="theme-subcat"
              >
                <div className="theme-grid">
                  {themes.map((t) => (
                    <Swatch key={t.id} theme={t} selected={t.id === current.id} onSelect={onSelect} />
                  ))}
                </div>
              </Folder>
            );
          })}
        </div>
      </Folder>
    </div>
  );
}
