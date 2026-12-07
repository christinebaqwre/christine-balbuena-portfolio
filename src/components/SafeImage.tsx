import { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackBg?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Visual Preview',
  fallbackBg = '#F1EEE7',
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        style={{ backgroundColor: fallbackBg }}
        className={`w-full h-full flex flex-col items-center justify-center p-8 text-center border border-[#29272C]/10 ${className}`}
      >
        <div className="w-12 h-12 rounded-2xl bg-[#FAF8F3] border border-[#29272C]/12 flex items-center justify-center mb-3 text-[#29272C]">
          <Sparkles className="w-5 h-5" aria-hidden="true" />
        </div>
        <p className="font-editorial italic text-lg text-[#29272C]">{fallbackTitle}</p>
        <p className="text-sm text-[#4A4650] mt-1 max-w-xs">{alt}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="eager"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
