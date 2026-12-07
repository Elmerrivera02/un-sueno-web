'use client';

import Link from 'next/link';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { getSupabaseBrowserClient, type TransmediaVideo } from '../../lib/supabase-browser';
import styles from './admin.module.css';
import ArchivesAdmin from './ArchivesAdmin';

function localDateTime(iso: string) {
  const date = new Date(iso);
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 16);
}

function createUploadId() {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }

  return `${new Date().getTime().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

export default function AdminPage() {
  const supabase = getSupabaseBrowserClient();
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [videos, setVideos] = useState<TransmediaVideo[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [unlockAt, setUnlockAt] = useState('');
  const [published, setPublished] = useState(false);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [adminSection, setAdminSection] = useState<'archives' | 'transmedia'>('archives');

  const loadVideos = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from('transmedia_videos').select('*').order('sort_order').order('unlock_at');
    if (error) setMessage(error.message);
    else setVideos((data ?? []) as TransmediaVideo[]);
  }, [supabase]);

  useEffect(() => {
    if (!supabase) return;

    let active = true;
    const checkUser = async (nextUser: User | null) => {
      if (!active) return;
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setLoading(false);
        return;
      }
      const { data } = await supabase.rpc('is_admin');
      if (!active) return;
      setIsAdmin(Boolean(data));
      if (data) await loadVideos();
      setLoading(false);
    };

    supabase.auth.getUser().then(({ data }) => checkUser(data.user));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => checkUser(session?.user ?? null));
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [loadVideos, supabase]);

  async function signIn(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setMessage('Ingresando…');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setMessage(error ? error.message : 'Sesión iniciada.');
  }

  async function createVideo(event: FormEvent) {
    event.preventDefault();
    if (!supabase || !user || !unlockAt) return;
    const externalUrl = videoUrl.trim();
    if (!videoFile && !externalUrl) {
      setMessage('Adjunta un archivo o ingresa la URL del contenido.');
      return;
    }
    if (videos.length >= 5) {
      setMessage('Solo puedes tener hasta cinco ventanas. Elimina una para crear otra.');
      return;
    }
    setSaving(true);
    setMessage(externalUrl ? 'Guardando enlace…' : 'Subiendo video…');
    let uploadedPath = '';
    try {
      let path = '';
      if (externalUrl) {
        const parsedUrl = new URL(externalUrl);
        if (!['http:', 'https:'].includes(parsedUrl.protocol)) throw new Error('La URL debe comenzar con http:// o https://.');
        path = `url:${parsedUrl.toString()}`;
      } else if (videoFile) {
        const safeName = videoFile.name.replace(/[^a-zA-Z0-9._-]/g, '-');
        path = `${user.id}/${createUploadId()}-${safeName}`;
        const upload = await supabase.storage.from('transmedia-videos').upload(path, videoFile, { contentType: videoFile.type, upsert: false });
        if (upload.error) {
          setMessage(upload.error.message);
          return;
        }
        uploadedPath = path;
      }

      const insert = await supabase.from('transmedia_videos').insert({
        title,
        description: description || null,
        thumbnail_url: null,
        video_path: path,
        unlock_at: new Date(unlockAt).toISOString(),
        published,
        sort_order: videos.length,
      });

      if (insert.error) {
        if (uploadedPath) await supabase.storage.from('transmedia-videos').remove([uploadedPath]);
        setMessage(insert.error.message);
      } else {
        setTitle('');
        setDescription('');
        setUnlockAt('');
        setPublished(false);
        setVideoFile(null);
        setVideoUrl('');
        setMessage('Video programado correctamente.');
        await loadVideos();
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo subir el video. Inténtalo nuevamente.');
    } finally {
      setSaving(false);
    }
  }

  async function updateVideo(video: TransmediaVideo, changes: Partial<TransmediaVideo>) {
    if (!supabase) return;
    const { error } = await supabase.from('transmedia_videos').update({ ...changes, updated_at: new Date().toISOString() }).eq('id', video.id);
    setMessage(error ? error.message : 'Programación actualizada.');
    if (!error) await loadVideos();
  }

  async function deleteVideo(video: TransmediaVideo) {
    if (!supabase || !window.confirm(`¿Eliminar “${video.title}”?`)) return;
    const { error } = await supabase.from('transmedia_videos').delete().eq('id', video.id);
    if (!error && !video.video_path.startsWith('url:')) await supabase.storage.from('transmedia-videos').remove([video.video_path]);
    setMessage(error ? error.message : 'Video eliminado.');
    if (!error) await loadVideos();
  }

  if (!supabase) return <main className={styles.center}><section><span>Configuración pendiente</span><h1>Conecta Supabase.</h1><p>Agrega NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY en <code>.env.local</code>.</p><Link href="/">Volver al inicio</Link></section></main>;
  if (loading) return <main className={styles.center}><p>Validando acceso…</p></main>;
  if (!user) return <main className={styles.center}><form className={styles.login} onSubmit={signIn}><span>Ensueño / administración</span><h1>Acceso privado.</h1><label>Correo<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label><label>Contraseña<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label><button type="submit">Ingresar</button><p>{message}</p><Link href="/">← Volver a la web</Link></form></main>;
  if (!isAdmin) return <main className={styles.center}><section><span>Acceso denegado</span><h1>Esta cuenta no es administradora.</h1><button onClick={() => supabase.auth.signOut()}>Cerrar sesión</button></section></main>;

  return (
    <main className={styles.page}>
      <header><div><span>Ensueño / panel privado</span><h1>Panel de contenidos</h1></div><div className={styles.headerActions}><Link href="/inicio.html">Ver sitio</Link><button onClick={() => supabase.auth.signOut()}>Cerrar sesión</button></div></header>
      <nav className={styles.adminNav} aria-label="Secciones administrativas">
        <button className={adminSection === 'archives' ? styles.adminNavActive : ''} type="button" onClick={() => setAdminSection('archives')}><span>01</span>Archivos</button>
        <button className={adminSection === 'transmedia' ? styles.adminNavActive : ''} type="button" onClick={() => setAdminSection('transmedia')}><span>02</span>Transmedia</button>
      </nav>
      {adminSection === 'archives' ? <ArchivesAdmin /> : <div className={styles.layout}>
        <form className={styles.editor} onSubmit={createVideo}>
          <h2>Nuevo estreno</h2>
          <label>Título<input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} required /></label>
          <label>Descripción<textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={2} /></label>
          <label>Fecha y hora<input type="datetime-local" value={unlockAt} onChange={(event) => setUnlockAt(event.target.value)} required /></label>
          <label>Archivo de video (opcional)<input type="file" accept="video/*" onChange={(event) => setVideoFile(event.target.files?.[0] ?? null)} /></label>
          <label>O URL del contenido<input type="url" value={videoUrl} onChange={(event) => setVideoUrl(event.target.value)} placeholder="https://youtube.com/... o https://.../video.mp4" /></label>
          <div className={styles.publishPanel}>
            <label className={styles.check}>
              <input type="checkbox" checked={published} onChange={(event) => setPublished(event.target.checked)} />
              <span className={styles.switch} aria-hidden="true"><i /></span>
              <span className={styles.checkCopy}><strong>Publicar tarjeta</strong><small>Mostrar contador en la web</small></span>
            </label>
            <button className={styles.primary} type="submit" disabled={saving || videos.length >= 5}>{saving ? 'Guardando…' : videos.length >= 5 ? 'Límite de 5 alcanzado' : 'Programar video'}</button>
          </div>
          <p className={styles.status}>{message}</p>
        </form>

        <section className={styles.catalogue}>
          <div className={styles.sectionTitle}><span>{videos.length} contenidos</span><h2>Calendario de estrenos</h2></div>
          {videos.length === 0 ? <p className={styles.empty}>Aún no hay videos programados.</p> : videos.map((video) => (
            <article className={styles.videoRow} key={video.id}>
              <div><span>{video.published ? 'Publicado' : 'Borrador'}</span><h3>{video.title}</h3><p>{new Date(video.unlock_at).toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' })}</p></div>
              <div className={styles.rowActions}>
                <input aria-label={`Fecha de ${video.title}`} type="datetime-local" defaultValue={localDateTime(video.unlock_at)} onBlur={(event) => updateVideo(video, { unlock_at: new Date(event.target.value).toISOString() })} />
                <button onClick={() => updateVideo(video, { published: !video.published })}>{video.published ? 'Ocultar' : 'Publicar'}</button>
                <button className={styles.danger} onClick={() => deleteVideo(video)}>Eliminar</button>
              </div>
            </article>
          ))}
        </section>
      </div>}
    </main>
  );
}
