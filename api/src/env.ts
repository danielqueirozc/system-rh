import { coerce, z } from 'zod'

export const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  PORT: coerce.number().optional().default(3000),
  JWT_PRIVATE_KEY: z.string(),
  JWT_PUBLIC_KEY: z.string(),
  RESEND_API_KEY: z.string(),
  ADMIN_EMAIL: z.string(),
  ADMIN_PASSWORD: z.string(),
  // endereço do front que pode chamar a API (CORS)
  WEB_URL: z.string().url().default('http://localhost:3001'),
})

export type Env = z.infer<typeof envSchema>