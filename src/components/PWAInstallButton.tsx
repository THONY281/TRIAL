import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../lib/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return compact ? null : (
      <p className="text-sm text-[#14533C] dark:text-[#7EC4A0] font-medium">
        Aplikasi sudah terpasang di perangkat ini.
      </p>
    );
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          compact
            ? 'min-h-[40px] inline-flex items-center gap-2 rounded-lg border border-[#CFD8D1] dark:border-[#2C3B34] bg-white dark:bg-[#17221D] px-3.5 py-2 text-xs font-semibold text-[#14533C] dark:text-[#86CFA9] hover:bg-[#EEF2EF] dark:hover:bg-[#1F2D27] transition-colors whitespace-nowrap shrink-0 cursor-pointer'
            : 'min-h-[46px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#14533C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0F3F2E] dark:bg-[#2F7D5B] dark:hover:bg-[#26694C] transition-colors whitespace-nowrap shrink-0 cursor-pointer'
        }
      >
        <Download className="w-4 h-4" />
        <span>{isInstallable ? 'Pasang ke HP' : 'Cara Pasang ke HP'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#DCE2DD] dark:border-[#293831] bg-white dark:bg-[#151F1B] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#14533C]/10 dark:bg-[#52B788]/15 flex items-center justify-center text-[#14533C] dark:text-[#7EC4A0]">
                  <Smartphone className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-semibold text-[#18211C] dark:text-[#EDF2EE]">
                  Pasang seperti Aplikasi HP
                </h3>
              </div>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setShowGuide(false)}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-[#5B6B62] hover:bg-[#F1F4F1] dark:hover:bg-[#202F28] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm text-[#394840] dark:text-[#C5D2CA] list-decimal list-inside leading-relaxed">
                <li>Buka halaman ini menggunakan browser Safari.</li>
                <li>Ketuk tombol Bagikan (Share) di bagian bawah layar.</li>
                <li>Pilih menu Tambah ke Layar Utama (Add to Home Screen).</li>
                <li>Ketuk Tambah agar ikon aplikasi muncul di layar HP.</li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-sm text-[#394840] dark:text-[#C5D2CA] list-decimal list-inside leading-relaxed">
                <li>Buka halaman ini menggunakan Google Chrome di HP Android.</li>
                <li>Ketuk ikon titik tiga di pojok kanan atas browser.</li>
                <li>Pilih Instal Aplikasi atau Tambahkan ke Layar Utama.</li>
                <li>Setelah terpasang, aplikasi dapat dibuka layar penuh seperti APK.</li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full min-h-[44px] rounded-lg bg-[#14533C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0F3F2E] transition-colors cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 md:bottom-5 left-4 z-50 flex items-center gap-2 rounded-lg bg-[#9E7C32] px-3.5 py-2 text-xs font-medium text-white shadow-md">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Mode Offline — Data tersimpan di perangkat.</span>
    </div>
  );
};
