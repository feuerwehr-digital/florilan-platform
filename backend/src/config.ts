import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '3001'),
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Database
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'florilan',
    user: process.env.DB_USER || 'florilan',
    password: process.env.DB_PASSWORD || 'florilan_secret',
  },

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'CHANGE_ME_IN_PRODUCTION_florilan_secret_key_2026',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },

  // Microsoft Azure AD
  azure: {
    clientId: process.env.AZURE_CLIENT_ID || '',
    tenantId: process.env.AZURE_TENANT_ID || '',
    clientSecret: process.env.AZURE_CLIENT_SECRET || '',
    redirectUri: process.env.AZURE_REDIRECT_URI || 'http://localhost:5173/auth/callback',
  },

  // FF-Agent
  ffAgent: {
    apiUrl: process.env.FFAGENT_API_URL || 'https://api.service.ff-agent.com/v1/WebService/',
    webApiToken: process.env.FFAGENT_WEB_API_TOKEN || '',
    webApiKey: process.env.FFAGENT_WEB_API_KEY || '',
    accessToken: process.env.FFAGENT_ACCESS_TOKEN || '',
  },

  // Frontend URL for CORS
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',

  // Upload directory
  uploadDir: process.env.UPLOAD_DIR || './uploads',
  backupDir: process.env.BACKUP_DIR || './backups',
};
