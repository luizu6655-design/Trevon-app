// Trevon sem IA: desliga tudo que falava com a IA (chat, modelos, planos, tokens, coins).
// Carregado depois do app.js, so reatribui entradas; mensagens, grupos, canais, status e login ficam como estao.
(function () {
  'use strict';
  loadCatalog = async function () {};
  paintUsage = function () {};
  refreshUsage = async function () {};
  loadConversations = async function () {
    State.conversations = [];
    State.conversasCarregadas = true;
    renderConversations();
  };
  startNewConversation = function () {};
  openPlans = async function () {};
  window.openPlans = openPlans;
  openConversation = async function () {
    State.conversationId = null;
    if (State.vista !== 'chat') mostrarVista('chat');
    renderConversations();
  };

  if (typeof Privacidade !== 'undefined') Privacidade.iaEmTodas = function () { return false; };

  const itens = Lista.itens;
  Lista.itens = function () {
    return itens.apply(this, arguments).filter(function (i) { return i.tipo !== 'ia'; });
  };

  Lista.abaAtual = 'todas';
  try { localStorage.setItem('raizoku_aba', 'todas'); } catch (_) {}

  Lista.novo = function (ancora) {
    if ($('#drawer').dataset.pagina === 'atualizacoes') {
      Atualizacoes.emBreve();
      return;
    }
    abrirPopover(ancora, '', [
      { label: 'Novo grupo', hint: 'Um chat só da sua galera', icon: ICO_L.grupo, onClick: function () { abrirCriarSala(); } },
      { label: 'Entrar num grupo', hint: 'Com o link que te mandaram', icon: ICO_L.entrar, onClick: function () { abrirEntrarSala(); } }
    ], { classe: 'pop-novo' });
  };


  // icones das configuracoes em quadrado colorido, como no Ajustes do iPhone
  cfIcone = function (d, cor) {
    const t = el('span', 'cf-ico');
    t.style.setProperty('--cf-cor', cor || CF_COR.cinza);
    t.appendChild(svg(d, { size: 18, w: 2 }));
    return t;
  };
})();
