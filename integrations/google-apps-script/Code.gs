function doPost(event) {
  try {
    if (!event || !event.postData || !event.postData.contents) {
      return jsonResponse({
        ok: false,
        error: 'doPost no se prueba con el botón Ejecutar. Envía una solicitud desde la web publicada.',
      });
    }

    const properties = PropertiesService.getScriptProperties();
    const adminEmail = properties.getProperty('ADMIN_EMAIL');
    const expectedSecret = properties.getProperty('WEBHOOK_SECRET');
    const imanImageUrl = properties.getProperty('IMAN_IMAGE_URL');
    const payload = JSON.parse(event.postData.contents || '{}');

    if (!adminEmail || !expectedSecret) {
      return jsonResponse({ ok: false, error: 'Configuración incompleta.' });
    }

    if (payload.secret !== expectedSecret) {
      return jsonResponse({ ok: false, error: 'Solicitud no autorizada.' });
    }

    const email = String(payload.email || '').trim();
    const fullName = String(payload.fullName || '').trim();
    const testimony = String(payload.testimony || '').trim();

    if (!isValidEmail(email) || fullName.length < 3 || fullName.length > 100 || testimony.length < 20 || testimony.length > 1200) {
      return jsonResponse({ ok: false, error: 'Datos inválidos.' });
    }

    const receivedAt = Utilities.formatDate(new Date(), 'America/Lima', "dd/MM/yyyy 'a las' HH:mm");
    const subject = 'Nuevo testimonio de ' + fullName + ' | Ensueño';
    const textBody = [
      'ENSUEÑO · NUEVO TESTIMONIO',
      '',
      'TESTIMONIO',
      testimony,
      '',
      'DATOS DE CONTACTO',
      'Nombre completo: ' + fullName,
      'Correo: ' + email,
      'Recibido: ' + receivedAt,
    ].join('\n');

    const imanImage = fetchInlineImage(imanImageUrl);
    const htmlBody = buildTestimonialEmail(fullName, email, testimony, receivedAt, Boolean(imanImage));

    const message = {
      to: adminEmail,
      subject: subject,
      body: textBody,
      htmlBody: htmlBody,
      name: 'Ensueño Web',
      replyTo: email,
    };

    if (imanImage) {
      message.inlineImages = { iman: imanImage };
    }

    MailApp.sendEmail(message);

    return jsonResponse({ ok: true });
  } catch (error) {
    console.error(error);
    return jsonResponse({ ok: false, error: 'No se pudo procesar el testimonio.' });
  }
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 160;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function fetchInlineImage(imageUrl) {
  if (!imageUrl) return null;

  try {
    const response = UrlFetchApp.fetch(imageUrl, {
      followRedirects: true,
      muteHttpExceptions: true,
    });
    const status = response.getResponseCode();

    if (status < 200 || status >= 300) {
      console.error('No se pudo descargar la imagen de I-Man. Estado HTTP: ' + status);
      return null;
    }

    return response.getBlob().setName('i-man.png');
  } catch (error) {
    console.error('No se pudo adjuntar la imagen de I-Man: ' + error);
    return null;
  }
}

function buildTestimonialEmail(fullName, email, testimony, receivedAt, hasImanImage) {
  const safeName = escapeHtml(fullName);
  const safeEmail = escapeHtml(email);
  const safeTestimony = escapeHtml(testimony).replace(/\n/g, '<br>');
  const safeDate = escapeHtml(receivedAt);
  const replyUrl = 'mailto:' + encodeURIComponent(email) + '?subject=' + encodeURIComponent('Respuesta a tu testimonio en Ensueño');

  return [
    '<!doctype html>',
    '<html><body style="margin:0;padding:0;background:#eef1ed;font-family:Arial,sans-serif;color:#173f40">',
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#eef1ed;padding:28px 12px">',
    '<tr><td align="center">',
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#f8f7f3;border:1px solid #9eb1ad">',
    '<tr><td style="padding:26px 30px;background:#173f40;color:#ffffff">',
    '<div style="font-size:32px;font-weight:800;letter-spacing:-1.5px">ensueño.com</div>',
    '<div style="margin-top:8px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#bfd2cc">Nuevo archivo recibido</div>',
    '</td></tr>',
    '<tr><td style="padding:30px">',
    '<div style="font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#5f7d79">Testimonio</div>',
    '<div style="margin-top:12px;padding:22px;border-left:4px solid #1e5b5c;background:#e5efea;font-family:Georgia,serif;font-size:19px;line-height:1.6;color:#173f40">&ldquo;' + safeTestimony + '&rdquo;</div>',
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:28px;border-top:1px solid #c5d0cc">',
    '<tr><td style="padding-top:20px;font-size:12px;line-height:1.8;color:#607773">',
    '<strong style="color:#173f40">Nombre completo</strong><br>' + safeName,
    '</td></tr>',
    '<tr><td style="padding-top:12px;font-size:12px;line-height:1.8;color:#607773">',
    '<strong style="color:#173f40">Correo electrónico</strong><br><a href="mailto:' + safeEmail + '" style="color:#1e5b5c">' + safeEmail + '</a>',
    '</td></tr>',
    '<tr><td style="padding-top:12px;font-size:12px;line-height:1.8;color:#607773">',
    '<strong style="color:#173f40">Fecha de recepción</strong><br>' + safeDate,
    '</td></tr>',
    '</table>',
    '<div style="margin-top:28px"><a href="' + replyUrl + '" style="display:inline-block;padding:13px 20px;background:#1e5b5c;color:#ffffff;text-decoration:none;font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase">Responder testimonio</a></div>',
    '</td></tr>',
    hasImanImage
      ? '<tr><td align="center" style="padding:8px 30px 0;background:#f8f7f3"><div style="font-size:10px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#5f7d79">Archivo recibido por I-Man</div><img src="cid:iman" width="260" alt="I-Man" style="display:block;width:260px;max-width:82%;height:auto;margin:14px auto 0;border:0"></td></tr>'
      : '',
    '<tr><td style="padding:17px 30px;border-top:1px solid #c5d0cc;font-size:10px;line-height:1.5;color:#758985">Este mensaje fue enviado desde el formulario de testimonios de Ensueño.</td></tr>',
    '</table>',
    '</td></tr></table>',
    '</body></html>',
  ].join('');
}

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
