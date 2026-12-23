import { SantriWorkspaceData } from '../types/santri';
import { createDefaultWorkspace } from './defaults';

const STORAGE_KEY = 'ruang_santri_workspace_v1';
const THEME_KEY = 'ruang_santri_theme_v1';

export function loadLocalWorkspace(): SantriWorkspaceData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultWorkspace('local');
    const parsed = JSON.parse(raw) as Partial<SantriWorkspaceData>;
    const defaults = createDefaultWorkspace('local');
    return {
      profile: { ...defaults.profile, ...(parsed.profile ?? {}) },
      notes: Array.isArray(parsed.notes) ? parsed.notes : defaults.notes,
      gallery: Array.isArray(parsed.gallery) ? parsed.gallery : defaults.gallery,
      schedules: Array.isArray(parsed.schedules) ? parsed.schedules : defaults.schedules,
      quotes: Array.isArray(parsed.quotes) ? parsed.quotes : defaults.quotes,
    };
  } catch {
    return createDefaultWorkspace('local');
  }
}

export function saveLocalWorkspace(data: SantriWorkspaceData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // storage full or unavailable
  }
}

export function loadThemePreference(): 'light' | 'dark' {
  try {
    const val = localStorage.getItem(THEME_KEY);
    return val === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveThemePreference(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}

export function exportWorkspaceAsJson(
  data: SantriWorkspaceData,
  localPhotos: Record<string, string>
): void {
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
    localPhotos,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const slug = data.profile.appName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'ruang-santri';
  a.href = url;
  a.download = `cadangan-${slug}-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
