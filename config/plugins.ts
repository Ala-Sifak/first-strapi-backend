import type { Core } from '@strapi/strapi';

const allowedMediaTypes = [
  'image/*',
  'video/*',
  'audio/*',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.*',
  'text/plain',
  'text/csv',
];

const deniedTypes = [
  'image/svg+xml',
  'application/vnd.microsoft.portable-executable',
  'application/x-msdownload',
  'application/x-msdos-program',
  'application/x-executable',
  'application/x-dosexec',
  'application/x-sh',
  'text/x-shellscript',
  'application/x-mach-binary',
];

const config = ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Plugin => {
  const required = ['CLOUDINARY_NAME', 'CLOUDINARY_KEY', 'CLOUDINARY_SECRET'];
  const missing = required.filter((key) => !env(key));

  if (missing.length > 0) {
    console.error('[cloudinary] Missing environment variables:', missing.join(', '));
  } else {
    console.log('[cloudinary] All environment variables are set.');
  }

  const upload = missing.length === 0
    ? {
        config: {
          provider: 'cloudinary',
          providerOptions: {
            cloud_name: env('CLOUDINARY_NAME'),
            api_key: env('CLOUDINARY_KEY'),
            api_secret: env('CLOUDINARY_SECRET'),
          },
          actionOptions: {
            upload: {},
            uploadStream: {},
            delete: {},
          },
          security: {
            allowedTypes: allowedMediaTypes,
            deniedTypes,
          },
        },
      }
    : undefined;

  return {
    'users-permissions': {
      config: {
        jwtManagement: 'refresh',
        sessions: {
          httpOnly: true,
        },
      },
    },
    ...(upload ? { upload } : {}),
    email: {
      config: {
        provider: 'nodemailer',
        providerOptions: {
          host: env('SMTP_HOST', 'smtp.gmail.com'),
          port: env.int('SMTP_PORT', 587),
          secure: env.bool('SMTP_SECURE', false),
          auth: {
            user: env('SMTP_USERNAME', ''),
            pass: env('SMTP_PASSWORD', ''),
          },
        },
        settings: {
          defaultFrom: env('SMTP_FROM', 'noreply@example.com'),
          defaultReplyTo: env('SMTP_REPLY_TO', 'noreply@example.com'),
        },
      },
    },
  };
};

export default config;
