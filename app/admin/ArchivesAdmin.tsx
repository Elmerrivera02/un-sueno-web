'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { getSupabaseBrowserClient } from '../../lib/supabase-browser';
import styles from './admin.module.css';

type DreamArchive = { id: string; title: string; alias: string; testimony: string; password_hash: string; published: boolean; created_at: string };

export default function ArchivesAdmin() {
  const supabase = getSupabaseBrowserClient();
  const [archives, setArchives] = useState<DreamArchive[]>([]);
  const [title, setTitle] = useState('');
  const [alias, setAlias] = useState('');
  const [testimony, setTestimony] = useState('');
  const [password, setPassword] = useState('');
  const [published, setPublished] = useState(true);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const loadArchives = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from('dream_archives').select('id,title,alias,testimony,password_hash,published,created_at').order('created_at', { ascending: false });
    if (error) setMessage(error.code === 'PGRST205' || error.message.includes('dream_archives') ? 'Falta crear la tabla de Archivos en Supabase. Ejecuta supabase/archives.sql en el SQL Editor.' : error.message);
    else setArchives((data ?? []) as DreamArchive[]);
  }, [supabase]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadArchives(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadArchives]);

  async function createArchive(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    if (archives.length >= 10) { setMessage('Ya alcanzaste el máximo de 10 archivos. Elimina uno para crear otro.'); return; }
    setSaving(true);
    setMessage('Guardando archivo…');
    const { data: sessionData } = await supabase.auth.getSession();
    const response = await fetch('/api/admin/archivos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${sessionData.session?.access_token ?? ''}` },
      body: JSON.stringify({ title, alias, testimony, password, published }),
    }).catch(() => null);
    const result = await response?.json().catch(() => null) as { error?: string } | null;
    setSaving(false);
    if (!response?.ok) { setMessage(result?.error ?? 'No se pudo guardar el archivo.'); return; }
    setTitle(''); setAlias(''); setTestimony(''); setPassword(''); setPublished(true);
    setMessage(password ? 'Archivo creado con contraseña.' : 'Archivo creado sin contraseña.');
    await loadArchives();
  }

  async function toggleArchive(archive: DreamArchive) {
    if (!supabase) return;
    const { error } = await supabase.from('dream_archives').update({ published: !archive.published, updated_at: new Date().toISOString() }).eq('id', archive.id);
    setMessage(error ? error.message : archive.published ? 'Archivo ocultado.' : 'Archivo publicado.');
    if (!error) await loadArchives();
  }

  async function deleteArchive(archive: DreamArchive) {
    if (!supabase || !window.confirm(`¿Eliminar “${archive.title}”?`)) return;
    const { error } = await supabase.from('dream_archives').delete().eq('id', archive.id);
    setMessage(error ? error.message : 'Archivo eliminado.');
    if (!error) await loadArchives();
  }

  return <div className={styles.archiveAdminLayout}>
    <form className={styles.editor} onSubmit={createArchive}>
      <div><span className={styles.eyebrow}>Archivo protegido</span><h2>Nuevo testimonio</h2></div>
      <label>Título<input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} required /></label>
      <label>Apodo o autor<input value={alias} onChange={(event) => setAlias(event.target.value)} maxLength={80} required /></label>
      <label>Contenido<textarea value={testimony} onChange={(event) => setTestimony(event.target.value)} minLength={20} maxLength={2400} rows={4} required /></label>
      <label>Contraseña del archivo (opcional)<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={4} placeholder="Déjalo vacío para acceso libre" /><small>Si colocas una clave, debe tener como mínimo 4 caracteres.</small></label>
      <label className={styles.check}><input type="checkbox" checked={published} onChange={(event) => setPublished(event.target.checked)} /><span>Publicar en la web</span></label>
      <button className={styles.primary} type="submit" disabled={saving || archives.length >= 10}>{saving ? 'Guardando…' : archives.length >= 10 ? 'Límite de 10 alcanzado' : 'Crear archivo'}</button>
      <p className={styles.status} role="status">{message}</p>
    </form>
    <section className={styles.catalogue}>
      <div className={styles.sectionTitle}><span>{archives.length} / 10 archivos</span><h2>Archivos disponibles</h2></div>
      {archives.length === 0 ? <p className={styles.empty}>Aún no hay testimonios archivados.</p> : archives.map((archive) => <article className={styles.videoRow} key={archive.id}>
        <div><span>{archive.published ? 'Publicado' : 'Oculto'} · {archive.password_hash ? 'Con clave' : 'Sin clave'}</span><h3>{archive.title}</h3><p>{archive.alias}</p></div>
        <div className={styles.rowActions}><button type="button" onClick={() => toggleArchive(archive)}>{archive.published ? 'Ocultar' : 'Publicar'}</button><button className={styles.danger} type="button" onClick={() => deleteArchive(archive)}>Eliminar</button></div>
      </article>)}
    </section>
  </div>;
}
