/* Giro Alto · Sistema de Ordens de Serviço
   Exemplo da Ironleaf. Empresa fictícia, dados de exemplo gerados aqui com semente fixa.
   Nada é enviado: o aviso de WhatsApp só mostra a mensagem que iria ao cliente. */
(function () {
  "use strict";

  var CHAVE = "giroalto-os-v1";
  var SEMENTE = 20261215;
  var HORA = 3600000, DIA = 86400000;

  var STATUS = [
    { id: "orcamento", nome: "Orçamento" },
    { id: "aprovado", nome: "Aprovado" },
    { id: "servico", nome: "Em serviço" },
    { id: "pronto", nome: "Pronto" },
    { id: "entregue", nome: "Entregue" }
  ];
  var MECANICOS = [
    { id: "rafael", nome: "Rafael M.", cor: "#8cc4ee" },
    { id: "diego", nome: "Diego S.", cor: "#ffb27a" },
    { id: "tiago", nome: "Tiago L.", cor: "#6fdc8c" },
    { id: "edson", nome: "Edson R.", cor: "#e7c66b" }
  ];

  /* ---------- utilidades ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(t) {
    return String(t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  var fmtReal = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  var fmtRealInt = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0, minimumFractionDigits: 0 });
  function real(v) { return fmtReal.format(v); }
  function realInt(v) { return fmtRealInt.format(Math.round(v)); }
  function dois(n) { return (n < 10 ? "0" : "") + n; }
  var SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

  function meiaNoite(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function horaTxt(t) { var d = new Date(t); return dois(d.getHours()) + ":" + dois(d.getMinutes()); }
  function diaCurto(t) {
    var hoje = meiaNoite(Date.now()), dia = meiaNoite(t);
    var dif = Math.round((dia - hoje) / DIA);
    if (dif === 0) return "Hoje";
    if (dif === 1) return "Amanhã";
    if (dif === -1) return "Ontem";
    var d = new Date(t);
    return SEMANA[d.getDay()] + " " + dois(d.getDate()) + "/" + dois(d.getMonth() + 1);
  }
  function previsaoTxt(t) { return diaCurto(t) + " " + horaTxt(t); }
  function dataHora(t) {
    var d = new Date(t);
    return dois(d.getDate()) + "/" + dois(d.getMonth() + 1) + "/" + d.getFullYear() + " às " + horaTxt(t);
  }
  function lerValor(txt) {
    var s = String(txt || "").trim().replace(/[R$\s]/g, "");
    if (!s) return NaN;
    if (s.indexOf(",") > -1) s = s.replace(/\./g, "").replace(",", ".");
    var n = Number(s);
    return isFinite(n) ? Math.round(n * 100) / 100 : NaN;
  }
  function iniciais(nome) {
    return nome.replace(/\./g, "").split(/\s+/).map(function (p) { return p.charAt(0); }).join("").slice(0, 2).toUpperCase();
  }
  function statusIdx(id) { for (var i = 0; i < STATUS.length; i++) if (STATUS[i].id === id) return i; return 0; }
  function statusNome(id) { return STATUS[statusIdx(id)].nome; }
  function mecanico(id) { for (var i = 0; i < MECANICOS.length; i++) if (MECANICOS[i].id === id) return MECANICOS[i]; return MECANICOS[0]; }

  /* gerador com semente fixa (mulberry32) */
  function gerador(semente) {
    var a = semente >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- dados de exemplo ---------- */
  // p: peça, m: mão de obra -> [tipo, descrição, qtd, valor unitário]
  var BASE = [
    { st: "orcamento", carro: "Sedã 1.6 2015", cliente: "Fernanda L.", servico: "Barulho na suspensão dianteira", mec: "rafael", prev: [2, 17], entrou: 1,
      itens: [["p", "Amortecedor dianteiro", 2, 389], ["p", "Kit batente e coifa", 2, 79], ["m", "Troca dos amortecedores", 1, 260]] },
    { st: "orcamento", carro: "Picape 2.0 diesel 2019", cliente: "Jorge F.", servico: "Luz de injeção acesa e perda de força", mec: "tiago", prev: [1, 12], entrou: 1,
      itens: [["m", "Diagnóstico com scanner", 1, 150]] },
    { st: "orcamento", carro: "Hatch 1.4 2012", cliente: "Camila T.", servico: "Ar-condicionado não gela", mec: "diego", prev: [3, 17], entrou: 2,
      itens: [["p", "Carga de gás do ar-condicionado", 1, 220], ["p", "Filtro de cabine", 1, 65], ["m", "Higienização e teste de vazamento", 1, 120]] },
    { st: "aprovado", carro: "Hatch 1.0 2018", cliente: "Ana P.", servico: "Revisão de 40 mil km", mec: "rafael", prev: [1, 17], entrou: 2,
      itens: [["p", "Óleo 5W30 sintético (litro)", 4, 42], ["p", "Filtro de óleo", 1, 38], ["p", "Filtro de ar", 1, 54], ["p", "Filtro de cabine", 1, 65], ["m", "Mão de obra da revisão", 1, 180]] },
    { st: "aprovado", carro: "SUV 1.3 turbo 2021", cliente: "Lucas B.", servico: "Pastilhas e discos de freio dianteiros", mec: "edson", prev: [-1, 17], entrou: 4,
      itens: [["p", "Disco de freio dianteiro", 2, 245], ["p", "Jogo de pastilhas dianteiras", 1, 189], ["m", "Troca de discos e pastilhas", 1, 160]] },
    { st: "aprovado", carro: "Utilitário 1.4 2016", cliente: "Paulo S.", servico: "Correia dentada, tensor e bomba d'água", mec: "tiago", prev: [2, 12], entrou: 2,
      itens: [["p", "Kit correia dentada e tensor", 1, 420], ["p", "Bomba d'água", 1, 310], ["p", "Aditivo de radiador (litro)", 2, 32], ["m", "Troca do kit e da bomba", 1, 380]] },
    { st: "servico", carro: "Sedã 2.0 2017", cliente: "Beatriz C.", servico: "Troca do kit de embreagem", mec: "edson", prev: [1, 12], entrou: 3,
      itens: [["p", "Kit de embreagem", 1, 1180], ["p", "Fluido de embreagem", 1, 45], ["m", "Troca da embreagem", 1, 450]] },
    { st: "servico", carro: "Hatch 1.0 2020", cliente: "Ricardo A.", servico: "Limpeza de bicos injetores e troca de velas", mec: "diego", prev: [-2, 17], entrou: 5,
      itens: [["p", "Vela de ignição", 4, 38], ["p", "Filtro de combustível", 1, 48], ["m", "Limpeza de bicos por ultrassom", 1, 190]] },
    { st: "servico", carro: "Minivan 1.8 2010", cliente: "Patrícia N.", servico: "Amortecedores traseiros e alinhamento", mec: "rafael", prev: [1, 17], entrou: 3,
      itens: [["p", "Amortecedor traseiro", 2, 298], ["p", "Coxim do amortecedor", 2, 64], ["m", "Troca dos amortecedores", 1, 200], ["m", "Alinhamento", 1, 120]] },
    { st: "servico", carro: "Sedã 1.0 turbo 2022", cliente: "Gustavo H.", servico: "Revisão de 20 mil km", mec: "tiago", prev: [-1, 18], entrou: 3,
      itens: [["p", "Óleo 0W20 sintético (litro)", 4, 58], ["p", "Filtro de óleo", 1, 42], ["m", "Mão de obra da revisão", 1, 160]] },
    { st: "pronto", carro: "Hatch 1.6 2014", cliente: "Renata G.", servico: "Troca da bateria e revisão elétrica", mec: "diego", prev: [-1, 17], entrou: 3,
      itens: [["p", "Bateria 60 Ah", 1, 489], ["m", "Teste de alternador e instalação", 1, 90]] },
    { st: "pronto", carro: "Picape 1.4 2013", cliente: "André V.", servico: "Lonas de freio traseiras e fluido", mec: "edson", prev: [0, 10], entrou: 3,
      itens: [["p", "Jogo de lonas traseiras", 1, 139], ["p", "Fluido de freio DOT 4", 1, 45], ["m", "Troca das lonas e sangria", 1, 150]] },
    { st: "entregue", carro: "SUV 2.0 2016", cliente: "Sandra O.", servico: "Higienização do ar-condicionado", mec: "diego", prev: [-2, 12], entrou: 4,
      itens: [["p", "Filtro de cabine", 1, 65], ["m", "Higienização do sistema", 1, 120]] },
    { st: "entregue", carro: "Hatch 1.0 2015", cliente: "Carlos M.", servico: "Alinhamento, balanceamento e 2 pneus", mec: "rafael", prev: [-3, 17], entrou: 5,
      itens: [["p", "Pneu 175/70 R14", 2, 389], ["m", "Montagem, alinhamento e balanceamento", 1, 140]] }
  ];

  function gerarPlaca(rnd, usadas) {
    var letras = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", p;
    do {
      p = "EXE" + Math.floor(rnd() * 10) + letras.charAt(Math.floor(rnd() * 26)) + dois(Math.floor(rnd() * 100));
    } while (usadas[p]);
    usadas[p] = true;
    return p;
  }

  function dadosIniciais() {
    var rnd = gerador(SEMENTE);
    var hoje = meiaNoite(Date.now());
    var usadas = {};
    var lista = BASE.map(function (b, i) {
      var num = 1031 + i;
      var entrada = hoje - b.entrou * DIA + (8 + Math.floor(rnd() * 3)) * HORA + Math.floor(rnd() * 4) * 15 * 60000;
      var hist = [{ quando: entrada, status: "orcamento", texto: "Carro recebido. OS aberta em Orçamento" }];
      var alvo = statusIdx(b.st);
      var t = entrada;
      var passoMax = Math.max(1, (hoje - 2 * HORA - entrada) / Math.max(1, alvo + (b.st === "pronto" ? 1 : 0)));
      for (var s = 1; s <= alvo; s++) {
        t = t + Math.min(passoMax, (3 + Math.floor(rnd() * 20)) * HORA);
        t = Math.min(t, hoje - (alvo - s + 1) * HORA);
        var nome = STATUS[s].id;
        var textos = {
          aprovado: "Cliente aprovou o orçamento. Movida para Aprovado",
          servico: "Mecânico começou o serviço. Movida para Em serviço",
          pronto: "Serviço concluído. Movida para Pronto",
          entregue: "Carro retirado e pago. Movida para Entregue"
        };
        hist.push({ quando: t, status: nome, texto: textos[nome] });
        if (nome === "pronto") {
          hist.push({ quando: t + 2 * 60000, status: "aviso", texto: "Aviso de carro pronto enviado ao cliente pelo WhatsApp" });
        }
      }
      return {
        id: num,
        placa: gerarPlaca(rnd, usadas),
        carro: b.carro,
        cliente: b.cliente,
        servico: b.servico,
        mecanico: b.mec,
        status: b.st,
        previsao: hoje + b.prev[0] * DIA + b.prev[1] * HORA,
        entrada: entrada,
        itens: b.itens.map(function (it) { return { tipo: it[0] === "p" ? "peca" : "mo", desc: it[1], qtd: it[2], valor: it[3] }; }),
        historico: hist
      };
    });
    return { versao: 1, proximo: 1031 + BASE.length, os: lista };
  }

  /* ---------- estado ---------- */
  var estado;
  var ui = { visao: "quadro", busca: "", mec: "", soAtraso: false, aba: "orcamento", aberta: null, ultimaNova: null, atualizadoEm: Date.now() - 2 * 60000 };

  function carregar() {
    try {
      var s = JSON.parse(localStorage.getItem(CHAVE));
      if (s && s.versao === 1 && Array.isArray(s.os)) return s;
    } catch (e) { /* sem armazenamento: segue em memória */ }
    return dadosIniciais();
  }
  function salvar() {
    ui.atualizadoEm = Date.now();
    try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (e) { /* ignora */ }
  }
  function acharOS(id) { for (var i = 0; i < estado.os.length; i++) if (estado.os[i].id === id) return estado.os[i]; return null; }
  function total(os) { return os.itens.reduce(function (s, it) { return s + it.qtd * it.valor; }, 0); }
  function atrasada(os) { return (os.status !== "pronto" && os.status !== "entregue") && os.previsao < Date.now(); }
  function atrasoTxt(os) {
    var dif = Date.now() - os.previsao;
    var dias = Math.floor(dif / DIA);
    if (dias >= 1) return "Atrasada há " + dias + (dias === 1 ? " dia" : " dias");
    var h = Math.max(1, Math.floor(dif / HORA));
    return "Atrasada há " + h + "h";
  }

  function filtradas() {
    var q = ui.busca.trim().toLowerCase().replace(/[\s-]/g, "");
    return estado.os.filter(function (os) {
      if (ui.mec && os.mecanico !== ui.mec) return false;
      if (ui.soAtraso && !atrasada(os)) return false;
      if (q) {
        var alvo = (os.placa + "|" + os.cliente + "|os" + os.id + "|" + os.id).toLowerCase().replace(/[\s-]/g, "");
        if (alvo.indexOf(q) === -1) return false;
      }
      return true;
    });
  }
  function ordenar(lista, status) {
    return lista.slice().sort(function (a, b) {
      if (status === "entregue") return ultimaMudanca(b) - ultimaMudanca(a);
      return a.previsao - b.previsao;
    });
  }
  function ultimaMudanca(os) { return os.historico.length ? os.historico[os.historico.length - 1].quando : 0; }

  /* ---------- desenho ---------- */
  function ic(nome) { return '<svg class="i" aria-hidden="true"><use href="#i-' + nome + '"/></svg>'; }
  var DOCE_TOQUE = window.matchMedia("(hover: hover) and (pointer: fine)");

  function atrasoCurto(os) {
    var dif = Date.now() - os.previsao;
    var dias = Math.floor(dif / DIA);
    if (dias >= 1) return "Atraso " + dias + (dias === 1 ? " dia" : " dias");
    return "Atraso " + Math.max(1, Math.floor(dif / HORA)) + "h";
  }
  function placaHtml(p) { return '<span class="placa" title="Placa fictícia"><span>' + esc(p) + "</span></span>"; }
  function avatarHtml(id) {
    var m = mecanico(id);
    return '<span class="avatar" style="--mc:' + m.cor + '" aria-hidden="true">' + iniciais(m.nome) + "</span>";
  }
  function mecHtml(id) { return '<span class="mec">' + avatarHtml(id) + "<span>" + esc(mecanico(id).nome) + "</span></span>"; }
  function pilulaEtapa(st) { return '<span class="pilula" data-status="' + st + '">' + statusNome(st) + "</span>"; }
  function prevTexto(os) { return os.status === "entregue" ? "Entregue " + (function (d) { return dois(d.getDate()) + "/" + dois(d.getMonth() + 1); })(new Date(ultimaMudanca(os))) : previsaoTxt(os.previsao); }

  function botoesMover(os) {
    var i = statusIdx(os.status), h = "";
    if (i > 0) {
      h += '<button type="button" class="mover" data-acao="voltar" aria-label="Voltar OS ' + os.id + " para " + STATUS[i - 1].nome + '" title="Voltar para ' + STATUS[i - 1].nome + '">' + ic("esq") + '<span class="mover__txt">Voltar</span></button>';
    }
    if (i < STATUS.length - 1) {
      var prox = STATUS[i + 1];
      h += '<button type="button" class="mover ' + (prox.id === "pronto" ? "mover--pronto" : "mover--avanca") + '" data-acao="avancar" aria-label="Avançar OS ' + os.id + " para " + prox.nome + '" title="Avançar para ' + prox.nome + '"><span class="mover__txt">Avançar</span>' + ic("dir") + "</button>";
    }
    return h;
  }

  function cartaoHtml(os) {
    var at = atrasada(os), i = statusIdx(os.status);
    var barra = STATUS.map(function (s, k) { return "<i" + (k <= i ? ' class="feito"' : "") + "></i>"; }).join("");
    var selo = at ? '<span class="pilula pilula--atraso">' + atrasoCurto(os) + "</span>"
      : (os.status === "pronto" ? '<span class="pilula pilula--ok">Cliente avisado</span>' : "");
    return '<article class="cartao' + (at ? " atrasada" : "") + (ui.ultimaNova === os.id ? " novo" : "") + '" data-os="' + os.id + '" data-status="' + os.status + '"' + (DOCE_TOQUE.matches ? ' draggable="true"' : "") + ">" +
      '<div class="cartao__cab">' +
        '<span class="cartao__ico">' + ic("carro") + "</span>" +
        '<div class="cartao__id"><div class="cartao__l1">' +
          '<button type="button" class="cartao__abrir" data-acao="abrir" aria-label="Abrir OS ' + os.id + " · " + esc(os.cliente) + ", " + esc(os.carro) + ", placa " + esc(os.placa) + (at ? ", atrasada" : "") + '">OS ' + os.id + "</button>" + placaHtml(os.placa) + "</div>" +
          '<span class="cartao__carro">' + esc(os.carro) + "</span>" +
        "</div>" +
      "</div>" +
      '<p class="cartao__servico"><b>' + esc(os.cliente) + "</b> · " + esc(os.servico) + "</p>" +
      '<div class="cartao__etapa">' +
        '<span class="progresso" role="img" aria-label="Etapa ' + (i + 1) + " de 5: " + statusNome(os.status) + '">' + barra + "</span>" +
        (selo || '<span class="cartao__passo" aria-hidden="true">' + (i + 1) + "/5</span>") +
        '<div class="cartao__mover">' + botoesMover(os) + "</div>" +
      "</div>" +
      '<div class="cartao__pe">' +
        '<span title="' + esc(mecanico(os.mecanico).nome) + '">' + avatarHtml(os.mecanico) + '</span><span class="sr">Mecânico ' + esc(mecanico(os.mecanico).nome) + "</span>" +
        '<span class="prev' + (at ? " prev--atraso" : "") + '">' + ic(os.status === "entregue" ? "check" : "relogio") + prevTexto(os) + "</span>" +
        '<span class="cartao__valor">' + realInt(total(os)) + "</span>" +
      "</div>" +
    "</article>";
  }

  /* resumo: série de 14 dias com semente fixa; o último ponto é o valor de agora */
  function serie(k, base, variacao, atual, inteiro) {
    var rnd = gerador(SEMENTE + 99 + k), s = [];
    for (var d = 0; d < 13; d++) {
      var v = base + (rnd() * 2 - 1) * variacao;
      s.push(Math.max(0, inteiro ? Math.round(v) : v));
    }
    s.push(atual);
    return s;
  }
  var nSpark = 0;
  function sparkHtml(s, cor) {
    var w = 96, h = 32, p = 3, mn = Math.min.apply(null, s), mx = Math.max.apply(null, s), amp = mx - mn || 1;
    var pts = s.map(function (v, i) { return [(i * w / (s.length - 1)).toFixed(1), (h - p - (v - mn) / amp * (h - 2 * p)).toFixed(1)]; });
    var linha = "M" + pts.map(function (q) { return q.join(" "); }).join(" L");
    var id = "sg" + (nSpark++);
    return '<svg class="spark" viewBox="0 0 96 32" preserveAspectRatio="none" aria-hidden="true">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + cor + '" stop-opacity=".28"/><stop offset="1" stop-color="' + cor + '" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + linha + " L96 32 L0 32 Z" + '" fill="url(#' + id + ')"/>' +
      '<path class="linha" d="' + linha + '" stroke="' + cor + '" vector-effect="non-scaling-stroke"/></svg>';
  }
  function chipConta(s) {
    var d = s[s.length - 1] - s[s.length - 8];
    if (d === 0) return '<span class="chip chip--neutro">igual a 7 dias</span>';
    return '<span class="chip chip--neutro">' + (d > 0 ? "+" : "−") + Math.abs(d) + " em 7 dias</span>";
  }
  function kpi(ico, tom, rot, val, chip, nota, spark) {
    return '<article class="kpi"><span class="ico-q ico-q--' + tom + '">' + ic(ico) + "</span>" +
      '<p class="kpi__rot">' + rot + "</p>" +
      '<div class="kpi__linha"><span class="kpi__val">' + val + "</span>" + chip + "</div>" +
      '<div class="kpi__rodape"><p class="kpi__nota">' + nota + "</p>" + spark + "</div></article>";
  }

  function desenharResumo() {
    var naOficina = 0, prontos = 0, aberto = 0, atrasadas = [];
    estado.os.forEach(function (os) {
      if (os.status !== "entregue") naOficina++;
      if (os.status === "pronto") prontos++;
      if (atrasada(os)) atrasadas.push(os);
      if (os.status === "aprovado" || os.status === "servico" || os.status === "pronto") aberto += total(os);
    });
    if (!atrasadas.length && ui.soAtraso) ui.soAtraso = false;
    nSpark = 0;
    var sO = serie(1, 11, 2.5, naOficina, true), sP = serie(2, 2, 1.6, prontos, true), sV = serie(4, 6200, 1300, aberto, false);
    var dv = sV[6] ? (aberto - sV[6]) / sV[6] * 100 : 0;
    var chipV = '<span class="chip ' + (dv >= 0 ? "chip--sobe" : "chip--desce") + '">' + (dv >= 0 ? "+" : "−") + Math.abs(Math.round(dv)) + "% em 7 dias</span>";

    var alerta;
    if (atrasadas.length) {
      atrasadas.sort(function (a, b) { return a.previsao - b.previsao; });
      var pri = atrasadas[0];
      alerta = '<article class="kpi kpi--alerta"><span class="ico-q ico-q--verm">' + ic("alerta") + "</span>" +
        '<p class="kpi__rot">Atrasados</p>' +
        '<div class="kpi__linha"><span class="kpi__val">' + atrasadas.length + '</span><span class="chip chip--desce">' + (atrasadas.length === 1 ? "passou do prazo" : "passaram do prazo") + "</span></div>" +
        '<div class="kpi__rodape"><p class="kpi__lista"><b>OS ' + pri.id + "</b> · " + atrasoCurto(pri).replace("Atraso ", "") + " de atraso" +
          (atrasadas.length > 1 ? "<br>e mais " + (atrasadas.length - 1) + (atrasadas.length === 2 ? " carro" : " carros") : "") + "</p>" +
        '<button type="button" class="kpi__acao" data-r="atraso" aria-pressed="' + ui.soAtraso + '">' + (ui.soAtraso ? ic("fechar") + "Ver todos" : "Ver atrasados" + ic("dir")) + "</button></div></article>";
    } else {
      alerta = '<article class="kpi kpi--ok"><span class="ico-q ico-q--verde">' + ic("check-circulo") + "</span>" +
        '<p class="kpi__rot">Atrasados</p>' +
        '<div class="kpi__linha"><span class="kpi__val">Tudo em ordem</span></div>' +
        '<div class="kpi__rodape"><p class="kpi__nota">Nenhum carro passou do prazo.</p></div></article>';
    }
    $("#resumo").innerHTML =
      kpi("carro", "lar", "Na oficina", naOficina, chipConta(sO), "Carros ainda não entregues", sparkHtml(sO, "#ff8d45")) +
      kpi("check-circulo", "verde", "Prontos para retirar", prontos, chipConta(sP), "Clientes avisados pelo WhatsApp", sparkHtml(sP, "#5fd388")) +
      alerta +
      kpi("dinheiro", "azul", "Valor em aberto", realInt(aberto), chipV, "Aprovado, em serviço e pronto", sparkHtml(sV, "#8cc4ee"));
  }

  function desenharMecs() {
    var h = '<button type="button" class="mec-chip mec-chip--todos" data-mec="" aria-pressed="' + (!ui.mec) + '">Todos</button>';
    MECANICOS.forEach(function (m) {
      var n = estado.os.filter(function (os) { return os.mecanico === m.id && os.status !== "entregue"; }).length;
      h += '<button type="button" class="mec-chip" data-mec="' + m.id + '" aria-pressed="' + (ui.mec === m.id) + '" aria-label="' + esc(m.nome) + ", " + n + ' OS na oficina">' +
        '<span class="avatar" style="--mc:' + m.cor + '" aria-hidden="true">' + iniciais(m.nome) + "</span>" + esc(m.nome.split(" ")[0]) + "<b aria-hidden=\"true\">" + n + "</b></button>";
    });
    $("#mecs").innerHTML = h;
  }

  function desenharQuadro(lista) {
    var filtrando = ui.busca.trim() || ui.mec || ui.soAtraso;
    var h = "";
    STATUS.forEach(function (st) {
      var daqui = ordenar(lista.filter(function (os) { return os.status === st.id; }), st.id);
      var soma = daqui.reduce(function (s, os) { return s + total(os); }, 0);
      h += '<div class="coluna' + (ui.aba === st.id ? " ativa" : "") + '" data-status="' + st.id + '" id="col-' + st.id + '" role="region" aria-label="' + st.nome + ", " + daqui.length + ' OS">' +
        '<div class="coluna__topo"><span class="ponto" aria-hidden="true"></span><h2>' + st.nome + '</h2><span class="contador" aria-hidden="true">' + daqui.length + "</span>" +
        '<span class="coluna__soma" title="Soma das OS desta etapa">' + realInt(soma) + "</span></div>" +
        '<div class="coluna__cartoes">' +
          (daqui.length ? daqui.map(cartaoHtml).join("") :
            '<div class="coluna__vazia">' + ic(filtrando ? "busca" : "caixa") + "<span>" + (filtrando ? "Nada aqui com esses filtros." : "Nenhuma OS nesta etapa.") + "</span></div>") +
        "</div></div>";
    });
    $("#quadro").innerHTML = h;
  }

  function desenharAbas(lista) {
    $("#abas").innerHTML = STATUS.map(function (st) {
      var n = lista.filter(function (os) { return os.status === st.id; }).length;
      var sel = ui.aba === st.id;
      return '<button type="button" class="aba" role="tab" data-aba="' + st.id + '" data-status="' + st.id + '" aria-controls="col-' + st.id + '" aria-selected="' + sel + '" tabindex="' + (sel ? 0 : -1) + '"><span class="ponto" aria-hidden="true"></span>' + st.nome + "<b>" + n + "</b></button>";
    }).join("");
  }

  function desenharLista(lista) {
    var ord = lista.slice().sort(function (a, b) {
      var d = statusIdx(a.status) - statusIdx(b.status);
      return d !== 0 ? d : a.previsao - b.previsao;
    });
    if (!ord.length) {
      $("#listaCorpo").innerHTML = '<tr class="lista__vazia"><td colspan="8"><div class="vazio"><span class="ico-q">' + ic("busca") + "</span><b>Nenhuma OS encontrada</b><span>Tente outra placa, outro nome ou limpe os filtros.</span></div></td></tr>";
      return;
    }
    $("#listaCorpo").innerHTML = ord.map(function (os) {
      var at = atrasada(os);
      return '<tr data-os="' + os.id + '"' + (at ? ' class="atrasada"' : "") + ">" +
        '<td><button type="button" class="os-link" data-acao="abrir">OS ' + os.id + "</button></td>" +
        '<td><div class="lista__carro">' + placaHtml(os.placa) + "<span>" + esc(os.carro) + "</span></div></td>" +
        "<td>" + esc(os.cliente) + "</td>" +
        '<td class="servico">' + esc(os.servico) + "</td>" +
        "<td>" + mecHtml(os.mecanico) + "</td>" +
        '<td><div class="lista__prev"><span class="prev' + (at ? " prev--atraso" : "") + '">' + prevTexto(os) + "</span>" + (at ? '<span class="pilula pilula--atraso">' + atrasoCurto(os) + "</span>" : "") + "</div></td>" +
        "<td>" + pilulaEtapa(os.status) + "</td>" +
        '<td class="dir">' + realInt(total(os)) + "</td>" +
      "</tr>";
    }).join("");
  }

  function desenharInfo(lista) {
    var filtrando = ui.busca.trim() || ui.mec || ui.soAtraso;
    var el = $("#info");
    if (!filtrando) { el.textContent = estado.os.length + " ordens de serviço"; return; }
    el.innerHTML = "<span>Mostrando " + lista.length + " de " + estado.os.length + '</span><button type="button" class="btn btn--texto" id="limpar">' + ic("fechar") + "Limpar filtros</button>";
  }

  function desenharSino() {
    var at = estado.os.filter(atrasada).sort(function (a, b) { return a.previsao - b.previsao; });
    var pr = estado.os.filter(function (os) { return os.status === "pronto"; });
    var n = at.length + pr.length;
    $("#sinoN").textContent = n ? String(n) : "";
    $("#sino").setAttribute("aria-label", n ? "Avisos, " + n + " novos" : "Avisos");
    var h = at.map(function (os) {
      return '<li><button type="button" class="notif__item" data-notif="' + os.id + '"><span class="ico-q ico-q--verm">' + ic("alerta") + "</span><span><b>OS " + os.id + " atrasada</b><small>" + esc(os.carro) + " · " + esc(os.cliente) + " · " + atrasoCurto(os) + "</small></span></button></li>";
    }).concat(pr.map(function (os) {
      return '<li><button type="button" class="notif__item" data-notif="' + os.id + '"><span class="ico-q ico-q--verde">' + ic("check-circulo") + "</span><span><b>OS " + os.id + " pronta para retirar</b><small>" + esc(os.carro) + " · " + esc(os.cliente) + " · cliente avisado</small></span></button></li>";
    })).join("");
    $("#notifLista").innerHTML = h || '<li class="notif__vazio"><span class="ico-q ico-q--verde">' + ic("check") + "</span>Nenhum aviso agora. Tudo em dia.</li>";
  }

  function desenharAtualizado() {
    var min = Math.floor((Date.now() - ui.atualizadoEm) / 60000);
    $("#atualizado").textContent = min < 1 ? "Atualizado agora" : min < 60 ? "Atualizado há " + min + " min" : "Atualizado há " + Math.floor(min / 60) + "h";
  }

  function desenhar() {
    var lista = filtradas();
    desenharResumo();
    desenharMecs();
    desenharInfo(lista);
    desenharSino();
    desenharAtualizado();
    $("#quadro").hidden = ui.visao !== "quadro";
    $("#abas").hidden = ui.visao !== "quadro";
    $("#lista").hidden = ui.visao !== "lista";
    $("#dicaArrasto").hidden = ui.visao !== "quadro" || !DOCE_TOQUE.matches;
    $$(".alterna__btn").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-visao") === ui.visao ? "true" : "false"); });
    $$(".nav-inferior [data-nav]").forEach(function (b) {
      if (b.getAttribute("data-nav") === ui.visao) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
    if (ui.visao === "quadro") { desenharAbas(lista); desenharQuadro(lista); }
    else desenharLista(lista);
    if (ui.aberta != null) desenharPainel();
  }

  /* ---------- mover ---------- */
  function mover(id, novo) {
    var os = acharOS(id);
    if (!os || os.status === novo) return;
    var de = os.status;
    os.status = novo;
    var agora = Date.now();
    var ida = statusIdx(novo) > statusIdx(de);
    os.historico.push({ quando: agora, status: novo, texto: (ida ? "Movida de " : "Voltou de ") + statusNome(de) + " para " + statusNome(novo) });
    if (novo === "pronto") {
      os.historico.push({ quando: agora + 1000, status: "aviso", texto: "Aviso de carro pronto enviado ao cliente pelo WhatsApp (simulado)" });
    }
    salvar();
    desenhar();
    if (novo === "pronto") {
      var volta = ui.aberta != null ? $('#pCorpo [data-p="avancar"]') : $('[data-os="' + id + '"] .cartao__abrir');
      if (volta && !volta.offsetParent) volta = $('.aba[aria-selected="true"]') || null;
      abrirZap(os, volta);
    } else avisar("OS " + id + " foi para " + statusNome(novo) + ".");
  }
  function moverPasso(id, passo) {
    var os = acharOS(id); if (!os) return;
    var i = statusIdx(os.status) + passo;
    if (i < 0 || i >= STATUS.length) return;
    mover(id, STATUS[i].id);
  }

  /* ---------- aviso rápido ---------- */
  var tempoToast;
  function avisar(txt) {
    var t = $("#toast");
    $("#toastTxt").textContent = txt;
    t.classList.add("ver");
    clearTimeout(tempoToast);
    tempoToast = setTimeout(function () { t.classList.remove("ver"); }, 2800);
  }

  /* ---------- diálogos (foco, Esc) ---------- */
  var pilha = [];
  function abrirDialogo(el, focoEm, voltaEm) {
    fecharNotif(false);
    var volta = voltaEm || document.activeElement;
    el.hidden = false;
    document.body.classList.add("travado");
    pilha.push({ el: el, volta: volta });
    var alvo = focoEm || el.querySelector("[role=dialog]");
    setTimeout(function () { if (alvo) alvo.focus(); }, 30);
  }
  function fecharDialogo(el) {
    for (var i = pilha.length - 1; i >= 0; i--) {
      if (pilha[i].el === el) {
        var item = pilha.splice(i, 1)[0];
        el.hidden = true;
        if (el.id === "painel") ui.aberta = null;
        if (!pilha.length) document.body.classList.remove("travado");
        var volta = item.volta;
        if (volta && document.body.contains(volta) && volta.offsetParent) volta.focus();
        else if (pilha.length) {
          var debaixo = pilha[pilha.length - 1].el;
          var bt = debaixo.querySelector('[data-p="avancar"], [data-p="voltar"]') || debaixo.querySelector("[role=dialog]");
          if (bt) bt.focus();
        } else if (volta && volta.closest) {
          var os = volta.closest("[data-os]");
          var achado = os && $('[data-os="' + os.getAttribute("data-os") + '"] .cartao__abrir, [data-os="' + os.getAttribute("data-os") + '"] .os-link');
          if (achado && achado.offsetParent) achado.focus();
          else { var aba = $('.aba[aria-selected="true"]'); if (aba && aba.offsetParent) aba.focus(); }
        }
        return;
      }
    }
  }
  document.addEventListener("keydown", function (e) {
    if (!pilha.length) return;
    var topo = pilha[pilha.length - 1].el;
    if (e.key === "Escape") { e.preventDefault(); fecharDialogo(topo); return; }
    if (e.key === "Tab") {
      var foco = $$('button:not([disabled]), input, select, textarea, a[href], [tabindex]:not([tabindex="-1"])', topo).filter(function (x) { return x.offsetParent !== null; });
      if (!foco.length) return;
      var pri = foco[0], ult = foco[foco.length - 1];
      if (e.shiftKey && (document.activeElement === pri || !topo.contains(document.activeElement))) { e.preventDefault(); ult.focus(); }
      else if (!e.shiftKey && document.activeElement === ult) { e.preventDefault(); pri.focus(); }
    }
  });
  $$(".painel, .modal").forEach(function (d) {
    d.addEventListener("click", function (e) {
      if (e.target.closest("[data-fecha]")) fecharDialogo(d);
    });
  });

  /* ---------- WhatsApp (simulado) ---------- */
  function mensagemPronto(os) {
    var primeiro = os.cliente.split(" ")[0];
    return "Olá, " + primeiro + "! Aqui é da Giro Alto.\n" +
      "Seu " + os.carro + " (placa " + os.placa + ") está pronto para retirar.\n\n" +
      "Serviço: " + os.servico + "\n" +
      "Valor: " + real(total(os)) + " (OS " + os.id + ")\n\n" +
      "Atendemos de segunda a sexta, das 7h30 às 18h, e sábado até 12h. Qualquer dúvida, é só responder aqui.";
  }
  function abrirZap(os, volta) {
    $("#zapPara").textContent = "Para: " + os.cliente + " · WhatsApp do cadastro";
    $("#zapMsg").textContent = mensagemPronto(os);
    abrirDialogo($("#modalZap"), $("#modalZap .modal__acoes [data-fecha]"), volta);
  }

  /* ---------- painel de detalhe ---------- */
  function abrirPainel(id, volta) {
    ui.aberta = id;
    desenharPainel();
    if ($("#painel").hidden) abrirDialogo($("#painel"), null, volta);
  }
  function desenharPainel() {
    var os = acharOS(ui.aberta);
    if (!os) { fecharDialogo($("#painel")); return; }
    var i = statusIdx(os.status), at = atrasada(os);
    $(".painel__caixa").setAttribute("data-status", os.status);
    $("#pTitulo").innerHTML = "OS " + os.id + " " + pilulaEtapa(os.status);
    $("#pSub").textContent = os.carro + " · " + os.cliente;

    var pecas = 0, mo = 0;
    os.itens.forEach(function (it) { if (it.tipo === "peca") pecas += it.qtd * it.valor; else mo += it.qtd * it.valor; });

    var passos = STATUS.map(function (s, k) { return '<li class="' + (k <= i ? "feito" : "") + (k === i ? " atual" : "") + '"><span>' + s.nome + "</span></li>"; }).join("");
    var mecOpts = MECANICOS.map(function (m) { return '<option value="' + m.id + '"' + (m.id === os.mecanico ? " selected" : "") + ">" + esc(m.nome) + "</option>"; }).join("");

    var linhas = os.itens.length ? os.itens.map(function (it, k) {
      return "<tr><td><span class=\"tipo " + (it.tipo === "peca" ? "tipo--peca\">Peça" : "tipo--mo\">Mão de obra") + "</span></td>" +
        "<td>" + esc(it.desc) + "</td>" +
        '<td class="num-c">' + it.qtd + "</td>" +
        '<td class="num-c">' + real(it.valor) + "</td>" +
        '<td class="num-c">' + real(it.qtd * it.valor) + "</td>" +
        '<td><button type="button" class="tirar" data-tirar="' + k + '" aria-label="Tirar ' + esc(it.desc) + '" title="Tirar item">' + ic("lixo") + "</button></td></tr>";
    }).join("") : '<tr><td colspan="6" class="itens__vazio">Nenhum item ainda. Inclua peças e mão de obra abaixo.</td></tr>';

    var hist = os.historico.slice().reverse().map(function (h) {
      return '<li data-status="' + h.status + '"><time>' + dataHora(h.quando) + "</time><span>" + esc(h.texto) + "</span></li>";
    }).join("");

    var botoes = "";
    if (i > 0) botoes += '<button type="button" class="btn btn--fantasma" data-p="voltar">' + ic("esq") + "Voltar para " + STATUS[i - 1].nome + "</button>";
    if (i < STATUS.length - 1) botoes += '<button type="button" class="btn ' + (STATUS[i + 1].id === "pronto" ? "btn--verde" : "btn--laranja") + '" data-p="avancar">Avançar para ' + STATUS[i + 1].nome + ic("dir") + "</button>";
    if (os.status === "pronto") botoes += '<button type="button" class="btn btn--fantasma" data-p="zap">' + ic("balao") + "Ver aviso enviado</button>";

    $("#pCorpo").innerHTML =
      '<section class="bloco" aria-label="Andamento"><ol class="passos" aria-label="Etapa ' + (i + 1) + " de 5: " + statusNome(os.status) + '">' + passos + "</ol>" +
        '<div class="mover-linha">' + botoes + "</div></section>" +
      '<section class="bloco"><h3>' + ic("carro") + "Dados do carro</h3><dl class=\"dados\">" +
        "<div><dt>Carro</dt><dd>" + esc(os.carro) + "</dd></div>" +
        "<div><dt>Placa</dt><dd>" + placaHtml(os.placa) + "</dd></div>" +
        "<div><dt>Cliente</dt><dd>" + esc(os.cliente) + "</dd></div>" +
        "<div><dt>Entrada</dt><dd>" + dataHora(os.entrada) + "</dd></div>" +
        '<div class="largo"><dt>Serviço pedido</dt><dd>' + esc(os.servico) + "</dd></div>" +
        '<div class="largo"><dt>Previsão</dt><dd><span class="' + (at ? "prev--atraso" : "") + '">' + previsaoTxt(os.previsao) + "</span>" + (at ? ' <span class="pilula pilula--atraso">' + atrasoCurto(os) + "</span>" : "") + "</dd></div>" +
        '<div class="largo"><dt><label for="pMec">Mecânico responsável</label></dt><dd><div class="campo campo--mec">' + avatarHtml(os.mecanico) + '<select id="pMec">' + mecOpts + "</select></div></dd></div>" +
      "</dl></section>" +
      '<section class="bloco"><h3>' + ic("chave") + "Peças e mão de obra</h3>" +
        '<div class="lista__rola"><table class="itens"><thead><tr><th scope="col">Tipo</th><th scope="col">Descrição</th><th scope="col" class="num-c">Qtd</th><th scope="col" class="num-c">Unitário</th><th scope="col" class="num-c">Subtotal</th><th scope="col"><span class="sr">Tirar</span></th></tr></thead><tbody>' + linhas + "</tbody></table></div>" +
        '<div class="totais"><p><span>Peças</span><span>' + real(pecas) + "</span></p><p><span>Mão de obra</span><span>" + real(mo) + '</span></p><p class="total"><span>Total da OS</span><b>' + real(pecas + mo) + "</b></p></div>" +
        '<form class="add-item" id="addItem" novalidate>' +
          '<label>Tipo<select name="tipo"><option value="peca">Peça</option><option value="mo">Mão de obra</option></select></label>' +
          '<label class="desc">Descrição<input name="desc" autocomplete="off" placeholder="Ex.: Filtro de ar"></label>' +
          '<label>Qtd<input name="qtd" inputmode="numeric" value="1"></label>' +
          '<label>Valor (R$)<input name="valor" inputmode="decimal" placeholder="0,00"></label>' +
          '<button class="btn btn--laranja" type="submit">' + ic("mais") + "Incluir</button>" +
          '<p class="erro" id="eItem" role="alert"></p>' +
        "</form></section>" +
      '<section class="bloco"><h3>' + ic("relogio") + "Histórico</h3><ol class=\"historico\">" + hist + "</ol></section>";
  }

  $("#pCorpo").addEventListener("click", function (e) {
    var b = e.target.closest("[data-p]");
    var os = acharOS(ui.aberta);
    if (b && os) {
      var acao = b.getAttribute("data-p");
      if (acao === "zap") { abrirZap(os); return; }
      moverPasso(os.id, acao === "avancar" ? 1 : -1);
      var foco = $('#pCorpo [data-p="' + acao + '"]') || $("#pCorpo [data-p]");
      if (foco && $("#modalZap").hidden) foco.focus();
      return;
    }
    var t = e.target.closest("[data-tirar]");
    if (t && os) {
      var k = Number(t.getAttribute("data-tirar"));
      var it = os.itens.splice(k, 1)[0];
      os.historico.push({ quando: Date.now(), status: os.status, texto: "Item retirado: " + it.desc });
      salvar(); desenhar();
      avisar("Item retirado. Total atualizado.");
      var prox = $('#pCorpo [data-tirar="' + Math.min(k, os.itens.length - 1) + '"]') || $('#addItem [name="desc"]');
      if (prox) prox.focus();
    }
  });
  $("#pCorpo").addEventListener("change", function (e) {
    if (e.target.id !== "pMec") return;
    var os = acharOS(ui.aberta); if (!os) return;
    os.mecanico = e.target.value;
    os.historico.push({ quando: Date.now(), status: os.status, texto: "Mecânico trocado para " + mecanico(os.mecanico).nome });
    salvar(); desenhar();
    $("#pMec").focus();
    avisar("Mecânico atualizado.");
  });
  $("#pCorpo").addEventListener("submit", function (e) {
    if (e.target.id !== "addItem") return;
    e.preventDefault();
    var f = e.target, os = acharOS(ui.aberta); if (!os) return;
    var desc = f.desc.value.trim(), qtd = Number(String(f.qtd.value).replace(",", ".")), valor = lerValor(f.valor.value);
    [f.desc, f.qtd, f.valor].forEach(function (x) { x.removeAttribute("aria-invalid"); });
    var erro = "", campo = null;
    if (!desc) { erro = "Escreva a descrição do item."; campo = f.desc; }
    else if (!(qtd > 0) || Math.floor(qtd) !== qtd || qtd > 99) { erro = "A quantidade precisa ser um número inteiro de 1 a 99."; campo = f.qtd; }
    else if (!(valor > 0)) { erro = "Informe o valor unitário, por exemplo 54,90."; campo = f.valor; }
    if (erro) {
      $("#eItem").textContent = erro;
      campo.setAttribute("aria-invalid", "true");
      campo.focus();
      return;
    }
    var tipo = f.tipo.value;
    os.itens.push({ tipo: tipo, desc: desc, qtd: qtd, valor: valor });
    os.historico.push({ quando: Date.now(), status: os.status, texto: (tipo === "peca" ? "Peça incluída: " : "Mão de obra incluída: ") + desc });
    salvar(); desenhar();
    avisar("Item incluído. Total: " + real(total(os)) + ".");
    var nf = $("#addItem");
    if (nf) { nf.tipo.value = tipo; nf.desc.focus(); }
  });

  /* ---------- eventos do quadro e da lista ---------- */
  function cliqueOS(e) {
    var b = e.target.closest("[data-acao]");
    var cont = e.target.closest("[data-os]");
    if (!cont) return;
    var id = Number(cont.getAttribute("data-os"));
    if (!b) { if (cont.tagName === "TR") abrirPainel(id, cont.querySelector(".os-link")); return; }
    var acao = b.getAttribute("data-acao");
    if (acao === "abrir") { abrirPainel(id, b); return; }
    moverPasso(id, acao === "avancar" ? 1 : -1);
    if ($("#modalZap").hidden) {
      var alvo = $('[data-os="' + id + '"] [data-acao="' + acao + '"]') || $('[data-os="' + id + '"] .cartao__abrir');
      if (alvo && alvo.offsetParent) alvo.focus();
      else { var aba = $('.aba[aria-selected="true"]'); if (aba && aba.offsetParent) aba.focus(); }
    }
  }
  $("#quadro").addEventListener("click", cliqueOS);
  $("#listaCorpo").addEventListener("click", cliqueOS);

  // arrastar (computador)
  var arrastado = null;
  $("#quadro").addEventListener("dragstart", function (e) {
    var c = e.target.closest && e.target.closest(".cartao");
    if (!c) return;
    arrastado = Number(c.getAttribute("data-os"));
    c.classList.add("arrastando");
    e.dataTransfer.effectAllowed = "move";
    try { e.dataTransfer.setData("text/plain", String(arrastado)); } catch (x) { /* ok */ }
  });
  $("#quadro").addEventListener("dragend", function () {
    arrastado = null;
    $$(".cartao.arrastando").forEach(function (c) { c.classList.remove("arrastando"); });
    $$(".coluna.alvo").forEach(function (c) { c.classList.remove("alvo"); });
  });
  $("#quadro").addEventListener("dragover", function (e) {
    var col = e.target.closest(".coluna");
    if (!col || arrastado == null) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    $$(".coluna.alvo").forEach(function (c) { if (c !== col) c.classList.remove("alvo"); });
    col.classList.add("alvo");
  });
  $("#quadro").addEventListener("dragleave", function (e) {
    var col = e.target.closest(".coluna");
    if (col && !col.contains(e.relatedTarget)) col.classList.remove("alvo");
  });
  $("#quadro").addEventListener("drop", function (e) {
    var col = e.target.closest(".coluna");
    if (!col || arrastado == null) return;
    e.preventDefault();
    var id = arrastado; arrastado = null;
    col.classList.remove("alvo");
    mover(id, col.getAttribute("data-status"));
  });

  // abas (celular)
  function irAba(id) {
    ui.aba = id; desenhar();
    var nova = $('.aba[data-aba="' + ui.aba + '"]');
    if (nova) { nova.focus(); nova.scrollIntoView({ block: "nearest", inline: "nearest" }); }
  }
  $("#abas").addEventListener("click", function (e) {
    var b = e.target.closest("[data-aba]"); if (b) irAba(b.getAttribute("data-aba"));
  });
  $("#abas").addEventListener("keydown", function (e) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    var i = statusIdx(ui.aba) + (e.key === "ArrowRight" ? 1 : -1);
    if (i < 0 || i >= STATUS.length) return;
    e.preventDefault();
    irAba(STATUS[i].id);
  });

  /* ---------- ferramentas ---------- */
  function trocarVisao(v) { ui.visao = v; desenhar(); }
  $$(".alterna__btn").forEach(function (b) {
    b.addEventListener("click", function () { trocarVisao(b.getAttribute("data-visao")); });
  });
  $("#busca").addEventListener("input", function (e) { ui.busca = e.target.value; desenhar(); });
  $("#mecs").addEventListener("click", function (e) {
    var b = e.target.closest("[data-mec]"); if (!b) return;
    ui.mec = b.getAttribute("data-mec");
    desenhar();
    var f = $('#mecs [data-mec="' + ui.mec + '"]'); if (f) f.focus();
  });
  $("#resumo").addEventListener("click", function (e) {
    if (!e.target.closest('[data-r="atraso"]')) return;
    ui.soAtraso = !ui.soAtraso;
    if (ui.soAtraso && ui.visao === "quadro") {
      var primeira = estado.os.filter(atrasada).sort(function (a, b) { return statusIdx(a.status) - statusIdx(b.status); })[0];
      if (primeira) ui.aba = primeira.status;
    }
    desenhar();
    var f = $('[data-r="atraso"]'); if (f) f.focus();
  });
  $("#info").addEventListener("click", function (e) {
    if (!e.target.closest("#limpar")) return;
    limparFiltros(); desenhar();
    if ($("#busca").offsetParent) $("#busca").focus(); else $("#mecs button").focus();
  });
  function limparFiltros() {
    ui.busca = ""; ui.mec = ""; ui.soAtraso = false;
    $("#busca").value = "";
  }

  $("#recomecar").addEventListener("click", function () {
    try { localStorage.removeItem(CHAVE); } catch (e) { /* ok */ }
    estado = dadosIniciais();
    limparFiltros();
    ui.aba = "orcamento"; ui.ultimaNova = null; ui.visao = "quadro";
    ui.atualizadoEm = Date.now() - 2 * 60000;
    if (ui.aberta != null) fecharDialogo($("#painel"));
    desenhar();
    avisar("Exemplo recomeçado com os dados originais.");
  });

  // busca no celular
  var topo = $("#appTopo"), abreBusca = $("#abreBusca");
  function buscaCelular(abrir) {
    topo.classList.toggle("buscando", abrir);
    abreBusca.setAttribute("aria-expanded", abrir ? "true" : "false");
    abreBusca.setAttribute("aria-label", abrir ? "Fechar busca" : "Buscar");
    abreBusca.querySelector("use").setAttribute("href", abrir ? "#i-fechar" : "#i-busca");
    if (abrir) $("#busca").focus();
  }
  abreBusca.addEventListener("click", function () { buscaCelular(!topo.classList.contains("buscando")); });
  $("#busca").addEventListener("keydown", function (e) {
    if (e.key === "Escape" && topo.classList.contains("buscando")) { buscaCelular(false); abreBusca.focus(); }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "/" || pilha.length || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target.tagName;
    if (t === "INPUT" || t === "SELECT" || t === "TEXTAREA") return;
    e.preventDefault();
    if (!$("#busca").offsetParent) buscaCelular(true); else $("#busca").focus();
  });

  // sino
  var sino = $("#sino"), notif = $("#notif");
  function fecharNotif(devolver) {
    if (notif.hidden) return;
    notif.hidden = true;
    sino.setAttribute("aria-expanded", "false");
    if (devolver) sino.focus();
  }
  sino.addEventListener("click", function () {
    if (!notif.hidden) { fecharNotif(false); return; }
    desenharSino();
    notif.hidden = false;
    sino.setAttribute("aria-expanded", "true");
    var pri = notif.querySelector("button"); if (pri) pri.focus();
  });
  notif.addEventListener("click", function (e) {
    var b = e.target.closest("[data-notif]"); if (!b) return;
    fecharNotif(false);
    abrirPainel(Number(b.getAttribute("data-notif")), sino);
  });
  document.addEventListener("click", function (e) {
    if (!notif.hidden && !e.target.closest(".sino")) fecharNotif(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !notif.hidden && !pilha.length) fecharNotif(true);
  });

  // navegação inferior (celular)
  $(".nav-inferior").addEventListener("click", function (e) {
    var b = e.target.closest("[data-nav]"); if (!b) return;
    var alvo = b.getAttribute("data-nav");
    if (alvo === "nova") { abrirNova(b); return; }
    trocarVisao(alvo);
    var rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var ref = $(alvo === "lista" ? "#lista" : "#abas");
    if (ref && ref.getBoundingClientRect().top < 0) ref.scrollIntoView({ block: "start", behavior: rm ? "auto" : "smooth" });
  });

  /* ---------- nova OS ---------- */
  var form = $("#formNova");
  function dataISO(t) { var d = new Date(t); return d.getFullYear() + "-" + dois(d.getMonth() + 1) + "-" + dois(d.getDate()); }
  function prepararForm() {
    form.reset();
    $$(".erro", form).forEach(function (p) { p.textContent = ""; });
    $$("[aria-invalid]", form).forEach(function (x) { x.removeAttribute("aria-invalid"); });
    var amanha = meiaNoite(Date.now()) + DIA;
    form.data.min = dataISO(Date.now());
    form.data.value = dataISO(amanha);
    form.hora.value = "17:00";
  }
  function abrirNova(volta) {
    prepararForm();
    abrirDialogo($("#modalNova"), $("#fCliente"), volta);
  }
  $("#abrirNova").addEventListener("click", function () { abrirNova(); });
  $("#fPlaca").addEventListener("input", function (e) {
    var v = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 7);
    if (v !== e.target.value) e.target.value = v;
  });

  function erroCampo(campo, idErro, msg) {
    $("#" + idErro).textContent = msg;
    if (msg) campo.setAttribute("aria-invalid", "true"); else campo.removeAttribute("aria-invalid");
    return !msg;
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var cliente = form.cliente.value.trim().replace(/\s+/g, " ");
    var placa = form.placa.value.trim().toUpperCase();
    var carro = form.carro.value.trim();
    var servico = form.servico.value.trim();
    var mec = form.mecanico.value;
    var data = form.data.value;
    var valor = lerValor(form.valor.value);
    var ok = true, primeiro = null;
    function checa(campo, idErro, msg) {
      var bom = erroCampo(campo, idErro, msg);
      if (!bom && !primeiro) primeiro = campo;
      ok = ok && bom;
    }
    checa(form.cliente, "eCliente", cliente.length < 2 ? "Escreva o nome do cliente (primeiro nome e inicial)." : "");
    var msgPlaca = "";
    if (!placa) msgPlaca = "Informe a placa.";
    else if (!/^[A-Z]{3}[0-9][A-Z][0-9]{2}$/.test(placa)) msgPlaca = "Use o formato Mercosul: 3 letras, 1 número, 1 letra e 2 números (ex.: EXE1A23).";
    else if (placa.indexOf("EXE") !== 0) msgPlaca = "Neste exemplo as placas são inventadas e começam com EXE.";
    else {
      var aberta = estado.os.filter(function (o) { return o.placa === placa && o.status !== "entregue"; })[0];
      if (aberta) msgPlaca = "Já existe uma OS aberta para esta placa (OS " + aberta.id + ").";
    }
    checa(form.placa, "ePlaca", msgPlaca);
    checa(form.carro, "eCarro", !carro ? "Informe o carro (modelo, motor e ano)." : "");
    checa(form.mecanico, "eMec", !mec ? "Escolha o mecânico responsável." : "");
    checa(form.servico, "eServico", !servico ? "Descreva o serviço que o cliente pediu." : "");
    var msgData = "";
    if (!data) msgData = "Escolha a data de entrega prevista.";
    else if (data < dataISO(Date.now())) msgData = "A previsão não pode ser antes de hoje.";
    checa(form.data, "eData", msgData);
    checa(form.valor, "eValor", !(valor > 0) ? "Informe um valor maior que zero, por exemplo 180,00." : "");
    if (!ok) { primeiro.focus(); return; }

    var partes = data.split("-"), hm = form.hora.value.split(":");
    var prev = new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]), Number(hm[0]), Number(hm[1])).getTime();
    var agora = Date.now();
    var nova = {
      id: estado.proximo++,
      placa: placa, carro: carro, cliente: cliente, servico: servico, mecanico: mec,
      status: "orcamento", previsao: prev, entrada: agora,
      itens: [{ tipo: "mo", desc: "Mão de obra: " + servico, qtd: 1, valor: valor }],
      historico: [{ quando: agora, status: "orcamento", texto: "Carro recebido. OS aberta em Orçamento" }]
    };
    estado.os.push(nova);
    salvar();
    limparFiltros();
    ui.visao = "quadro"; ui.aba = "orcamento"; ui.ultimaNova = nova.id;
    fecharDialogo($("#modalNova"));
    desenhar();
    ui.ultimaNova = null;
    var cartao = $('[data-os="' + nova.id + '"]');
    if (cartao) {
      var rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      cartao.scrollIntoView({ block: "nearest", behavior: rm ? "auto" : "smooth" });
      var bt = cartao.querySelector(".cartao__abrir"); if (bt) bt.focus({ preventScroll: true });
    }
    avisar("OS " + nova.id + " criada em Orçamento.");
  });

  /* ---------- início ---------- */
  MECANICOS.forEach(function (m) {
    $("#fMec").insertAdjacentHTML("beforeend", '<option value="' + m.id + '">' + esc(m.nome) + "</option>");
  });
  for (var h = 8; h <= 18; h++) $("#fHora").insertAdjacentHTML("beforeend", '<option value="' + dois(h) + ':00">' + dois(h) + ":00</option>");
  $("#hoje").textContent = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

  // altura da faixa de exemplo, para o topo do app grudar logo abaixo dela
  function medirFaixa() { document.documentElement.style.setProperty("--faixa-h", $("#faixaDemo").offsetHeight + "px"); }
  medirFaixa();
  if (window.ResizeObserver) new ResizeObserver(medirFaixa).observe($("#faixaDemo"));
  else window.addEventListener("resize", medirFaixa);

  estado = carregar();
  desenhar();
  // atualiza atrasos a cada minuto e o carimbo "Atualizado há" a cada 30 s
  setInterval(function () { if (!pilha.length) desenhar(); else { desenharResumo(); desenharSino(); } }, 60000);
  setInterval(desenharAtualizado, 30000);
})();
