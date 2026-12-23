import React, { useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Cloud,
  Download,
  LogIn,
  LogOut,
  Moon,
  RotateCcw,
  Save,
  Sun,
  Upload,
} from 'lucide-react';
import { AppProfile, clampStr, LIMITS } from '../types/santri';
import { ImagePickerField } from './ImagePickerField';
import { SmartImage } from './SmartImage';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileViewProps {
  profile: AppProfile;
  theme: 'light' | 'dark';
  user: User | null;
  authReady: boolean;
  syncStatus: 'local' | 'syncing' | 'synced' | 'error';
  localVersion: number;
  onSaveProfile: (next: AppProfile) => void;
  onToggleTheme: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  onResetDefaults: () => void;
  onLocalPhotoSaved: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  theme,
  user,
  authReady,
  syncStatus,
  localVersion,
  onSaveProfile,
  onToggleTheme,
  onSignIn,
  onSignOut,
  onExportBackup,
  onImportBackup,
  onResetDefaults,
  onLocalPhotoSaved,
}) => {
  const [draft, setDraft] = useState<AppProfile>(profile);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      ...draft,
      appName: clampStr(draft.appName || 'Ruang Santri', LIMITS.appName),
      appSubtitle: clampStr(draft.appSubtitle, LIMITS.appSubtitle),
      ownerName: clampStr(draft.ownerName || 'Santri', LIMITS.ownerName),
      pesantrenName: clampStr(draft.pesantrenName, LIMITS.pesantrenName),
      city: clampStr(draft.city, LIMITS.city),
      motto: clampStr(draft.motto, LIMITS.motto),
      heroGreeting: clampStr(draft.heroGreeting, LIMITS.heroGreeting),
      heroDescription: clampStr(draft.heroDescription, LIMITS.heroDescription),
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2400);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#18211C] dark:text-[#EDF2EE]">
          Profil & Pengaturan
        </h1>
        <p className="mt-1 text-sm text-[#4E5D55] dark:text-[#A4B4AA]">
          Ubah nama aplikasi, foto profil, foto sampul beranda, teks sambutan, tampilan, dan cadangan data Anda.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Main Editable Identity Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 rounded-2xl border border-[#E0E6E1] dark:border-[#24322C] bg-white dark:bg-[#141E1A] p-6 sm:p-8 space-y-6"
        >
          <div className="flex items-center gap-4 pb-6 border-b border-[#EAEEEA] dark:border-[#223029]">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border border-[#DCE2DD] dark:border-[#293831] shrink-0">
              <SmartImage
                url={draft.avatarUrl}
                localImageId={draft.avatarLocalImageId}
                localVersion={localVersion}
                alt={draft.ownerName}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#18211C] dark:text-[#EDF2EE] truncate">
                {draft.appName || 'Ruang Santri'}
              </h2>
              <p className="text-sm text-[#4E5D55] dark:text-[#A4B4AA] truncate">
                {draft.ownerName}
                {draft.pesantrenName ? ` · ${draft.pesantrenName}` : ''}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF]">
                Nama Aplikasi
              </label>
              <input
                required
                type="text"
                maxLength={LIMITS.appName}
                value={draft.appName}
                onChange={(e) => setDraft({ ...draft, appName: e.target.value })}
                className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#101815] px-3.5 py-2 text-sm text-[#18211C] dark:text-[#EDF2EE]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF]">
                Nama Pemilik / Santri
              </label>
              <input
                required
                type="text"
                maxLength={LIMITS.ownerName}
                value={draft.ownerName}
                onChange={(e) => setDraft({ ...draft, ownerName: e.target.value })}
                className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#101815] px-3.5 py-2 text-sm text-[#18211C] dark:text-[#EDF2EE]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF]">
              Subjudul Singkat
            </label>
            <input
              type="text"
              maxLength={LIMITS.appSubtitle}
              value={draft.appSubtitle}
              onChange={(e) => setDraft({ ...draft, appSubtitle: e.target.value })}
              className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#101815] px-3.5 py-2 text-sm text-[#18211C] dark:text-[#EDF2EE]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF]">
                Nama Pesantren / Komunitas
              </label>
              <input
                type="text"
                maxLength={LIMITS.pesantrenName}
                value={draft.pesantrenName}
                onChange={(e) => setDraft({ ...draft, pesantrenName: e.target.value })}
                className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#101815] px-3.5 py-2 text-sm text-[#18211C] dark:text-[#EDF2EE]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF]">
                Kota / Daerah
              </label>
              <input
                type="text"
                maxLength={LIMITS.city}
                value={draft.city}
                onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#101815] px-3.5 py-2 text-sm text-[#18211C] dark:text-[#EDF2EE]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF]">
              Salam Utama Beranda
            </label>
            <input
              type="text"
              maxLength={LIMITS.heroGreeting}
              value={draft.heroGreeting}
              onChange={(e) => setDraft({ ...draft, heroGreeting: e.target.value })}
              className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#101815] px-3.5 py-2 text-sm text-[#18211C] dark:text-[#EDF2EE]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF]">
              Deskripsi Beranda
            </label>
            <textarea
              rows={3}
              maxLength={LIMITS.heroDescription}
              value={draft.heroDescription}
              onChange={(e) => setDraft({ ...draft, heroDescription: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#101815] px-3.5 py-2.5 text-sm text-[#18211C] dark:text-[#EDF2EE]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF]">
              Motto / Kalimat di Atas Foto Sampul
            </label>
            <input
              type="text"
              maxLength={LIMITS.motto}
              value={draft.motto}
              onChange={(e) => setDraft({ ...draft, motto: e.target.value })}
              className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#101815] px-3.5 py-2 text-sm text-[#18211C] dark:text-[#EDF2EE]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <ImagePickerField
              label="Foto Profil"
              imageUrl={draft.avatarUrl}
              localImageId={draft.avatarLocalImageId}
              aspectClass="aspect-square"
              localVersion={localVersion}
              onLocalPhotoSaved={onLocalPhotoSaved}
              onChange={({ imageUrl, localImageId }) =>
                setDraft({ ...draft, avatarUrl: imageUrl, avatarLocalImageId: localImageId })
              }
            />
            <ImagePickerField
              label="Foto Sampul Beranda"
              imageUrl={draft.heroImageUrl}
              localImageId={draft.heroLocalImageId}
              aspectClass="aspect-[4/3]"
              localVersion={localVersion}
              onLocalPhotoSaved={onLocalPhotoSaved}
              onChange={({ imageUrl, localImageId }) =>
                setDraft({ ...draft, heroImageUrl: imageUrl, heroLocalImageId: localImageId })
              }
            />
          </div>

          <div className="pt-4 border-t border-[#EAEEEA] dark:border-[#223029] flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#14533C] dark:text-[#7EC4A0]">
              {savedNotice ? 'Perubahan berhasil disimpan.' : ''}
            </span>
            <button
              type="submit"
              className="min-h-[46px] inline-flex items-center gap-2 rounded-lg bg-[#14533C] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0F3F2E] dark:bg-[#2F7D5B] transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Simpan Perubahan
            </button>
          </div>
        </form>

        {/* Right Side Controls */}
        <div className="lg:col-span-4 space-y-6">
          {/* Install as Mobile App (APK / PWA) */}
          <section className="rounded-2xl border border-[#E0E6E1] dark:border-[#24322C] bg-white dark:bg-[#141E1A] p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#18211C] dark:text-[#EDF2EE]">
              Pasang di HP
            </h2>
            <p className="text-sm text-[#4E5D55] dark:text-[#A4B4AA] leading-relaxed">
              Instal aplikasi ini ke layar utama HP Android atau iPhone agar bisa dibuka layar penuh seperti APK.
            </p>
            <PWAInstallButton />
          </section>

          {/* Theme */}
          <section className="rounded-2xl border border-[#E0E6E1] dark:border-[#24322C] bg-white dark:bg-[#141E1A] p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#18211C] dark:text-[#EDF2EE]">
              Tampilan
            </h2>
            <button
              type="button"
              onClick={onToggleTheme}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-[#F7F9F7] dark:bg-[#1B2722] px-4 py-2.5 text-sm font-medium text-[#18211C] dark:text-[#EDF2EE] hover:bg-[#EEF2EE] dark:hover:bg-[#22312A] transition-colors cursor-pointer"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-4 h-4" />
                  Aktifkan Mode Malam
                </>
              ) : (
                <>
                  <Sun className="w-4 h-4" />
                  Aktifkan Mode Terang
                </>
              )}
            </button>
          </section>

          {/* Cloud Sync (Google / Firestore) */}
          <section className="rounded-2xl border border-[#E0E6E1] dark:border-[#24322C] bg-white dark:bg-[#141E1A] p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Cloud className="w-5 h-5 text-[#14533C] dark:text-[#7EC4A0]" />
              <h2 className="font-display text-lg font-semibold text-[#18211C] dark:text-[#EDF2EE]">
                Sinkronisasi Akun
              </h2>
            </div>

            {user ? (
              <div className="space-y-3">
                <p className="text-sm text-[#394840] dark:text-[#C4D1C9]">
                  Masuk sebagai <strong className="font-semibold">{user.displayName || user.email}</strong>
                </p>
                <p className="text-xs text-[#5B6B62] dark:text-[#96A89E]">
                  Status:{' '}
                  {syncStatus === 'syncing'
                    ? 'Menyinkronkan data...'
                    : syncStatus === 'synced'
                      ? 'Tulisan, jadwal, kutipan, dan profil tersinkron ke cloud.'
                      : syncStatus === 'error'
                        ? 'Gangguan sinkronisasi, data tetap aman di perangkat.'
                        : 'Mode lokal.'}
                </p>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] px-4 py-2 text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF] hover:bg-[#F2F5F2] dark:hover:bg-[#1D2A24] cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Keluar Akun
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-[#4E5D55] dark:text-[#A4B4AA] leading-relaxed">
                  Saat ini semua perubahan tersimpan otomatis di perangkat ini. Masuk dengan Google jika ingin menyimpan tulisan dan jadwal ke cloud.
                </p>
                <button
                  type="button"
                  disabled={!authReady}
                  onClick={onSignIn}
                  className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#14533C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0F3F2E] disabled:opacity-60 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  Masuk dengan Google
                </button>
              </div>
            )}
          </section>

          {/* Backup & Restore */}
          <section className="rounded-2xl border border-[#E0E6E1] dark:border-[#24322C] bg-white dark:bg-[#141E1A] p-6 space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#18211C] dark:text-[#EDF2EE]">
              Cadangkan Data
            </h2>
            <p className="text-xs text-[#4E5D55] dark:text-[#A4B4AA] leading-relaxed">
              Unduh seluruh tulisan, jadwal, kutipan, pengaturan, dan foto perangkat ke satu file cadangan JSON.
            </p>
            <button
              type="button"
              onClick={onExportBackup}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] px-4 py-2 text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF] hover:bg-[#F2F5F2] dark:hover:bg-[#1D2A24] cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Unduh Cadangan (.json)
            </button>

            <input
              ref={importRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImportBackup(file);
                if (importRef.current) importRef.current.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => importRef.current?.click()}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] px-4 py-2 text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF] hover:bg-[#F2F5F2] dark:hover:bg-[#1D2A24] cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              Pulihkan dari File
            </button>

            <div className="pt-2 border-t border-[#EAEEEA] dark:border-[#223029]">
              {confirmReset ? (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[#9E3434] dark:text-[#E89B9B]">Kembalikan contoh awal?</span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onResetDefaults();
                        setConfirmReset(false);
                      }}
                      className="min-h-[36px] rounded-lg bg-[#9E3434] px-3 text-xs font-semibold text-white cursor-pointer"
                    >
                      Ya
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="min-h-[36px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] px-3 text-xs cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#9E3434] dark:text-[#E89B9B] hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Atur Ulang ke Contoh Awal
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
