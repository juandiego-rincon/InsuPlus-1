const path = require('path');
const nodemailer = require('nodemailer');
const { config } = require('../config/database');

const LOGO_CID = 'insuplus-logo';
const LOGO_PATH = path.join(__dirname, '../assets/logo-insuplus.jpg');

let transporter = null;

const escapeHtml = (value) => {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

const ensureMailConfig = () => {
  const missing = [];
  if (!config.smtpHost) missing.push('SMTP_HOST');
  if (!config.smtpUser) missing.push('SMTP_USER');
  if (!config.smtpPass) missing.push('SMTP_PASS');

  if (missing.length > 0) {
    throw new Error(`Faltan variables de entorno para correo SMTP: ${missing.join(', ')}`);
  }
};

const getTransporter = () => {
  ensureMailConfig();

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.smtpHost,
      port: config.smtpPort,
      secure: config.smtpSecure,
      auth: {
        user: config.smtpUser,
        pass: config.smtpPass,
      },
    });
  }

  return transporter;
};

const getLogoAttachment = () => ({
  filename: 'logo-insuplus.jpg',
  path: LOGO_PATH,
  cid: LOGO_CID,
  contentType: 'image/jpeg',
  contentDisposition: 'inline',
});

const buildEmailLayout = (contentHtml) => `
  <div style="font-family: Arial, Helvetica, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #1f2937; background-color: #f9fafb;">
    <div style="background-color: #ffffff; border-radius: 12px; padding: 32px; border: 1px solid #e5e7eb;">
      <div style="text-align: center; margin: 0 0 24px;">
        <img src="cid:${LOGO_CID}" alt="InsuPlus" width="180" style="display: block; margin: 0 auto; max-width: 180px; height: auto;" />
      </div>
      ${contentHtml}
    </div>
  </div>
`;

const sendMail = async ({ to, subject, text, html, attachments = [] }) => {
  const mailTransporter = getTransporter();
  const from = config.mailFrom || config.smtpUser;

  return await mailTransporter.sendMail({
    from,
    to,
    subject,
    text,
    html,
    attachments,
  });
};

const buildRecoveryUrl = (token) => {
  const url = new URL('/recuperar-password', config.frontendUrl);
  url.searchParams.set('token', token);
  return url.toString();
};

const buildVerificationUrl = (token) => {
  const url = new URL('/verificar-correo', config.frontendUrl);
  url.searchParams.set('token', token);
  return url.toString();
};

const sendPasswordRecoveryEmail = async ({ to, token, name, expiresInMinutes = 15 }) => {
  const recoveryLink = buildRecoveryUrl(token);
  const safeName = name ? ` ${escapeHtml(name)}` : '';
  const safeLink = escapeHtml(recoveryLink);
  const plainGreeting = name ? `Hola ${name},` : 'Hola,';

  const subject = 'Recuperación de contraseña - InsuPlus';

  const text = [
    plainGreeting,
    '',
    'Recibimos una solicitud para restablecer la contraseña de tu cuenta en InsuPlus.',
    'Usa el siguiente enlace para crear una nueva contraseña:',
    '',
    recoveryLink,
    '',
    `Este enlace expirará en ${expiresInMinutes} minutos y solo puede utilizarse una vez.`,
    '',
    'Si no solicitaste este cambio, puedes ignorar este correo de forma segura.',
  ].join('\n');

  const html = buildEmailLayout(`
      <h1 style="margin: 0 0 16px; font-size: 22px; color: #111827;">Recupera tu contraseña</h1>
      <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.6;">
        Hola${safeName},
      </p>
      <p style="margin: 0 0 24px; font-size: 15px; line-height: 1.6;">
        Recibimos una solicitud para restablecer la contraseña de tu cuenta en <strong>InsuPlus</strong>. Haz clic en el siguiente botón para crear una nueva contraseña:
      </p>
      <div style="text-align: center; margin: 28px 0;">
        <a href="${safeLink}" style="display: inline-block; padding: 12px 28px; background-color: #16a34a; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px;">
          Restablecer contraseña
        </a>
      </div>
      <p style="margin: 0 0 12px; font-size: 13px; color: #4b5563; line-height: 1.5;">
        Si el botón no funciona, copia y pega este enlace en tu navegador:
      </p>
      <p style="margin: 0 0 20px; font-size: 13px; word-break: break-all;">
        <a href="${safeLink}" style="color: #16a34a;">${safeLink}</a>
      </p>
      <p style="margin: 0 0 8px; font-size: 13px; color: #6b7280; line-height: 1.5;">
        Este enlace expirará en <strong>${expiresInMinutes} minutos</strong> y solo puede utilizarse una vez.
      </p>
      <p style="margin: 0; font-size: 13px; color: #6b7280; line-height: 1.5;">
        Si no solicitaste este cambio, puedes ignorar este correo de forma segura.
      </p>
  `);

  return await sendMail({
    to,
    subject,
    text,
    html,
    attachments: [getLogoAttachment()],
  });
};

