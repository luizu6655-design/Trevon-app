// Entrada do Trevon: captcha, criar conta / entrar, e-mail + senha + PIN.
// As contas ficam salvas só neste navegador (senha e PIN com hash PBKDF2).
(function () {
  'use strict';
  var CONTAS = 'trevon_contas', SESSAO = 'trevon_sessao';
  function ler(k, v) { try { return JSON.parse(localStorage.getItem(k)) || v; } catch (_) { return v; } }

  // "Sair" no app apaga o token: encerra também a sessão
  var apagar = Storage.prototype.removeItem;
  Storage.prototype.removeItem = function (k) {
    var saiu = this === localStorage && k === 'raizoku_token' && !!ler(SESSAO, null);
    if (saiu) apagar.call(this, SESSAO);
    var r = apagar.call(this, k);
    if (saiu) setTimeout(function () { location.reload(); }, 150);
    return r;
  };
  if (ler(SESSAO, null)) return;

  var tela = document.createElement('div');
  tela.id = 'tv-auth';
  tela.innerHTML = '<style>' +
    '#tv-auth{position:fixed;inset:0;z-index:2147483647;background:#131313;color:#fff;overflow:auto;font-family:"Hanken Grotesk",system-ui,sans-serif}' +
    '#tv-auth *{box-sizing:border-box;font-family:inherit}' +
    '#tv-auth main{min-height:100%;max-width:420px;margin:auto;padding:56px 24px 24px;display:flex;flex-direction:column;justify-content:center;align-items:stretch;gap:14px;text-align:center}' +
    '#tv-auth img{width:96px;align-self:center}' +
    '#tv-auth h1{margin:0 0 14px;font:42px "Dela Gothic One",sans-serif;color:#5cb8ff}' +
    '#tv-auth button,#tv-auth input[type=email],#tv-auth input[type=password]{width:100%;height:54px;border-radius:27px;border:1.5px solid #3a3a3a;background:transparent;color:#fff;font-size:16px;padding:0 20px}' +
    '#tv-auth button{font-weight:700}#tv-auth button.p{background:#1769ff;border-color:#1769ff}#tv-auth button:disabled{opacity:.4}' +
    '#tv-auth .v{border:0;height:40px;color:#aaa}' +
    '#tv-auth .e{min-height:20px;margin:0;color:#ff7b7b;font-size:14px}' +
    '#tv-auth .q{position:relative;height:48px;border-radius:12px;background:#222}' +
    '#tv-auth .q i{position:absolute;top:6px;width:36px;height:36px;border-radius:8px}' +
    '#tv-auth .alvo{border:2px dashed #5cb8ff}#tv-auth .peca{left:0;background:#1769ff}' +
    '#tv-auth input[type=range]{width:100%;height:36px;accent-color:#1769ff}' +
    '#tv-auth .pin{letter-spacing:18px;text-align:center;font-size:24px}' +
    '#tv-auth label{font-size:13px;color:#aaa}#tv-auth a{color:#fff}' +
    '#tv-auth .esc{position:relative;align-self:center;width:150px;height:150px;border:1.5px solid #3a3a3a;border-radius:32px;overflow:hidden;display:grid;place-items:center;font-size:88px}' +
    '#tv-auth .esc i{position:absolute;top:30px;width:62px;height:94px;border-radius:14px;background:#1769ff}' +
    '#tv-auth .op{display:flex;gap:12px}#tv-auth .op button{flex:1;height:72px;border-radius:24px;font-size:34px}#tv-auth .op button:active{background:#222;transform:scale(.96)}' +
    '#tv-auth small{color:#666;font-size:12px}' +
    '</style><main><img src="logo.png" alt=""><h1>Trevon</h1><div id="tv-c" style="display:contents"></div></main>';
  document.body.appendChild(tela);
  var c = tela.querySelector('#tv-c');
  var q = function (s) { return c.querySelector(s); };
  var erro = function (t) { q('.e').textContent = t; };

  function captcha(novo, m, s, aviso) {
    var todos = ['🐶','🐱','🦊','🐸','🐼','🦁','🐵','🐧','🍎','🍌','🍉','🍕','⚽','🚀','🎸','🌵'];
    var tres = todos.sort(function () { return Math.random() - .5; }).slice(0, 3);
    var certo = tres[Math.floor(Math.random() * 3)];
    var lado = Math.random() < .5 ? 'left' : 'right';
    c.innerHTML = '<p>Qual emoji está escondido?</p>' +
      '<div class="esc"><span>' + certo + '</span><i style="' + lado + ':34px"></i></div>' +
      '<div class="op">' + tres.sort(function () { return Math.random() - .5; }).map(function (e) { return '<button>' + e + '</button>'; }).join('') + '</div>' +
      '<p class="e" role="alert"></p><button class="v" id="v">Voltar</button><small>Protect by Trevon</small>';
    erro(aviso || '');
    q('#v').onclick = function () { dados(novo, m); };
    c.querySelectorAll('.op button').forEach(function (b) {
      b.onclick = function () {
        if (b.textContent === certo) return pin(novo, m, s);
        captcha(novo, m, s, 'Não era esse. Tente de novo.');
      };
    });
  }

  function inicio() {
    c.innerHTML = '<button class="p" id="novo">Criar conta</button><button id="entrar">Entrar</button>' +
      '<label><input type="checkbox" id="ok" checked> Aceito os <a href="/termos">Termos de Uso</a> e a <a href="/privacidade">Política de Privacidade</a></label><p class="e" role="alert"></p>';
    var ir = function (novo) { q('#ok').checked ? dados(novo, '') : erro('Aceite os termos para continuar.'); };
    q('#novo').onclick = function () { ir(true); };
    q('#entrar').onclick = function () { ir(false); };
  }

  function dados(novo, email) {
    c.innerHTML = '<input type="email" id="m" placeholder="E-mail" autocomplete="email">' +
      '<input type="password" id="s" placeholder="Senha" autocomplete="' + (novo ? 'new' : 'current') + '-password">' +
      '<p class="e" role="alert"></p><button class="p" id="ir">Continuar</button><button class="v" id="v">Voltar</button>';
    q('#m').value = email;
    q('#v').onclick = inicio;
    q('#ir').onclick = function () {
      var m = q('#m').value.trim().toLowerCase(), s = q('#s').value;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) return erro('Digite um e-mail válido.');
      if (novo && s.length < 8) return erro('A senha precisa de pelo menos 8 caracteres.');
      if (novo && ler(CONTAS, {})[m]) return erro('Esse e-mail já tem conta. Volte e toque em Entrar.');
      if (!s) return erro('Digite a senha.');
      captcha(novo, m, s);
    };
  }

  async function hash(texto, sal) {
    var enc = new TextEncoder();
    var chave = await crypto.subtle.importKey('raw', enc.encode(texto), 'PBKDF2', false, ['deriveBits']);
    var bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(sal), iterations: 150000, hash: 'SHA-256' }, chave, 256);
    return Array.from(new Uint8Array(bits)).join('.');
  }

  function pin(novo, m, s) {
    var nome = novo ? 'Criar conta' : 'Entrar';
    c.innerHTML = '<p>' + (novo ? 'Crie um PIN de 4 dígitos' : 'Digite seu PIN') + '</p>' +
      '<input type="password" class="pin" id="p" inputmode="numeric" maxlength="4" aria-label="PIN"><p class="e" role="alert"></p>' +
      '<button class="p" id="ir" disabled>' + nome + '</button><button class="v" id="v">Voltar</button>';
    var p = q('#p'), b = q('#ir');
    p.oninput = function () { p.value = p.value.replace(/\D/g, ''); b.disabled = p.value.length !== 4; };
    q('#v').onclick = function () { dados(novo, m); };
    b.onclick = async function () {
      b.disabled = true;
      try {
        var contas = ler(CONTAS, {}), conta = contas[m];
        var sal = conta ? conta.sal : String(crypto.getRandomValues(new Uint32Array(2)));
        var h = await hash(s + '|' + p.value, sal);
        if (novo) {
          contas[m] = { sal: sal, h: h };
          localStorage.setItem(CONTAS, JSON.stringify(contas));
        } else if (!conta || conta.h !== h) {
          b.disabled = false; return erro('E-mail, senha ou PIN incorretos.');
        }
        localStorage.setItem(SESSAO, JSON.stringify({ email: m }));
        location.reload();
      } catch (_) { b.disabled = false; erro('Não deu para salvar a conta neste navegador.'); }
    };
    p.focus();
  }
  inicio();
})();
