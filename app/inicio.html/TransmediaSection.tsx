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

function externalSource(url: string) {
  const parsed = new URL(url);
  const host = parsed.hostname.replace(/^www\./, '');
  let videoId = '';

  if (host === 'youtu.be') videoId = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
  if (host === 'youtube.com' || host === 'm.youtube.com') {
    videoId = parsed.searchParams.get('v') ?? '';
    if (!videoId && /^\/(shorts|embed)\//.test(parsed.pathname)) videoId = parsed.pathname.split('/')[2] ?? '';
  }
  if (videoId) return { url: `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?autoplay=1`, kind: 'embed' as const };

  if (host === 'vimeo.com') {
    const vimeoId = parsed.pathname.split('/').filter(Boolean)[0];
    if (vimeoId && /^\d+$/.test(vimeoId)) return { url: `https://player.vimeo.com/video/${vimeoId}?autoplay=1`, kind: 'embed' as const };
  }

  const directVideo = /\.(mp4|webm|ogg|mov|m4v)(?:$|[?#])/i.test(parsed.toString());
  return { url: parsed.toString(), kind: directVideo ? 'video' as const : 'embed' as const };
}

export default function TransmediaSection({ onMessage, onPlaybackChange }: { onMessage: (message: string) => void; onPlaybackChange: (playing: boolean) => void }) {
  const supabase = getSupabaseBrowserClient();
  const [videos, setVideos] = useState<TransmediaVideo[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const [loading, setLoading] = useState(Boolean(supabase));
  const [error, setError] = useState('');
  const [playing, setPlaying] = useState<{ title: string; url: string; kind: 'video' | 'embed' } | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const load = async () => {
      const { data, error: requestError } = await supabase.from('transmedia_videos').select('*').eq('published', true).order('sort_order').order('unlock_at').limit(5);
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
    if (video.video_path.startsWith('url:')) {
      try {
        const source = externalSource(video.video_path.slice(4));
        setPlaying({ title: video.title, ...source });
        onPlaybackChange(true);
      } catch {
        setError('La URL configurada para esta ventana no es válida.');
      }
      return;
    }
    const { data, error: signedError } = await supabase.storage.from('transmedia-videos').createSignedUrl(video.video_path, 3600);
    if (signedError || !data?.signedUrl) {
      setError('No se pudo abrir el video. Vuelve a intentarlo.');
      return;
    }
    setPlaying({ title: video.title, url: data.signedUrl, kind: 'video' });
    onPlaybackChange(true);
  }

  function closeVideo() {
    setPlaying(null);
    onPlaybackChange(false);
  }

  return (
    <div className={styles.transmediaView}>
      {!supabase ? <p className={styles.transmediaNotice}>La programación de estrenos quedará disponible al conectar Supabase.</p> : null}
      {loading ? <p className={styles.transmediaNotice}>Sincronizando transmisiones…</p> : null}
      {error ? <p className={styles.transmediaError}>{error}</p> : null}
      {!loading && !error && videos.length === 0 ? <p className={styles.transmediaNotice}>Aún no hay ventanas publicadas.</p> : null}
      <div className={styles.windowsDesktop} aria-label="Ventanas de Ensueño">
        {videos.slice(0, 5).map((video) => {
          const countdown = remainingTime(video.unlock_at, now);
          const unlocked = countdown.difference === 0;
          return (
            <button
              className={`${styles.retroWindow} ${!unlocked ? styles.retroWindowLocked : ''}`}
              key={video.id}
              type="button"
              onClick={() => void openVideo(video)}
            >
              <span className={styles.retroWindowBar} aria-hidden="true"><i />− □ ×</span>
              <span
                className={styles.retroWindowContent}
                style={video.thumbnail_url ? { backgroundImage: `linear-gradient(rgba(248,247,242,.72),rgba(248,247,242,.72)),url(${video.thumbnail_url})` } : undefined}
              >
                {unlocked ? <i className={styles.retroPlay} aria-hidden="true" /> : <em className={styles.retroCountdown}>
                  <b>{String(countdown.days).padStart(2, '0')}d</b>
                  <b>{String(countdown.hours).padStart(2, '0')}h</b>
                  <b>{String(countdown.minutes).padStart(2, '0')}m</b>
                  <b>{String(countdown.seconds).padStart(2, '0')}s</b>
                </em>}
              </span>
              <small>{video.title}</small>
            </button>
          );
        })}
      </div>
      {playing ? (
        <div className={styles.videoModal} role="dialog" aria-modal="true" aria-label={`Reproduciendo ${playing.title}`} onMouseDown={closeVideo}>
          <div onMouseDown={(event) => event.stopPropagation()}>
            <header><span>Ventana desbloqueada</span><button type="button" onClick={closeVideo} aria-label="Cerrar video">×</button></header>
            {playing.kind === 'video'
              ? <video src={playing.url} controls autoPlay playsInline />
              : <iframe src={playing.url} title={playing.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />}
            <h2>{playing.title}</h2>
          </div>
        </div>
      ) : null}
    </div>
  );
}
