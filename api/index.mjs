import netlifyHandler from '../netlify/functions/api.mjs';

export const config = {
  api: {
    bodyParser: false,
  },
};

async function readRawBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks);
}

export default async function handler(req, res) {
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost';
  const rawUrl = req.url || '/api/health';
  const fullUrl = `${proto}://${host}${rawUrl}`;

  const headers = new Headers();
  for (const [key, val] of Object.entries(req.headers || {})) {
    if (Array.isArray(val)) {
      for (const item of val) headers.append(key, item);
    } else if (val !== undefined) {
      headers.set(key, String(val));
    }
  }

  const method = (req.method || 'GET').toUpperCase();
  const init = { method, headers };
  if (method !== 'GET' && method !== 'HEAD') {
    init.body = await readRawBody(req);
  }

  const webReq = new Request(fullUrl, init);
  const webRes = await netlifyHandler(webReq);

  res.statusCode = webRes.status;
  webRes.headers.forEach((value, key) => {
    if (key.toLowerCase() !== 'transfer-encoding') {
      res.setHeader(key, value);
    }
  });

  const buf = Buffer.from(await webRes.arrayBuffer());
  res.end(buf);
}
