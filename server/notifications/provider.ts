import type { EmailPayload, SmsPayload } from './types';

/**
 * Notification provider: swap with Resend, Twilio, etc. when keys are set.
 * If env vars are missing, logs and returns false (no throw).
 */
async function sendEmail(payload: EmailPayload): Promise<boolean> {
  const apiKey = process.env.EMAIL_API_KEY ?? process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log('[Notifications] Email (no provider key):', {
      to: payload.to,
      subject: payload.subject,
      bodyPreview: payload.body.slice(0, 80),
    });
    return false;
  }
  // Placeholder: integrate Resend or other provider
  // const resend = new Resend(apiKey);
  // await resend.emails.send({ from: '...', to: payload.to, subject: payload.subject, html: payload.html ?? payload.body });
  console.log('[Notifications] Email would send:', payload.to, payload.subject);
  return true;
}

async function sendSms(payload: SmsPayload): Promise<boolean> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  if (!accountSid || !authToken) {
    console.log('[Notifications] SMS (no provider key):', {
      to: payload.to,
      messagePreview: payload.message.slice(0, 60),
    });
    return false;
  }
  // Placeholder: integrate Twilio
  // const client = require('twilio')(accountSid, authToken);
  // await client.messages.create({ body: payload.message, from: process.env.TWILIO_PHONE, to: payload.to });
  console.log('[Notifications] SMS would send:', payload.to, payload.message.slice(0, 40));
  return true;
}

export const notificationProvider = {
  sendEmail,
  sendSms,
};
