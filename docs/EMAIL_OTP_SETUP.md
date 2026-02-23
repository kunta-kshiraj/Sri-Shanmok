# Email OTP only (no magic link)

To send a **6-digit OTP** in the email instead of (or in addition to) a link, change the Supabase **Magic Link** email template.

## Steps

1. Open your [Supabase Dashboard](https://supabase.com/dashboard) → your project.
2. Go to **Authentication** → **Email Templates** (or **Auth** → **Email Templates**).
3. Open the **Magic Link** template.
4. Replace the **Message body** with an OTP-only version, for example:

```html
<h2>Sun Spice Co — Login code</h2>
<p>Your one-time code is:</p>
<p style="font-size:24px; font-weight:bold; letter-spacing:4px;">{{ .Token }}</p>
<p>Enter this 6-digit code on the login page. Do not share it.</p>
<p>This code expires in 1 hour.</p>
```

5. **Subject** can stay as is or be set to e.g. `Your Sun Spice Co login code`.
6. Save the template.

After this, the email will show the 6-digit code. Users type it in the "Enter 6-digit OTP" field on `/auth` and click **Verify OTP**.

## Redirect URL (if you keep the link)

If you still include a link in the template, add this redirect URL in Supabase so the link works:

- **Authentication** → **URL Configuration** → **Redirect URLs**
- Add: `http://localhost:3000/auth/callback` (and your production URL when you deploy)

Then the link in the email will send users to your app and log them in.
