import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  AppProfile,
  clampStr,
  DailyQuote,
  DailySchedule,
  GalleryPhoto,
  LIMITS,
  safeUrl,
  SantriNote,
  SantriWorkspaceData,
} from '../types/santri';
import { createDefaultWorkspace } from './defaults';

const LIST_LIMIT = 100;

function sanitizeProfilePayload(profile: AppProfile, uid: string) {
  return {
    ownerId: uid,
    appName: clampStr(profile.appName || 'Ruang Santri', LIMITS.appName),
    appSubtitle: clampStr(profile.appSubtitle, LIMITS.appSubtitle),
    ownerName: clampStr(profile.ownerName || 'Santri', LIMITS.ownerName),
    pesantrenName: clampStr(profile.pesantrenName, LIMITS.pesantrenName),
    city: clampStr(profile.city, LIMITS.city),
    motto: clampStr(profile.motto, LIMITS.motto),
    heroGreeting: clampStr(profile.heroGreeting, LIMITS.heroGreeting),
    heroDescription: clampStr(profile.heroDescription, LIMITS.heroDescription),
    heroImageUrl: safeUrl(profile.heroImageUrl),
    heroLocalImageId: clampStr(profile.heroLocalImageId, LIMITS.localImageId),
    avatarUrl: safeUrl(profile.avatarUrl),
    avatarLocalImageId: clampStr(profile.avatarLocalImageId, LIMITS.localImageId),
    updatedAt: serverTimestamp(),
  };
}

function sanitizeNotePayload(note: SantriNote, uid: string, isCreate: boolean) {
  const base = {
    ownerId: uid,
    title: clampStr(note.title || 'Tanpa Judul', LIMITS.noteTitle),
    category: note.category,
    arabicText: clampStr(note.arabicText, LIMITS.noteArabic),
    body: clampStr(note.body, LIMITS.noteBody),
    dateLabel: clampStr(note.dateLabel || '-', LIMITS.dateLabel),
    pinned: Boolean(note.pinned),
    coverUrl: safeUrl(note.coverUrl),
    coverLocalImageId: clampStr(note.coverLocalImageId, LIMITS.localImageId),
    updatedAt: serverTimestamp(),
  };
  return isCreate ? { ...base, createdAt: serverTimestamp() } : base;
}

function sanitizePhotoPayload(photo: GalleryPhoto, uid: string, isCreate: boolean) {
  const base = {
    ownerId: uid,
    title: clampStr(photo.title || 'Momen Santri', LIMITS.photoTitle),
    album: photo.album,
    caption: clampStr(photo.caption, LIMITS.photoCaption),
    location: clampStr(photo.location, LIMITS.location),
    dateLabel: clampStr(photo.dateLabel || '-', LIMITS.dateLabel),
    imageUrl: safeUrl(photo.imageUrl),
    localImageId: clampStr(photo.localImageId, LIMITS.localImageId),
    updatedAt: serverTimestamp(),
  };
  return isCreate ? { ...base, createdAt: serverTimestamp() } : base;
}

function sanitizeSchedulePayload(schedule: DailySchedule, uid: string, isCreate: boolean) {
  const cleanTime = /^\d{2}:\d{2}$/.test(schedule.time) ? schedule.time : '05:00';
  const base = {
    ownerId: uid,
    time: cleanTime,
    title: clampStr(schedule.title || 'Kegiatan', LIMITS.scheduleTitle),
    location: clampStr(schedule.location, LIMITS.location),
    category: schedule.category,
    notes: clampStr(schedule.notes, LIMITS.scheduleNotes),
    completed: Boolean(schedule.completed),
    updatedAt: serverTimestamp(),
  };
  return isCreate ? { ...base, createdAt: serverTimestamp() } : base;
}

function sanitizeQuotePayload(quote: DailyQuote, uid: string, isCreate: boolean) {
  const base = {
    ownerId: uid,
    arabic: clampStr(quote.arabic, LIMITS.quoteArabic),
    translation: clampStr(quote.translation || '-', LIMITS.quoteTranslation),
    source: clampStr(quote.source, LIMITS.quoteSource),
    isActive: Boolean(quote.isActive),
    updatedAt: serverTimestamp(),
  };
  return isCreate ? { ...base, createdAt: serverTimestamp() } : base;
}

