import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  BookOpen,
  CalendarDays,
  Home,
  Images,
  Plus,
  UserRound,
} from 'lucide-react';
import { auth, googleProvider, testConnection } from './lib/firebase';
import {
  exportWorkspaceAsJson,
  loadLocalWorkspace,
  loadThemePreference,
  saveLocalWorkspace,
  saveThemePreference,
} from './lib/localStore';
import { deleteLocalPhoto, getAllLocalPhotos, saveLocalPhoto } from './lib/photoStore';
import { createDefaultWorkspace } from './lib/defaults';
import {
  deleteCloudNote,
  deleteCloudPhoto,
  deleteCloudQuote,
  deleteCloudSchedule,
  fetchCloudWorkspace,
  resetAllCloudSchedules,
  saveCloudNote,
  saveCloudPhoto,
  saveCloudProfile,
  saveCloudQuote,
  saveCloudSchedule,
  seedCloudWorkspace,
  toggleCloudSchedule,
} from './lib/firestoreSync';
import {
  AppProfile,
  DailyQuote,
  DailySchedule,
  GalleryPhoto,
  SantriNote,
  SantriWorkspaceData,
  TabId,
} from './types/santri';
import { HomeView } from './components/HomeView';
import { NotesView } from './components/NotesView';
import { GalleryView } from './components/GalleryView';
import { ScheduleView } from './components/ScheduleView';
import { ProfileView } from './components/ProfileView';
import { OfflineIndicator } from './components/PWAInstallButton';

