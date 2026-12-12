import { z } from 'zod';

type EnvSource = NodeJS.ProcessEnv | Record<string, string | undefined>;

const defaultEnvSource: EnvSource = {
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_BACKEND_API_URL: process.env.NEXT_PUBLIC_BACKEND_API_URL,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET: process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET,
};

const urlSchema = z
  .string()
  .trim()
  .url()
  .refine((value) => {
    const protocol = new URL(value).protocol;
    return protocol === 'http:' || protocol === 'https:';
  }, 'Must be a valid HTTP or HTTPS URL')
  .transform((value) => value.replace(/\/+$/, ''));

const publicApiEnvSchema = z.object({
  NEXT_PUBLIC_API_URL: urlSchema,
});

const backendApiEnvSchema = z.object({
  NEXT_PUBLIC_BACKEND_API_URL: urlSchema,
});

const siteEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: urlSchema,
});

const cloudinaryEnvSchema = z.object({
  NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: z.string().trim().min(1),
  NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET: z.string().trim().min(1),
});

const envSchema = publicApiEnvSchema
  .merge(backendApiEnvSchema)
  .merge(siteEnvSchema)
  .merge(cloudinaryEnvSchema);

export function parseEnv(source: EnvSource = defaultEnvSource) {
  const result = envSchema.safeParse(source);

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `- ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid environment variables:\n${details}`);
  }

  return result.data;
}

export function getApiEnv(source: EnvSource = defaultEnvSource) {
  return publicApiEnvSchema.parse(source);
}

export function getBackendApiEnv(source: EnvSource = defaultEnvSource) {
  return backendApiEnvSchema.parse(source);
}

export function getSiteEnv(source: EnvSource = defaultEnvSource) {
  return siteEnvSchema.parse(source);
}

export function getCloudinaryEnv(source: EnvSource = defaultEnvSource) {
  return cloudinaryEnvSchema.parse(source);
}
