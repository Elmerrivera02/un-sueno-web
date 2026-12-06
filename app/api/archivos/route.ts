import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { scryptSync, timingSafeEqual } from 'node:crypto';

function serverClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  return url && secret ? createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
}

export async function GET() {
  const supabase = serverClient();
  if (!supabase) return NextResponse.json({ error: 'Supabase no está configurado.' }, { status: 503 });
  const { data, error } = await supabase.from('dream_archives').select('id,title,alias,sort_order,created_at,password_hash').eq('published', true).order('sort_order').order('created_at');
  if (error) return NextResponse.json({ error: 'No se pudieron cargar los archivos.' }, { status: 500 });
  return NextResponse.json({ archives: (data ?? []).map(({ password_hash, ...archive }) => ({ ...archive, protected: Boolean(password_hash) })) });
}

export async function POST(request: NextRequest) {
  const supabase = serverClient();
  if (!supabase) return NextResponse.json({ error: 'Supabase no está configurado.' }, { status: 503 });
  const body = await request.json().catch(() => null) as { id?: string; password?: string } | null;
  if (!body?.id) return NextResponse.json({ error: 'Selecciona un archivo.' }, { status: 400 });

  const { data, error } = await supabase.from('dream_archives').select('id,title,alias,testimony,password_hash').eq('id', body.id).eq('published', true).single();
  if (error || !data) return NextResponse.json({ error: 'El archivo ya no está disponible.' }, { status: 404 });
  if (!data.password_hash) return NextResponse.json({ id: data.id, title: data.title, alias: data.alias, testimony: data.testimony });
  if (!body.password?.trim()) return NextResponse.json({ error: 'Ingresa la contraseña.' }, { status: 400 });
  const [, salt, storedHex] = String(data.password_hash).split('$');
  if (!salt || !storedHex) return NextResponse.json({ error: 'Este archivo necesita actualizar su contraseña.' }, { status: 409 });
  const calculated = scryptSync(body.password.trim(), salt, 64);
  const stored = Buffer.from(storedHex, 'hex');
  if (stored.length !== calculated.length || !timingSafeEqual(stored, calculated)) return NextResponse.json({ error: 'La contraseña no es correcta.' }, { status: 401 });
  return NextResponse.json({ id: data.id, title: data.title, alias: data.alias, testimony: data.testimony });
}