export async function fetchCloudWorkspace(uid: string): Promise<SantriWorkspaceData | null> {
  const profilePath = `users/${uid}/profile/main`;
  try {
    const profileSnap = await getDoc(doc(db, 'users', uid, 'profile', 'main'));
    if (!profileSnap.exists()) {
      return null;
    }

    const [notesSnap, gallerySnap, schedulesSnap, quotesSnap] = await Promise.all([
      getDocs(query(collection(db, 'users', uid, 'notes'), limit(LIST_LIMIT))),
      getDocs(query(collection(db, 'users', uid, 'gallery'), limit(LIST_LIMIT))),
      getDocs(query(collection(db, 'users', uid, 'schedules'), limit(LIST_LIMIT))),
      getDocs(query(collection(db, 'users', uid, 'quotes'), limit(LIST_LIMIT))),
    ]);

    const defaults = createDefaultWorkspace(uid);
    const profileData = profileSnap.data() as Partial<AppProfile>;

    return {
      profile: {
        ...defaults.profile,
        ...profileData,
        ownerId: uid,
      },
      notes: notesSnap.docs.map((d) => ({
        ...(d.data() as Omit<SantriNote, 'id'>),
        id: d.id,
        ownerId: uid,
      })),
      gallery: gallerySnap.docs.map((d) => ({
        ...(d.data() as Omit<GalleryPhoto, 'id'>),
        id: d.id,
        ownerId: uid,
      })),
      schedules: schedulesSnap.docs.map((d) => ({
        ...(d.data() as Omit<DailySchedule, 'id'>),
        id: d.id,
        ownerId: uid,
      })),
      quotes: quotesSnap.docs.map((d) => ({
        ...(d.data() as Omit<DailyQuote, 'id'>),
        id: d.id,
        ownerId: uid,
      })),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, profilePath);
  }
}

export async function seedCloudWorkspace(uid: string, source: SantriWorkspaceData): Promise<void> {
  const path = `users/${uid}/profile/main`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'users', uid, 'profile', 'main'), sanitizeProfilePayload(source.profile, uid));

    source.notes.slice(0, 20).forEach((note) => {
      batch.set(doc(db, 'users', uid, 'notes', note.id), sanitizeNotePayload(note, uid, true));
    });
    source.gallery.slice(0, 20).forEach((photo) => {
      batch.set(doc(db, 'users', uid, 'gallery', photo.id), sanitizePhotoPayload(photo, uid, true));
    });
    source.schedules.slice(0, 30).forEach((item) => {
      batch.set(
        doc(db, 'users', uid, 'schedules', item.id),
        sanitizeSchedulePayload(item, uid, true)
      );
    });
    source.quotes.slice(0, 20).forEach((quote) => {
      batch.set(doc(db, 'users', uid, 'quotes', quote.id), sanitizeQuotePayload(quote, uid, true));
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveCloudProfile(uid: string, profile: AppProfile): Promise<void> {
  const path = `users/${uid}/profile/main`;
  try {
    await setDoc(doc(db, 'users', uid, 'profile', 'main'), sanitizeProfilePayload(profile, uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveCloudNote(
  uid: string,
  note: SantriNote,
  isNew: boolean
): Promise<void> {
  const path = `users/${uid}/notes/${note.id}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'users', uid, 'notes', note.id), sanitizeNotePayload(note, uid, true));
    } else {
      await updateDoc(doc(db, 'users', uid, 'notes', note.id), sanitizeNotePayload(note, uid, false));
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteCloudNote(uid: string, noteId: string): Promise<void> {
  const path = `users/${uid}/notes/${noteId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'notes', noteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveCloudPhoto(
  uid: string,
  photo: GalleryPhoto,
  isNew: boolean
): Promise<void> {
  const path = `users/${uid}/gallery/${photo.id}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'users', uid, 'gallery', photo.id), sanitizePhotoPayload(photo, uid, true));
    } else {
      await updateDoc(doc(db, 'users', uid, 'gallery', photo.id), sanitizePhotoPayload(photo, uid, false));
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteCloudPhoto(uid: string, photoId: string): Promise<void> {
  const path = `users/${uid}/gallery/${photoId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'gallery', photoId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveCloudSchedule(
  uid: string,
  schedule: DailySchedule,
  isNew: boolean
): Promise<void> {
  const path = `users/${uid}/schedules/${schedule.id}`;
  try {
    if (isNew) {
      await setDoc(
        doc(db, 'users', uid, 'schedules', schedule.id),
        sanitizeSchedulePayload(schedule, uid, true)
      );
    } else {
      await updateDoc(
        doc(db, 'users', uid, 'schedules', schedule.id),
        sanitizeSchedulePayload(schedule, uid, false)
      );
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function toggleCloudSchedule(
  uid: string,
  scheduleId: string,
  completed: boolean
): Promise<void> {
  const path = `users/${uid}/schedules/${scheduleId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'schedules', scheduleId), {
      completed,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function resetAllCloudSchedules(
  uid: string,
  schedules: DailySchedule[]
): Promise<void> {
  const path = `users/${uid}/schedules`;
  try {
    const batch = writeBatch(db);
    schedules.forEach((item) => {
      batch.update(doc(db, 'users', uid, 'schedules', item.id), {
        completed: false,
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudSchedule(uid: string, scheduleId: string): Promise<void> {
  const path = `users/${uid}/schedules/${scheduleId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'schedules', scheduleId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveCloudQuote(
  uid: string,
  quote: DailyQuote,
  isNew: boolean
): Promise<void> {
  const path = `users/${uid}/quotes/${quote.id}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'users', uid, 'quotes', quote.id), sanitizeQuotePayload(quote, uid, true));
    } else {
      await updateDoc(doc(db, 'users', uid, 'quotes', quote.id), sanitizeQuotePayload(quote, uid, false));
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteCloudQuote(uid: string, quoteId: string): Promise<void> {
  const path = `users/${uid}/quotes/${quoteId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'quotes', quoteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
