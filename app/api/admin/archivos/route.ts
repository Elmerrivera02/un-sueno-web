import { randomBytes, scryptSync } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

export async function POST(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!url || !publishableKey || !secretKey) return NextResponse.json({ error: 'Supabase no está configurado.' }, { status: 503 });

  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return NextResponse.json({ error: 'La sesión administrativa no es válida.' }, { status: 401 });

  const authClient = createClient(url, publishableKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: authData, error: authError } = await authClient.auth.getUser(token);
  if (authError || !authData.user) return NextResponse.json({ error: 'La sesión expiró. Vuelve a ingresar.' }, { status: 401 });

  const service = createClient(url, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const admin = await service.from('admin_users').select('user_id').eq('user_id', authData.user.id).maybeSingle();
  if (admin.error || !admin.data) return NextResponse.json({ error: 'Esta cuenta no es administradora.' }, { status: 403 });

  const body = await request.json().catch(() => null) as { title?: string; alias?: string; testimony?: string; password?: string; published?: boolean } | null;
  const title = body?.title?.trim() ?? '';
  const alias = body?.alias?.trim() ?? '';
  const testimony = body?.testimony?.trim() ?? '';
  const password = body?.password?.trim() ?? '';
  if (!title || !alias || testimony.length < 20 || (password.length > 0 && password.length < 4)) return NextResponse.json({ error: 'Completa correctamente los campos. La contraseña debe quedar vacía o tener al menos 4 caracteres.' }, { status: 400 });

  const archiveCount = await service.from('dream_archives').select('id', { count: 'exact', head: true });
  if (archiveCount.error) return NextResponse.json({ error: archiveCount.error.message }, { status: 500 });
  if ((archiveCount.count ?? 0) >= 10) return NextResponse.json({ error: 'Se alcanzó el máximo de 10 archivos.' }, { status: 409 });

  const insert = await service.from('dream_archives').insert({ title, alias, testimony, password_hash: password ? hashPassword(password) : '', published: Boolean(body?.published) }).select('id').single();
  if (insert.error) {
    const missingTable = insert.error.code === 'PGRST205' || insert.error.message.includes('dream_archives');
    return NextResponse.json({ error: missingTable ? 'Falta crear la tabla de Archivos en Supabase. Ejecuta supabase/archives.sql en el SQL Editor.' : insert.error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true, id: insert.data.id });
}
