# Bright1K website and admin

1. Supabase > SQL Editor: run supabase.sql once.
2. Supabase > Authentication: turn OFF new user sign-ups, then add your admin user (strong password).
3. SQL Editor: insert into admins select id from auth.users where email = 'YOUR_EMAIL';
4. Put your project URL and publishable (anon) key in config.js.
5. Add all files to the root of the GitHub repo. In Vercel: framework "Other", no build command.
6. Open /admin to sign in.

Before opening applications: publish a POPIA privacy notice and terms, and send a test application.

## Version 2
1. SQL Editor: run supabase-2.sql once (after supabase.sql). It closes applications.
2. Replace app.js and admin.js in GitHub.
3. Admin > Settings: add contacts, finish the privacy notice (remove DRAFT and the [brackets]), then open applications.

## Confirmation emails (needs a Resend account and a verified domain)
1. Supabase > Edge Functions: create "send-confirmation", paste send-confirmation.ts, turn JWT verification OFF.
2. Add secrets HOOK_SECRET (long random text), RESEND_API_KEY, FROM_EMAIL.
3. Database > Webhooks: on INSERT into applications, call the function with HTTP header x-hook-secret.
