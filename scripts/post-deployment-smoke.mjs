import { pathToFileURL } from 'node:url';

function toHttpUrl(value, name) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${name} must be a valid URL`);
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error(`${name} must use HTTP or HTTPS`);
  }
  return url;
}

export async function checkEndpoint(name, url, { expectedStatuses = [200] } = {}) {
  let response;
  try {
    response = await fetch(url, {
      cache: 'no-store',
      signal: AbortSignal.timeout(15_000),
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`${name}: request failed (${reason})`);
  }

  if (!expectedStatuses.includes(response.status)) {
    throw new Error(`${name}: expected HTTP ${expectedStatuses.join(' or ')}, got ${response.status}`);
  }

  return response;
}

/** @param {Record<string, string | undefined>} [env] */
export async function runSmokeChecks(env = process.env) {
  const siteUrl = requiredEnvFrom(env, 'SMOKE_SITE_URL', 'NEXT_PUBLIC_SITE_URL');
  const backendUrl = requiredEnvFrom(env, 'NEXT_PUBLIC_BACKEND_API_URL');
  const cloudName = requiredEnvFrom(env, 'NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME');
  requiredEnvFrom(env, 'NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET');

  const site = toHttpUrl(siteUrl, 'SMOKE_SITE_URL');
  const backend = toHttpUrl(backendUrl, 'NEXT_PUBLIC_BACKEND_API_URL');

  const checks = [
    checkEndpoint(
      'Application',
      new URL('/', site).toString()
    ),
    checkEndpoint(
      'Backend news through application',
      new URL('/api/news?page=1&perPage=1', site).toString()
    ),
    checkEndpoint(
      'Backend friends through application',
      new URL('/api/friends', site).toString()
    ),
    checkEndpoint(
      'Backend API news',
      new URL('news?page=1&perPage=1', ensureApiTrailingSlash(backend)).toString()
    ),
    checkEndpoint(
      'Backend API friends',
      new URL('friends', ensureApiTrailingSlash(backend)).toString()
    ),
    checkEndpoint(
      'Cloudinary delivery',
      `https://res.cloudinary.com/${encodeURIComponent(cloudName)}/image/upload/w_1,h_1,c_scale/sample.jpg`
    ),
  ];

  await Promise.all(checks);
}

/** @param {Record<string, string | undefined>} env */
function requiredEnvFrom(env, name, fallbackName) {
  for (const key of fallbackName ? [name, fallbackName] : [name]) {
    const value = env[key]?.trim();
    if (value) return value.replace(/\/+$/, '');
  }
  throw new Error(`Missing required environment variable: ${fallbackName ? `${name} or ${fallbackName}` : name}`);
}

function ensureApiTrailingSlash(url) {
  const value = new URL(url);
  if (!value.pathname.endsWith('/')) value.pathname += '/';
  return value;
}

async function main() {
  console.log('Running post-deployment smoke checks...');
  await runSmokeChecks();
  console.log('Post-deployment smoke checks passed.');
}

const isMain =
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
