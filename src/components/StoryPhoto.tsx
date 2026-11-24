import { useT } from '../language'
import { useRef } from 'react'
import { Maximize2, X } from 'lucide-react'

/** A native dialog supplies focus containment, Escape and focus restoration. */
export function StoryPhoto({ src, alt }: { src: string; alt: string }) {
  const t = useT()
  const dialog = useRef<HTMLDialogElement>(null)
  return <>
    <button type="button" className="photo-trigger" aria-label={t('Perbesar foto: ') + alt}
      onClick={event => {
        event.stopPropagation()
        dialog.current?.showModal()
      }}>
      <img className="post-media" src={src} alt={alt} loading="lazy" />
      <span className="photo-expand" aria-hidden="true"><Maximize2 size={16} /></span>
    </button>
    <dialog ref={dialog} className="photo-viewer" aria-label={t('Foto cerita')}
      onClick={event => {
        event.stopPropagation()
        if (event.target === event.currentTarget) dialog.current?.close()
      }}>
      <button type="button" aria-label={t('Tutup foto')} onClick={() => dialog.current?.close()} autoFocus><X /></button>
      {src.startsWith('/media/demo/') && <a className="photo-credit" href="/media/demo/credits.txt" target="_blank" rel="noopener noreferrer">{t('Kredit foto')}</a>}
      { /* The full image is already cached from the feed. */ }
      <img src={src} alt={alt} loading="lazy" />
    </dialog>
  </>
}
