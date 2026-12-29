# Bright1K on Vercel
1. GitHub: delete the old files, then upload these. api/index.js must be inside a folder named api.
2. Vercel > project > Storage: create a Neon (Postgres) database and connect it.
3. Vercel > Storage: create a Blob store with PRIVATE access and connect it.
4. Neon > SQL Editor: run schema.sql once.
5. Vercel > Settings > Environment Variables: ADMIN_EMAIL, ADMIN_PASSWORD (16+ characters), SESSION_SECRET (40+ random characters).
   Optional emails: RESEND_API_KEY, FROM_EMAIL.
6. Redeploy. Admin is at /admin.
7. Admin > Settings: add contacts, finish the privacy notice (remove DRAFT and brackets), open applications.
