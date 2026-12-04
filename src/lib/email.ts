import nodemailer from "nodemailer";

interface SendPasswordResetEmailParams {
  to: string;
  name?: string;
  resetUrl: string;
}

/**
 * Send a password reset email via SMTP (Gmail App Password or any SMTP provider).
 * Falls back to console logging in development if SMTP credentials are not configured.
 */
export async function sendPasswordResetEmail({
  to,
  name,
  resetUrl,
}: SendPasswordResetEmailParams): Promise<{ sent: boolean; provider: string }> {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass || user === "your_email@gmail.com" || pass === "your_gmail_app_password") {
    if (process.env.NODE_ENV !== "production") {
      console.log(`[DEV PASSWORD RESET] Email: ${to} | Reset URL: ${resetUrl}`);
    }
    return { sent: false, provider: "console" };
  }

  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT) || 587;
  const from = process.env.SMTP_FROM || `ATELIER <${user}>`;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass,
    },
  });

  const greeting = name ? `Hi ${name},` : "Hello,";

  await transporter.sendMail({
    from,
    to,
    subject: "Reset your ATELIER password",
    text: `${greeting}\n\nWe received a request to reset your ATELIER account password.\n\nOpen this link to choose a new password (valid for 1 hour):\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`,
    html: `
      <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 24px; color: #1c1917; background-color: #fafaf9;">
        <p style="font-size: 12px; letter-spacing: 0.22em; text-transform: uppercase; color: #78716c; margin: 0 0 24px;">ATELIER</p>
        <h1 style="font-size: 22px; font-weight: 500; margin: 0 0 16px;">Reset your password</h1>
        <p style="font-size: 14px; line-height: 1.6; color: #44403c; margin: 0 0 24px;">
          ${greeting}<br /><br />
          We received a request to reset the password for your ATELIER account. Click the button below to set a new password. This link expires in 1 hour.
        </p>
        <p style="margin: 0 0 28px;">
          <a href="${resetUrl}" style="display: inline-block; background-color: #1c1917; color: #fafaf9; text-decoration: none; padding: 12px 24px; font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase;">
            Reset Password
          </a>
        </p>
        <p style="font-size: 12px; line-height: 1.5; color: #78716c; margin: 0;">
          If the button doesn&apos;t work, copy and paste this link into your browser:<br />
          <a href="${resetUrl}" style="color: #1c1917; word-break: break-all;">${resetUrl}</a>
        </p>
      </div>
    `,
  });

  return { sent: true, provider: host };
}
