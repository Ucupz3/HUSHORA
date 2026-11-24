import { useEffect, useRef, useState } from 'react'
import { Check, Music2, Pause, Play, Search, X } from 'lucide-react'
import { demoTracks, type Track } from '../music'
import { useT } from '../language'

let activeAudio: HTMLAudioElement | undefined

function Album({ track }: { track: Track }) {
  return <span className="music-album" data-tone={track.tone} aria-hidden="true"><Music2 size={18} /></span>
}

function TrackPlay({ track }: { track: Track }) {
  const t = useT()
  const ref = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState(false)

  useEffect(() => {
    const audio = ref.current
    return () => { if (audio && activeAudio === audio) { audio.pause(); activeAudio = undefined } }
  }, [])

  async function toggle() {
    const audio = ref.current
    if (!audio) return
    if (!audio.paused) { audio.pause(); return }
    if (activeAudio && activeAudio !== audio) activeAudio.pause()
    activeAudio = audio
    setError(false)
    try { await audio.play() } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setError(true)
    }
  }

  return <span className="music-controls">
    <audio ref={ref} src={'/audio/' + track.id + '.mp3'} preload="none"
      onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
      onEnded={() => { setPlaying(false); setProgress(0) }}
      onTimeUpdate={event => {
        const audio = event.currentTarget
        setProgress(audio.duration > 0 ? audio.currentTime / audio.duration : 0)
      }} />
    <button type="button" className="music-play" data-playing={playing}
      aria-label={t(playing ? 'Jeda lagu' : 'Putar lagu') + ' ' + track.title} onClick={toggle}>
      {progress > 0 && <svg className="music-progress" viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="16" pathLength="1" strokeDasharray={progress + ' 1'} />
      </svg>}
      {playing ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
    </button>
    {error && <small role="status">{t('Audio gagal diputar.')}</small>}
  </span>
}

export function PostMusic({ track }: { track: Track }) {
  return <div className="post-music" onClick={event => event.stopPropagation()}>
    <TrackPlay key={track.id} track={track} />
    <span><strong>{track.title}</strong><small>{track.artist}</small></span>
  </div>
}

export function MusicPicker({ selected, onChoose, onClose }: {
  selected: string
  onChoose: (id: string) => void
  onClose: () => void
}) {
  const t = useT()
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const tracks = demoTracks.filter(track => (track.title + ' ' + track.artist).toLowerCase().includes(query.trim().toLowerCase()))
  useEffect(() => { if (dialog.current && !dialog.current.open) dialog.current.showModal() }, [])

  return <dialog ref={dialog} className="send-story-dialog music-picker" aria-labelledby="music-title" onClose={onClose}
    onKeyDown={event => event.stopPropagation()}
    onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}>
    <div className="send-story-inner">
      <header className="send-story-header">
        <h2 id="music-title">{t('Tambahkan lagu')}</h2>
        <button type="button" className="icon-button quiet" aria-label={t('Tutup pemilih lagu')} onClick={() => dialog.current?.close()}><X size={20} /></button>
      </header>
      <label className="send-story-search"><Search size={18} aria-hidden="true" />
        <input type="search" autoFocus value={query} aria-label={t('Cari lagu')} placeholder={t('Cari lagu')}
          onChange={event => setQuery(event.target.value)} />
      </label>
      <div className="music-catalog">
        {tracks.map(track => <div className="music-row" key={track.id}>
          <button type="button" className="music-choice" aria-pressed={selected === track.id}
            onClick={() => { onChoose(track.id); dialog.current?.close() }}>
            <Album track={track} />
            <span><strong>{track.title}</strong><small>{track.artist} · {track.length}</small></span>
            {selected === track.id && <Check size={17} />}
          </button>
          <TrackPlay track={track} />
        </div>)}
        {!tracks.length && <p className="inbox-empty">{t('Tidak ada lagu yang cocok.')}</p>}
      </div>
    </div>
  </dialog>
}
