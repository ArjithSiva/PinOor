import 'dotenv/config';

export const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  webOrigin: process.env.WEB_ORIGIN || 'http://localhost:5173',
  mongoUri: process.env.MONGODB_URI || '',
  mongoDbName: process.env.MONGO_DB_NAME || 'pinoor',
  upstashUrl: process.env.UPSTASH_REDIS_REST_URL || '',
  upstashToken: process.env.UPSTASH_REDIS_REST_TOKEN || '',
  jwtSecret: process.env.JWT_SECRET || '',
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
  mailProvider: process.env.MAIL_PROVIDER || 'resend',
  geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
  groqConfigured: Boolean(process.env.GROQ_API_KEY),
  bhashiniConfigured: Boolean(process.env.BHASHINI_USER_ID && process.env.BHASHINI_ULCA_API_KEY)
};

export function getServiceStatus() {
  return {
    mongodb: Boolean(env.mongoUri),
    redis: Boolean(env.upstashUrl && env.upstashToken),
    cloudinary: Boolean(env.cloudinaryCloudName),
    mail: env.mailProvider,
    aiHelper: env.geminiConfigured || env.groqConfigured,
    translation: env.bhashiniConfigured
  };
}
