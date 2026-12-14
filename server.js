import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '127.0.0.1';
const SUBMISSIONS_FILE = path.join(__dirname, 'contact-submissions.jsonl');
const WEB3FORMS_ACCESS_KEY = process.env.WEB3FORMS_ACCESS_KEY || '';
const RECIPIENT_EMAIL = 'sugamrauniyar3362@gmail.com';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 32 * 1024) {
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
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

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

async function handleContactPost(req, res) {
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

  const record = {
    ...data,
    receivedAt: new Date().toISOString(),
  };

  // Persist locally so submissions are never lost
  await fsp.appendFile(SUBMISSIONS_FILE, `${JSON.stringify(record)}\n`, 'utf8');

  // Optional forwarding via Web3Forms if server env key is configured
  if (WEB3FORMS_ACCESS_KEY) {
    try {
      const forwardRes = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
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
    } catch {
      // Fall through to local-inbox confirmation since submission was already saved
    }
  }

  return sendJson(res, 200, {
    ok: true,
    mode: 'local-inbox',
    message: `Message received and saved to local server inbox (contact-submissions.jsonl). Add a Web3Forms access key in portfolio-data.js or WEB3FORMS_ACCESS_KEY env to forward directly to ${RECIPIENT_EMAIL}.`,
  });
}

async function handleStatic(req, res) {
  const rawUrl = decodeURIComponent((req.url || '/').split('?')[0]);
  const relPath = rawUrl === '/' ? 'index.html' : rawUrl.replace(/^\/+/, '');
  const resolved = path.resolve(__dirname, relPath);

  if (!resolved.startsWith(__dirname + path.sep) && resolved !== __dirname) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  // Never serve server-side submission logs publicly
  if (resolved === SUBMISSIONS_FILE || path.basename(resolved) === 'server.js') {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  try {
    const stat = await fsp.stat(resolved);
    if (stat.isDirectory()) {
      res.writeHead(404);
      return res.end('Not found');
    }

    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Content-Length': stat.size,
    });
    fs.createReadStream(resolved).pipe(res);
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
}

const server = http.createServer((req, res) => {
  const pathname = (req.url || '/').split('?')[0];

  if (req.method === 'POST' && pathname === '/api/contact') {
    handleContactPost(req, res).catch(() => {
      sendJson(res, 500, { ok: false, error: 'Internal server error.' });
    });
    return;
  }

  if (req.method === 'GET' || req.method === 'HEAD') {
    handleStatic(req, res);
    return;
  }

  res.writeHead(405);
  res.end('Method Not Allowed');
});

server.listen(PORT, HOST, () => {
  console.log(`Portfolio server listening on http://${HOST}:${PORT}`);
});
