// Modo demo: abre direto no app, sem login, com uma conta vazia. Desligue em config.js (RAIZOKU_DEMO = false) para usar um servidor de verdade.
(function () {
  if (!window.RAIZOKU_DEMO) return;
  var TOKEN = 'demo-token-sem-servidor';
  try {
    localStorage.setItem('raizoku_token', TOKEN);
    localStorage.setItem('raizoku_chave', JSON.stringify({ t: TOKEN.slice(-24), c: 'ZGVtbw' }));
  } catch (_) {}
  var EMAIL = 'demo@raizoku.local';
  try { EMAIL = JSON.parse(localStorage.getItem('trevon_sessao')).email; } catch (_) {}
  var USER = { id: 'demo', name: EMAIL.split('@')[0], email: EMAIL, usuario: EMAIL.split('@')[0], foto: null };
  function json(obj) {
    return new Response(JSON.stringify(obj), { status: 200, headers: { 'content-type': 'application/json' } });
  }
  function mock(path) {
    if (/^\/api\/me\b/.test(path)) return { user: USER, admin: false };
    if (/^\/api\/config\b/.test(path)) return { login: { google: true } };
    if (/^\/api\/(perfil|conta)\b/.test(path)) return { user: USER, perfil: USER, conta: USER };
    return { ok: true, salas: [], grupos: [], canais: [], status: [], itens: [], conversations: [], messages: [] };
  }
  var real = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : input.url;
    var path;
    try { path = new URL(url, location.href).pathname; } catch (_) { return real(input, init); }
    if (path.indexOf('/api/') !== 0) return real(input, init);
    if (/\/(ouvir|stream)\b/.test(path)) {
      var sig = init && init.signal;
      return Promise.resolve(new Response(new ReadableStream({
        start: function (c) { if (sig) sig.addEventListener('abort', function () { try { c.close(); } catch (_) {} }); }
      }), { status: 200, headers: { 'content-type': 'text/event-stream' } }));
    }
    return Promise.resolve(json(mock(path)));
  };
})();
