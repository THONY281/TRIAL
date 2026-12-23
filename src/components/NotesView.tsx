import React, { useEffect, useMemo, useState } from 'react';
import { Pencil, Pin, Plus, Search, Trash2, X } from 'lucide-react';
import {
  categoryLabel,
  clampStr,
  formatIndonesianDate,
  LIMITS,
  makeSafeId,
  NOTE_CATEGORIES,
  NoteCategory,
  SantriNote,
} from '../types/santri';
import { SmartImage } from './SmartImage';
import { ImagePickerField } from './ImagePickerField';

interface NotesViewProps {
  notes: SantriNote[];
  ownerId: string;
  localVersion: number;
  selectedNote: SantriNote | null;
  openCreateTrigger: number;
  onSelectNote: (note: SantriNote | null) => void;
  onSaveNote: (note: SantriNote, isNew: boolean) => void;
  onDeleteNote: (noteId: string) => void;
  onLocalPhotoSaved: () => void;
}

export const NotesView: React.FC<NotesViewProps> = ({
  notes,
  ownerId,
  localVersion,
  selectedNote,
  openCreateTrigger,
  onSelectNote,
  onSaveNote,
  onDeleteNote,
  onLocalPhotoSaved,
}) => {
  const [filterCat, setFilterCat] = useState<'semua' | NoteCategory>('semua');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingNote, setEditingNote] = useState<SantriNote | null>(null);
  const [isNewNote, setIsNewNote] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [readerFontSize, setReaderFontSize] = useState<'normal' | 'besar'>('normal');

  const startCreate = () => {
    setIsNewNote(true);
    setConfirmDeleteId(null);
    setEditingNote({
      id: makeSafeId('note'),
      ownerId,
      title: '',
      category: 'catatan',
      arabicText: '',
      body: '',
      dateLabel: formatIndonesianDate(),
      pinned: false,
      coverUrl: '',
      coverLocalImageId: '',
    });
  };

  useEffect(() => {
    if (openCreateTrigger > 0) {
      startCreate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openCreateTrigger]);

  const startEdit = (note: SantriNote) => {
    setIsNewNote(false);
    setConfirmDeleteId(null);
    setEditingNote({ ...note });
  };

  const filteredNotes = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return [...notes]
      .filter((note) => (filterCat === 'semua' ? true : note.category === filterCat))
      .filter(
        (note) =>
          !q ||
          note.title.toLowerCase().includes(q) ||
          note.body.toLowerCase().includes(q) ||
          note.dateLabel.toLowerCase().includes(q)
      )
      .sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [notes, filterCat, searchTerm]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNote) return;
    const title = clampStr(editingNote.title, LIMITS.noteTitle);
    if (!title) return;
    const cleanNote: SantriNote = {
      ...editingNote,
      title,
      arabicText: clampStr(editingNote.arabicText, LIMITS.noteArabic),
      body: clampStr(editingNote.body, LIMITS.noteBody),
      dateLabel: clampStr(editingNote.dateLabel || formatIndonesianDate(), LIMITS.dateLabel),
    };
    onSaveNote(cleanNote, isNewNote);
    setEditingNote(null);
    onSelectNote(cleanNote);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#18211C] dark:text-[#EDF2EE]">
            Tulisan & Catatan
          </h1>
          <p className="mt-1 text-sm text-[#4E5D55] dark:text-[#A4B4AA]">
            Simpan rangkuman kajian, catatan harian, puisi, dan tulisan pribadi Anda.
          </p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#14533C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0F3F2E] dark:bg-[#2F7D5B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tulis Baru</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EAEFEA] dark:bg-[#17221D] overflow-x-auto">
          <button
            type="button"
            onClick={() => setFilterCat('semua')}
            className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filterCat === 'semua'
                ? 'bg-white dark:bg-[#24342D] text-[#18211C] dark:text-[#EDF2EE] shadow-xs'
                : 'text-[#4E5D55] dark:text-[#9AB0A4] hover:text-[#18211C] dark:hover:text-white'
            }`}
          >
            Semua
          </button>
          {NOTE_CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => setFilterCat(cat.value)}
              className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filterCat === cat.value
                  ? 'bg-white dark:bg-[#24342D] text-[#18211C] dark:text-[#EDF2EE] shadow-xs'
                  : 'text-[#4E5D55] dark:text-[#9AB0A4] hover:text-[#18211C] dark:hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-[#6B7A72] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari judul atau isi tulisan..."
            className="w-full min-h-[44px] rounded-xl border border-[#DCE2DD] dark:border-[#26332D] bg-white dark:bg-[#141E1A] pl-10 pr-4 py-2 text-sm text-[#18211C] dark:text-[#EDF2EE] focus:outline-none focus:ring-2 focus:ring-[#14533C]/30"
          />
        </div>
      </div>

      {/* Notes Grid */}
      {filteredNotes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredNotes.map((note) => (
            <article
              key={note.id}
              className="group flex flex-col rounded-2xl border border-[#E0E6E1] dark:border-[#24322C] bg-white dark:bg-[#141E1A] overflow-hidden hover:border-[#14533C]/40 dark:hover:border-[#52B788]/40 transition-colors"
            >
              {(note.coverUrl || note.coverLocalImageId) && (
                <button
                  type="button"
                  onClick={() => onSelectNote(note)}
                  className="aspect-[16/10] w-full overflow-hidden bg-[#EAEFEA] dark:bg-[#192620] cursor-pointer"
                >
                  <SmartImage
                    url={note.coverUrl}
                    localImageId={note.coverLocalImageId}
                    localVersion={localVersion}
                    alt={note.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </button>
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

                <button
                  type="button"
                  onClick={() => onSelectNote(note)}
                  className="mt-2.5 text-left cursor-pointer"
                >
                  <h2 className="font-display text-xl font-semibold text-[#18211C] dark:text-[#EDF2EE] line-clamp-2 group-hover:text-[#14533C] dark:group-hover:text-[#7EC4A0] transition-colors">
                    {note.title}
                  </h2>
                  {note.arabicText && (
                    <p className="mt-2 font-arabic text-lg text-[#14533C] dark:text-[#D4B86E] line-clamp-1">
                      {note.arabicText}
                    </p>
                  )}
                  <p className="mt-2 text-sm text-[#4E5D55] dark:text-[#A4B4AA] line-clamp-3 leading-relaxed">
                    {note.body}
                  </p>
                </button>

                <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-[#EFF2EF] dark:border-[#1E2B25]">
                  <button
                    type="button"
                    onClick={() => onSelectNote(note)}
                    className="text-xs font-semibold text-[#14533C] dark:text-[#7EC4A0] hover:underline cursor-pointer"
                  >
                    Baca Lengkap
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Sematkan tulisan"
                      onClick={() => onSaveNote({ ...note, pinned: !note.pinned }, false)}
                      className={`min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                        note.pinned
                          ? 'text-[#9E7C32] dark:text-[#D4B86E] bg-[#9E7C32]/10'
                          : 'text-[#6B7A72] hover:bg-[#F2F5F2] dark:hover:bg-[#1D2A24]'
                      }`}
                    >
                      <Pin className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Edit tulisan"
                      onClick={() => startEdit(note)}
                      className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg text-[#4E5D55] dark:text-[#A4B4AA] hover:bg-[#F2F5F2] dark:hover:bg-[#1D2A24] transition-colors cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#CFD8D1] dark:border-[#2C3B34] p-12 text-center">
          <p className="font-display text-lg text-[#2A3730] dark:text-[#DCE6DF]">
            Tidak ada tulisan ditemukan
          </p>
          <p className="mt-1.5 text-sm text-[#5B6B62] dark:text-[#96A89E]">
            Coba ubah kata kunci pencarian atau buat catatan baru.
          </p>
          <button
            type="button"
            onClick={startCreate}
            className="mt-5 min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#14533C] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Tulis Baru
          </button>
        </div>
      )}

      {/* Reading Modal */}
      {selectedNote && !editingNote && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => {
            setConfirmDeleteId(null);
            onSelectNote(null);
          }}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-[#DCE2DD] dark:border-[#293831] bg-white dark:bg-[#141E1A] max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-[#EAEEEA] dark:border-[#223029]">
              <div className="flex items-center gap-2 text-xs text-[#5B6B62] dark:text-[#96A89E] truncate">
                <span>{categoryLabel(selectedNote.category)}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedNote.dateLabel}</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setReaderFontSize((prev) => (prev === 'normal' ? 'besar' : 'normal'))
                  }
                  className="min-h-[38px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] px-2.5 py-1 text-xs font-medium text-[#2A3730] dark:text-[#DCE6DF] cursor-pointer"
                >
                  {readerFontSize === 'normal' ? 'A+' : 'A−'}
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(selectedNote)}
                  className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg bg-[#14533C] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  aria-label="Tutup"
                  onClick={() => {
                    setConfirmDeleteId(null);
                    onSelectNote(null);
                  }}
                  className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg text-[#5B6B62] hover:bg-[#F1F4F1] dark:hover:bg-[#202F28] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto flex-1">
              {(selectedNote.coverUrl || selectedNote.coverLocalImageId) && (
                <div className="aspect-[16/9] w-full bg-[#EAEFEA] dark:bg-[#192620]">
                  <SmartImage
                    url={selectedNote.coverUrl}
                    localImageId={selectedNote.coverLocalImageId}
                    localVersion={localVersion}
                    alt={selectedNote.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="p-6 sm:p-8 space-y-5">
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#18211C] dark:text-[#EDF2EE] leading-tight text-balance">
                  {selectedNote.title}
                </h2>
                {selectedNote.arabicText && (
                  <p className="font-arabic text-2xl sm:text-3xl text-[#14533C] dark:text-[#D4B86E] py-2 border-y border-[#EAEEEA] dark:border-[#223029]">
                    {selectedNote.arabicText}
                  </p>
                )}
                <div
                  className={`whitespace-pre-wrap leading-[1.85] text-[#28342E] dark:text-[#DCE6DF] ${
                    readerFontSize === 'besar' ? 'text-lg' : 'text-[15px]'
                  }`}
                >
                  {selectedNote.body || 'Tulisan ini belum memiliki isi. Tekan tombol Edit untuk mulai menulis.'}
                </div>
              </div>
            </div>

            <div className="px-6 py-3.5 border-t border-[#EAEEEA] dark:border-[#223029] flex items-center justify-between gap-3">
              {confirmDeleteId === selectedNote.id ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#9E3434] dark:text-[#E89B9B]">Hapus tulisan ini?</span>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteNote(selectedNote.id);
                      setConfirmDeleteId(null);
                      onSelectNote(null);
                    }}
                    className="min-h-[38px] rounded-lg bg-[#9E3434] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    Ya, Hapus
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(null)}
                    className="min-h-[38px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] px-3 py-1.5 text-xs font-medium text-[#2A3730] dark:text-[#DCE6DF] cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(selectedNote.id)}
                  className="min-h-[38px] inline-flex items-center gap-1.5 text-xs font-medium text-[#9E3434] dark:text-[#E89B9B] hover:underline cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Hapus Tulisan
                </button>
              )}

              <button
                type="button"
                onClick={() => onSelectNote(null)}
                className="min-h-[38px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] px-4 py-1.5 text-xs font-medium text-[#2A3730] dark:text-[#DCE6DF] cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Editor Modal */}
      {editingNote && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setEditingNote(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-[#DCE2DD] dark:border-[#293831] bg-white dark:bg-[#141E1A] max-h-[92vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#EAEEEA] dark:border-[#223029]">
              <h3 className="font-display text-xl font-semibold text-[#18211C] dark:text-[#EDF2EE]">
                {isNewNote ? 'Tulis Catatan Baru' : 'Edit Tulisan'}
              </h3>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setEditingNote(null)}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-[#5B6B62] hover:bg-[#F1F4F1] dark:hover:bg-[#202F28] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF]">
                  Judul Tulisan
                </label>
                <input
                  required
                  type="text"
                  maxLength={LIMITS.noteTitle}
                  value={editingNote.title}
                  onChange={(e) => setEditingNote({ ...editingNote, title: e.target.value })}
                  placeholder="Contoh: Rangkuman Kitab Ta'lim Muta'allim"
                  className="mt-1.5 w-full min-h-[46px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#101815] px-3.5 py-2 text-sm text-[#18211C] dark:text-[#EDF2EE] focus:outline-none focus:ring-2 focus:ring-[#14533C]/30"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF]">
                    Kategori
                  </label>
                  <select
                    value={editingNote.category}
                    onChange={(e) =>
                      setEditingNote({ ...editingNote, category: e.target.value as NoteCategory })
                    }
                    className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#101815] px-3 py-2 text-sm text-[#18211C] dark:text-[#EDF2EE]"
                  >
                    {NOTE_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF]">
                    Tanggal
                  </label>
                  <input
                    required
                    type="text"
                    maxLength={LIMITS.dateLabel}
                    value={editingNote.dateLabel}
                    onChange={(e) => setEditingNote({ ...editingNote, dateLabel: e.target.value })}
                    placeholder="Contoh: 12 Rajab 1447 H"
                    className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#101815] px-3.5 py-2 text-sm text-[#18211C] dark:text-[#EDF2EE]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF]">
                  Teks Arab / Dalil (Opsional)
                </label>
                <textarea
                  rows={2}
                  maxLength={LIMITS.noteArabic}
                  value={editingNote.arabicText}
                  onChange={(e) => setEditingNote({ ...editingNote, arabicText: e.target.value })}
                  placeholder="Masukkan ayat, hadits, atau syair Arab..."
                  className="mt-1.5 w-full rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#101815] px-3.5 py-2 text-lg font-arabic text-[#18211C] dark:text-[#EDF2EE]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF]">
                  Isi Tulisan
                </label>
                <textarea
                  rows={8}
                  maxLength={LIMITS.noteBody}
                  value={editingNote.body}
                  onChange={(e) => setEditingNote({ ...editingNote, body: e.target.value })}
                  placeholder="Tulis catatan, kajian, puisi, atau cerita Anda di sini..."
                  className="mt-1.5 w-full rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#101815] px-3.5 py-3 text-sm leading-relaxed text-[#18211C] dark:text-[#EDF2EE]"
                />
              </div>

              <ImagePickerField
                label="Foto Sampul Tulisan (Opsional)"
                imageUrl={editingNote.coverUrl}
                localImageId={editingNote.coverLocalImageId}
                localVersion={localVersion}
                onLocalPhotoSaved={onLocalPhotoSaved}
                onChange={({ imageUrl, localImageId }) =>
                  setEditingNote({
                    ...editingNote,
                    coverUrl: imageUrl,
                    coverLocalImageId: localImageId,
                  })
                }
              />

              <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={editingNote.pinned}
                  onChange={(e) => setEditingNote({ ...editingNote, pinned: e.target.checked })}
                  className="w-4 h-4 rounded accent-[#14533C]"
                />
                <span className="text-sm text-[#2A3730] dark:text-[#DCE6DF]">
                  Sematkan tulisan ini di bagian paling atas
                </span>
              </label>

              <div className="pt-4 border-t border-[#EAEEEA] dark:border-[#223029] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingNote(null)}
                  className="min-h-[44px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] px-4 py-2 text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-lg bg-[#14533C] px-6 py-2 text-sm font-semibold text-white hover:bg-[#0F3F2E] cursor-pointer"
                >
                  Simpan Tulisan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
