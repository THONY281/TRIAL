import React, { useMemo, useState } from 'react';
import { Check, Pencil, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import {
  clampStr,
  DailySchedule,
  LIMITS,
  makeSafeId,
  SCHEDULE_CATEGORIES,
  ScheduleCategory,
  scheduleCategoryLabel,
} from '../types/santri';

interface ScheduleViewProps {
  schedules: DailySchedule[];
  ownerId: string;
  onSaveSchedule: (item: DailySchedule, isNew: boolean) => void;
  onToggleSchedule: (item: DailySchedule) => void;
  onResetAllCompleted: () => void;
  onDeleteSchedule: (scheduleId: string) => void;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  schedules,
  ownerId,
  onSaveSchedule,
  onToggleSchedule,
  onResetAllCompleted,
  onDeleteSchedule,
}) => {
  const [editingItem, setEditingItem] = useState<DailySchedule | null>(null);
  const [isNewItem, setIsNewItem] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const sortedSchedules = useMemo(
    () => [...schedules].sort((a, b) => a.time.localeCompare(b.time)),
    [schedules]
  );

  const completedCount = schedules.filter((s) => s.completed).length;
  const pct = schedules.length > 0 ? Math.round((completedCount / schedules.length) * 100) : 0;
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;

  const startCreate = () => {
    setIsNewItem(true);
    setConfirmDeleteId(null);
    setEditingItem({
      id: makeSafeId('sch'),
      ownerId,
      time: '06:00',
      title: '',
      location: '',
      category: 'ngaji',
      notes: '',
      completed: false,
    });
  };

  const startEdit = (item: DailySchedule) => {
    setIsNewItem(false);
    setConfirmDeleteId(null);
    setEditingItem({ ...item });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    const title = clampStr(editingItem.title, LIMITS.scheduleTitle);
    if (!title) return;
    onSaveSchedule(
      {
        ...editingItem,
        time: /^\d{2}:\d{2}$/.test(editingItem.time) ? editingItem.time : '05:00',
        title,
        location: clampStr(editingItem.location, LIMITS.location),
        notes: clampStr(editingItem.notes, LIMITS.scheduleNotes),
      },
      isNewItem
    );
    setEditingItem(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#18211C] dark:text-[#EDF2EE]">
            Jadwal Harian
          </h1>
          <p className="mt-1 text-sm text-[#4E5D55] dark:text-[#A4B4AA]">
            Atur rutinitas ibadah, ngaji, belajar, dan kegiatan Anda setiap hari.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {completedCount > 0 && (
            <button
              type="button"
              onClick={onResetAllCompleted}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#141E1A] px-4 py-2 text-xs font-medium text-[#2A3730] dark:text-[#DCE6DF] hover:bg-[#F2F5F2] dark:hover:bg-[#1D2A24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Centang
            </button>
          )}
          <button
            type="button"
            onClick={startCreate}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#14533C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0F3F2E] dark:bg-[#2F7D5B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Tambah Agenda
          </button>
        </div>
      </div>

      {/* Progress Strip */}
      <div className="rounded-2xl border border-[#E0E6E1] dark:border-[#24322C] bg-white dark:bg-[#141E1A] p-5 sm:p-6 flex items-center gap-5">
        <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
          <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
            <circle
              cx="32"
              cy="32"
              r={radius}
              fill="none"
              strokeWidth="5"
              className="stroke-[#E4EAE5] dark:stroke-[#23322B]"
            />
            <circle
              cx="32"
              cy="32"
              r={radius}
              fill="none"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="stroke-[#14533C] dark:stroke-[#52B788] transition-all duration-300"
            />
          </svg>
          <span className="absolute text-xs font-semibold text-[#18211C] dark:text-[#EDF2EE] tabular-nums">
            {pct}%
          </span>
        </div>

        <div>
          <p className="font-display text-lg font-semibold text-[#18211C] dark:text-[#EDF2EE] tabular-nums">
            {completedCount} dari {schedules.length} agenda selesai
          </p>
          <p className="text-sm text-[#4E5D55] dark:text-[#A4B4AA]">
            Ketuk lingkaran di samping agenda untuk menandai selesai.
          </p>
        </div>
      </div>

      {/* Schedule List */}
      {sortedSchedules.length > 0 ? (
        <div className="rounded-2xl border border-[#E0E6E1] dark:border-[#24322C] bg-white dark:bg-[#141E1A] divide-y divide-[#EAEEEA] dark:divide-[#202E27]">
          {sortedSchedules.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-3 sm:gap-4 px-4 sm:px-6 py-4 hover:bg-[#F8FAF8] dark:hover:bg-[#192520] transition-colors"
            >
              <button
                type="button"
                aria-label={item.completed ? 'Tandai belum selesai' : 'Tandai selesai'}
                onClick={() => onToggleSchedule(item)}
                className="min-h-[44px] min-w-[44px] -ml-2 inline-flex items-center justify-center shrink-0 cursor-pointer"
              >
                <span
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                    item.completed
                      ? 'bg-[#14533C] border-[#14533C] dark:bg-[#52B788] dark:border-[#52B788] text-white dark:text-[#0D1411]'
                      : 'border-[#B8C4BC] dark:border-[#42554C]'
                  }`}
                >
                  {item.completed && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                </span>
              </button>

              <span className="w-14 shrink-0 text-sm font-semibold text-[#14533C] dark:text-[#7EC4A0] tabular-nums">
                {item.time}
              </span>

              <button
                type="button"
                onClick={() => startEdit(item)}
                className="min-w-0 flex-1 text-left cursor-pointer"
              >
                <p
                  className={`text-sm sm:text-[15px] font-semibold truncate ${
                    item.completed
                      ? 'line-through text-[#7B8A82] dark:text-[#6D8176]'
                      : 'text-[#18211C] dark:text-[#EDF2EE]'
                  }`}
                >
                  {item.title}
                </p>
                <p className="mt-0.5 text-xs text-[#5B6B62] dark:text-[#96A89E] truncate">
                  {scheduleCategoryLabel(item.category)}
                  {item.location ? ` · ${item.location}` : ''}
                  {item.notes ? ` · ${item.notes}` : ''}
                </p>
              </button>

              <button
                type="button"
                aria-label="Edit agenda"
                onClick={() => startEdit(item)}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-[#4E5D55] dark:text-[#A4B4AA] hover:bg-[#ECEFED] dark:hover:bg-[#22312A] shrink-0 cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#CFD8D1] dark:border-[#2C3B34] p-12 text-center">
          <p className="font-display text-lg text-[#2A3730] dark:text-[#DCE6DF]">
            Jadwal masih kosong
          </p>
          <p className="mt-1.5 text-sm text-[#5B6B62] dark:text-[#96A89E]">
            Tambahkan agenda harian Anda mulai dari pagi hingga malam.
          </p>
        </div>
      )}

      {/* Editor Modal */}
      {editingItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setEditingItem(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#DCE2DD] dark:border-[#293831] bg-white dark:bg-[#141E1A] p-6 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-xl font-semibold text-[#18211C] dark:text-[#EDF2EE]">
                {isNewItem ? 'Tambah Agenda Baru' : 'Edit Agenda'}
              </h3>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setEditingItem(null)}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-[#5B6B62] hover:bg-[#F1F4F1] dark:hover:bg-[#202F28] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF]">
                    Waktu
                  </label>
                  <input
                    required
                    type="time"
                    value={editingItem.time}
                    onChange={(e) => setEditingItem({ ...editingItem, time: e.target.value })}
                    className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#101815] px-3 py-2 text-sm text-[#18211C] dark:text-[#EDF2EE] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF]">
                    Kategori
                  </label>
                  <select
                    value={editingItem.category}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, category: e.target.value as ScheduleCategory })
                    }
                    className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#101815] px-3 py-2 text-sm text-[#18211C] dark:text-[#EDF2EE]"
                  >
                    {SCHEDULE_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF]">
                  Nama Kegiatan
                </label>
                <input
                  required
                  type="text"
                  maxLength={LIMITS.scheduleTitle}
                  value={editingItem.title}
                  onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                  placeholder="Contoh: Ngaji Ba'da Subuh"
                  className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#101815] px-3.5 py-2 text-sm text-[#18211C] dark:text-[#EDF2EE]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF]">
                  Tempat (Opsional)
                </label>
                <input
                  type="text"
                  maxLength={LIMITS.location}
                  value={editingItem.location}
                  onChange={(e) => setEditingItem({ ...editingItem, location: e.target.value })}
                  placeholder="Contoh: Serambi Masjid"
                  className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#101815] px-3.5 py-2 text-sm text-[#18211C] dark:text-[#EDF2EE]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#2A3730] dark:text-[#DCE6DF]">
                  Catatan Singkat (Opsional)
                </label>
                <textarea
                  rows={2}
                  maxLength={LIMITS.scheduleNotes}
                  value={editingItem.notes}
                  onChange={(e) => setEditingItem({ ...editingItem, notes: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-[#D4DCD6] dark:border-[#2C3B34] bg-white dark:bg-[#101815] px-3.5 py-2 text-sm text-[#18211C] dark:text-[#EDF2EE]"
                />
              </div>

              <div className="pt-3 border-t border-[#EAEEEA] dark:border-[#223029] flex flex-wrap items-center justify-between gap-3">
                {!isNewItem ? (
                  confirmDeleteId === editingItem.id ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#9E3434] dark:text-[#E89B9B]">Hapus?</span>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteSchedule(editingItem.id);
                          setEditingItem(null);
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
                      onClick={() => setConfirmDeleteId(editingItem.id)}
                      className="min-h-[40px] inline-flex items-center gap-1.5 text-xs font-medium text-[#9E3434] dark:text-[#E89B9B] hover:underline cursor-pointer"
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
                    onClick={() => setEditingItem(null)}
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
