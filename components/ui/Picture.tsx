import type { MediaAsset } from '@/config/types';
import { photoSrc, photoSrcSet, fallbackWidth } from '@/lib/media';

interface PictureProps {
  asset: MediaAsset;
  sizes: string;
  priority?: boolean;
  className?: string;
}

export function Picture({ asset, sizes, priority = false, className }: PictureProps) {
  // Sempre a partir de asset.widths: é a única fonte que reflete o que existe em disco.
  const { widths } = asset;

  return (
    <picture>
      <source type="image/avif" srcSet={photoSrcSet(asset.id, 'avif', widths)} sizes={sizes} />
      <source type="image/webp" srcSet={photoSrcSet(asset.id, 'webp', widths)} sizes={sizes} />
      <img
        src={photoSrc(asset.id, fallbackWidth(widths), 'jpg')}
        srcSet={photoSrcSet(asset.id, 'jpg', widths)}
        sizes={sizes}
        alt={asset.alt}
        width={asset.width}
        height={asset.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        className={className}
      />
    </picture>
  );
}
