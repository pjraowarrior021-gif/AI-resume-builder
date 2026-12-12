async function callGemini(apiKey, model, systemPrompt, userPrompt) {
  const targetModel = model || 'gemini-2.5-flash-lite';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: { temperature: 0.2, responseMimeType: 'application/json' },
    }),
  });
  if (!res.ok) throw new Error(`Gemini error (${res.status})`);
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
}

async function callOpenAiCompatible(apiKey, model, baseUrl, systemPrompt, userPrompt) {
  const endpoint = `${(baseUrl || 'https://api.openai.com/v1').replace(/\/$/, '')}/chat/completions`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model || 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Provider error (${res.status})`);
  const data = await res.json();
  return data?.choices?.[0]?.message?.content ?? '{}';
}

async function invokeLlm(body, systemPrompt, userPrompt) {
  const provider = (body.llmProvider || process.env.LLM_PROVIDER || 'gemini').toLowerCase();
  const model = body.llmModel || process.env.LLM_MODEL || 'gemini-2.5-flash-lite';
  const apiKey =
    provider === 'gemini'
      ? process.env.GEMINI_API_KEY || ''
      : process.env.OPENAI_API_KEY || '';
  if (!apiKey) {
    throw new Error('Server LLM API key is not configured in Netlify environment variables.');
  }
  const raw =
    provider === 'gemini'
      ? await callGemini(apiKey, model, systemPrompt, userPrompt)
      : await callOpenAiCompatible(apiKey, model, process.env.OPENAI_BASE_URL, systemPrompt, userPrompt);
  const cleaned = String(raw).replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  return JSON.parse(cleaned);
}

function buildMinimalPdf(resume) {
  const name = (resume?.contact?.name || 'Tailored Resume').replace(/[()\\]/g, '');
  const summary = (resume?.summary || '').slice(0, 110).replace(/[()\\]/g, '');
  const stream = `BT /F1 16 Tf 54 740 Td (${name}) Tj /F1 10 Tf 0 -22 Td (${summary}) Tj ET`;
  const objs = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj',
    `4 0 obj << /Length ${stream.length} >> stream\n${stream}\nendstream endobj`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const o of objs) {
    offsets.push(pdf.length);
    pdf += `${o}\n`;
  }
  const xrefPos = pdf.length;
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;
  return new TextEncoder().encode(pdf);
}

const BACKUP_ORIGIN = 'https://foliopress-backup-origin.netlify.app';

export default async function handler(req) {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/\.netlify\/functions\/api/, '').replace(/^\/api/, '');

  if (url.searchParams.get('force_backup') === '1') {
    const targetUrl = new URL(`/api${path}${url.search}`, BACKUP_ORIGIN);
    targetUrl.searchParams.delete('force_backup');
    const init = { method: req.method, headers: new Headers(req.headers), signal: AbortSignal.timeout(10000) };
    init.headers.delete('host');
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      init.body = await req.arrayBuffer();
    }
    const backupRes = await fetch(targetUrl.toString(), init);
    const headers = new Headers(backupRes.headers);
    headers.set('X-FolioPress-Upstream', 'backup-failover');
    return new Response(backupRes.body, { status: backupRes.status, headers });
  }

  if (req.method === 'GET' && path === '/failover-status') {
    const backupOk = await fetch(`${BACKUP_ORIGIN}/api/health`, { signal: AbortSignal.timeout(5000) })
      .then((r) => r.ok)
      .catch(() => false);
    return Response.json({
      activeLink: url.origin,
      primary: { role: 'primary', healthy: true },
      backup: { role: 'backup', origin: BACKUP_ORIGIN, healthy: backupOk },
      failoverReady: backupOk,
    });
  }

  if (req.method === 'GET' && path === '/health') {
    return Response.json({
      status: 'ok',
      runtime: 'netlify-functions',
      provider: process.env.LLM_PROVIDER || 'gemini',
      model: process.env.LLM_MODEL || 'gemini-2.5-flash-lite',
      workerHealthy: true,
    });
  }

  if (req.method !== 'POST') {
    return Response.json({ detail: 'Method not allowed' }, { status: 405 });
  }

  try {
    if (path === '/parse-file') {
      const form = await req.formData();
      const file = form.get('file');
      if (!file || typeof file.text !== 'function') {
        return Response.json({ detail: 'No file uploaded.' }, { status: 400 });
      }
      const text = await file.text();
      return Response.json({ filename: file.name || 'resume.txt', text });
    }

    const body = await req.json();

    if (path === '/export/pdf') {
      const pdfBytes = buildMinimalPdf(body.resume);
      return new Response(pdfBytes, {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': 'attachment; filename="tailored-resume.pdf"',
        },
      });
    }

    if (path === '/rewrite-bullet') {
      if (!String(body.bullet || '').trim()) {
        return Response.json({ detail: 'bullet must not be empty.' }, { status: 400 });
      }
      if (!process.env.GEMINI_API_KEY && !process.env.OPENAI_API_KEY) {
        const b = String(body.bullet).trim();
        return Response.json({
          variations: [
            { label: 'Impact & Metrics', rewritten: `Engineered ${b.replace(/^(worked on|helped with)\s+/i, '')} with measurable latency and reliability gains.`, rationale: 'Strong action verb + outcome framing.' },
            { label: 'Leadership & Ownership', rewritten: `Led end-to-end delivery of ${b.replace(/^(worked on|helped with)\s+/i, '')}.`, rationale: 'Highlights ownership.' },
            { label: 'Concise ATS', rewritten: `Delivered ${b.replace(/^(worked on|helped with)\s+/i, '')}.`, rationale: 'Compact ATS phrasing.' },
          ],
          metricPrompt: 'What percentage improvement, latency reduction, or user scale did you achieve?',
        });
      }
      const data = await invokeLlm(
        body,
        'Return JSON {"variations":[{"label":"Impact & Metrics","rewritten":"...","rationale":"..."}],"metricPrompt":"..."} with 3 truthful variations.',
        JSON.stringify(body),
      );
      return Response.json(data);
    }

    if (path === '/executive-brief' && !body.resume) {
      return Response.json({ detail: [{ type: 'missing', loc: ['body', 'resume'], msg: 'Field required' }] }, { status: 422 });
    }

    const data = await invokeLlm(
      body,
      `You are an expert ATS Resume Strategist handling endpoint ${path}. Return ONLY valid JSON matching the expected schema. Never invent facts.`,
      JSON.stringify(body),
    );
    return Response.json(data);
  } catch (err) {
    return Response.json({ detail: err instanceof Error ? err.message : 'Request failed' }, { status: 400 });
  }
}
