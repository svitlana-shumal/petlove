import { describe, expect, it } from 'vitest';
import { parseEnv } from '@/lib/env';

const validEnv = {
  NEXT_PUBLIC_API_URL: 'http://localhost:3000/',
  NEXT_PUBLIC_BACKEND_API_URL: 'https://petlove.example/api/',
  NEXT_PUBLIC_SITE_URL: 'https://petlove.example/',
  NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: 'test-cloud',
  NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET: 'test-preset',
};

describe('environment configuration', () => {
  it('accepts configured values and removes trailing URL slashes', () => {
    expect(parseEnv(validEnv)).toEqual({
      ...validEnv,
      NEXT_PUBLIC_API_URL: 'http://localhost:3000',
      NEXT_PUBLIC_BACKEND_API_URL: 'https://petlove.example/api',
      NEXT_PUBLIC_SITE_URL: 'https://petlove.example',
    });
  });

  it('rejects missing variables', () => {
    expect(() => parseEnv({ ...validEnv, NEXT_PUBLIC_SITE_URL: undefined })).toThrow(
      'NEXT_PUBLIC_SITE_URL'
    );
  });

  it('rejects invalid URLs', () => {
    expect(() =>
      parseEnv({ ...validEnv, NEXT_PUBLIC_BACKEND_API_URL: 'ftp://petlove.example' })
    ).toThrow('NEXT_PUBLIC_BACKEND_API_URL');
  });
});
