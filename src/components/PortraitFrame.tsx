import { Camera, ImageOff } from 'lucide-react';
import { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext.tsx';

interface PortraitFrameProps {
  photoId: string | null;
  alt: string;
  aspectClass?: string;
  className?: string;
}

/**
 * Displays ONLY real photographs uploaded by Cherif Balde.
 * Never displays an AI-generated face; when no photograph is uploaded yet,
 * renders a refined architectural monogram frame inviting upload via Admin.
 */
export function PortraitFrame({
  photoId,
  alt,
  aspectClass = 'aspect-[3/4]',
  className = '',
}: PortraitFrameProps) {
  const { portfolio, t, navigate } = usePortfolio();
  const [imgError, setImgError] = useState(false);

  const photo = photoId ? portfolio.gallery.find((g) => g.id === photoId) : undefined;

  if (photo && !imgError) {
    return (
      <figure
        className={`relative overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 ${aspectClass} ${className}`}
      >
        <img
          src={photo.url}
          alt={photo.caption || alt}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
        />
        {photo.caption && (
          <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-5 pb-4 pt-10 text-xs text-zinc-200">
            {photo.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-between overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-[#121216] p-8 text-center ${aspectClass} ${className}`}
    >
      <div className="flex w-full items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
        <span className="font-mono-tabular uppercase tracking-widest">CB</span>
        <span>Casablanca · Maroc</span>
      </div>

      <div className="my-auto flex flex-col items-center gap-4 py-8">
        <div className="flex h-24 w-24 items-center justify-center rounded-full border border-[#C8A45D]/40 bg-[#C8A45D]/10">
          <span className="font-display text-4xl font-semibold tracking-tight text-[#9E7B36] dark:text-[#C8A45D]">
            CB
          </span>
        </div>
        <div className="max-w-xs space-y-1.5">
          <p className="text-sm font-medium text-[#0B0B0D] dark:text-white">
            {imgError ? 'Photographie indisponible' : t.hero.photoPlaceholderTitle}
          </p>
          <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            {t.hero.photoPlaceholderHint}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/admin')}
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 dark:border-zinc-700 px-3.5 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 transition-colors hover:border-[#C8A45D] hover:text-[#9E7B36] dark:hover:text-[#C8A45D] cursor-pointer"
        >
          {imgError ? <ImageOff className="h-3.5 w-3.5" /> : <Camera className="h-3.5 w-3.5" />}
          <span>Importer ma photo</span>
        </button>
      </div>

      <div className="flex w-full items-center justify-between border-t border-zinc-200/80 dark:border-zinc-800/80 pt-4 text-[11px] text-zinc-500 dark:text-zinc-400">
        <span>{portfolio.profile.name}</span>
        <span>{portfolio.contact.website.replace('https://', '')}</span>
      </div>
    </div>
  );
}
