# How to set up Phone OTP (SMS) login

Supabase does not send SMS by default. You need to enable the **Phone** provider and connect an **SMS provider** (e.g. Twilio). Follow these steps.

---

## 1. Create a Twilio account (free trial is enough)

1. Go to [twilio.com](https://www.twilio.com) and sign up.
2. Verify your email and phone.
3. From the **Twilio Console** note:
   - **Account SID**
   - **Auth Token** (click to reveal)

You also need a **Twilio phone number** that can send SMS:

- **Console** → **Phone Numbers** → **Manage** → **Buy a number**.
- Choose a number with **SMS** capability (trial may have limits by country).

---

## 2. Enable Phone in Supabase

1. Open [Supabase Dashboard](https://supabase.com/dashboard) → your project.
2. Go to **Authentication** → **Providers**.
3. Find **Phone** and turn it **ON**.
4. Save.

---

## 3. Connect Twilio to Supabase (SMS provider)

1. In Supabase, go to **Project Settings** (gear icon) → **Auth**.
2. Scroll to **SMS** (or **Phone Auth** / **SMS Provider**).
3. Set:
   - **SMS Provider**: **Twilio**
   - **Twilio Account SID**: paste your Account SID.
   - **Twilio Auth Token**: paste your Auth Token.
   - **Twilio Phone Number**: your Twilio number in E.164 format (e.g. `+1234567890`).
4. Save.

---

## 4. (Optional) Allow your country for testing

- In **Authentication** → **Providers** → **Phone**, check if there is a **Allowed phone number countries** or similar.
- For testing, you can allow your country (e.g. India `+91`). Twilio trial may only send to verified numbers.

---

## 5. Test in your app

1. Open your app → **Login** → **Phone OTP** tab.
2. Enter your phone number (e.g. `9876543210`; the app adds `+91` for India).
3. Click **Send OTP**.
4. You should receive an SMS with a 6-digit code. Enter it and click **Verify OTP**.

---

## Troubleshooting

| Issue | What to do |
|-------|------------|
| "Unsupported phone provider" | Ensure Phone provider is **ON** and Twilio details are saved under **Project Settings** → **Auth** → **SMS**. |
| No SMS received | Twilio trial: verify the destination number in Twilio Console. Check Twilio logs for errors. |
| "Invalid phone number" | Use E.164 format. For India use `+91` followed by 10 digits (e.g. `+919876543210`). |
| Rate limits | Twilio trial has limits. Supabase also has auth rate limits. |

---

## Summary

1. **Twilio**: Account SID, Auth Token, and a phone number that can send SMS.  
2. **Supabase**: Auth → Providers → **Phone** ON.  
3. **Supabase**: Project Settings → Auth → **SMS** → Twilio SID, Token, and phone number.  
4. Test with **Phone OTP** in your app.

After this, Phone OTP in your app will use Twilio to send the SMS.
