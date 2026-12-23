import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  albumLabel,
  clampStr,
  formatIndonesianDate,
  GALLERY_ALBUMS,
  GalleryAlbum,
  GalleryPhoto,
  LIMITS,
  makeSafeId,
} from '../types/santri';
import { SmartImage } from './SmartImage';
import { ImagePickerField } from './ImagePickerField';

interface GalleryViewProps {
  gallery: GalleryPhoto[];
  ownerId: string;
  localVersion: number;
  selectedPhoto: GalleryPhoto | null;
  onSelectPhoto: (photo: GalleryPhoto | null) => void;
  onSavePhoto: (photo: GalleryPhoto, isNew: boolean) => void;
  onDeletePhoto: (photoId: string) => void;
  onLocalPhotoSaved: () => void;
}

export const GalleryView: React.FC<GalleryViewProps> = ({
  gallery,
  ownerId,
  localVersion,
  selectedPhoto,
  onSelectPhoto,
  onSavePhoto,
  onDeletePhoto,
  onLocalPhotoSaved,
}) => {
  const [filterAlbum, setFilterAlbum] = useState<'semua' | GalleryAlbum>('semua');
  const [editingPhoto, setEditingPhoto] = useState<GalleryPhoto | null>(null);
  const [isNewPhoto, setIsNewPhoto] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredGallery = useMemo(
    () =>
      gallery.filter((item) => (filterAlbum === 'semua' ? true : item.album === filterAlbum)),
    [gallery, filterAlbum]
  );

  const startCreate = () => {
    setIsNewPhoto(true);
    setConfirmDeleteId(null);
    setEditingPhoto({
      id: makeSafeId('photo'),
      ownerId,
      title: '',
      album: 'kegiatan',
      caption: '',
      location: '',
      dateLabel: formatIndonesianDate(),
      imageUrl: '',
      localImageId: '',
    });
  };

  const startEdit = (photo: GalleryPhoto) => {
    setIsNewPhoto(false);
    setConfirmDeleteId(null);
    setEditingPhoto({ ...photo });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPhoto) return;
    const title = clampStr(editingPhoto.title, LIMITS.photoTitle);
    if (!title) return;
    const clean: GalleryPhoto = {
      ...editingPhoto,
      title,
      caption: clampStr(editingPhoto.caption, LIMITS.photoCaption),
      location: clampStr(editingPhoto.location, LIMITS.location),
      dateLabel: clampStr(editingPhoto.dateLabel || formatIndonesianDate(), LIMITS.dateLabel),
    };
    onSavePhoto(clean, isNewPhoto);
    setEditingPhoto(null);
    onSelectPhoto(clean);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#18211C] dark:text-[#EDF2EE]">
            Galeri Foto
          </h1>
          <p className="mt-1 text-sm text-[#4E5D55] dark:text-[#A4B4AA]">
            Simpan dokumentasi kegiatan, suasana pondok, dan kenangan berharga Anda.
          </p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#14533C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0F3F2E] dark:bg-[#2F7D5B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Foto</span>
        </button>
      </div>

      {/* Album Filter Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EAEFEA] dark:bg-[#17221D] overflow-x-auto w-fit max-w-full">
        <button
          type="button"
          onClick={() => setFilterAlbum('semua')}
          className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            filterAlbum === 'semua'
              ? 'bg-white dark:bg-[#24342D] text-[#18211C] dark:text-[#EDF2EE] shadow-xs'
              : 'text-[#4E5D55] dark:text-[#9AB0A4] hover:text-[#18211C] dark:hover:text-white'
          }`}
        >
          Semua
        </button>
        {GALLERY_ALBUMS.map((album) => (
          <button
            key={album.value}
            type="button"
            onClick={() => setFilterAlbum(album.value)}
            className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filterAlbum === album.value
                ? 'bg-white dark:bg-[#24342D] text-[#18211C] dark:text-[#EDF2EE] shadow-xs'
                : 'text-[#4E5D55] dark:text-[#9AB0A4] hover:text-[#18211C] dark:hover:text-white'
            }`}
          >
            {album.label}
          </button>
        ))}
      </div>

      {/* Photo Grid */}
      {filteredGallery.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGallery.map((photo) => (
            <figure
              key={photo.id}
              className="group rounded-2xl border border-[#E0E6E1] dark:border-[#24322C] bg-white dark:bg-[#141E1A] overflow-hidden"
            >
              <button
                type="button"
                onClick={() => onSelectPhoto(photo)}
                className="relative block aspect-[4/3] w-full overflow-hidden bg-[#EAEFEA] dark:bg-[#192620] cursor-pointer"
              >
                <SmartImage
                  url={photo.imageUrl}
                  localImageId={photo.localImageId}
                  localVersion={localVersion}
                  alt={photo.title}
                  fallbackLabel={photo.title}
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                />
              </button>
              <figcaption className="p-4 flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onSelectPhoto(photo)}
                  className="min-w-0 text-left cursor-pointer"
                >
                  <p className="text-xs text-[#5B6B62] dark:text-[#96A89E]">
                    {albumLabel(photo.album)}
                    {photo.dateLabel ? ` · ${photo.dateLabel}` : ''}
                  </p>
                  <h2 className="mt-1 font-display text-lg font-semibold text-[#18211C] dark:text-[#EDF2EE] truncate">
                    {photo.title}
                  </h2>
                  {photo.caption && (
                    <p className="mt-1 text-xs text-[#4E5D55] dark:text-[#A4B4AA] line-clamp-2">
                      {photo.caption}
                    </p>
                  )}
                </button>
                <button
                  type="button"
                  aria-label="Edit foto"
                  onClick={() => startEdit(photo)}
                  className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg text-[#4E5D55] dark:text-[#A4B4AA] hover:bg-[#F2F5F2] dark:hover:bg-[#1D2A24] shrink-0 cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
              </figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#CFD8D1] dark:border-[#2C3B34] p-12 text-center">
          <p className="font-display text-lg text-[#2A3730] dark:text-[#DCE6DF]">
            Belum ada foto di album ini
          </p>
          <p className="mt-1.5 text-sm text-[#5B6B62] dark:text-[#96A89E]">
            Unggah foto dari galeri HP atau komputer Anda.
          </p>
          <button
            type="button"
            onClick={startCreate}
            className="mt-5 min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#14533C] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Tambah Foto
          </button>
        </div>
      )}

      {/* Lightbox Modal */}
      {selectedPhoto && !editingPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => {
            setConfirmDeleteId(null);
            onSelectPhoto(null);
          }}
        >
          <div
            className="w-full max-w-4xl rounded-2xl bg-white dark:bg-[#141E1A] overflow-hidden max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-black flex-1 min-h-[260px] max-h-[62vh] flex items-center justify-center overflow-hidden">
              <SmartImage
                url={selectedPhoto.imageUrl}
                localImageId={selectedPhoto.localImageId}
                localVersion={localVersion}
                alt={selectedPhoto.title}
                fallbackLabel={selectedPhoto.title}
                className="max-h-[62vh] w-full object-contain"
              />
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => {
                  setConfirmDeleteId(null);
                  onSelectPhoto(null);
                }}
                className="absolute top-3 right-3 min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#5B6B62] dark:text-[#96A89E]">
                    {albumLabel(selectedPhoto.album)}
                    {selectedPhoto.location ? ` · ${selectedPhoto.location}` : ''}
                    {selectedPhoto.dateLabel ? ` · ${selectedPhoto.dateLabel}` : ''}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-[#18211C] dark:text-[#EDF2EE]">
                    {selectedPhoto.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => startEdit(selectedPhoto)}
                  className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg bg-[#14533C] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit Foto
                </button>
              </div>

              {selectedPhoto.caption && (
                <p className="text-sm text-[#394840] dark:text-[#C4D1C9] leading-relaxed">
                  {selectedPhoto.caption}
                </p>
              )}

              <div className="pt-3 border-t border-[#EAEEEA] dark:border-[#223029] flex items-center justify-between">
                {confirmDeleteId === selectedPhoto.id ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#9E3434] dark:text-[#E89B9B]">Hapus foto ini?</span>
                    <button
                      type="button"
                      onClick={() => {
                        onDeletePhoto(selectedPhoto.id);
                        setConfirmDeleteId(null);
                        onSelectPhoto(null);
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
                    onClick={() => setConfirmDeleteId(selectedPhoto.id)}
                    className="min-h-[38px] inline-flex items-center gap-1.5 text-xs font-medium text-[#9E3434] dark:text-[#E89B9B] hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Hapus Foto
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onSelectPhoto(null)}
                  className="min-h-[38px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] px-4 py-1.5 text-xs font-medium text-[#2A3730] dark:text-[#DCE6DF] cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Photo Editor Modal */}
      {editingPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setEditingPhoto(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-[#DCE2DD] dark:border-[#293831] bg-white dark:bg-[#141E1A] max-h-[92vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#EAEEEA] dark:border-[#223029]">
              <h3 className="font-display text-xl font-semibold text-[#18211C] dark:text-[#EDF2EE]">
                {isNewPhoto ? 'Tambah Foto Baru' : 'Edit Foto & Keterangan'}
              </h3>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setEditingPhoto(null)}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-[#5B6B62] hover:bg-[#F1F4F1] dark:hover:bg-[#202F28] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 p-6 space-y-4">
              <ImagePickerField
                label="Foto"
                imageUrl={editingPhoto.imageUrl}
                localImageId={editingPhoto.localImageId}
                localVersion={localVersion}
                onLocalPhotoSaved={onLocalPhotoSaved}
                aspectClass="aspect-[4/3]"
                onChange={({ imageUrl, localImageId }) =>
                  setEditingPhoto({ ...editingPhoto, imageUrl, localImageId })
                }
              />

              <div>
                <label className="block text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF]">
                  Judul Foto
                </label>
                <input
                  required
                  type="text"
                  maxLength={LIMITS.photoTitle}
                  value={editingPhoto.title}
                  onChange={(e) => setEditingPhoto({ ...editingPhoto, title: e.target.value })}
                  placeholder="Contoh: Pagi Hari di Depan Masjid"
                  className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#101815] px-3.5 py-2 text-sm text-[#18211C] dark:text-[#EDF2EE]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF]">
                    Album
                  </label>
                  <select
                    value={editingPhoto.album}
                    onChange={(e) =>
                      setEditingPhoto({ ...editingPhoto, album: e.target.value as GalleryAlbum })
                    }
                    className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#101815] px-3 py-2 text-sm text-[#18211C] dark:text-[#EDF2EE]"
                  >
                    {GALLERY_ALBUMS.map((a) => (
                      <option key={a.value} value={a.value}>
                        {a.label}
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
                    value={editingPhoto.dateLabel}
                    onChange={(e) => setEditingPhoto({ ...editingPhoto, dateLabel: e.target.value })}
                    className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#101815] px-3.5 py-2 text-sm text-[#18211C] dark:text-[#EDF2EE]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF]">
                  Lokasi (Opsional)
                </label>
                <input
                  type="text"
                  maxLength={LIMITS.location}
                  value={editingPhoto.location}
                  onChange={(e) => setEditingPhoto({ ...editingPhoto, location: e.target.value })}
                  placeholder="Contoh: Serambi Masjid / Aula Pondok"
                  className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#101815] px-3.5 py-2 text-sm text-[#18211C] dark:text-[#EDF2EE]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF]">
                  Cerita / Keterangan (Opsional)
                </label>
                <textarea
                  rows={3}
                  maxLength={LIMITS.photoCaption}
                  value={editingPhoto.caption}
                  onChange={(e) => setEditingPhoto({ ...editingPhoto, caption: e.target.value })}
                  placeholder="Tuliskan cerita singkat di balik foto ini..."
                  className="mt-1.5 w-full rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#101815] px-3.5 py-2.5 text-sm text-[#18211C] dark:text-[#EDF2EE]"
                />
              </div>

              <div className="pt-4 border-t border-[#EAEEEA] dark:border-[#223029] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingPhoto(null)}
                  className="min-h-[44px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] px-4 py-2 text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-lg bg-[#14533C] px-6 py-2 text-sm font-semibold text-white hover:bg-[#0F3F2E] cursor-pointer"
                >
                  Simpan Foto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
