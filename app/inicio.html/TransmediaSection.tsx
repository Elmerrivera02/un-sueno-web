'use client';

import { useEffect, useState } from 'react';
import { getSupabaseBrowserClient, type TransmediaVideo } from '../../lib/supabase-browser';
import styles from './inicio.module.css';

function remainingTime(unlockAt: string, now: number) {
  const difference = Math.max(0, new Date(unlockAt).getTime() - now);
  const days = Math.floor(difference / 86400000);
  const hours = Math.floor((difference / 3600000) % 24);
  const minutes = Math.floor((difference / 60000) % 60);
  const seconds = Math.floor((difference / 1000) % 60);
  return { difference, days, hours, minutes, seconds };
}

export default function TransmediaSection({ onMessage, onPlaybackChange }: { onMessage: (message: string) => void; onPlaybackChange: (playing: boolean) => void }) {
  const supabase = getSupabaseBrowserClient();
  const [videos, setVideos] = useState<TransmediaVideo[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const [loading, setLoading] = useState(Boolean(supabase));
  const [error, setError] = useState('');
  const [playing, setPlaying] = useState<{ title: string; url: string } | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const load = async () => {
      const { data, error: requestError } = await supabase.from('transmedia_videos').select('*').eq('published', true).order('sort_order').order('unlock_at');
      if (!active) return;
      setError(requestError?.message ?? '');
      setVideos((data ?? []) as TransmediaVideo[]);
      setLoading(false);
    };
    load();
    const refresh = window.setInterval(load, 30000);
    return () => {
      active = false;
      window.clearInterval(refresh);
    };
  }, [supabase]);

  async function openVideo(video: TransmediaVideo) {
    if (!supabase) return;
    const remaining = remainingTime(video.unlock_at, now);
    if (remaining.difference > 0) {
      onMessage(`Este fragmento se desbloqueará el ${new Date(video.unlock_at).toLocaleString('es-PE', { dateStyle: 'long', timeStyle: 'short' })}.`);
      return;
    }
    onMessage(`Abriendo transmisión: ${video.title}.`);
    const { data, error: signedError } = await supabase.storage.from('transmedia-videos').createSignedUrl(video.video_path, 3600);
    if (signedError || !data?.signedUrl) {
      setError('No se pudo abrir el video. Vuelve a intentarlo.');
      return;
    }
    setPlaying({ title: video.title, url: data.signedUrl });
    onPlaybackChange(true);
  }

  function closeVideo() {
    setPlaying(null);
    onPlaybackChange(false);
  }

  return (
    <div className={styles.transmediaView}>
      <span className={styles.index}>04 / Transmedia</span>
      <h1>Historias en<br />movimiento.</h1>
      {!supabase ? <p className={styles.transmediaNotice}>La programación de estrenos quedará disponible al conectar Supabase.</p> : null}
      {loading ? <p className={styles.transmediaNotice}>Sincronizando transmisiones…</p> : null}
      {error ? <p className={styles.transmediaError}>{error}</p> : null}
      {!loading && supabase && videos.length === 0 ? <p className={styles.transmediaNotice}>I-Man todavía no ha programado una nueva transmisión.</p> : null}
      <div className={styles.mediaGrid}>
        {videos.map((video, index) => {
          const countdown = remainingTime(video.unlock_at, now);
          const unlocked = countdown.difference === 0;
          return (
            <button
              className={unlocked ? styles.mediaUnlocked : styles.mediaLocked}
              key={video.id}
              type="button"
              onClick={() => openVideo(video)}
              style={video.thumbnail_url ? { backgroundImage: `linear-gradient(145deg,rgba(10,42,43,.78),rgba(8,23,24,.9)),url(${video.thumbnail_url})` } : undefined}
            >
              <i aria-hidden="true">{unlocked ? '▶' : '⌛'}</i>
              <strong>{video.title}</strong>
              <small>{video.description || 'Un nuevo fragmento está a punto de revelarse.'}</small>
              {unlocked ? <span>Disponible ahora</span> : (
                <div className={styles.countdown} aria-label={`Se desbloquea en ${countdown.days} días, ${countdown.hours} horas, ${countdown.minutes} minutos y ${countdown.seconds} segundos`}>
                  <b>{String(countdown.days).padStart(2, '0')}<em>días</em></b>
                  <b>{String(countdown.hours).padStart(2, '0')}<em>hrs</em></b>
                  <b>{String(countdown.minutes).padStart(2, '0')}<em>min</em></b>
                  <b>{String(countdown.seconds).padStart(2, '0')}<em>seg</em></b>
                </div>
              )}
              <span>Experiencia {String(index + 1).padStart(2, '0')}</span>
            </button>
          );
        })}
      </div>
      {playing ? (
        <div className={styles.videoModal} role="dialog" aria-modal="true" aria-label={`Reproduciendo ${playing.title}`} onMouseDown={closeVideo}>
          <div onMouseDown={(event) => event.stopPropagation()}>
            <header><span>Transmisión desbloqueada</span><button type="button" onClick={closeVideo} aria-label="Cerrar video">×</button></header>
            <video src={playing.url} controls autoPlay playsInline />
            <h2>{playing.title}</h2>
          </div>
        </div>
      ) : null}
    </div>
  );
}