const sendEmailVerificationEmail = async ({ to, token, name, expiresInHours = 24 }) => {
  const verificationLink = buildVerificationUrl(token);
  const safeName = name ? ` ${escapeHtml(name)}` : '';
  const safeLink = escapeHtml(verificationLink);
  const plainGreeting = name ? `Hola ${name},` : 'Hola,';

  const subject = 'Confirma tu registro - InsuPlus';

  const text = [
    plainGreeting,
    '',
    'Gracias por registrarte en InsuPlus.',
    'Tu cuenta aún no ha sido creada. Para confirmar tu correo y completar tu registro en la plataforma, haz clic en el siguiente enlace:',
    '',
    verificationLink,
    '',
    `Este enlace expirará en ${expiresInHours} horas. Si no verificas tu correo antes de ese tiempo, tu cuenta no será creada en InsuPlus y deberás registrarte nuevamente.`,
    '',
    'Si no solicitaste este registro en InsuPlus, puedes ignorar este correo de forma segura: no se creará ninguna cuenta.',
  ].join('\n');

  const html = buildEmailLayout(`
      <h1 style="margin: 0 0 16px; font-size: 22px; color: #111827;">Confirma tu registro en InsuPlus</h1>
      <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.6;">
        Hola${safeName},
      </p>
      <p style="margin: 0 0 24px; font-size: 15px; line-height: 1.6;">
        Gracias por iniciar tu registro en <strong>InsuPlus</strong>. Tu cuenta <strong>aún no se ha creado</strong>. Haz clic en el siguiente botón para confirmar tu correo y finalizar tu registro exitosamente:
      </p>
      <div style="text-align: center; margin: 28px 0;">
        <a href="${safeLink}" style="display: inline-block; padding: 12px 28px; background-color: #16a34a; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px;">
          Confirmar y completar registro
        </a>
      </div>
      <p style="margin: 0 0 12px; font-size: 13px; color: #4b5563; line-height: 1.5;">
        Si el botón no funciona, copia y pega este enlace en tu navegador:
      </p>
      <p style="margin: 0 0 20px; font-size: 13px; word-break: break-all;">
        <a href="${safeLink}" style="color: #16a34a;">${safeLink}</a>
      </p>
      <p style="margin: 0 0 8px; font-size: 13px; color: #6b7280; line-height: 1.5;">
        Este enlace expirará en <strong>${expiresInHours} horas</strong>. Si no verificas tu correo, tu cuenta no será creada en la plataforma.
      </p>
      <p style="margin: 0; font-size: 13px; color: #6b7280; line-height: 1.5;">
        Si no solicitaste este registro en InsuPlus, puedes ignorar este correo de forma segura: no se creará ninguna cuenta.
      </p>
  `);

  return await sendMail({
    to,
    subject,
    text,
    html,
    attachments: [getLogoAttachment()],
  });
};

module.exports = {
  getTransporter,
  sendMail,
  sendPasswordRecoveryEmail,
  sendEmailVerificationEmail,
  buildRecoveryUrl,
  buildVerificationUrl,
};

