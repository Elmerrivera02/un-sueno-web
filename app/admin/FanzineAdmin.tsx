'use client';

import Image from 'next/image';
import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { getSupabaseBrowserClient } from '../../lib/supabase-browser';
import styles from './admin.module.css';

type FanzineConfig = { description: string; image_one_path: string | null; image_two_path: string | null };

function createUploadId() {
  if (typeof globalThis.crypto?.randomUUID === 'function') return globalThis.crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

export default function FanzineAdmin({ userId }: { userId: string }) {
  const supabase = getSupabaseBrowserClient();
  const [config, setConfig] = useState<FanzineConfig | null>(null);
  const [description, setDescription] = useState('');
  const [password, setPassword] = useState('');
  const [imageOne, setImageOne] = useState<File | null>(null);
  const [imageTwo, setImageTwo] = useState<File | null>(null);
  const [previews, setPreviews] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const selectedPreviews = useMemo(() => [imageOne, imageTwo].map((file) => file ? URL.createObjectURL(file) : null), [imageOne, imageTwo]);

  useEffect(() => () => selectedPreviews.forEach((url) => { if (url) URL.revokeObjectURL(url); }), [selectedPreviews]);

  const loadConfig = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from('fanzine_config').select('description,image_one_path,image_two_path').eq('id', 1).single();
    if (error) { setMessage(error.message); return; }
    const nextConfig = data as FanzineConfig;
    setConfig(nextConfig);
    setDescription(nextConfig.description);
    const paths = [nextConfig.image_one_path, nextConfig.image_two_path].filter((path): path is string => Boolean(path));
    const signed = await Promise.all(paths.map((path) => supabase.storage.from('fanzine-assets').createSignedUrl(path, 3600)));
    setPreviews(signed.flatMap((result) => result.data?.signedUrl ? [result.data.signedUrl] : []));
  }, [supabase]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadConfig(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadConfig]);

  async function upload(file: File) {
    if (!supabase) throw new Error('Supabase no está configurado.');
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
    const path = `${userId}/${createUploadId()}-${safeName}`;
    const result = await supabase.storage.from('fanzine-assets').upload(path, file, { contentType: file.type, upsert: false });
    if (result.error) throw result.error;
    return path;
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!supabase || !config) return;
    const passwordChanged = Boolean(password.trim());
    setSaving(true);
    setMessage('Guardando el Fanzine…');
    const uploaded: string[] = [];
    try {
      const imageOnePath = imageOne ? await upload(imageOne) : config.image_one_path;
      if (imageOne && imageOnePath) uploaded.push(imageOnePath);
      const imageTwoPath = imageTwo ? await upload(imageTwo) : config.image_two_path;
      if (imageTwo && imageTwoPath) uploaded.push(imageTwoPath);
      const { error } = await supabase.rpc('admin_update_fanzine_config', { p_description: description, p_password: password.trim() || null, p_image_one_path: imageOnePath, p_image_two_path: imageTwoPath });
      if (error) throw error;
      const replaced = [imageOne ? config.image_one_path : null, imageTwo ? config.image_two_path : null].filter((path): path is string => Boolean(path));
      if (replaced.length) await supabase.storage.from('fanzine-assets').remove(replaced);
      setPassword(''); setImageOne(null); setImageTwo(null);
      setMessage(passwordChanged ? 'Contraseña actualizada y guardada correctamente.' : 'Fanzine actualizado correctamente.');
      await loadConfig();
    } catch (error) {
      if (uploaded.length) await supabase.storage.from('fanzine-assets').remove(uploaded);
      setMessage(error instanceof Error ? error.message : 'No se pudo guardar el Fanzine.');
    } finally { setSaving(false); }
  }

  return (
    <div className={styles.fanzineLayout}>
      <form className={`${styles.editor} ${styles.fanzineEditor}`} onSubmit={save}>
        <div><span className={styles.eyebrow}>Archivo protegido</span><h2>Editar Fanzine</h2></div>
        <label>Descripción<textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} maxLength={600} required /></label>
        <label>Nueva contraseña<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={4} placeholder="Déjalo vacío para conservarla" /><small className={styles.fieldHelp}>Después de guardarla, el campo se vaciará por seguridad. Esto no significa que se haya eliminado.</small></label>
        <div className={styles.imageInputs}>
          <label>Primera imagen<input type="file" accept="image/*" onChange={(event) => setImageOne(event.target.files?.[0] ?? null)} /></label>
          <label>Segunda imagen<input type="file" accept="image/*" onChange={(event) => setImageTwo(event.target.files?.[0] ?? null)} /></label>
        </div>
        <button className={styles.primary} type="submit" disabled={saving || !config}>{saving ? 'Guardando…' : 'Guardar Fanzine'}</button>
        <p className={styles.status}>{message}</p>
      </form>
      <section className={styles.fanzinePreview}>
        <div className={styles.sectionTitle}><span>Vista del contenido</span><h2>Dos fragmentos</h2></div>
        <p>{description || 'La descripción aparecerá aquí.'}</p>
        <div className={styles.previewGrid}>
          {[0, 1].map((index) => {
            const source = selectedPreviews[index] ?? previews[index];
            return <figure key={index}>{source ? <Image src={source} alt={`Vista previa ${index + 1}`} width={720} height={480} unoptimized /> : <div>Imagen {index + 1}</div>}<figcaption>Fragmento {String(index + 1).padStart(2, '0')}</figcaption></figure>;
          })}
        </div>
      </section>
    </div>
  );
}
