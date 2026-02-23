export interface EmailPayload {
  to: string;
  subject: string;
  body: string;
  html?: string;
}

export interface SmsPayload {
  to: string;
  message: string;
}

export interface NotificationProvider {
  sendEmail(payload: EmailPayload): Promise<boolean>;
  sendSms(payload: SmsPayload): Promise<boolean>;
}
