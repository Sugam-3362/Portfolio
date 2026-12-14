const RECIPIENT_EMAIL = 'sugamrauniyar3362@gmail.com';

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(body);
}

function readJsonBody(req, maxBytes = 32 * 1024) {
  if (req.body && typeof req.body === 'object') {
    return Promise.resolve(req.body);
  }
  if (typeof req.body === 'string') {
    return Promise.resolve(req.body ? JSON.parse(req.body) : {});
  }

  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;

    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });

    req.on('error', reject);
  });
}

function validateContactPayload(body) {
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const email = typeof body?.email === 'string' ? body.email.trim() : '';
  const subject = typeof body?.subject === 'string' ? body.subject.trim() : '';
  const message = typeof body?.message === 'string' ? body.message.trim() : '';

  if (name.length < 2 || name.length > 120) {
    return { error: 'Please provide a valid name (2–120 characters).' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
    return { error: 'Please provide a valid email address.' };
  }
  if (subject.length < 3 || subject.length > 200) {
    return { error: 'Please provide a subject (3–200 characters).' };
  }
  if (message.length < 10 || message.length > 5000) {
    return { error: 'Please provide a message (10–5000 characters).' };
  }

  return { data: { name, email, subject, message } };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { ok: false, error: 'Method Not Allowed' });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, 400, { ok: false, error: err.message });
  }

  const { data, error } = validateContactPayload(body);
  if (error) {
    return sendJson(res, 422, { ok: false, error });
  }

  const web3Key = process.env.WEB3FORMS_ACCESS_KEY || '';
  if (!web3Key) {
    return sendJson(res, 503, {
      ok: false,
      error: `Email forwarding is not configured yet on Vercel. Add WEB3FORMS_ACCESS_KEY in Vercel Environment Variables (or contact ${RECIPIENT_EMAIL} directly).`,
    });
  }

  try {
    const forwardRes = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: web3Key,
        from_name: data.name,
        email: data.email,
        subject: `[Portfolio] ${data.subject}`,
        message: data.message,
      }),
    });
    const forwardData = await forwardRes.json();

    if (forwardRes.ok && forwardData.success) {
      return sendJson(res, 200, {
        ok: true,
        mode: 'email-forwarded',
        message: `Message sent directly to ${RECIPIENT_EMAIL}. Thank you, ${data.name}!`,
      });
    }

    return sendJson(res, 502, {
      ok: false,
      error: forwardData.message || 'Unable to forward message right now.',
    });
  } catch {
    return sendJson(res, 502, {
      ok: false,
      error: `Unable to reach mail forwarder. Please email ${RECIPIENT_EMAIL} directly.`,
    });
  }
}
