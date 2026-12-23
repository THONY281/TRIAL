export type TabId = 'beranda' | 'tulisan' | 'galeri' | 'jadwal' | 'profil';

export type NoteCategory = 'kajian' | 'catatan' | 'hikmah' | 'puisi' | 'jurnal';
export type GalleryAlbum = 'kegiatan' | 'masjid' | 'kajian' | 'sahabat' | 'kenangan';
export type ScheduleCategory = 'ibadah' | 'ngaji' | 'belajar' | 'kegiatan' | 'istirahat';

export const ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;
export const TIME_PATTERN = /^\d{2}:\d{2}$/;

/** Verbatim length limits synchronized with firebase-blueprint.json */
export const LIMITS = {
  ownerId: 128,
  appName: 60,
  appSubtitle: 120,
  ownerName: 80,
  pesantrenName: 100,
  city: 80,
  motto: 240,
  heroGreeting: 120,
  heroDescription: 400,
  url: 500,
  localImageId: 80,
  noteTitle: 160,
  noteArabic: 600,
  noteBody: 12000,
  dateLabel: 40,
  photoTitle: 120,
  photoCaption: 1000,
  location: 100,
  scheduleTitle: 120,
  scheduleNotes: 400,
  quoteArabic: 500,
  quoteTranslation: 500,
  quoteSource: 120,
} as const;

export const NOTE_CATEGORIES: { value: NoteCategory; label: string }[] = [
  { value: 'kajian', label: 'Kajian' },
  { value: 'catatan', label: 'Catatan' },
  { value: 'hikmah', label: 'Hikmah' },
  { value: 'puisi', label: 'Puisi' },
  { value: 'jurnal', label: 'Jurnal' },
];

export const GALLERY_ALBUMS: { value: GalleryAlbum; label: string }[] = [
  { value: 'kegiatan', label: 'Kegiatan' },
  { value: 'masjid', label: 'Masjid' },
  { value: 'kajian', label: 'Kajian' },
  { value: 'sahabat', label: 'Sahabat' },
  { value: 'kenangan', label: 'Kenangan' },
];

export const SCHEDULE_CATEGORIES: { value: ScheduleCategory; label: string }[] = [
  { value: 'ibadah', label: 'Ibadah' },
  { value: 'ngaji', label: 'Ngaji' },
  { value: 'belajar', label: 'Belajar' },
  { value: 'kegiatan', label: 'Kegiatan' },
  { value: 'istirahat', label: 'Istirahat' },
];

export interface AppProfile {
  ownerId: string;
  appName: string;
  appSubtitle: string;
  ownerName: string;
  pesantrenName: string;
  city: string;
  motto: string;
  heroGreeting: string;
  heroDescription: string;
  heroImageUrl: string;
  heroLocalImageId: string;
  avatarUrl: string;
  avatarLocalImageId: string;
  updatedAt?: unknown;
}

export interface SantriNote {
  id: string;
  ownerId: string;
  title: string;
  category: NoteCategory;
  arabicText: string;
  body: string;
  dateLabel: string;
  pinned: boolean;
  coverUrl: string;
  coverLocalImageId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GalleryPhoto {
  id: string;
  ownerId: string;
  title: string;
  album: GalleryAlbum;
  caption: string;
  location: string;
  dateLabel: string;
  imageUrl: string;
  localImageId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DailySchedule {
  id: string;
  ownerId: string;
  time: string;
  title: string;
  location: string;
  category: ScheduleCategory;
  notes: string;
  completed: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DailyQuote {
  id: string;
  ownerId: string;
  arabic: string;
  translation: string;
  source: string;
  isActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SantriWorkspaceData {
  profile: AppProfile;
  notes: SantriNote[];
  gallery: GalleryPhoto[];
  schedules: DailySchedule[];
  quotes: DailyQuote[];
}

export function clampStr(val: string, max: number): string {
  return (val ?? '').trim().slice(0, max);
}

export function safeUrl(val: string): string {
  const trimmed = (val ?? '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed.slice(0, LIMITS.url);
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed.slice(0, LIMITS.url);
  }
  return '';
}

export function makeSafeId(prefix = 'item'): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${rand}`.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 64);
}

export function formatIndonesianDate(date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function categoryLabel(cat: NoteCategory): string {
  return NOTE_CATEGORIES.find((c) => c.value === cat)?.label ?? cat;
}

export function albumLabel(album: GalleryAlbum): string {
  return GALLERY_ALBUMS.find((a) => a.value === album)?.label ?? album;
}

export function scheduleCategoryLabel(cat: ScheduleCategory): string {
  return SCHEDULE_CATEGORIES.find((c) => c.value === cat)?.label ?? cat;
}
