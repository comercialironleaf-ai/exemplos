/* Quintal Vet · Reativação de Clientes
   Sistema de exemplo da Ironleaf. Empresa fictícia, dados de exemplo gerados aqui
   com semente fixa (sempre os mesmos tutores). Nada é enviado. */
(function () {
  'use strict';

  var CHAVE = 'ironleaf-exemplo-reativacao-v1';
  var SEMENTE = 20261215;
  var LOTE_POR_MANHA = 40;

  /* ---------- gerador com semente fixa ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var rnd = mulberry32(SEMENTE);
  function inteiro(min, max) { return min + Math.floor(rnd() * (max - min + 1)); }
  function sorteiaPeso(tabela) {
    var r = rnd(), soma = 0;
    for (var i = 0; i < tabela.length; i++) { soma += tabela[i][1]; if (r < soma) return tabela[i][0]; }
    return tabela[tabela.length - 1][0];
  }
  function embaralha(lista) {
    var a = lista.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* ---------- cadastros fixos ---------- */
  var SERVICOS = {
    banho:    { nome: 'Banho e tosa', texto: 'banho e tosa',       modelo: 'banho' },
    consulta: { nome: 'Consulta',     texto: 'consulta',           modelo: 'checkup' },
    v10:      { nome: 'Vacina V10',   texto: 'vacina V10',         modelo: 'vacina' },
    raiva:    { nome: 'Antirrábica',  texto: 'vacina antirrábica', modelo: 'vacina' },
    verme:    { nome: 'Vermífugo',    texto: 'vermífugo',          modelo: 'verme' }
  };

  var MODELOS = [
    { id: 'vacina',  nome: 'Vacina vencendo',  usa: 'Vacina V10 e antirrábica',
      texto: 'Oi, {tutor}! Aqui é da Quintal Vet. A última dose de {servico} de {pet} foi há {dias} dias, e o reforço costuma ser anual. Quer que a gente separe um horário? É só responder esta mensagem.' },
    { id: 'banho',   nome: 'Saudade do banho', usa: 'Banho e tosa',
      texto: 'Oi, {tutor}! Faz {dias} dias que {pet} veio para o {servico} aqui na Quintal Vet, e a gente ficou com saudade. Temos horários de manhã e à tarde nesta semana. Quer que eu reserve um?' },
    { id: 'checkup', nome: 'Check-up anual',   usa: 'Consulta',
      texto: 'Oi, {tutor}! Aqui é da Quintal Vet. A última {servico} de {pet} foi há {dias} dias. Um check-up por ano ajuda a perceber cedo qualquer mudança. Quer marcar um horário com a nossa equipe?' },
    { id: 'verme',   nome: 'Vermífugo em dia', usa: 'Vermífugo',
      texto: 'Oi, {tutor}! A última dose de {servico} de {pet} foi há {dias} dias. Que tal passar aqui para conferir se já está na hora da próxima? Responda esta mensagem que a gente agenda.' }
  ];
  var MODELO_POR_ID = {};
  MODELOS.forEach(function (m) { MODELO_POR_ID[m.id] = m; });

  var RODAPE = 'Para não receber mais, responda SAIR.';
  var VARIAVEIS = ['tutor', 'pet', 'servico', 'dias'];

  var NOMES = ['Ana', 'Carlos', 'Juliana', 'Marcos', 'Fernanda', 'Rafael', 'Patrícia', 'Lucas', 'Camila', 'Bruno',
    'Aline', 'Diego', 'Larissa', 'Thiago', 'Renata', 'Felipe', 'Bianca', 'Gustavo', 'Daniela', 'Rodrigo',
    'Vanessa', 'Eduardo', 'Letícia', 'Mateus', 'Priscila', 'André', 'Simone', 'Leandro', 'Tatiane', 'Fábio',
    'Cristiane', 'Paulo', 'Sabrina', 'Jonas', 'Elaine', 'Vinícius', 'Mariana', 'Sérgio', 'Gabriela', 'Douglas',
    'Luana', 'Ricardo', 'Jéssica', 'Márcio', 'Carla', 'Alexandre', 'Débora', 'Roberto', 'Kátia', 'Henrique',
    'Bruna', 'Leonardo', 'Talita', 'Fabiano', 'Cíntia', 'Maurício', 'Raquel', 'Júlio', 'Sandra', 'Gilberto'];
  var INICIAIS = 'ABCDFGKLMNPRSTVZ';
  var PETS_CAO = ['Thor', 'Mel', 'Bob', 'Pipoca', 'Fred', 'Amora', 'Paçoca', 'Toby', 'Lola', 'Bolt', 'Belinha', 'Max',
    'Chico', 'Bidu', 'Zeca', 'Pretinha', 'Floquinho', 'Bento', 'Cacau', 'Duque', 'Sansão', 'Pingo', 'Kiara',
    'Faísca', 'Rex', 'Biscoito', 'Jujuba', 'Marley', 'Princesa', 'Tufão', 'Costela', 'Polenta', 'Nego', 'Lupi', 'Brisa', 'Valente', 'Tapioca', 'Gaia', 'Tobi', 'Dengo'];
  var PETS_GATO = ['Luna', 'Nina', 'Mia', 'Simba', 'Frida', 'Tom', 'Lili', 'Jade', 'Pandora', 'Salem', 'Fumaça',
    'Mingau', 'Chanel', 'Gaspar', 'Mimi', 'Cenoura', 'Tigrão', 'Olívia', 'Pituca', 'Merlin', 'Bartolomeu', 'Neve'];

  var PESO_SERV_CAO  = [['banho', .38], ['v10', .2], ['consulta', .17], ['raiva', .13], ['verme', .12]];
  var PESO_SERV_GATO = [['consulta', .34], ['raiva', .3], ['verme', .23], ['banho', .13]];

  function gerarTutores() {
    var nomes = embaralha(NOMES), caes = embaralha(PETS_CAO), gatos = embaralha(PETS_GATO);
    var ic = 0, ig = 0, lista = [];
    for (var i = 0; i < 60; i++) {
      var especie = rnd() < 0.64 ? 'cao' : 'gato';
      if (especie === 'gato' && ig >= gatos.length) especie = 'cao';
      var pet = especie === 'cao' ? caes[ic++ % caes.length] : gatos[ig++];
      var servico = sorteiaPeso(especie === 'cao' ? PESO_SERV_CAO : PESO_SERV_GATO);
      var faixa = rnd(), dias;
      if (faixa < 0.14) dias = inteiro(18, 44);
      else if (faixa < 0.42) dias = inteiro(46, 89);
      else if (faixa < 0.76) dias = inteiro(91, 179);
      else dias = inteiro(181, 430);
      var visitas = sorteiaPeso([[1, .36], [2, .22], [3, .14], [4, .09], [5, .07], [6, .05], [8, .04], [11, .03]]);
      var optin = sorteiaPeso([['sim', .74], ['nao', .18], ['sair', .08]]);
      lista.push({
        id: 't' + (i + 1),
        tutor: nomes[i] + ' ' + INICIAIS.charAt(inteiro(0, INICIAIS.length - 1)) + '.',
        primeiro: nomes[i],
        pet: pet, especie: especie, servico: servico,
        dias: dias, visitas: visitas, optin: optin
      });
    }
    return lista;
  }
  var TUTORES = gerarTutores();
  var POR_ID = {};
  TUTORES.forEach(function (t) { POR_ID[t.id] = t; });

  /* ---------- datas ---------- */
  var HOJE = new Date(); HOJE.setHours(0, 0, 0, 0);
  var DIAS_SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var FERIADOS = ['01-01', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25'];
  function doisDig(n) { return (n < 10 ? '0' : '') + n; }
  function dataCurta(d) { return doisDig(d.getDate()) + '/' + doisDig(d.getMonth() + 1) + '/' + d.getFullYear(); }
  function diasAtras(n) { var d = new Date(HOJE); d.setDate(d.getDate() - n); return d; }
  function diaUtil(d) {
    var w = d.getDay();
    if (w === 0 || w === 6) return false;
    return FERIADOS.indexOf(doisDig(d.getMonth() + 1) + '-' + doisDig(d.getDate())) === -1;
  }
  function proximosDiasUteis(qtd) {
    var r = [], d = new Date(HOJE);
    while (r.length < qtd) { d.setDate(d.getDate() + 1); if (diaUtil(d)) r.push(new Date(d)); }
    return r;
  }
  function diaPorExtenso(d) {
    var s = DIAS_SEMANA[d.getDay()];
    return s.charAt(0).toUpperCase() + s.slice(1) + ', ' + doisDig(d.getDate()) + '/' + doisDig(d.getMonth() + 1);
  }

  /* ---------- estado ---------- */
  function estadoInicial() {
    var textos = {};
    MODELOS.forEach(function (m) { textos[m.id] = m.texto; });
    return {
      filtro: { dias: 90, servico: 'todos', especie: 'todas' },
      selecionados: [],
      preparadas: {},
      textos: textos,
      modo: 'auto',
      aberto: 'vacina',
      previa: null,
      busca: ''
    };
  }
  var E = estadoInicial();
  try {
    var salvo = JSON.parse(localStorage.getItem(CHAVE) || 'null');
    if (salvo && typeof salvo === 'object') {
      if (salvo.preparadas) E.preparadas = salvo.preparadas;
      if (salvo.textos) MODELOS.forEach(function (m) { if (typeof salvo.textos[m.id] === 'string') E.textos[m.id] = salvo.textos[m.id]; });
      if (salvo.modo === 'auto' || salvo.modo === 'unico') E.modo = salvo.modo;
      if (salvo.filtro && [45, 90, 180].indexOf(salvo.filtro.dias) > -1) E.filtro = salvo.filtro;
    }
  } catch (e) { /* sem localStorage: segue só em memória */ }

  function salvar() {
    try {
      localStorage.setItem(CHAVE, JSON.stringify({ preparadas: E.preparadas, textos: E.textos, modo: E.modo, filtro: E.filtro }));
    } catch (e) { /* ignora */ }
  }

  /* ---------- regras ---------- */
  function noFiltro() {
    var f = E.filtro;
    var termo = semAcento(E.busca.trim());
    return TUTORES.filter(function (t) {
      return t.dias > f.dias &&
        (f.servico === 'todos' || t.servico === f.servico) &&
        (f.especie === 'todas' || t.especie === f.especie) &&
        (!termo || semAcento(t.tutor + ' ' + t.pet).indexOf(termo) > -1);
    }).sort(function (a, b) { return b.dias - a.dias; });
  }
  function podeReceber(t) { return t.optin === 'sim' && !E.preparadas[t.id]; }
  function modeloDe(t) { return E.modo === 'auto' ? SERVICOS[t.servico].modelo : E.aberto; }
  function selecionadosValidos(lista) {
    var ids = {};
    lista.forEach(function (t) { if (podeReceber(t)) ids[t.id] = true; });
    return E.selecionados.filter(function (id) { return ids[id]; });
  }


  /* ---------- utilidades ---------- */
  var $ = function (s) { return document.querySelector(s); };
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; });
  }
  function valores(t) {
    return { tutor: t.primeiro, pet: t.pet, servico: SERVICOS[t.servico].texto, dias: String(t.dias) };
  }
  function montarHTML(texto, t) {
    var v = valores(t);
    return esc(texto).replace(/\{(tutor|pet|servico|dias)\}/g, function (_, k) { return '<mark>' + esc(v[k]) + '</mark>'; });
  }
  function variaveisErradas(texto) {
    var erradas = [], m, re = /\{([^{}]*)\}/g;
    while ((m = re.exec(texto))) { if (VARIAVEIS.indexOf(m[1]) === -1 && erradas.indexOf(m[0]) === -1) erradas.push(m[0]); }
    return erradas;
  }
  function textoValido(id) {
    var tx = (E.textos[id] || '').trim();
    return tx.length > 0 && variaveisErradas(tx).length === 0;
  }
  function plural(n, um, varios) { return n === 1 ? um : varios; }
  function semAcento(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function iniciais(t) { return (t.tutor.charAt(0) + t.tutor.split(' ')[1].charAt(0)).toUpperCase(); }
  function corAvatar(t) {
    var h = 0;
    for (var i = 0; i < t.tutor.length; i++) h = (h * 31 + t.tutor.charCodeAt(i)) | 0;
    return 'av-' + (Math.abs(h) % 6 + 1);
  }
  function icone(id, cls) { return '<svg class="ic' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#' + id + '"/></svg>'; }
  function movimento() { return !window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

  /* ---------- elementos ---------- */
  var el = {
    hoje: $('#hoje'), busca: $('#busca'), sino: $('#sino'), contexto: $('#contexto'),
    fDias: $('#fDias'), fServico: $('#fServico'), fEspecie: $('#fEspecie'),
    nFiltro: $('#nFiltro'), nFiltroChip: $('#nFiltroChip'), nFiltroSub: $('#nFiltroSub'),
    nPodem: $('#nPodem'), nPodemChip: $('#nPodemChip'), nFora: $('#nFora'), nForaMotivos: $('#nForaMotivos'),
    kpiSel: $('#kpiSel'), selCheio: $('#selCheio'), nSel: $('#nSel'), nSelSub: $('#nSelSub'),
    selVazio: $('#selVazio'), selVazioTit: $('#selVazioTit'), selVazioSub: $('#selVazioSub'),
    listaSub: $('#listaSub'), corpo: $('#corpo'), vazio: $('#vazio'), chkTodos: $('#chkTodos'), selTodos: $('#selTodos'),
    modoAjuda: $('#modoAjuda'), modelos: $('#modelos'), modeloNome: $('#modeloNome'), editor: $('#editor'),
    avisoVar: $('#avisoVar'), restaurar: $('#restaurar'),
    previaTutor: $('#previaTutor'), waAvatar: $('#waAvatar'), waNome: $('#waNome'), balao: $('#balao'), previaNota: $('#previaNota'),
    acao: $('#acao'), acaoTxt: $('#acaoTxt'), selLimpar: $('#selLimpar'), preparar: $('#preparar'),
    dialogo: $('#dialogo'), dlgCorpo: $('#dlgCorpo'), dlgOk: $('#dlgOk'),
    toast: $('#toast'), recomecar: $('#recomecar'), painel: $('#painel')
  };

  el.hoje.innerHTML = 'Atualizado há 2 min<span class="hoje-data"> · ' + DIAS_SEMANA[HOJE.getDay()] + ', ' + HOJE.getDate() + ' de ' + MESES[HOJE.getMonth()] + '</span>';

  /* ---------- desenho ---------- */
  function desenharFiltros() {
    Array.prototype.forEach.call(el.fDias.querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', String(+b.dataset.v === E.filtro.dias)); });
    Array.prototype.forEach.call(el.fEspecie.querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === E.filtro.especie)); });
    el.fServico.value = E.filtro.servico;
  }

  /* número grande, ou um estado amigável quando é zero */
  function numero(alvo, n, textoZero) {
    alvo.classList.remove('kpi__val--zero', 'kpi__val--neutro');
    if (n > 0) { alvo.textContent = n; return; }
    var neutro = arguments[3] === 'neutro';
    alvo.innerHTML = icone(neutro ? 'i-busca' : 'i-ok') + '<span>' + esc(textoZero) + '</span>';
    alvo.classList.add('kpi__val--zero');
    if (neutro) alvo.classList.add('kpi__val--neutro');
  }

  function desenharNumeros(lista, sel) {
    var podem = 0, nao = 0, sair = 0, prep = 0;
    lista.forEach(function (t) {
      if (t.optin === 'nao') nao++;
      else if (t.optin === 'sair') sair++;
      else if (E.preparadas[t.id]) prep++;
      else podem++;
    });
    var buscando = E.busca.trim() !== '';
    numero(el.nFiltro, lista.length, buscando ? 'Nada encontrado' : 'Tudo em dia', buscando ? 'neutro' : '');
    el.nFiltroChip.textContent = 'de ' + TUTORES.length;
    el.nFiltroSub.textContent = lista.length
      ? plural(lista.length, 'parado', 'parados') + ' há mais de ' + E.filtro.dias + ' dias' + (buscando ? ' (com a busca)' : '')
      : (buscando ? 'nenhum tutor com esse nome neste filtro' : 'ninguém parado há tanto tempo');

    if (podem || prep) numero(el.nPodem, podem, 'Tudo preparado');
    else if (!lista.length) numero(el.nPodem, 0, 'Ninguém parado', '');
    else numero(el.nPodem, 0, 'Nenhum agora', 'neutro');
    el.nPodemChip.hidden = !lista.length || !podem;
    el.nPodemChip.textContent = lista.length ? Math.round(podem / lista.length * 100) + '% do filtro' : '';

    numero(el.nFora, nao + sair + prep, 'Ninguém');
    var motivos = [];
    if (nao) motivos.push('<li><b>' + nao + '</b> ' + plural(nao, 'nunca autorizou', 'nunca autorizaram') + ' mensagens</li>');
    if (sair) motivos.push('<li><b>' + sair + '</b> ' + plural(sair, 'pediu', 'pediram') + ' para sair (SAIR)</li>');
    if (prep) motivos.push('<li><b>' + prep + '</b> já ' + plural(prep, 'tem', 'têm') + ' mensagem preparada</li>');
    if (!motivos.length) motivos.push('<li>Tudo em ordem neste filtro.</li>');
    el.nForaMotivos.innerHTML = motivos.join('');

    var tem = sel.length > 0;
    el.kpiSel.classList.toggle('tem', tem);
    el.selCheio.hidden = !tem;
    el.selVazio.hidden = tem;
    if (tem) {
      el.nSel.textContent = sel.length;
      el.nSelSub.innerHTML = '<span class="chip">de ' + podem + '</span><span>prontos para o envio</span>';
    } else if (!podem && prep) {
      el.selVazioTit.innerHTML = icone('i-ok') + ' Tudo preparado';
      el.selVazioTit.className = 'kpi__vazio-tit ok';
      el.selVazioSub.textContent = 'Quem podia receber neste filtro já tem mensagem preparada.';
    } else if (!podem) {
      el.selVazioTit.textContent = 'Ninguém para chamar';
      el.selVazioTit.className = 'kpi__vazio-tit';
      el.selVazioSub.textContent = lista.length ? 'Ninguém neste filtro autorizou mensagens.' : 'Mude o filtro para ver mais tutores.';
    } else {
      el.selVazioTit.textContent = 'Ninguém marcado ainda';
      el.selVazioTit.className = 'kpi__vazio-tit';
      el.selVazioSub.textContent = 'Marque na lista ou use “Selecionar todos”.';
    }
    return { podem: podem, prep: prep };
  }

  function situacao(t) {
    var p = E.preparadas[t.id];
    if (p) return '<span class="st st--prep">Mensagem preparada</span><span class="st-sub">' + esc(MODELO_POR_ID[p.modelo] ? MODELO_POR_ID[p.modelo].nome : '') + ' · ' + esc(p.quando) + '</span>';
    if (t.optin === 'nao') return '<span class="st st--nao">Não autorizou</span><span class="st-sub">fica de fora</span>';
    if (t.optin === 'sair') return '<span class="st st--sair">Pediu SAIR</span><span class="st-sub">fica de fora</span>';
    return '<span class="st st--ok">Pode receber</span>';
  }
  function classeDias(d) { return d > 180 ? 'dias--alto' : d > 90 ? 'dias--medio' : 'dias--baixo'; }

  function desenharTabela(lista, sel, recemPreparados) {
    var selMap = {};
    sel.forEach(function (id) { selMap[id] = true; });
    var atual = tutorDaPrevia(lista);
    el.corpo.innerHTML = lista.map(function (t) {
      var pode = podeReceber(t);
      var s = SERVICOS[t.servico];
      var classes = [];
      if (selMap[t.id]) classes.push('sel');
      if (!pode) classes.push('bloq');
      if (atual && atual.id === t.id) classes.push('atual');
      if (recemPreparados && recemPreparados[t.id]) classes.push('acabou');
      var motivoBloq = E.preparadas[t.id] ? 'já tem mensagem preparada' : (t.optin === 'sair' ? 'pediu para sair' : 'não autorizou mensagens');
      var especie = t.especie === 'cao' ? 'cão' : 'gato';
      return '<tr data-id="' + t.id + '" class="' + classes.join(' ') + '">' +
        '<td class="c-chk"><label class="chk"><input type="checkbox" data-sel="' + t.id + '"' + (selMap[t.id] ? ' checked' : '') + (pode ? '' : ' disabled') +
          ' aria-label="' + (pode ? 'Selecionar ' + esc(t.tutor) : esc(t.tutor) + ': ' + motivoBloq) + '"><span></span></label></td>' +
        '<td class="c-tutor"><span class="quem"><span class="avatar ' + corAvatar(t) + '" aria-hidden="true">' + iniciais(t) + '</span>' +
          '<button type="button" class="tutor" data-previa="' + t.id + '" title="Ver a prévia da mensagem"><b>' + esc(t.tutor) + '</b><span class="zapok">WhatsApp cadastrado ✓</span></button></span></td>' +
        '<td class="c-pet"><span class="pet"><span class="esp esp--' + t.especie + '" title="' + (t.especie === 'cao' ? 'Cão' : 'Gato') + '">' + icone('i-' + t.especie) +
          '</span><span><span class="pet__nome">' + esc(t.pet) + '</span><small>' + especie + '</small></span></span></td>' +
        '<td class="c-serv">' + esc(s.nome) + '<small>' + dataCurta(diasAtras(t.dias)) + '</small></td>' +
        '<td class="c-dias num-col"><span class="dias ' + classeDias(t.dias) + '">' + t.dias + ' <small>dias</small></span></td>' +
        '<td class="c-vis num-col">' + t.visitas + '<span class="vis-r"> ' + plural(t.visitas, 'visita', 'visitas') + '</span></td>' +
        '<td class="c-sit">' + situacao(t) + '</td>' +
        '</tr>';
    }).join('');
    el.vazio.hidden = lista.length > 0;
    el.corpo.closest('table').hidden = lista.length === 0;

    var elegiveis = lista.filter(podeReceber).length;
    el.chkTodos.disabled = elegiveis === 0;
    el.chkTodos.checked = elegiveis > 0 && sel.length === elegiveis;
    el.chkTodos.indeterminate = sel.length > 0 && sel.length < elegiveis;
    el.selTodos.textContent = 'Selecionar todos (' + elegiveis + ')';
    el.selTodos.disabled = elegiveis === 0 || sel.length === elegiveis;
    el.listaSub.textContent = lista.length
      ? lista.length + ' ' + plural(lista.length, 'tutor', 'tutores') + ', do parado há mais tempo para o mais recente. Clique no nome para ver a prévia.'
      : 'Nenhum tutor para mostrar.';
  }

  function contagemPorModelo(lista) {
    var c = {};
    MODELOS.forEach(function (m) { c[m.id] = 0; });
    lista.forEach(function (t) { if (podeReceber(t)) c[SERVICOS[t.servico].modelo]++; });
    return c;
  }

  function desenharModelos(lista) {
    var cont = contagemPorModelo(lista);
    el.modelos.innerHTML = MODELOS.map(function (m) {
      var qt = E.modo === 'auto' ? '<span class="qt" title="Tutores deste filtro que recebem este modelo">' + cont[m.id] + '</span>' : '';
      return '<button type="button" data-modelo="' + m.id + '" aria-pressed="' + (m.id === E.aberto) + '">' + esc(m.nome) + qt + '</button>';
    }).join('');
    var m = MODELO_POR_ID[E.aberto];
    el.modoAjuda.textContent = E.modo === 'auto'
      ? 'Cada tutor recebe o modelo do último serviço. "' + m.nome + '" vai para quem fez por último: ' + m.usa.toLowerCase().replace('vacina v10', 'vacina V10') + '.'
      : 'O modelo escolhido abaixo vai para todos os selecionados, seja qual for o último serviço.';
    el.modeloNome.textContent = '"' + m.nome + '"';
    if (document.activeElement !== el.editor) el.editor.value = E.textos[E.aberto];
    Array.prototype.forEach.call(document.querySelectorAll('input[name="modo"]'), function (r) { r.checked = r.value === E.modo; });
    desenharAvisoVariavel();
  }

  function desenharAvisoVariavel() {
    var tx = E.textos[E.aberto] || '';
    var erradas = variaveisErradas(tx);
    if (!tx.trim()) {
      el.avisoVar.textContent = 'O texto está vazio. Escreva a mensagem ou clique em "Restaurar texto original".';
      el.avisoVar.hidden = false;
    } else if (erradas.length) {
      el.avisoVar.textContent = 'Não reconheço ' + erradas.join(', ') + '. Use só {tutor}, {pet}, {servico} ou {dias}.';
      el.avisoVar.hidden = false;
    } else el.avisoVar.hidden = true;
  }

  function tutorDaPrevia(lista) {
    var t = E.previa && POR_ID[E.previa];
    if (t && lista.indexOf(t) > -1) return t;
    var alvo = lista.filter(function (x) { return x.optin === 'sim' && !E.preparadas[x.id]; });
    if (E.modo === 'auto') {
      var doModelo = alvo.filter(function (x) { return SERVICOS[x.servico].modelo === E.aberto; });
      if (doModelo.length) return doModelo[0];
    }
    return alvo[0] || lista[0] || null;
  }

  var META_BALAO = '<span class="balao__meta">9:00<svg viewBox="0 0 24 16" aria-hidden="true"><use href="#i-check2"/></svg></span>';

  function desenharPrevia(lista) {
    var t = tutorDaPrevia(lista);
    el.previaTutor.innerHTML = lista.length
      ? lista.map(function (x) {
          var extra = x.optin === 'nao' ? ' (não autorizou)' : x.optin === 'sair' ? ' (pediu SAIR)' : E.preparadas[x.id] ? ' (já preparada)' : '';
          return '<option value="' + x.id + '"' + (t && t.id === x.id ? ' selected' : '') + '>' + esc(x.tutor) + ' · ' + esc(x.pet) + extra + '</option>';
        }).join('')
      : '<option value="">Nenhum tutor no filtro</option>';
    el.previaTutor.disabled = !lista.length;

    if (!t) {
      el.waAvatar.textContent = '?';
      el.waAvatar.className = 'avatar';
      el.waNome.textContent = 'Nenhum tutor';
      el.waNome.nextElementSibling.hidden = true;
      el.balao.className = 'balao balao--vazio';
      el.balao.textContent = 'Escolha um filtro com tutores para ver a prévia.';
      el.previaNota.textContent = '';
      return;
    }
    el.waAvatar.textContent = iniciais(t);
    el.waAvatar.className = 'avatar ' + corAvatar(t);
    el.waNome.textContent = t.tutor;
    el.waNome.nextElementSibling.hidden = false;
    var idModelo = E.modo === 'auto' ? SERVICOS[t.servico].modelo : E.aberto;
    var texto = E.textos[idModelo] || '';
    el.balao.className = 'balao';
    el.balao.innerHTML = montarHTML(texto, t) + '<span class="balao__rodape">' + RODAPE + '</span>' + META_BALAO;

    var nota = 'Modelo "' + MODELO_POR_ID[idModelo].nome + '". Em amarelo, o que vem do cadastro. Horário sugerido: 9h, em dia útil.';
    var alerta = false;
    if (t.optin === 'nao') { nota = t.tutor + ' não autorizou mensagens e fica de fora do envio. A prévia é só para conferir o texto.'; alerta = true; }
    else if (t.optin === 'sair') { nota = t.tutor + ' pediu SAIR e não recebe mais mensagens da clínica.'; alerta = true; }
    else if (E.preparadas[t.id]) { nota = 'A mensagem de ' + t.tutor + ' já está preparada.'; }
    else if (E.modo === 'auto' && idModelo !== E.aberto) { nota += ' Você está editando "' + MODELO_POR_ID[E.aberto].nome + '", que não é o deste tutor.'; }
    el.previaNota.textContent = nota;
    el.previaNota.classList.toggle('alerta', alerta);
  }

  function modelosEnvolvidos(ids) {
    var usados = {};
    ids.forEach(function (id) { usados[modeloDe(POR_ID[id])] = true; });
    return Object.keys(usados);
  }

  function desenharAcao(sel) {
    var tem = sel.length > 0;
    var invalido = modelosEnvolvidos(sel).filter(function (id) { return !textoValido(id); });
    if (tem && invalido.length) {
      el.acaoTxt.innerHTML = '<b>' + sel.length + '</b> ' + plural(sel.length, 'selecionado', 'selecionados') +
        '<small>Corrija o texto de "' + esc(invalido.map(function (id) { return MODELO_POR_ID[id].nome; }).join('", "')) + '" antes de preparar.</small>';
    } else if (tem) {
      el.acaoTxt.innerHTML = '<b>' + sel.length + '</b> ' + plural(sel.length, 'tutor selecionado', 'tutores selecionados') +
        '<small>' + (E.modo === 'auto' ? 'Mensagem certa para cada um' : 'Modelo "' + esc(MODELO_POR_ID[E.aberto].nome) + '" para todos') + ' · nada é enviado neste exemplo</small>';
    }
    el.preparar.disabled = !tem || invalido.length > 0;
    el.acao.classList.toggle('on', tem);
    el.acao.setAttribute('aria-hidden', String(!tem));
    document.body.classList.toggle('com-acao', tem);
  }

  function desenhar(recemPreparados) {
    var lista = noFiltro();
    E.selecionados = selecionadosValidos(lista);
    var sel = E.selecionados;
    desenharFiltros();
    desenharNumeros(lista, sel);
    desenharTabela(lista, sel, recemPreparados);
    desenharModelos(lista);
    desenharPrevia(lista);
    desenharAcao(sel);
  }

  /* ---------- toast ---------- */
  var tToast;
  function avisar(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('on');
    clearTimeout(tToast);
    tToast = setTimeout(function () { el.toast.classList.remove('on'); }, 3600);
  }

  /* ---------- eventos: topo ---------- */
  el.busca.addEventListener('input', function () { E.busca = el.busca.value; desenhar(); });
  el.sino.addEventListener('click', function () {
    avisar('Nenhum aviso novo. No sistema real, aqui chegam respostas e pedidos de SAIR.');
  });

  /* ---------- eventos: filtros ---------- */
  el.fDias.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    E.filtro.dias = +b.dataset.v; salvar(); desenhar();
  });
  el.fEspecie.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    E.filtro.especie = b.dataset.v; salvar(); desenhar();
  });
  el.fServico.addEventListener('change', function () { E.filtro.servico = el.fServico.value; salvar(); desenhar(); });

  /* ---------- eventos: seleção ---------- */
  el.corpo.addEventListener('change', function (e) {
    var id = e.target.dataset.sel; if (!id) return;
    var i = E.selecionados.indexOf(id);
    if (e.target.checked && i === -1) E.selecionados.push(id);
    if (!e.target.checked && i > -1) E.selecionados.splice(i, 1);
    desenhar();
  });
  el.corpo.addEventListener('click', function (e) {
    var b = e.target.closest('[data-previa]'); if (!b) return;
    var t = POR_ID[b.dataset.previa];
    E.previa = t.id;
    if (E.modo === 'auto') E.aberto = SERVICOS[t.servico].modelo;
    desenhar();
    if (window.matchMedia('(max-width:1020px)').matches) {
      document.querySelector('.previa').scrollIntoView({ behavior: movimento() ? 'smooth' : 'auto', block: 'start' });
    }
  });
  function selecionarTodos() {
    E.selecionados = noFiltro().filter(podeReceber).map(function (t) { return t.id; });
    desenhar();
  }
  el.selTodos.addEventListener('click', selecionarTodos);
  el.chkTodos.addEventListener('change', function () {
    if (el.chkTodos.checked) selecionarTodos(); else { E.selecionados = []; desenhar(); }
  });
  el.selLimpar.addEventListener('click', function () {
    E.selecionados = []; desenhar();
    el.selTodos.focus({ preventScroll: true });
  });

  /* ---------- eventos: modelos ---------- */
  el.modelos.addEventListener('click', function (e) {
    var b = e.target.closest('[data-modelo]'); if (!b) return;
    E.aberto = b.dataset.modelo;
    var t = E.previa && POR_ID[E.previa];
    if (E.modo === 'auto' && t && SERVICOS[t.servico].modelo !== E.aberto) E.previa = null;
    el.editor.value = E.textos[E.aberto];
    desenhar();
  });
  Array.prototype.forEach.call(document.querySelectorAll('input[name="modo"]'), function (r) {
    r.addEventListener('change', function () { if (r.checked) { E.modo = r.value; salvar(); desenhar(); } });
  });
  el.editor.addEventListener('input', function () {
    E.textos[E.aberto] = el.editor.value; salvar();
    var lista = noFiltro();
    desenharAvisoVariavel();
    desenharPrevia(lista);
    desenharAcao(E.selecionados);
  });
  document.querySelector('.vars').addEventListener('click', function (e) {
    var b = e.target.closest('[data-var]'); if (!b) return;
    var v = b.dataset.var, ta = el.editor;
    var ini = ta.selectionStart != null ? ta.selectionStart : ta.value.length;
    var fim = ta.selectionEnd != null ? ta.selectionEnd : ta.value.length;
    ta.value = ta.value.slice(0, ini) + v + ta.value.slice(fim);
    ta.focus();
    ta.setSelectionRange(ini + v.length, ini + v.length);
    ta.dispatchEvent(new Event('input'));
  });
  el.restaurar.addEventListener('click', function () {
    E.textos[E.aberto] = MODELO_POR_ID[E.aberto].texto;
    el.editor.value = E.textos[E.aberto];
    salvar(); desenhar();
    avisar('Texto original de "' + MODELO_POR_ID[E.aberto].nome + '" restaurado.');
  });
  el.previaTutor.addEventListener('change', function () {
    var t = POR_ID[el.previaTutor.value]; if (!t) return;
    E.previa = t.id;
    if (E.modo === 'auto') E.aberto = SERVICOS[t.servico].modelo;
    desenhar();
  });

  /* ---------- preparar envio ---------- */
  function montarLotes(qtd) {
    var dias = proximosDiasUteis(Math.ceil(qtd / LOTE_POR_MANHA));
    return dias.map(function (d, i) {
      var n = Math.min(LOTE_POR_MANHA, qtd - i * LOTE_POR_MANHA);
      return { dia: d, n: n };
    });
  }

  el.preparar.addEventListener('click', function () {
    var sel = E.selecionados.slice();
    if (!sel.length) return;
    var porModelo = {};
    sel.forEach(function (id) { var m = modeloDe(POR_ID[id]); porModelo[m] = (porModelo[m] || 0) + 1; });
    var lotes = montarLotes(sel.length);
    var lista = noFiltro();
    var nao = lista.filter(function (t) { return t.optin === 'nao'; }).length;
    var sair = lista.filter(function (t) { return t.optin === 'sair'; }).length;
    var naoMarcados = lista.filter(podeReceber).length - sel.length;
    var exemplo = POR_ID[sel[0]];

    el.dlgCorpo.innerHTML =
      '<div class="resumo"><span class="resumo__n">' + sel.length + '</span><span class="resumo__t">' +
        plural(sel.length, 'tutor vai', 'tutores vão') + ' receber a mensagem. Todos já são clientes da Quintal Vet e autorizaram mensagens.</span></div>' +
      '<div class="dlg-bloco"><h3>' + plural(Object.keys(porModelo).length, 'Modelo', 'Modelos') + '</h3><ul class="dlg-lista">' +
        MODELOS.filter(function (m) { return porModelo[m.id]; }).map(function (m) {
          return '<li><span>' + esc(m.nome) + '</span><b>' + porModelo[m.id] + '</b></li>';
        }).join('') + '</ul></div>' +
      '<div class="dlg-bloco"><h3>Horário sugerido</h3><ul class="dlg-lista">' +
        lotes.map(function (l) { return '<li><span>' + diaPorExtenso(l.dia) + ', das 9h às 11h</span><b>' + l.n + ' ' + plural(l.n, 'mensagem', 'mensagens') + '</b></li>'; }).join('') +
        '</ul><p class="dlg-nota">Só em dias úteis, de manhã, até ' + LOTE_POR_MANHA + ' por dia, para a recepção conseguir responder quem chamar.</p></div>' +
      '<div class="dlg-bloco"><h3>Não entram neste envio</h3><p class="dlg-nota" style="margin:0">' +
        nao + ' ' + plural(nao, 'tutor que nunca autorizou', 'tutores que nunca autorizaram') + ' mensagens e ' +
        sair + ' que ' + plural(sair, 'pediu', 'pediram') + ' SAIR' +
        (naoMarcados > 0 ? '; ' + naoMarcados + ' ' + plural(naoMarcados, 'tutor que pode receber ficou desmarcado', 'tutores que podem receber ficaram desmarcados') : '') + '.</p></div>' +
      '<div class="dlg-aviso"><b>No sistema real, isto envia pelo WhatsApp oficial da Quintal Vet.</b> Neste exemplo nada é enviado: os tutores só ficam marcados como "Mensagem preparada". A primeira mensagem ficaria assim:' +
        '<div class="balao">' + montarHTML(E.textos[modeloDe(exemplo)], exemplo) + '<span class="balao__rodape">' + RODAPE + '</span>' + META_BALAO + '</div></div>';

    if (typeof el.dialogo.showModal === 'function') el.dialogo.showModal();
    else el.dialogo.setAttribute('open', '');
    el.dialogo.scrollTop = 0;
    el.dlgOk.focus({ preventScroll: true });
  });

  el.dialogo.addEventListener('close', function () {
    if (el.dialogo.returnValue !== 'ok') { el.preparar.focus(); return; }
    var sel = E.selecionados.slice();
    var lotes = montarLotes(sel.length);
    var recem = {};
    sel.forEach(function (id, i) {
      var lote = lotes[Math.floor(i / LOTE_POR_MANHA)];
      E.preparadas[id] = { modelo: modeloDe(POR_ID[id]), quando: 'sairia ' + dataCurta(lote.dia).slice(0, 5) };
      recem[id] = true;
    });
    E.selecionados = [];
    E.previa = null;
    salvar();
    desenhar(recem);
    el.dialogo.returnValue = '';
    avisar(sel.length + ' ' + plural(sel.length, 'mensagem preparada', 'mensagens preparadas') + '. Nada foi enviado: é um exemplo.');
    el.painel.focus({ preventScroll: true });
  });

  /* ---------- recomeçar ---------- */
  el.recomecar.addEventListener('click', function () {
    try { localStorage.removeItem(CHAVE); } catch (e) { /* ignora */ }
    E = estadoInicial();
    el.busca.value = '';
    el.editor.value = E.textos[E.aberto];
    desenhar();
    avisar('Exemplo recomeçado: tudo voltou ao início.');
  });

  /* ---------- altura da faixa de exemplo (para os itens fixos) ---------- */
  var faixa = $('.demo-faixa');
  function medirFaixa() { document.documentElement.style.setProperty('--faixa', faixa.offsetHeight + 'px'); }
  window.addEventListener('resize', medirFaixa);
  medirFaixa();

  /* ---------- etapas: qual está na tela ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.passos a'));
  function marcarAtivo() {
    var atual = links[0];
    links.forEach(function (a) {
      var alvo = document.querySelector(a.getAttribute('href'));
      if (alvo && alvo.getBoundingClientRect().top < window.innerHeight * 0.45) atual = a;
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) atual = links[links.length - 1];
    links.forEach(function (a) { a.classList.toggle('ativo', a === atual); if (a === atual) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
  }
  window.addEventListener('scroll', marcarAtivo, { passive: true });
  links.forEach(function (a) {
    a.addEventListener('click', function (e) {
      var alvo = document.querySelector(a.getAttribute('href')); if (!alvo) return;
      e.preventDefault();
      alvo.scrollIntoView({ behavior: movimento() ? 'smooth' : 'auto', block: 'start' });
    });
  });

  desenhar();
  marcarAtivo();
})();
