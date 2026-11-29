import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    return NextResponse.json({ error: 'La conexión privada de Supabase no está configurada.' }, { status: 503 });
  }

  const body = await request.json().catch(() => null) as { password?: string } | null;
  const password = body?.password?.trim();
  if (!password) return NextResponse.json({ error: 'Ingresa la contraseña.' }, { status: 400 });

  const supabase = createClient(url, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const verification = await supabase.rpc('verify_fanzine_password', { p_password: password });
  if (verification.error) return NextResponse.json({ error: 'No se pudo validar el acceso.' }, { status: 500 });
  if (!verification.data) return NextResponse.json({ error: 'La contraseña no es correcta.' }, { status: 401 });

  const config = await supabase.from('fanzine_config').select('description,image_one_path,image_two_path').eq('id', 1).single();
  if (config.error || !config.data) return NextResponse.json({ error: 'No se encontró la configuración del Fanzine.' }, { status: 500 });

  const paths = [config.data.image_one_path, config.data.image_two_path].filter((path): path is string => Boolean(path));
  const signed = await Promise.all(paths.map((path) => supabase.storage.from('fanzine-assets').createSignedUrl(path, 3600)));
  if (signed.some((result) => result.error || !result.data?.signedUrl)) {
    return NextResponse.json({ error: 'No se pudieron abrir las imágenes del Fanzine.' }, { status: 500 });
  }

  return NextResponse.json({
    description: config.data.description,
    images: signed.map((result) => result.data!.signedUrl),
  });
}
