import React, { useRef, useState } from 'react';
import { ImagePlus, Link2, Trash2, Upload } from 'lucide-react';
import { compressImageFile, saveLocalPhoto } from '../lib/photoStore';
import { makeSafeId } from '../types/santri';
import { SmartImage } from './SmartImage';

interface ImagePickerFieldProps {
  label: string;
  imageUrl: string;
  localImageId: string;
  onChange: (next: { imageUrl: string; localImageId: string }) => void;
  aspectClass?: string;
  localVersion?: number;
  onLocalPhotoSaved?: () => void;
}

export const ImagePickerField: React.FC<ImagePickerFieldProps> = ({
  label,
  imageUrl,
  localImageId,
  onChange,
  aspectClass = 'aspect-[16/10]',
  localVersion = 0,
  onLocalPhotoSaved,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlDraft, setUrlDraft] = useState(imageUrl);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Pilih berkas gambar (JPG, PNG, atau WebP).');
      return;
    }
    setBusy(true);
    setErrorMsg('');
    try {
      const compressed = await compressImageFile(file, 1280, 0.82);
      const id = makeSafeId('img');
      await saveLocalPhoto(id, compressed);
      onChange({ imageUrl: '', localImageId: id });
      onLocalPhotoSaved?.();
    } catch {
      setErrorMsg('Gagal memproses foto. Silakan coba foto lain.');
    } finally {
      setBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const applyUrl = () => {
    const trimmed = urlDraft.trim();
    if (trimmed && !trimmed.startsWith('https://') && !trimmed.startsWith('http://') && !trimmed.startsWith('/')) {
      setErrorMsg('Masukkan tautan gambar yang diawali https:// atau http://');
      return;
    }
    setErrorMsg('');
    onChange({ imageUrl: trimmed, localImageId: '' });
    setShowUrlInput(false);
  };

  const hasPhoto = Boolean(imageUrl || localImageId);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF]">{label}</span>
        {hasPhoto && (
          <button
            type="button"
            onClick={() => {
              onChange({ imageUrl: '', localImageId: '' });
              setUrlDraft('');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8B3A3A] dark:text-[#E29595] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Hapus Foto
          </button>
        )}
      </div>

      <div className={`relative overflow-hidden rounded-xl border border-[#DCE2DD] dark:border-[#293831] bg-[#EDF0EC] dark:bg-[#131C18] ${aspectClass}`}>
        {hasPhoto ? (
          <SmartImage
            url={imageUrl}
            localImageId={localImageId}
            localVersion={localVersion}
            alt={label}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#5B6B62] dark:text-[#96A89E] p-4 text-center">
            <ImagePlus className="w-8 h-8 opacity-70" strokeWidth={1.5} />
            <p className="text-xs">Belum ada foto. Unggah dari HP/komputer atau gunakan tautan gambar.</p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          disabled={busy}
          onClick={() => fileInputRef.current?.click()}
          className="min-h-[42px] inline-flex items-center gap-2 rounded-lg bg-[#14533C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F3F2E] dark:bg-[#2F7D5B] dark:hover:bg-[#286B4E] transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" />
          {busy ? 'Memproses...' : 'Pilih dari Perangkat'}
        </button>

        <button
          type="button"
          onClick={() => {
            setUrlDraft(imageUrl);
            setShowUrlInput((prev) => !prev);
          }}
          className="min-h-[42px] inline-flex items-center gap-2 rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#18231E] px-4 py-2 text-xs font-medium text-[#2A3730] dark:text-[#DCE6DF] hover:bg-[#F1F4F1] dark:hover:bg-[#202F28] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Link2 className="w-3.5 h-3.5" />
          Tautan Gambar
        </button>
      </div>

      {showUrlInput && (
        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <input
            type="url"
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            placeholder="https://contoh.com/foto.jpg"
            className="flex-1 min-h-[42px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#121A16] px-3 py-2 text-sm text-[#18211C] dark:text-[#EDF2EE] focus:outline-none focus:ring-2 focus:ring-[#14533C]/30"
          />
          <button
            type="button"
            onClick={applyUrl}
            className="min-h-[42px] rounded-lg bg-[#18211C] dark:bg-[#EDF2EE] px-4 py-2 text-xs font-semibold text-white dark:text-[#18211C] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Terapkan
          </button>
        </div>
      )}

      {errorMsg && <p className="text-xs text-[#9E3434] dark:text-[#E89B9B]">{errorMsg}</p>}
      {localImageId && (
        <p className="text-xs text-[#5B6B62] dark:text-[#96A89E]">
          Foto ini tersimpan rapi di perangkat Anda (offline & cepat). Gunakan fitur Cadangkan Data di Profil untuk menyimpan salinan penuh.
        </p>
      )}
    </div>
  );
};
