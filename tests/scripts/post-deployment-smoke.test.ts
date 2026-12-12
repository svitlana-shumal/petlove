import { afterEach, describe, expect, it, vi } from 'vitest';
import { checkEndpoint, runSmokeChecks } from '@/scripts/post-deployment-smoke.mjs';

describe('post-deployment smoke checks', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('accepts successful integrations', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(null, { status: 200 }))
    );

    await expect(
      runSmokeChecks({
        SMOKE_SITE_URL: 'https://petlove.example',
        NEXT_PUBLIC_BACKEND_API_URL: 'https://backend.example/api',
        NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: 'test-cloud',
        NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET: 'test-preset',
      })
    ).resolves.toBeUndefined();
  });

  it('fails when an endpoint is unavailable', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(null, { status: 503 }))
    );

    await expect(
      checkEndpoint('Application', 'https://petlove.example')
    ).rejects.toThrow('expected HTTP 200');
  });

  it('requires Cloudinary configuration', async () => {
    await expect(
      runSmokeChecks({
        SMOKE_SITE_URL: 'https://petlove.example',
        NEXT_PUBLIC_BACKEND_API_URL: 'https://backend.example/api',
        NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: 'test-cloud',
      })
    ).rejects.toThrow('NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET');
  });
});
