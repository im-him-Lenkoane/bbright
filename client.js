'use strict';
// Small browser client for /api, used by app.js and admin.js.
(() => {
  const send = async (url, options) => {
    try {
      const body = await (await fetch(url, { method: 'POST', ...options })).json();
      return { data: body.data ?? null, error: body.error ?? null };
    } catch { return { data: null, error: { message: 'Connection problem' } }; }
  };
  const call = body => send('/api', { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const from = table => ({
    select: () => ({ order: (_, o) => call({ op: 'select', table, desc: o?.ascending === false }) }),
    insert: values => call({ op: 'insert', table, values }),
    upsert: values => call({ op: 'upsert', table, values }),
    update: values => ({ eq: (_, id) => call({ op: 'update', table, values, id }) }),
    delete: () => ({ eq: (_, id) => call({ op: 'delete', table, id }) }),
  });
  const bucket = name => ({
    upload: (path, file) => send('/api?upload=' + encodeURIComponent(name + '/' + path), { body: file }),
    list: folder => call({ op: 'list', folder }),
    remove: paths => call({ op: 'remove', paths: paths.map(p => name + '/' + p) }),
    getPublicUrl: path => ({ data: { publicUrl: '/api?file=' + name + '/' + path } }),
    createSignedUrl: async path => ({ data: { signedUrl: '/api?file=' + name + '/' + path } }),
  });
  const auth = {
    getSession: async () => ({ data: { session: (await call({ op: 'session' })).data || null } }),
    signInWithPassword: ({ email, password }) => call({ op: 'login', email, password }),
    signOut: () => call({ op: 'logout' }),
  };
  const rpc = (name, args) => name === 'is_admin' ? call({ op: 'session' }) : call({ op: 'submit', p: args.p });
  window.supabase = { createClient: () => ({ from, rpc, auth, storage: { from: bucket } }) };
})();
