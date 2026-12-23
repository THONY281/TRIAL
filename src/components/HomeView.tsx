import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  albumLabel,
  AppProfile,
  categoryLabel,
  clampStr,
  DailyQuote,
  DailySchedule,
  GalleryPhoto,
  LIMITS,
  makeSafeId,
  SantriNote,
  TabId,
} from '../types/santri';
import { SmartImage } from './SmartImage';
import { PWAInstallButton } from './PWAInstallButton';

interface HomeViewProps {
  profile: AppProfile;
  notes: SantriNote[];
  gallery: GalleryPhoto[];
  schedules: DailySchedule[];
  quotes: DailyQuote[];
  localVersion: number;
  ownerId: string;
  onNavigate: (tab: TabId) => void;
  onOpenNote: (note: SantriNote) => void;
  onNewNote: () => void;
  onOpenPhoto: (photo: GalleryPhoto) => void;
  onEditHome: () => void;
  onSaveQuote: (quote: DailyQuote, isNew: boolean) => void;
  onDeleteQuote: (quoteId: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  profile,
  notes,
  gallery,
  schedules,
  quotes,
  localVersion,
  ownerId,
  onNavigate,
  onOpenNote,
  onNewNote,
  onOpenPhoto,
  onEditHome,
  onSaveQuote,
  onDeleteQuote,
}) => {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [editingQuote, setEditingQuote] = useState<DailyQuote | null>(null);
  const [isNewQuote, setIsNewQuote] = useState(false);
  const [confirmDeleteQuoteId, setConfirmDeleteQuoteId] = useState<string | null>(null);

  const safeIdx = quotes.length > 0 ? quoteIdx % quotes.length : 0;
  const activeQuote = quotes[safeIdx] ?? null;

  const pinnedAndRecent = [...notes]
    .sort((a, b) => Number(b.pinned) - Number(a.pinned))
    .slice(0, 3);

  const recentPhotos = gallery.slice(0, 4);
  const completedCount = schedules.filter((s) => s.completed).length;

  const openQuoteEditor = (quote?: DailyQuote) => {
    setConfirmDeleteQuoteId(null);
    if (quote) {
      setIsNewQuote(false);
      setEditingQuote({ ...quote });
    } else {
      setIsNewQuote(true);
      setEditingQuote({
        id: makeSafeId('quote'),
        ownerId,
        arabic: '',
        translation: '',
        source: '',
        isActive: quotes.length === 0,
      });
    }
  };

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuote) return;
    const translation = clampStr(editingQuote.translation, LIMITS.quoteTranslation);
    if (!translation) return;
    onSaveQuote(
      {
        ...editingQuote,
        arabic: clampStr(editingQuote.arabic, LIMITS.quoteArabic),
        translation,
        source: clampStr(editingQuote.source, LIMITS.quoteSource),
      },
      isNewQuote
    );
    if (isNewQuote) {
      setQuoteIdx(quotes.length);
    }
    setEditingQuote(null);
  };

  return (
    <div className="space-y-10 md:space-y-14">
      {/* Split Hero — balanced height, single focal anchor */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between rounded-2xl border border-[#E0E6E1] dark:border-[#24322C] bg-white dark:bg-[#141E1A] p-6 sm:p-8 lg:p-10">
          <div>
            <p className="text-xs font-medium text-[#14533C] dark:text-[#7EC4A0] tracking-wide">
              {profile.pesantrenName || 'Catatan Pribadi Santri'}
              {profile.city ? ` · ${profile.city}` : ''}
            </p>
            <h1 className="mt-4 font-display text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.12] font-semibold text-[#18211C] dark:text-[#EDF2EE] text-balance">
              {profile.heroGreeting || "Assalamu'alaikum"}
            </h1>
            <p className="mt-3 text-base font-medium text-[#37463E] dark:text-[#C4D1C9]">
              {profile.ownerName}
              {profile.appSubtitle ? ` — ${profile.appSubtitle}` : ''}
            </p>
            <p className="mt-4 text-[15px] leading-relaxed text-[#4E5D55] dark:text-[#A4B4AA] max-w-[60ch]">
              {profile.heroDescription}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onNewNote}
              className="min-h-[46px] inline-flex items-center gap-2 rounded-lg bg-[#14533C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0F3F2E] dark:bg-[#2F7D5B] dark:hover:bg-[#26694C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tulis Baru</span>
            </button>

            <button
              type="button"
              onClick={onEditHome}
              className="min-h-[46px] inline-flex items-center gap-2 rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-transparent px-4 py-2.5 text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF] hover:bg-[#F2F5F2] dark:hover:bg-[#1D2A24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Pencil className="w-4 h-4" />
              <span>Edit Beranda</span>
            </button>

            <PWAInstallButton compact />
          </div>
        </div>

        <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-0 overflow-hidden rounded-2xl border border-[#E0E6E1] dark:border-[#24322C] bg-[#E8ECE9] dark:bg-[#141E1A]">
          <SmartImage
            url={profile.heroImageUrl}
            localImageId={profile.heroLocalImageId}
            localVersion={localVersion}
            alt={profile.appName}
            fallbackLabel={profile.appName}
            className="w-full h-full object-cover lg:absolute lg:inset-0"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-4">
            <p className="text-sm text-white/95 font-medium line-clamp-2 max-w-md">
              {profile.motto || profile.appSubtitle}
            </p>
            <button
              type="button"
              onClick={onEditHome}
              aria-label="Ganti foto sampul"
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg bg-black/50 backdrop-blur-sm px-3 py-2 text-xs font-medium text-white hover:bg-black/65 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              Ganti Foto
            </button>
          </div>
        </div>
      </section>

      {/* Full-width Summary Strip */}
      <section className="grid grid-cols-2 md:grid-cols-4 border-y border-[#DDE3DE] dark:border-[#24322C] divide-y md:divide-y-0 md:divide-x divide-[#DDE3DE] dark:divide-[#24322C]">
        <button
          type="button"
          onClick={() => onNavigate('tulisan')}
          className="py-5 px-4 text-left hover:bg-[#EFF2EE] dark:hover:bg-[#141E1A] transition-colors cursor-pointer"
        >
          <p className="text-xs text-[#5B6B62] dark:text-[#96A89E]">Tulisan & Catatan</p>
          <p className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#18211C] dark:text-[#EDF2EE] tabular-nums">
            {notes.length}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('galeri')}
          className="py-5 px-4 text-left hover:bg-[#EFF2EE] dark:hover:bg-[#141E1A] transition-colors cursor-pointer"
        >
          <p className="text-xs text-[#5B6B62] dark:text-[#96A89E]">Foto Galeri</p>
          <p className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#18211C] dark:text-[#EDF2EE] tabular-nums">
            {gallery.length}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('jadwal')}
          className="py-5 px-4 text-left hover:bg-[#EFF2EE] dark:hover:bg-[#141E1A] transition-colors cursor-pointer"
        >
          <p className="text-xs text-[#5B6B62] dark:text-[#96A89E]">Agenda Harian</p>
          <p className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#18211C] dark:text-[#EDF2EE] tabular-nums">
            {schedules.length}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('jadwal')}
          className="py-5 px-4 text-left hover:bg-[#EFF2EE] dark:hover:bg-[#141E1A] transition-colors cursor-pointer"
        >
          <p className="text-xs text-[#5B6B62] dark:text-[#96A89E]">Selesai Hari Ini</p>
          <p className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#14533C] dark:text-[#7EC4A0] tabular-nums">
            {completedCount}/{schedules.length}
          </p>
        </button>
      </section>

      {/* Editable Mutiara Hikmah */}
      <section className="rounded-2xl border border-[#E0E6E1] dark:border-[#24322C] bg-white dark:bg-[#141E1A] p-6 sm:p-8 lg:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#18211C] dark:text-[#EDF2EE]">
              Mutiara Hikmah
            </h2>
            <p className="mt-0.5 text-xs text-[#5B6B62] dark:text-[#96A89E] tabular-nums">
              {quotes.length > 0 ? `Kutipan ${safeIdx + 1} dari ${quotes.length}` : 'Belum ada kutipan'}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {quotes.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Kutipan sebelumnya"
                  onClick={() => setQuoteIdx((prev) => (prev - 1 + quotes.length) % quotes.length)}
                  className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] text-[#2A3730] dark:text-[#DCE6DF] hover:bg-[#F2F5F2] dark:hover:bg-[#1D2A24] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Kutipan berikutnya"
                  onClick={() => setQuoteIdx((prev) => (prev + 1) % quotes.length)}
                  className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] text-[#2A3730] dark:text-[#DCE6DF] hover:bg-[#F2F5F2] dark:hover:bg-[#1D2A24] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
            {activeQuote && (
              <button
                type="button"
                onClick={() => openQuoteEditor(activeQuote)}
                className="min-h-[42px] inline-flex items-center gap-1.5 rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] px-3.5 py-2 text-xs font-medium text-[#2A3730] dark:text-[#DCE6DF] hover:bg-[#F2F5F2] dark:hover:bg-[#1D2A24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit
              </button>
            )}
            <button
              type="button"
              onClick={() => openQuoteEditor()}
              className="min-h-[42px] inline-flex items-center gap-1.5 rounded-lg bg-[#14533C] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0F3F2E] dark:bg-[#2F7D5B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah
            </button>
          </div>
        </div>

        {activeQuote ? (
          <div className="mt-6 max-w-3xl">
            {activeQuote.arabic && (
              <p className="font-arabic text-2xl sm:text-3xl text-[#14533C] dark:text-[#D4B86E] leading-[2.1]">
                {activeQuote.arabic}
              </p>
            )}
            <p className="mt-3 font-display text-lg sm:text-xl leading-relaxed text-[#1E2923] dark:text-[#E5ECE7]">
              “{activeQuote.translation}”
            </p>
            {activeQuote.source && (
              <p className="mt-3 text-sm text-[#5B6B62] dark:text-[#96A89E]">
                {activeQuote.source}
              </p>
            )}
          </div>
        ) : (
          <p className="mt-6 text-sm text-[#5B6B62] dark:text-[#96A89E]">
            Tambahkan ayat, hadits, atau nasihat favorit Anda agar tampil setiap hari di beranda.
          </p>
        )}
      </section>

      {/* Latest Writings Preview */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold text-[#18211C] dark:text-[#EDF2EE]">
            Tulisan Terbaru
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('tulisan')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#14533C] dark:text-[#7EC4A0] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Lihat Semua
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {pinnedAndRecent.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {pinnedAndRecent.map((note) => (
              <button
                key={note.id}
                type="button"
                onClick={() => onOpenNote(note)}
                className="group flex flex-col text-left rounded-2xl border border-[#E0E6E1] dark:border-[#24322C] bg-white dark:bg-[#141E1A] overflow-hidden hover:border-[#14533C]/40 dark:hover:border-[#52B788]/40 transition-colors cursor-pointer"
              >
                {(note.coverUrl || note.coverLocalImageId) && (
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#EAEFEA] dark:bg-[#192620]">
                    <SmartImage
                      url={note.coverUrl}
                      localImageId={note.coverLocalImageId}
                      localVersion={localVersion}
                      alt={note.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                )}
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-xs text-[#5B6B62] dark:text-[#96A89E]">
                    <span>{categoryLabel(note.category)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{note.dateLabel}</span>
                    {note.pinned && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#9E7C32] dark:text-[#D4B86E] font-medium">
                          Disematkan
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="mt-2.5 font-display text-lg font-semibold text-[#18211C] dark:text-[#EDF2EE] line-clamp-2">
                    {note.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#4E5D55] dark:text-[#A4B4AA] line-clamp-3 leading-relaxed">
                    {note.body}
                  </p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#CFD8D1] dark:border-[#2C3B34] p-8 text-center">
            <p className="text-sm text-[#5B6B62] dark:text-[#96A89E]">
              Belum ada tulisan. Mulai catatan pertama Anda sekarang.
            </p>
          </div>
        )}
      </section>

      {/* Gallery Preview */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold text-[#18211C] dark:text-[#EDF2EE]">
            Galeri Momen
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('galeri')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#14533C] dark:text-[#7EC4A0] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Buka Galeri
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {recentPhotos.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {recentPhotos.map((photo) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => onOpenPhoto(photo)}
                className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#E0E6E1] dark:border-[#24322C] bg-[#EAEFEA] dark:bg-[#141E1A] text-left cursor-pointer"
              >
                <SmartImage
                  url={photo.imageUrl}
                  localImageId={photo.localImageId}
                  localVersion={localVersion}
                  alt={photo.title}
                  fallbackLabel={photo.title}
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3.5">
                  <p className="text-[11px] text-white/80">{albumLabel(photo.album)}</p>
                  <p className="text-sm font-semibold text-white truncate">{photo.title}</p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#CFD8D1] dark:border-[#2C3B34] p-8 text-center">
            <p className="text-sm text-[#5B6B62] dark:text-[#96A89E]">
              Galeri masih kosong. Unggah foto kenangan pertama Anda di menu Galeri.
            </p>
          </div>
        )}
      </section>

      {/* Quote Editor Modal */}
      {editingQuote && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setEditingQuote(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#DCE2DD] dark:border-[#293831] bg-white dark:bg-[#151F1B] p-6 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-xl font-semibold text-[#18211C] dark:text-[#EDF2EE]">
                {isNewQuote ? 'Tambah Kutipan Hikmah' : 'Edit Kutipan Hikmah'}
              </h3>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setEditingQuote(null)}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-[#5B6B62] hover:bg-[#F1F4F1] dark:hover:bg-[#202F28] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleQuoteSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF]">
                  Teks Arab (Opsional)
                </label>
                <textarea
                  rows={2}
                  maxLength={LIMITS.quoteArabic}
                  value={editingQuote.arabic}
                  onChange={(e) => setEditingQuote({ ...editingQuote, arabic: e.target.value })}
                  placeholder="مثال: مَنْ جَدَّ وَجَدَ"
                  className="mt-1.5 w-full rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#101815] px-3.5 py-2.5 text-lg font-arabic text-[#18211C] dark:text-[#EDF2EE] focus:outline-none focus:ring-2 focus:ring-[#14533C]/30"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF]">
                  Arti / Kata Mutiara
                </label>
                <textarea
                  required
                  rows={3}
                  maxLength={LIMITS.quoteTranslation}
                  value={editingQuote.translation}
                  onChange={(e) => setEditingQuote({ ...editingQuote, translation: e.target.value })}
                  placeholder="Tuliskan nasihat, terjemahan, atau kata mutiara..."
                  className="mt-1.5 w-full rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#101815] px-3.5 py-2.5 text-sm text-[#18211C] dark:text-[#EDF2EE] focus:outline-none focus:ring-2 focus:ring-[#14533C]/30"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF]">
                  Sumber (Opsional)
                </label>
                <input
                  type="text"
                  maxLength={LIMITS.quoteSource}
                  value={editingQuote.source}
                  onChange={(e) => setEditingQuote({ ...editingQuote, source: e.target.value })}
                  placeholder="Contoh: HR. Muslim / Imam Asy-Syafi'i"
                  className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#101815] px-3.5 py-2 text-sm text-[#18211C] dark:text-[#EDF2EE] focus:outline-none focus:ring-2 focus:ring-[#14533C]/30"
                />
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                {!isNewQuote && quotes.length > 0 ? (
                  confirmDeleteQuoteId === editingQuote.id ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#9E3434] dark:text-[#E89B9B]">Hapus kutipan?</span>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteQuote(editingQuote.id);
                          setEditingQuote(null);
                          setQuoteIdx(0);
                        }}
                        className="min-h-[38px] rounded-lg bg-[#9E3434] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        Ya, Hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteQuoteId(null)}
                        className="min-h-[38px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] px-3 py-1.5 text-xs font-medium text-[#2A3730] dark:text-[#DCE6DF] cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteQuoteId(editingQuote.id)}
                      className="min-h-[42px] inline-flex items-center gap-1.5 text-xs font-medium text-[#9E3434] dark:text-[#E89B9B] hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Hapus
                    </button>
                  )
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingQuote(null)}
                    className="min-h-[44px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] px-4 py-2 text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF] cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="min-h-[44px] rounded-lg bg-[#14533C] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0F3F2E] cursor-pointer"
                  >
                    Simpan
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
