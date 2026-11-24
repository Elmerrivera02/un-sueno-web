const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as {
    email?: unknown;
    fullName?: unknown;
    testimony?: unknown;
    website?: unknown;
  } | null;

  if (!body || typeof body.email !== 'string' || typeof body.fullName !== 'string' || typeof body.testimony !== 'string') {
    return Response.json({ error: 'Solicitud inválida.' }, { status: 400 });
  }

  if (typeof body.website === 'string' && body.website.length > 0) {
    return Response.json({ ok: true });
  }

  const email = body.email.trim();
  const fullName = body.fullName.trim();
  const testimony = body.testimony.trim();
  if (!emailPattern.test(email) || email.length > 160 || fullName.length < 3 || fullName.length > 100 || testimony.length < 20 || testimony.length > 1200) {
    return Response.json({ error: 'Revisa el correo y el testimonio.' }, { status: 400 });
  }

  const appsScriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL;
  const webhookSecret = process.env.GOOGLE_APPS_SCRIPT_SECRET;
  if (!appsScriptUrl || !webhookSecret) {
    return Response.json({ error: 'Google Apps Script aún no está configurado.' }, { status: 503 });
  }

  const response = await fetch(appsScriptUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      secret: webhookSecret,
      email,
      fullName,
      testimony,
    }),
    redirect: 'follow',
  });

  if (!response.ok) {
    return Response.json({ error: 'No se pudo enviar el correo.' }, { status: 502 });
  }

  const result = await response.json().catch(() => null) as { ok?: boolean } | null;
  if (!result?.ok) {
    return Response.json({ error: 'Google Apps Script rechazó el envío.' }, { status: 502 });
  }

  return Response.json({ ok: true });
}
