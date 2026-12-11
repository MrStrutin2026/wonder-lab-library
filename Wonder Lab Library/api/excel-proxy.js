// Vercel serverless proxy for CORS-free Microsoft OneDrive / SharePoint Excel (.xlsx) fetching.
// Strictly allowlists Microsoft cloud spreadsheet hosts + GitHub raw links.

const ALLOWED_HOST_SUFFIXES = [
  'onedrive.live.com',
  '1drv.ms',
  '1drv.com',
  'sharepoint.com',
  'sharepoint-df.com',
  'raw.githubusercontent.com',
];

function isAllowedHost(hostname) {
  const lower = hostname.toLowerCase();
  return ALLOWED_HOST_SUFFIXES.some(
    (suffix) => lower === suffix || lower.endsWith(`.${suffix}`)
  );
}

export default async function handler(req, res) {
  const rawUrl = req.query && req.query.url;
  if (!rawUrl || typeof rawUrl !== 'string') {
    res.status(400).send('Missing url parameter');
    return;
  }

  let target;
  try {
    target = new URL(rawUrl);
  } catch {
    res.status(400).send('Invalid URL');
    return;
  }

  if (target.protocol !== 'https:' || !isAllowedHost(target.hostname)) {
    res.status(403).send('Host not allowed');
    return;
  }

  try {
    const upstream = await fetch(target.toString(), {
      redirect: 'follow',
      headers: {
        'User-Agent': 'WonderLabLibrary/1.0',
      },
    });

    if (!upstream.ok) {
      res.status(upstream.status).send(`Upstream returned HTTP ${upstream.status}`);
      return;
    }

    const buffer = Buffer.from(await upstream.arrayBuffer());
    const contentType =
      upstream.headers.get('content-type') ||
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    const isImage = contentType.toLowerCase().startsWith('image/');

    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', isImage ? 'public, max-age=300' : 'no-store');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.status(200).send(buffer);
  } catch (err) {
    res.status(502).send(`Proxy error: ${err.message}`);
  }
}
