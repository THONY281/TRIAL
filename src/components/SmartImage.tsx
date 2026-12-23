import React, { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { getLocalPhoto } from '../lib/photoStore';

interface SmartImageProps {
  url?: string;
  localImageId?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  localVersion?: number;
}

export const SmartImage: React.FC<SmartImageProps> = ({
  url,
  localImageId,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
  localVersion = 0,
}) => {
  const [resolvedSrc, setResolvedSrc] = useState<string>(url || '');
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let active = true;
    setHasError(false);

    if (localImageId) {
      getLocalPhoto(localImageId).then((dataUrl) => {
        if (!active) return;
        if (dataUrl) {
          setResolvedSrc(dataUrl);
        } else {
          setResolvedSrc(url || '');
        }
      });
    } else {
      setResolvedSrc(url || '');
    }

    return () => {
      active = false;
    };
  }, [url, localImageId, localVersion]);

  if (!resolvedSrc || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#14533C]/12 via-[#E8EDE9] to-[#D4B86E]/15 dark:from-[#14533C]/35 dark:via-[#16211D] dark:to-[#9E7C32]/20 text-[#14533C] dark:text-[#96C7AE] ${className}`}
        role="img"
        aria-label={alt}
      >
        <BookOpen className="w-7 h-7 opacity-60" strokeWidth={1.6} />
        {fallbackLabel && (
          <span className="mt-2 px-3 text-center text-xs font-medium opacity-75 line-clamp-2">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      loading="lazy"
    />
  );
};