const NAV_ITEMS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'beranda', label: 'Beranda', icon: Home },
  { id: 'tulisan', label: 'Tulisan', icon: BookOpen },
  { id: 'galeri', label: 'Galeri', icon: Images },
  { id: 'jadwal', label: 'Jadwal', icon: CalendarDays },
  { id: 'profil', label: 'Profil', icon: UserRound },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('beranda');
  const [workspace, setWorkspace] = useState<SantriWorkspaceData>(() => loadLocalWorkspace());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadThemePreference());
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'local' | 'syncing' | 'synced' | 'error'>('local');
  const [localVersion, setLocalVersion] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const [selectedNote, setSelectedNote] = useState<SantriNote | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryPhoto | null>(null);
  const [openCreateNoteTrigger, setOpenCreateNoteTrigger] = useState(0);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  // Apply dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveThemePreference(theme);
  }, [theme]);

  // Keep browser tab title synced with user's custom app name
  useEffect(() => {
    const name = workspace.profile.appName?.trim() || 'Ruang Santri';
    document.title = name;
  }, [workspace.profile.appName]);

  // Persist local workspace cache
  useEffect(() => {
    saveLocalWorkspace(workspace);
  }, [workspace]);

  // Startup Firestore connectivity check
  useEffect(() => {
    testConnection();
  }, []);

  // Auth listener + initial cloud sync
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setSyncStatus('local');
        return;
      }
      setSyncStatus('syncing');
      try {
        const cloud = await fetchCloudWorkspace(nextUser.uid);
        if (cloud) {
          setWorkspace(cloud);
        } else {
          const currentLocal = loadLocalWorkspace();
          await seedCloudWorkspace(nextUser.uid, currentLocal);
        }
        setSyncStatus('synced');
      } catch {
        setSyncStatus('error');
        showToast('Gagal menyinkronkan ke cloud. Data lokal tetap aman.');
      }
    });
    return unsubscribe;
  }, []);

  const ownerId = user?.uid || 'local';

  const handleSaveProfile = async (nextProfile: AppProfile) => {
    const merged: AppProfile = { ...nextProfile, ownerId };
    setWorkspace((prev) => ({ ...prev, profile: merged }));
    if (user) {
      setSyncStatus('syncing');
      try {
        await saveCloudProfile(user.uid, merged);
        setSyncStatus('synced');
        showToast('Profil tersimpan ke cloud.');
      } catch {
        setSyncStatus('error');
        showToast('Tersimpan di perangkat (cloud belum terhubung).');
      }
    } else {
      showToast('Perubahan profil tersimpan.');
    }
  };

  const handleSaveNote = async (note: SantriNote, isNew: boolean) => {
    const clean: SantriNote = { ...note, ownerId };
    setWorkspace((prev) => ({
      ...prev,
      notes: isNew
        ? [clean, ...prev.notes]
        : prev.notes.map((n) => (n.id === clean.id ? clean : n)),
    }));
    if (user) {
      setSyncStatus('syncing');
      try {
        await saveCloudNote(user.uid, clean, isNew);
        setSyncStatus('synced');
      } catch {
        setSyncStatus('error');
      }
    }
    showToast(isNew ? 'Tulisan baru ditambahkan.' : 'Tulisan diperbarui.');
  };

  const handleDeleteNote = async (noteId: string) => {
    const target = workspace.notes.find((n) => n.id === noteId);
    setWorkspace((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== noteId),
    }));
    if (target?.coverLocalImageId) {
      await deleteLocalPhoto(target.coverLocalImageId);
    }
    if (user) {
      setSyncStatus('syncing');
      try {
        await deleteCloudNote(user.uid, noteId);
        setSyncStatus('synced');
      } catch {
        setSyncStatus('error');
      }
    }
    showToast('Tulisan dihapus.');
  };

  const handleSavePhoto = async (photo: GalleryPhoto, isNew: boolean) => {
    const clean: GalleryPhoto = { ...photo, ownerId };
    setWorkspace((prev) => ({
      ...prev,
      gallery: isNew
        ? [clean, ...prev.gallery]
        : prev.gallery.map((p) => (p.id === clean.id ? clean : p)),
    }));
    if (user) {
      setSyncStatus('syncing');
      try {
        await saveCloudPhoto(user.uid, clean, isNew);
        setSyncStatus('synced');
      } catch {
        setSyncStatus('error');
      }
    }
    showToast(isNew ? 'Foto ditambahkan ke galeri.' : 'Data foto diperbarui.');
  };

  const handleDeletePhoto = async (photoId: string) => {
    const target = workspace.gallery.find((p) => p.id === photoId);
    setWorkspace((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((p) => p.id !== photoId),
    }));
    if (target?.localImageId) {
      await deleteLocalPhoto(target.localImageId);
    }
    if (user) {
      setSyncStatus('syncing');
      try {
        await deleteCloudPhoto(user.uid, photoId);
        setSyncStatus('synced');
      } catch {
        setSyncStatus('error');
      }
    }
    showToast('Foto dihapus.');
  };

  const handleSaveSchedule = async (item: DailySchedule, isNew: boolean) => {
    const clean: DailySchedule = { ...item, ownerId };
    setWorkspace((prev) => ({
      ...prev,
      schedules: isNew
        ? [...prev.schedules, clean]
        : prev.schedules.map((s) => (s.id === clean.id ? clean : s)),
    }));
    if (user) {
      setSyncStatus('syncing');
      try {
        await saveCloudSchedule(user.uid, clean, isNew);
        setSyncStatus('synced');
      } catch {
        setSyncStatus('error');
      }
    }
    showToast(isNew ? 'Agenda ditambahkan.' : 'Agenda diperbarui.');
  };

  const handleToggleSchedule = async (item: DailySchedule) => {
    const nextDone = !item.completed;
    setWorkspace((prev) => ({
      ...prev,
      schedules: prev.schedules.map((s) =>
        s.id === item.id ? { ...s, completed: nextDone } : s
      ),
    }));
    if (user) {
      try {
        await toggleCloudSchedule(user.uid, item.id, nextDone);
      } catch {
        setSyncStatus('error');
      }
    }
  };

  const handleResetAllCompleted = async () => {
    setWorkspace((prev) => ({
      ...prev,
      schedules: prev.schedules.map((s) => ({ ...s, completed: false })),
    }));
    if (user) {
      try {
        await resetAllCloudSchedules(user.uid, workspace.schedules);
      } catch {
        setSyncStatus('error');
      }
    }
    showToast('Semua centang jadwal direset.');
  };

  const handleDeleteSchedule = async (scheduleId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      schedules: prev.schedules.filter((s) => s.id !== scheduleId),
    }));
    if (user) {
      try {
        await deleteCloudSchedule(user.uid, scheduleId);
      } catch {
        setSyncStatus('error');
      }
    }
    showToast('Agenda dihapus.');
  };

  const handleSaveQuote = async (quote: DailyQuote, isNew: boolean) => {
    const clean: DailyQuote = { ...quote, ownerId };
    setWorkspace((prev) => ({
      ...prev,
      quotes: isNew
        ? [...prev.quotes, clean]
        : prev.quotes.map((q) => (q.id === clean.id ? clean : q)),
    }));
    if (user) {
      try {
        await saveCloudQuote(user.uid, clean, isNew);
      } catch {
        setSyncStatus('error');
      }
    }
    showToast(isNew ? 'Kutipan ditambahkan.' : 'Kutipan diperbarui.');
  };

  const handleDeleteQuote = async (quoteId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      quotes: prev.quotes.filter((q) => q.id !== quoteId),
    }));
    if (user) {
      try {
        await deleteCloudQuote(user.uid, quoteId);
      } catch {
        setSyncStatus('error');
      }
    }
    showToast('Kutipan dihapus.');
  };

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Berhasil masuk dengan Google.');
    } catch {
      showToast('Gagal masuk. Silakan coba lagi.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    showToast('Keluar dari akun. Mode lokal aktif.');
  };

  const handleExportBackup = async () => {
    const photos = await getAllLocalPhotos();
    exportWorkspaceAsJson(workspace, photos);
    showToast('Cadangan data berhasil diunduh.');
  };

  const handleImportBackup = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as {
        data?: SantriWorkspaceData;
        localPhotos?: Record<string, string>;
      };
      if (!parsed.data || !parsed.data.profile) {
        showToast('Format file cadangan tidak sesuai.');
        return;
      }
      if (parsed.localPhotos && typeof parsed.localPhotos === 'object') {
        const entries = Object.entries(parsed.localPhotos);
        for (const [id, dataUrl] of entries) {
          if (typeof dataUrl === 'string' && dataUrl.startsWith('data:image/')) {
            await saveLocalPhoto(id, dataUrl);
          }
        }
        setLocalVersion((v) => v + 1);
      }
      const next: SantriWorkspaceData = {
        profile: { ...parsed.data.profile, ownerId },
        notes: Array.isArray(parsed.data.notes) ? parsed.data.notes : [],
        gallery: Array.isArray(parsed.data.gallery) ? parsed.data.gallery : [],
        schedules: Array.isArray(parsed.data.schedules) ? parsed.data.schedules : [],
        quotes: Array.isArray(parsed.data.quotes) ? parsed.data.quotes : [],
      };
      setWorkspace(next);
      if (user) {
        await seedCloudWorkspace(user.uid, next);
      }
      showToast('Data cadangan berhasil dipulihkan.');
    } catch {
      showToast('Gagal membaca file cadangan.');
    }
  };

  const handleResetDefaults = () => {
    const fresh = createDefaultWorkspace(ownerId);
    setWorkspace(fresh);
    showToast('Tampilan dikembalikan ke contoh awal.');
  };

  const handleQuickNewNote = () => {
    setActiveTab('tulisan');
    setSelectedNote(null);
    setOpenCreateNoteTrigger((t) => t + 1);
  };

  const handleOpenNoteFromHome = (note: SantriNote) => {
    setSelectedNote(note);
    setActiveTab('tulisan');
  };

  const handleOpenPhotoFromHome = (photo: GalleryPhoto) => {
    setSelectedPhoto(photo);
    setActiveTab('galeri');
  };

  const navigateTo = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const appDisplayName = workspace.profile.appName || 'Ruang Santri';

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F4] text-[#18211C] dark:bg-[#0D1411] dark:text-[#EDF2EE]">
      {/* Top Bar — strict 3-zone contract on desktop, compact single row on mobile */}
      <header className="sticky top-0 z-30 border-b border-[#DFE5E0] dark:border-[#212F29] bg-[#F6F7F4]/92 dark:bg-[#0D1411]/92 backdrop-blur-md pt-safe">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('beranda')}
            className="font-display text-lg md:text-xl font-semibold tracking-tight text-[#14533C] dark:text-[#EDF2EE] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {appDisplayName}
          </button>

          {/* Zone 2: Clean text nav links (Desktop) */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#14533C] dark:border-[#52B788] text-[#14533C] dark:text-[#EDF2EE]'
                      : 'border-transparent text-[#4E5D55] dark:text-[#96A89E] hover:text-[#18211C] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleQuickNewNote}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg bg-[#14533C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F3F2E] dark:bg-[#2F7D5B] dark:hover:bg-[#26694C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tulis Baru</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 md:pt-10 pb-24 md:pb-14">
        {activeTab === 'beranda' && (
          <HomeView
            profile={workspace.profile}
            notes={workspace.notes}
            gallery={workspace.gallery}
            schedules={workspace.schedules}
            quotes={workspace.quotes}
            localVersion={localVersion}
            ownerId={ownerId}
            onNavigate={navigateTo}
            onOpenNote={handleOpenNoteFromHome}
            onNewNote={handleQuickNewNote}
            onOpenPhoto={handleOpenPhotoFromHome}
            onEditHome={() => navigateTo('profil')}
            onSaveQuote={handleSaveQuote}
            onDeleteQuote={handleDeleteQuote}
          />
        )}

        {activeTab === 'tulisan' && (
          <NotesView
            notes={workspace.notes}
            ownerId={ownerId}
            localVersion={localVersion}
            selectedNote={selectedNote}
            openCreateTrigger={openCreateNoteTrigger}
            onSelectNote={setSelectedNote}
            onSaveNote={handleSaveNote}
            onDeleteNote={handleDeleteNote}
            onLocalPhotoSaved={() => setLocalVersion((v) => v + 1)}
          />
        )}

        {activeTab === 'galeri' && (
          <GalleryView
            gallery={workspace.gallery}
            ownerId={ownerId}
            localVersion={localVersion}
            selectedPhoto={selectedPhoto}
            onSelectPhoto={setSelectedPhoto}
            onSavePhoto={handleSavePhoto}
            onDeletePhoto={handleDeletePhoto}
            onLocalPhotoSaved={() => setLocalVersion((v) => v + 1)}
          />
        )}

        {activeTab === 'jadwal' && (
          <ScheduleView
            schedules={workspace.schedules}
            ownerId={ownerId}
            onSaveSchedule={handleSaveSchedule}
            onToggleSchedule={handleToggleSchedule}
            onResetAllCompleted={handleResetAllCompleted}
            onDeleteSchedule={handleDeleteSchedule}
          />
        )}

        {activeTab === 'profil' && (
          <ProfileView
            profile={workspace.profile}
            theme={theme}
            user={user}
            authReady={authReady}
            syncStatus={syncStatus}
            localVersion={localVersion}
            onSaveProfile={handleSaveProfile}
            onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onResetDefaults={handleResetDefaults}
            onLocalPhotoSaved={() => setLocalVersion((v) => v + 1)}
          />
        )}
      </main>

      {/* Quiet Desktop Footer */}
      <footer className="hidden md:block border-t border-[#DFE5E0] dark:border-[#212F29] py-6">
        <div className="mx-auto max-w-7xl px-6 lg:px-8 flex items-center justify-between gap-4 text-xs text-[#5B6B62] dark:text-[#96A89E]">
          <p>
            {appDisplayName}
            {workspace.profile.pesantrenName ? ` · ${workspace.profile.pesantrenName}` : ''}
          </p>
          <p>{workspace.profile.ownerName}</p>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Navigation Bar (Thumb Zone) */}
      <nav
        aria-label="Navigasi utama"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#DFE5E0] dark:border-[#212F29] bg-[#F6F7F4]/95 dark:bg-[#0D1411]/95 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-5 h-16 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#14533C] dark:text-[#7EC4A0]'
                    : 'text-[#5B6B62] dark:text-[#8CA094]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-medium leading-none">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 right-4 z-50 rounded-xl bg-[#18211C] dark:bg-[#EDF2EE] px-4 py-2.5 text-xs font-medium text-white dark:text-[#18211C] shadow-lg"
        >
          {toast}
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
