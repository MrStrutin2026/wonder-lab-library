// Netlify serverless proxy for CORS-free Microsoft OneDrive / SharePoint Excel (.xlsx) fetching.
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

exports.handler = async (event) => {
  const rawUrl = event.queryStringParameters && event.queryStringParameters.url;
  if (!rawUrl) {
    return { statusCode: 400, body: 'Missing url parameter' };
  }

  let target;
  try {
    target = new URL(rawUrl);
  } catch {
    return { statusCode: 400, body: 'Invalid URL' };
  }

  if (target.protocol !== 'https:' || !isAllowedHost(target.hostname)) {
    return { statusCode: 403, body: 'Host not allowed' };
  }

  try {
    const upstream = await fetch(target.toString(), {
      redirect: 'follow',
      headers: {
        'User-Agent': 'WonderLabLibrary/1.0',
      },
    });

    if (!upstream.ok) {
      return {
        statusCode: upstream.status,
        body: `Upstream returned HTTP ${upstream.status}`,
      };
    }

    const arrayBuf = await upstream.arrayBuffer();
    const contentType =
      upstream.headers.get('content-type') ||
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    const isImage = contentType.toLowerCase().startsWith('image/');

    return {
      statusCode: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': isImage ? 'public, max-age=300' : 'no-store',
        'Access-Control-Allow-Origin': '*',
      },
      body: Buffer.from(arrayBuf).toString('base64'),
      isBase64Encoded: true,
    };
  } catch (err) {
    return {
      statusCode: 502,
      body: `Proxy error: ${err.message}`,
    };
  }
};
