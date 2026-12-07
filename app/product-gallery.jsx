'use client';

import { useState } from 'react';

export default function ProductGallery({ product, photos }) {
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [unavailable, setUnavailable] = useState({});
  const photo = photos[index];
  const canBrowse = photos.length > 1;
  const markUnavailable = src => setUnavailable(current => current[src] ? current : { ...current, [src]: true });

  function select(nextIndex) {
    setIndex((nextIndex + photos.length) % photos.length);
    setZoomed(false);
  }

  const controlClass = 'rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 hover:bg-light-surface-container';

  return (
    <section aria-label={product.name + ' photo gallery'} className="flex min-w-0 flex-col gap-gutter-md"
      onKeyDown={event => {
        if (!canBrowse || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        select(index + (event.key === 'ArrowRight' ? 1 : -1));
      }}>
      <div className="relative aspect-square overflow-hidden rounded border border-light-outline-variant bg-light-surface-container">
        {unavailable[photo.src] ? (
          <div className="grid h-full place-content-center gap-2 p-gutter-lg text-center">
            <span className="material-symbols-outlined mx-auto" aria-hidden="true">image_not_supported</span>
            <p className="font-title text-title-md">Photo unavailable</p>
            <p className="text-body-sm text-light-on-surface-variant">{photo.label}</p>
          </div>
        ) : (
          <img src={photo.src} alt={product.name + ' — ' + photo.label}
            onError={() => markUnavailable(photo.src)}
            className={'h-full w-full object-contain motion-safe:transition-transform ' + (zoomed ? 'scale-125' : '')} />
        )}
        <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-end justify-between gap-2">
          {canBrowse && <div className="flex gap-2">
            <button className={controlClass} type="button" aria-label="Previous photo" onClick={() => select(index - 1)}>←</button>
            <button className={controlClass} type="button" aria-label="Next photo" onClick={() => select(index + 1)}>→</button>
          </div>}
          <button className={controlClass + ' ml-auto'} type="button" disabled={Boolean(unavailable[photo.src])} aria-pressed={zoomed}
            onClick={() => setZoomed(current => !current)}>{zoomed ? 'Zoom out' : 'Zoom in'}</button>
        </div>
      </div>
      {canBrowse && <>
        <p className="text-body-sm text-light-on-surface-variant" aria-live="polite">{index + 1} / {photos.length} · {photo.label}</p>
        <div className="flex flex-wrap gap-2" aria-label="Choose a product photo">
          {photos.map(({ src, label }, photoIndex) => (
            <button key={src} type="button" aria-label={'Show ' + label} aria-pressed={index === photoIndex}
              className={'h-16 w-16 overflow-hidden rounded border-2 ' + (index === photoIndex ? 'border-light-primary' : 'border-light-outline-variant')}
              onClick={() => select(photoIndex)}>
              {unavailable[src] ? (
                <span className="material-symbols-outlined" aria-hidden="true">image_not_supported</span>
              ) : (
                <img src={src} alt="" loading="lazy" onError={() => markUnavailable(src)} className="h-full w-full object-cover" />
              )}
            </button>
          ))}
        </div>
      </>}
    </section>
  );
}
