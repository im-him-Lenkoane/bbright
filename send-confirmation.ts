// Supabase Edge Function. Secrets: HOOK_SECRET, RESEND_API_KEY, FROM_EMAIL
Deno.serve(async (req) => {
  const secret = Deno.env.get('HOOK_SECRET');
  if (!secret || req.headers.get('x-hook-secret') !== secret) return new Response('Forbidden', { status: 403 });
  const { record } = await req.json();
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: Deno.env.get('FROM_EMAIL'),
      to: record.details['Email address'],
      subject: `Bright1K application ${record.reference}`,
      text: `We received your application. Reference: ${record.reference}. This is not a confirmed booking.`,
    }),
  });
  return new Response(res.ok ? 'sent' : 'failed', { status: res.ok ? 200 : 502 });
});
