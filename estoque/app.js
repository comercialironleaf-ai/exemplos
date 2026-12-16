/* Controle de Estoque com Aviso · Estrondo Burger (empresa fictícia) · exemplo Ironleaf
   Tudo roda no navegador. Dados de exemplo com semente fixa; nada é enviado. */
(() => {
  "use strict";

  const CHAVE = "ironleaf-estoque-estrondo-v2";

  /* ---------- Dados de exemplo ---------- */
  // "fim" = quanto tem às 19:12 (hora em que o exemplo abre). O início do turno é calculado a partir disso.
  const INGS = [
    { id: "pao", nome: "Pão brioche", curto: "pão", un: "un", cat: "pao", min: 40, ideal: 120, fim: 43, pac: 10, pacNome: "pacote com 10" },
    { id: "carne", nome: "Carne 160 g (porcionada)", curto: "carne 160 g", un: "un", cat: "carne", min: 30, ideal: 100, fim: 62, pac: 10, pacNome: "caixa com 10" },
    { id: "smash", nome: "Carne smash 80 g", curto: "carne smash", un: "un", cat: "carne", min: 24, ideal: 80, fim: 48, pac: 20, pacNome: "caixa com 20" },
    { id: "veggie", nome: "Hambúrguer de grão-de-bico", curto: "hambúrguer de grão", un: "un", cat: "carne", min: 8, ideal: 24, fim: 15, pac: 6, pacNome: "caixa com 6" },
    { id: "cheddar", nome: "Cheddar fatiado", curto: "cheddar", un: "fatia", cat: "queijo", min: 50, ideal: 200, fim: 130, pac: 50, pacNome: "pacote com 50 fatias" },
    { id: "prato", nome: "Queijo prato fatiado", curto: "queijo prato", un: "fatia", cat: "queijo", min: 40, ideal: 160, fim: 96, pac: 50, pacNome: "pacote com 50 fatias" },
    { id: "bacon", nome: "Bacon", curto: "bacon", un: "g", cat: "bacon", min: 1000, ideal: 4000, fim: 2400, pac: 1000, pacNome: "pacote de 1 kg" },
    { id: "alface", nome: "Alface americana", curto: "alface", un: "g", cat: "horta", min: 500, ideal: 2000, fim: 1200, pac: 400, pacNome: "pé de uns 400 g" },
    { id: "tomate", nome: "Tomate", curto: "tomate", un: "g", cat: "horta", min: 1000, ideal: 4000, fim: 2800, pac: 1000, pacNome: "kg" },
    { id: "cebola", nome: "Cebola", curto: "cebola", un: "g", cat: "horta", min: 800, ideal: 3000, fim: 2100, pac: 1000, pacNome: "kg" },
    { id: "batata", nome: "Batata rústica (crua)", curto: "batata", un: "g", cat: "batata", min: 4000, ideal: 15000, fim: 11000, pac: 2500, pacNome: "saco de 2,5 kg" },
    { id: "lata", nome: "Refrigerante lata", curto: "lata", un: "lata", cat: "bebida", min: 24, ideal: 96, fim: 58, pac: 12, pacNome: "fardo com 12" },
    { id: "caixa", nome: "Caixa de lanche", curto: "caixa", un: "un", cat: "embalagem", min: 60, ideal: 250, fim: 140, pac: 50, pacNome: "pacote com 50" }
  ];
  const ING = Object.fromEntries(INGS.map(i => [i.id, i]));

  const CATS = {
    pao: { ico: "c-pao", c: "#9a5800", bg: "#fff0d4" },
    carne: { ico: "c-carne", c: "#86391b", bg: "#fbe8dd" },
    queijo: { ico: "c-queijo", c: "#8a6100", bg: "#fff4cc" },
    bacon: { ico: "c-bacon", c: "#a8180f", bg: "#fde6e3" },
    horta: { ico: "c-horta", c: "#2c7436", bg: "#e6f3e2" },
    batata: { ico: "c-batata", c: "#995600", bg: "#ffefd9" },
    bebida: { ico: "c-bebida", c: "#a8180f", bg: "#fde6e3" },
    embalagem: { ico: "c-embalagem", c: "#5e514a", bg: "#f0ebe5" }
  };

  const CARDAPIO = [
    { id: "classico", nome: "Estrondo Clássico", lanche: true, preco: 34, desc: "Carne 160 g, cheddar, salada", fundo: "#fff0d4", arte: ["base", "carne", "cheddar", "tomate", "alface", "topo"], ficha: { pao: 1, carne: 1, cheddar: 1, alface: 20, tomate: 30, caixa: 1 } },
    { id: "bacon", nome: "Bacon Bomba", lanche: true, preco: 39, desc: "Carne 160 g, cheddar, bacon", fundo: "#fde8e3", arte: ["base", "carne", "cheddar", "bacon", "cebola", "topo"], ficha: { pao: 1, carne: 1, cheddar: 1, bacon: 60, cebola: 30, caixa: 1 } },
    { id: "smash", nome: "Smash Duplo", lanche: true, preco: 36, desc: "Duas smash 80 g, queijo prato", fundo: "#fff0d4", arte: ["base", "smash", "prato", "smash", "prato", "topo"], ficha: { pao: 1, smash: 2, prato: 2, cebola: 20, caixa: 1 } },
    { id: "veggie", nome: "Grão Veggie", lanche: true, preco: 33, desc: "Grão-de-bico, prato, salada", fundo: "#eaf4e3", arte: ["base", "veg", "prato", "tomate", "alface", "topo"], ficha: { pao: 1, veggie: 1, prato: 1, alface: 20, tomate: 30, caixa: 1 } },
    { id: "batata", nome: "Batata rústica", lanche: false, preco: 18, desc: "Porção de 300 g", fundo: "#fff0d4", arte: "batata", ficha: { batata: 300 } },
    { id: "refri", nome: "Refrigerante lata", lanche: false, preco: 7, desc: "Lata de 350 ml", fundo: "#fde8e3", arte: "lata", ficha: { lata: 1 } }
  ];
  const PROD = Object.fromEntries(CARDAPIO.map(p => [p.id, p]));

  const PEDIDOS_SEMENTE = [
    { num: 141, hora: "18:03", origem: "Balcão", itens: { classico: 1, refri: 1 } },
    { num: 142, hora: "18:09", origem: "Site", itens: { bacon: 2, batata: 1, refri: 2 } },
    { num: 143, hora: "18:14", origem: "Balcão", itens: { classico: 2, batata: 1, refri: 2 } },
    { num: 144, hora: "18:22", origem: "WhatsApp", itens: { smash: 1, veggie: 1, refri: 2 } },
    { num: 145, hora: "18:36", origem: "Balcão", itens: { classico: 1, bacon: 1, batata: 1 } },
    { num: 146, hora: "18:41", origem: "Site", itens: { smash: 2, batata: 2, refri: 2 } },
    { num: 147, hora: "18:44", origem: "Balcão", itens: { veggie: 1, refri: 1 } },
    { num: 148, hora: "18:52", origem: "WhatsApp", itens: { classico: 2, bacon: 1, batata: 1, refri: 3 } },
    { num: 149, hora: "19:02", origem: "Balcão", itens: { smash: 1, refri: 1 } },
    { num: 150, hora: "19:08", origem: "Site", itens: { bacon: 1, classico: 1, batata: 1, refri: 2 } }
  ];
  const ENTRADAS_SEMENTE = [
    { hora: "17:40", ing: "batata", qtd: 5000, nota: "Fornecedor entregou 2 sacos" },
    { hora: "17:52", ing: "lata", qtd: 36, nota: "Chegaram 3 fardos" }
  ];
  const INICIO_TURNO = "17:30";
  const HORA_ABRE = "19:12";
  const PASSOS = [4, 6, 3, 7, 5, 2, 8, 4, 6, 3];
  const PEDIDO_TESTE = { classico: 2, bacon: 1, smash: 1, batata: 2, refri: 3 };
  const DONO = "Rafael M.";
  const MAX_ITEM = 20;
  const RANK = { ok: 0, perto: 1, abaixo: 2 };
  const ROTULO = { ok: "OK", perto: "Perto do mínimo", abaixo: "Abaixo do mínimo" };

  /* ---------- Utilidades ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const hm = s => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
  const hora = m => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
  const brl = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const num = v => v.toLocaleString("pt-BR");
  const pad = n => String(n).padStart(4, "0");
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const semAcento = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const ico = (id, cls = "") => `<svg class="ico ${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
  const plural = (n, um, varios) => `${num(n)} ${n === 1 ? um : varios}`;

  function partes(ing, v) {
    if (ing.un === "g") {
      if (Math.abs(v) >= 1000) return [(v / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 2 }), "kg"];
      return [num(v), "g"];
    }
    if (ing.un === "fatia") return [num(v), Math.abs(v) === 1 ? "fatia" : "fatias"];
    if (ing.un === "lata") return [num(v), Math.abs(v) === 1 ? "lata" : "latas"];
    return [num(v), "un"];
  }
  const fq = (ing, v) => partes(ing, v).join(" ");
  const unCampo = ing => ({ g: "(em gramas)", fatia: "(em fatias)", lata: "(em latas)", un: "(em unidades)" }[ing.un]);

  function sitDe(qtd, min) {
    if (qtd < min) return "abaixo";
    if (qtd < min * 1.25) return "perto";
    return "ok";
  }
  const sit = id => sitDe(st.estoque[id], st.minimos[id]);

  function baixasDe(itens) {
    const b = {};
    for (const [pid, q] of Object.entries(itens)) {
      if (!q) continue;
      for (const [ing, por] of Object.entries(PROD[pid].ficha)) b[ing] = (b[ing] || 0) + por * q;
    }
    return b;
  }
  const totalDe = itens => Object.entries(itens).reduce((a, [pid, q]) => a + PROD[pid].preco * q, 0);
  const lanchesDe = itens => Object.entries(itens).reduce((a, [pid, q]) => a + (PROD[pid].lanche ? q : 0), 0);
  const itensTexto = itens => Object.entries(itens).filter(([, q]) => q).map(([pid, q]) => `${q}× ${PROD[pid].nome}`).join(", ");

  /* ---------- Estado ---------- */
  let st;
  let carrinho = {};
  const ui = { filtro: "todos", busca: "", ordem: "situacao", incluirPerto: false, canal: "whats", donoSeq: null, flash: null, abaDir: "estoque", abaMovel: "pedido", movIng: null };

  function gerarAvisos(s, antes, origem) {
    const novos = [];
    for (const i of INGS) {
      const a = sitDe(antes.e[i.id], antes.m[i.id]);
      const d = sitDe(s.estoque[i.id], s.minimos[i.id]);
      if (RANK[d] > RANK[a]) {
        s.seq += 1;
        const av = { seq: s.seq, ing: i.id, qtd: s.estoque[i.id], min: s.minimos[i.id], nivel: d, hora: s.relogio, origem, lido: false };
        s.alertas.push(av);
        s.hist.push({ tipo: "aviso", hora: s.relogio, seq: av.seq });
        novos.push(av);
      }
    }
    return novos;
  }
  const foto = s => ({ e: { ...s.estoque }, m: { ...s.minimos } });

  function semente() {
    const s = { estoque: {}, minimos: {}, hist: [], alertas: [], prox: 141, relogio: hm(INICIO_TURNO), passo: 0, seq: 0 };
    const tudo = {};
    PEDIDOS_SEMENTE.forEach(p => { for (const [k, q] of Object.entries(p.itens)) tudo[k] = (tudo[k] || 0) + q; });
    const cons = baixasDe(tudo);
    INGS.forEach(i => {
      s.minimos[i.id] = i.min;
      const entrou = ENTRADAS_SEMENTE.filter(e => e.ing === i.id).reduce((a, e) => a + e.qtd, 0);
      s.estoque[i.id] = i.fim + (cons[i.id] || 0) - entrou;
    });
    const evs = [
      ...ENTRADAS_SEMENTE.map(e => ({ h: hm(e.hora), e })),
      ...PEDIDOS_SEMENTE.map(p => ({ h: hm(p.hora), p }))
    ].sort((a, b) => a.h - b.h);
    for (const ev of evs) {
      s.relogio = ev.h;
      if (ev.e) {
        s.estoque[ev.e.ing] += ev.e.qtd;
        s.hist.push({ tipo: "entrada", hora: ev.h, ing: ev.e.ing, qtd: ev.e.qtd, nota: ev.e.nota, depois: s.estoque[ev.e.ing] });
      } else {
        const antes = foto(s);
        const b = baixasDe(ev.p.itens);
        for (const k in b) s.estoque[k] -= b[k];
        s.hist.push({ tipo: "pedido", hora: ev.h, num: ev.p.num, origem: ev.p.origem, itens: ev.p.itens, total: totalDe(ev.p.itens), baixas: b });
        s.prox = ev.p.num + 1;
        gerarAvisos(s, antes, `pedido #${pad(ev.p.num)}`);
      }
    }
    s.relogio = hm(HORA_ABRE);
    return s;
  }

  function carregar() {
    try {
      const raw = localStorage.getItem(CHAVE);
      if (!raw) return semente();
      const s = JSON.parse(raw);
      const ok = s && typeof s === "object" && s.estoque && s.minimos &&
        INGS.every(i => Number.isFinite(s.estoque[i.id]) && Number.isFinite(s.minimos[i.id])) &&
        Array.isArray(s.hist) && Array.isArray(s.alertas) &&
        Number.isFinite(s.prox) && Number.isFinite(s.relogio) && Number.isFinite(s.seq);
      return ok ? s : semente();
    } catch (e) { return semente(); }
  }
  function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(st)); } catch (e) { /* sem armazenamento: segue só na memória */ } }
  function avancar() { st.relogio += PASSOS[(st.passo || 0) % PASSOS.length]; st.passo = (st.passo || 0) + 1; }

  /* ---------- Ilustrações do cardápio (SVG feito no código) ---------- */
  function ilustra(p) {
    const sombra = `<ellipse cx="60" cy="73" rx="38" ry="3.5" fill="rgba(60,30,10,.12)"/>`;
    if (p.arte === "batata") {
      const palitos = [[40, 22, -8], [47, 16, -3], [54, 12, 0], [61, 15, 4], [68, 13, 2], [75, 19, 8], [51, 20, -5], [64, 21, 6]]
        .map(([x, y, r]) => `<rect x="${x}" y="${y}" width="6" height="30" rx="2" fill="${r % 2 ? "#ffcf4a" : "#f6b92b"}" transform="rotate(${r} ${x + 3} ${y + 15})"/>`).join("");
      return `<svg viewBox="0 0 120 80" aria-hidden="true">${sombra}${palitos}<path d="M36 36h48l-6 36H42z" fill="#e8261c"/><path d="M36 36h48l-1 6H37z" fill="#b3140c"/><text x="60" y="62" text-anchor="middle" font-family="Bowlby One, Impact, sans-serif" font-size="12" fill="#fff4df">E!</text></svg>`;
    }
    if (p.arte === "lata") {
      return `<svg viewBox="0 0 120 80" aria-hidden="true">${sombra}<rect x="45" y="12" width="30" height="60" rx="6" fill="#e8261c"/><rect x="48" y="9" width="24" height="5" rx="2.5" fill="#cfc6bd"/><rect x="45" y="34" width="30" height="16" fill="#fff4df"/><text x="60" y="46.5" text-anchor="middle" font-family="Bowlby One, Impact, sans-serif" font-size="10" fill="#e8261c">E!</text><rect x="50" y="16" width="4" height="50" rx="2" fill="rgba(255,255,255,.25)"/></svg>`;
    }
    let y = 70;
    const ps = [];
    const onda = (x0, n, w, a) => { let d = ""; for (let k = 0; k < n; k++) d += ` q${w / 2} ${-a} ${w} 0`; return d; };
    for (const c of p.arte) {
      if (c === "base") { ps.push(`<rect x="26" y="${y - 10}" width="68" height="10" rx="5" fill="#e39a35"/>`); y -= 11; }
      else if (c === "carne") { ps.push(`<rect x="22" y="${y - 10}" width="76" height="10" rx="5" fill="#6b3a22"/><path d="M30 ${y - 6}h60" stroke="#82492c" stroke-width="1.5" stroke-linecap="round"/>`); y -= 10; }
      else if (c === "smash") { ps.push(`<rect x="21" y="${y - 7}" width="78" height="7" rx="3.5" fill="#5e321d"/>`); y -= 7; }
      else if (c === "veg") { ps.push(`<rect x="23" y="${y - 10}" width="74" height="10" rx="5" fill="#b5682e"/><circle cx="40" cy="${y - 5}" r="1.3" fill="#e0a060"/><circle cx="58" cy="${y - 6}" r="1.3" fill="#e0a060"/><circle cx="77" cy="${y - 4}" r="1.3" fill="#e0a060"/>`); y -= 10; }
      else if (c === "cheddar" || c === "prato") {
        const cor = c === "cheddar" ? "#ffc21a" : "#f5d46e";
        ps.push(`<path d="M22 ${y - 4}h76v4h-14l-6 6-6-6H44l-5 5-5-5H22z" fill="${cor}"/>`); y -= 4;
      }
      else if (c === "tomate") { ps.push(`<rect x="28" y="${y - 5}" width="64" height="5" rx="2.5" fill="#e8402f"/>`); y -= 5; }
      else if (c === "alface") { ps.push(`<path d="M20 ${y}${onda(20, 8, 10, 8)}z" fill="#6cbf4a"/>`); y -= 5; }
      else if (c === "bacon") { ps.push(`<path d="M24 ${y - 3}${onda(24, 6, 12, 6)}" stroke="#b8362a" stroke-width="4" fill="none" stroke-linecap="round"/>`); y -= 6; }
      else if (c === "cebola") { ps.push(`<ellipse cx="46" cy="${y - 2}" rx="10" ry="2.2" fill="none" stroke="#c48ad0" stroke-width="2"/><ellipse cx="74" cy="${y - 2}" rx="9" ry="2" fill="none" stroke="#c48ad0" stroke-width="2"/>`); y -= 4; }
      else if (c === "topo") {
        ps.push(`<path d="M24 ${y} C24 ${y - 27} 96 ${y - 27} 96 ${y} Z" fill="#f0a93c"/><path d="M34 ${y - 13} C44 ${y - 20} 60 ${y - 21} 70 ${y - 19}" stroke="rgba(255,255,255,.35)" stroke-width="3" fill="none" stroke-linecap="round"/>` +
          [[46, 12], [58, 16], [70, 13], [62, 8], [80, 8], [40, 6]].map(([x, d]) => `<ellipse cx="${x}" cy="${y - d}" rx="2" ry="1.2" fill="#fff4df"/>`).join(""));
        y -= 20;
      }
    }
    return `<svg viewBox="0 0 120 80" aria-hidden="true">${sombra}${ps.join("")}</svg>`;
  }

  /* ---------- Toasts ---------- */
  function toast({ tipo = "ok", titulo, texto = "", acao = null, tempo = 6000 }) {
    const caixa = $("#toasts");
    while (caixa.children.length >= 3) caixa.firstElementChild.remove();
    const t = document.createElement("div");
    t.className = "toast";
    const tom = tipo === "abaixo" ? "tom-verm" : tipo === "perto" ? "tom-most" : "tom-verde";
    const icone = tipo === "ok" ? "i-check" : "i-alerta";
    t.innerHTML = `<span class="toast__ico ${tom}">${ico(icone, "ico--18")}</span><div class="toast__txt"><b>${titulo}</b>${texto ? `<small>${texto}</small>` : ""}${acao ? `<button type="button" class="btn-link">${acao.rotulo}</button>` : ""}</div><button type="button" class="btn-ico toast__x" aria-label="Fechar aviso">${ico("i-x", "ico--16")}</button>`;
    caixa.appendChild(t);
    let restante = tempo, inicio = Date.now(), timer = null;
    const fechar = () => { clearTimeout(timer); t.classList.add("sai"); setTimeout(() => t.remove(), 200); };
    const rodar = () => { inicio = Date.now(); timer = setTimeout(fechar, restante); };
    const pausar = () => { clearTimeout(timer); restante = Math.max(1500, restante - (Date.now() - inicio)); };
    t.addEventListener("mouseenter", pausar); t.addEventListener("mouseleave", rodar);
    t.addEventListener("focusin", pausar); t.addEventListener("focusout", rodar);
    $(".toast__x", t).addEventListener("click", fechar);
    if (acao) $(".toast__txt .btn-link", t).addEventListener("click", () => { fechar(); acao.fn(); });
    rodar();
  }
  function avisarNovos(novos, origem) {
    novos.forEach((av, k) => {
      const i = ING[av.ing];
      setTimeout(() => toast({
        tipo: av.nivel,
        titulo: `${i.nome} ${av.nivel === "abaixo" ? "abaixo do mínimo" : "perto do mínimo"}: ${partes(i, av.qtd)[0]} de ${fq(i, av.min)}`,
        texto: `Baixou com o ${origem}. ${av.nivel === "abaixo" ? "Já entrou na lista de compras." : "Fique de olho."}`,
        acao: { rotulo: "Ver o aviso do dono", fn: () => abrirDono(av.seq) },
        tempo: 9000
      }), 250 + k * 350);
    });
    if (novos.length) {
      const b = $("#btnSino");
      b.classList.remove("balanca"); void b.offsetWidth; b.classList.add("balanca");
    }
  }

  /* ---------- Pedido ---------- */
  function montarCardapio() {
    $("#cardapio").innerHTML = CARDAPIO.map(p => `
      <li class="prod" data-id="${p.id}">
        <div class="prod__img" style="--fundo-prod:${p.fundo}">${ilustra(p)}</div>
        <div class="prod__info">
          <h3 class="prod__nome">${p.nome}</h3>
          <p class="prod__desc">${p.desc}</p>
        </div>
        <div class="prod__rodape">
          <span class="prod__preco">R$ ${p.preco}</span>
          <div class="stepper" role="group" aria-label="Quantidade de ${p.nome}">
            <button type="button" data-passo="-1" aria-label="Tirar um ${p.nome}">${ico("i-menos", "ico--16")}</button>
            <output>0</output>
            <button type="button" data-passo="1" aria-label="Adicionar um ${p.nome}">${ico("i-mais", "ico--16")}</button>
          </div>
        </div>
      </li>`).join("");
  }

  function renderPedido() {
    CARDAPIO.forEach(p => {
      const li = $(`.prod[data-id="${p.id}"]`);
      const q = carrinho[p.id] || 0;
      li.classList.toggle("prod--sel", q > 0);
      $("output", li).textContent = q;
      $('[data-passo="-1"]', li).disabled = q === 0;
      $('[data-passo="1"]', li).disabled = q >= MAX_ITEM;
    });
    const n = Object.values(carrinho).reduce((a, b) => a + b, 0);
    $("#qtdItens").textContent = n === 0 ? "Nenhum item" : n === 1 ? "1 item no pedido" : `${n} itens no pedido`;
    $("#totalPedido").textContent = brl(totalDe(carrinho));
    $("#btnLimpar").disabled = n === 0;

    const b = baixasDe(carrinho);
    const ids = Object.keys(b);
    const prev = $("#baixaPrevia");
    if (!ids.length) {
      prev.innerHTML = `<p class="previa__vazio">${ico("i-estoque", "ico--18")}Escolha os itens para ver o que baixa do estoque.</p>`;
      return;
    }
    let cruza = false, falta = false;
    const chips = ids.map(id => {
      const ing = ING[id];
      const fica = st.estoque[id] - b[id];
      let cls = "";
      if (fica < 0) { cls = "falta"; falta = true; }
      else if (RANK[sitDe(fica, st.minimos[id])] > RANK[sit(id)]) { cls = "cruza"; cruza = true; }
      return `<li class="chip ${cls}">${ing.curto} <b>−${fq(ing, b[id])}</b></li>`;
    }).join("");
    const nota = [];
    if (cruza) nota.push(`<span><i class="ponto ponto--perto" aria-hidden="true"></i>Vai chegar no mínimo e gerar aviso</span>`);
    if (falta) nota.push(`<span><i class="ponto ponto--abaixo" aria-hidden="true"></i>Não tem o suficiente no estoque</span>`);
    prev.innerHTML = `<p class="previa__tit">Vai baixar do estoque</p><ul class="chips">${chips}</ul>${nota.length ? `<p class="previa__nota">${nota.join("")}</p>` : ""}`;
  }

  function limparMensagens() { $("#erroPedido").hidden = true; $("#sucessoPedido").hidden = true; }
  function mostrarErro(txt) {
    const e = $("#erroPedido");
    e.innerHTML = `${ico("i-alerta", "ico--18")}<span>${txt}</span>`;
    e.hidden = false;
    $("#sucessoPedido").hidden = true;
  }

  function registrar(ev) {
    ev.preventDefault();
    const itens = Object.fromEntries(Object.entries(carrinho).filter(([, q]) => q > 0));
    if (!Object.keys(itens).length) { mostrarErro("Escolha pelo menos um item do cardápio para registrar o pedido."); return; }
    const b = baixasDe(itens);
    const faltas = Object.keys(b).filter(id => st.estoque[id] < b[id]);
    if (faltas.length) {
      mostrarErro(`Não dá para registrar: falta ${faltas.map(id => `${ING[id].curto} (tem ${fq(ING[id], st.estoque[id])}, precisa ${fq(ING[id], b[id])})`).join(", ")}. Dê entrada da mercadoria ou mude o pedido.`);
      return;
    }
    avancar();
    const antes = foto(st);
    const origem = ($('[name="origem"]:checked') || {}).value || "Balcão";
    for (const k in b) st.estoque[k] -= b[k];
    const numero = st.prox++;
    st.hist.push({ tipo: "pedido", hora: st.relogio, num: numero, origem, itens, total: totalDe(itens), baixas: b });
    const novos = gerarAvisos(st, antes, `pedido #${pad(numero)}`);
    marcarFlash(Object.fromEntries(Object.entries(b).map(([k, v]) => [k, -v])), antes);
    salvar();
    carrinho = {};
    $("#erroPedido").hidden = true;
    const s = $("#sucessoPedido");
    const nIng = Object.keys(b).length;
    s.innerHTML = `${ico("i-check", "ico--18")}<span>Pedido <b>#${pad(numero)}</b> registrado às ${hora(st.relogio)}. Baixou ${nIng} ${nIng === 1 ? "ingrediente" : "ingredientes"} do estoque.<button type="button" class="btn-link" data-ir="estoque">Ver no estoque</button></span>`;
    s.hidden = false;
    renderTudo();
    avisarNovos(novos, `pedido #${pad(numero)}`);
  }

  /* ---------- Estoque ---------- */
  function marcarFlash(deltas, antes) {
    ui.flash = { d: deltas, de: Object.fromEntries(Object.keys(deltas).map(k => [k, Math.min(1, antes.e[k] / ING[k].ideal)])), ate: Date.now() + 20000, visto: false };
  }
  const flashAtivo = () => (ui.flash && Date.now() < ui.flash.ate ? ui.flash : null);

  function ordenados() {
    const l = INGS.slice();
    if (ui.ordem === "nome") l.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
    else if (ui.ordem === "nivel") l.sort((a, b) => st.estoque[a.id] / a.ideal - st.estoque[b.id] / b.ideal);
    else l.sort((a, b) => RANK[sit(b.id)] - RANK[sit(a.id)] || st.estoque[a.id] / st.minimos[a.id] - st.estoque[b.id] / st.minimos[b.id]);
    return l;
  }

  function renderFiltros() {
    const cont = { todos: INGS.length, abaixo: 0, perto: 0, ok: 0 };
    INGS.forEach(i => { cont[sit(i.id)]++; });
    $("#filtros").innerHTML = [["todos", "Todos"], ["abaixo", "Abaixo"], ["perto", "Perto"], ["ok", "OK"]].map(([k, r]) =>
      `<button type="button" class="filtro" data-filtro="${k}" aria-pressed="${ui.filtro === k}">${k !== "todos" ? `<span class="ponto ponto--${k}" aria-hidden="true"></span>` : ""}${r}<span class="filtro__n">${cont[k]}</span></button>`).join("");
  }

  function renderEstoque() {
    renderFiltros();
    const termo = semAcento(ui.busca.trim());
    const lista = ordenados().filter(i => (ui.filtro === "todos" || sit(i.id) === ui.filtro) && (!termo || semAcento(i.nome).includes(termo) || semAcento(i.curto).includes(termo)));
    const fl = flashAtivo();
    const visivel = !$("#p-estoque").hidden;
    const animar = fl && !fl.visto && visivel;
    $("#corpoEstoque").innerHTML = lista.map(i => {
      const q = st.estoque[i.id], m = st.minimos[i.id], s = sit(i.id);
      const [qn, qu] = partes(i, q), [mn, mu] = partes(i, m);
      const pct = Math.min(1, q / i.ideal), pm = Math.min(1, m / i.ideal);
      const c = CATS[i.cat];
      const d = fl && fl.d[i.id];
      const de = animar && d ? fl.de[i.id] : null;
      return `<tr class="linha sit-${s}${animar && d ? " mudou" : ""}" data-ing="${i.id}">
        <td class="c-item"><div class="item"><span class="ing-ico" style="--c:${c.c};--bg:${c.bg}">${ico(c.ico)}</span><span class="item__txt"><b>${i.nome}</b><small>ideal ${fq(i, i.ideal)}</small></span></div></td>
        <td class="num-col c-atual" data-l="Atual">${d ? `<span class="delta${d > 0 ? " delta--mais" : ""}">${d > 0 ? "+" : "−"}${fq(i, Math.abs(d))}</span>` : ""}<b>${qn}</b> <small>${qu}</small></td>
        <td class="num-col c-min" data-l="Mínimo">${mn} <small>${mu}</small></td>
        <td class="c-nivel"><div class="nivel" title="${fq(i, q)} de ${fq(i, i.ideal)} (ideal). Mínimo: ${fq(i, m)}"><span class="nivel__barra"><span class="nivel__fill" style="transform:scaleX(${(de ?? pct).toFixed(3)})"${de != null ? ` data-para="${pct.toFixed(3)}"` : ""}></span><span class="nivel__min" style="left:${(pm * 100).toFixed(1)}%"></span></span><span class="nivel__pct">${Math.round(pct * 100)}%</span></div></td>
        <td class="c-sit"><span class="pill pill--${s}"><span class="ponto" aria-hidden="true"></span>${ROTULO[s]}</span></td>
        <td class="c-acoes"><div class="acoes"><button type="button" class="btn-acao" data-mov="${i.id}" data-tipo="entrada" aria-label="Entrada de ${i.nome}">${ico("i-mais", "ico--16")}<span>Entrada</span></button><button type="button" class="btn-acao" data-mov="${i.id}" data-tipo="ajuste" aria-label="Ajustar ${i.nome}">${ico("i-ajuste", "ico--16")}<span>Ajustar</span></button></div></td>
      </tr>`;
    }).join("");
    if (animar) {
      fl.visto = true;
      const barras = $$("#corpoEstoque .nivel__fill[data-para]");
      if (barras.length) requestAnimationFrame(() => requestAnimationFrame(() => barras.forEach(b => { b.style.transform = `scaleX(${b.dataset.para})`; })));
    }
    const vazio = $("#vazioBusca");
    $("#tabelaEstoque").hidden = !lista.length;
    if (!lista.length) {
      const msg = termo ? `Nenhum item com “${esc(ui.busca.trim())}”${ui.filtro !== "todos" ? " neste filtro" : ""}.` : `Nenhum item ${ui.filtro === "ok" ? "OK" : ui.filtro === "perto" ? "perto do mínimo" : "abaixo do mínimo"} agora.`;
      const bom = !termo && ui.filtro !== "ok";
      vazio.innerHTML = `<span class="vazio__ico${bom ? " vazio__ico--ok" : ""}">${ico(bom ? "i-check" : "i-busca")}</span><b>${bom ? "Tudo certo por aqui" : "Nada encontrado"}</b><p>${msg}</p><button type="button" class="btn btn--sec" data-limpar-filtro>Mostrar todos os itens</button>`;
      vazio.hidden = false;
    } else vazio.hidden = true;
  }

  /* ---------- Números do topo ---------- */
  function pedidosDoDia() { return st.hist.filter(e => e.tipo === "pedido"); }
  function spark(valores) {
    const w = 96, h = 30, max = Math.max(1, ...valores), passo = w / Math.max(1, valores.length - 1);
    const pts = valores.map((v, k) => [k * passo, h - 3 - (v / max) * (h - 8)]);
    const linha = pts.map(([x, y], k) => `${k ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
    const [ux, uy] = pts[pts.length - 1];
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${linha} L${w} ${h} L0 ${h}Z" fill="rgba(200,35,26,.08)"/><path d="${linha}" fill="none" stroke="#c8231a" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/><circle cx="${ux}" cy="${uy}" r="2.5" fill="#c8231a"/></svg>`;
  }
  function renderKpis() {
    const abaixo = INGS.filter(i => sit(i.id) === "abaixo");
    const perto = INGS.filter(i => sit(i.id) === "perto");
    const nomes = l => l.map(i => i.nome).join(", ");

    $("#kpiAbaixo").innerHTML = abaixo.length
      ? `<div class="kpi__topo"><span class="kpi__rot">Abaixo do mínimo</span><span class="kpi__ico tom-verm">${ico("i-alerta", "ico--18")}</span></div><p class="kpi__num kpi__num--abaixo">${abaixo.length}<small>${abaixo.length === 1 ? "item" : "itens"}</small></p><div class="kpi__pe"><span class="kpi__sub" title="${nomes(abaixo)}">${nomes(abaixo)}</span></div>`
      : `<div class="kpi__topo"><span class="kpi__rot">Abaixo do mínimo</span><span class="kpi__ico tom-verde">${ico("i-check", "ico--18")}</span></div><p class="kpi__ok">${ico("i-check")}Tudo em ordem</p><div class="kpi__pe"><span class="kpi__sub">Nada para comprar agora</span></div>`;

    $("#kpiPerto").innerHTML = perto.length
      ? `<div class="kpi__topo"><span class="kpi__rot">Perto do mínimo</span><span class="kpi__ico tom-most">${ico("i-sino", "ico--18")}</span></div><p class="kpi__num kpi__num--perto">${perto.length}<small>${perto.length === 1 ? "item" : "itens"}</small></p><div class="kpi__pe"><span class="kpi__sub" title="${nomes(perto)}">${nomes(perto)}</span></div>`
      : `<div class="kpi__topo"><span class="kpi__rot">Perto do mínimo</span><span class="kpi__ico tom-verde">${ico("i-check", "ico--18")}</span></div><p class="kpi__ok">${ico("i-check")}Nenhum</p><div class="kpi__pe"><span class="kpi__sub">Todos com folga</span></div>`;

    const peds = pedidosDoDia();
    const ini = hm("18:00"), passo = 15;
    const nb = Math.max(2, Math.ceil((st.relogio - ini + 1) / passo));
    const baldes = Array(nb).fill(0);
    peds.forEach(p => { const k = Math.floor((p.hora - ini) / passo); if (k >= 0 && k < nb) baldes[k]++; });
    const ult30 = peds.filter(p => p.hora > st.relogio - 30).length;
    $("#kpiPedidos").innerHTML = `<div class="kpi__topo"><span class="kpi__rot">Pedidos hoje</span><span class="kpi__ico tom-neutro">${ico("i-pedido", "ico--18")}</span></div><p class="kpi__num">${peds.length}</p><div class="kpi__pe"><span class="kpi__chip" title="Pedidos nos últimos 30 minutos">+${ult30} em 30 min</span>${spark(baldes)}</div>`;

    const vendidos = {};
    peds.forEach(p => { for (const [k, q] of Object.entries(p.itens)) vendidos[k] = (vendidos[k] || 0) + q; });
    const lanches = CARDAPIO.filter(p => p.lanche).reduce((a, p) => a + (vendidos[p.id] || 0), 0);
    const fat = peds.reduce((a, p) => a + p.total, 0);
    $("#kpiLanches").innerHTML = `<div class="kpi__topo"><span class="kpi__rot">Lanches vendidos</span><span class="kpi__ico tom-most">${ico("i-lanche", "ico--18")}</span></div><p class="kpi__num">${lanches}</p><div class="kpi__pe"><span class="kpi__sub">${plural(vendidos.batata || 0, "batata", "batatas")} · ${plural(vendidos.refri || 0, "lata", "latas")} · ${brl(fat)}</span></div>`;
  }

  /* ---------- Compras ---------- */
  function itensCompra() {
    return ordenados().filter(i => { const s = sit(i.id); return s === "abaixo" || (ui.incluirPerto && s === "perto"); })
      .map(i => {
        const falta = Math.max(0, i.ideal - st.estoque[i.id]);
        const pacs = Math.max(1, Math.ceil(falta / i.pac));
        return { i, pacs, total: pacs * i.pac, s: sit(i.id) };
      });
  }
  const linhaCompra = c => `${c.i.nome}: ${c.pacs} × ${c.i.pacNome} (${fq(c.i, c.total)})`;
  function textoCompras(lista) {
    if (!lista.length) return "Nada para comprar agora.";
    return `Lista de compras · Estrondo Burger\nSábado, ${hora(st.relogio)}\n\n${lista.map(c => "- " + linhaCompra(c)).join("\n")}`;
  }
  function renderCompras() {
    const lista = itensCompra();
    const n = INGS.filter(i => sit(i.id) === "abaixo").length;
    const badge = $("#abaComprasN");
    badge.textContent = n; badge.hidden = n === 0;
    $("#incluirPerto").checked = ui.incluirPerto;
    $("#btnCopiar").disabled = !lista.length;
    $("#listaCompras").innerHTML = lista.length
      ? `<ul class="compras">${lista.map(c => {
        const cat = CATS[c.i.cat];
        return `<li class="compra"><span class="ing-ico" style="--c:${cat.c};--bg:${cat.bg}">${ico(cat.ico)}</span><span class="compra__txt"><b>${c.i.nome} <span class="pill pill--mini pill--${c.s}"><span class="ponto" aria-hidden="true"></span>${ROTULO[c.s]}</span></b><small>Tem ${fq(c.i, st.estoque[c.i.id])} · mínimo ${fq(c.i, st.minimos[c.i.id])} · ideal ${fq(c.i, c.i.ideal)}</small></span><span class="compra__qtd"><b>${c.pacs} × ${c.i.pacNome}</b><small>${fq(c.i, c.total)}</small></span></li>`;
      }).join("")}</ul>`
      : `<div class="vazio compras"><span class="vazio__ico vazio__ico--ok">${ico("i-check")}</span><b>Nada para comprar agora</b><p>Nenhum item está abaixo do mínimo. Quando algo cair, ele aparece aqui sozinho, já com a quantidade sugerida.</p></div>`;
    $("#textoLista").textContent = textoCompras(lista);
  }
  async function copiarLista() {
    const txt = textoCompras(itensCompra());
    let ok = false;
    try { await navigator.clipboard.writeText(txt); ok = true; } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = txt; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand("copy"); } catch (e2) { ok = false; }
      ta.remove();
    }
    if (ok) toast({ titulo: "Lista copiada", texto: "Cole no WhatsApp do fornecedor ou onde preferir." });
    else { $(".texto-lista").open = true; toast({ tipo: "perto", titulo: "Não deu para copiar sozinho", texto: "O texto está aberto logo abaixo da lista para você copiar." }); }
  }

  /* ---------- Histórico ---------- */
  function renderHistorico() {
    const peds = pedidosDoDia();
    const lanches = peds.reduce((a, p) => a + lanchesDe(p.itens), 0);
    const fat = peds.reduce((a, p) => a + p.total, 0);
    const ents = st.hist.filter(e => e.tipo === "entrada").length;
    const avs = st.hist.filter(e => e.tipo === "aviso").length;
    $("#resumoDia").innerHTML = `Desde ${INICIO_TURNO}: <b>${plural(peds.length, "pedido", "pedidos")}</b>, ${plural(lanches, "lanche", "lanches")}, ${brl(fat)} em vendas, ${plural(ents, "entrada", "entradas")} de mercadoria e ${plural(avs, "aviso", "avisos")}.`;
    $("#historico").innerHTML = st.hist.slice().reverse().map(e => {
      let icone, tom, tit, sub = "", extra = "";
      if (e.tipo === "pedido") {
        icone = "i-pedido"; tom = "tom-neutro";
        tit = `Pedido #${pad(e.num)} · ${esc(e.origem)}`;
        sub = `${itensTexto(e.itens)} · ${brl(e.total)}`;
        extra = `<details class="ev__baixas"><summary>${ico("i-seta", "ico--16")}O que baixou do estoque</summary><ul class="chips">${Object.entries(e.baixas).map(([k, v]) => `<li class="chip">${ING[k].curto} <b>−${fq(ING[k], v)}</b></li>`).join("")}</ul></details>`;
      } else if (e.tipo === "entrada") {
        const i = ING[e.ing];
        icone = "i-mais"; tom = "tom-verde";
        tit = `Entrada: ${i.nome} +${fq(i, e.qtd)}`;
        sub = `${e.nota ? esc(e.nota) + " · " : ""}ficou com ${fq(i, e.depois)}`;
      } else if (e.tipo === "ajuste") {
        const i = ING[e.ing];
        icone = "i-ajuste"; tom = "tom-neutro";
        tit = e.de !== e.para ? `Ajuste: ${i.nome} de ${fq(i, e.de)} para ${fq(i, e.para)}` : `Ajuste: mínimo de ${i.nome}`;
        sub = esc(e.motivo) + (e.minDe !== e.minPara ? ` · mínimo ${fq(i, e.minDe)} → ${fq(i, e.minPara)}` : "");
      } else if (e.tipo === "aviso") {
        const av = st.alertas.find(a => a.seq === e.seq);
        if (!av) return "";
        const i = ING[av.ing];
        icone = "i-alerta"; tom = av.nivel === "abaixo" ? "tom-verm" : "tom-most";
        tit = `Aviso: ${i.nome} ${av.nivel === "abaixo" ? "abaixo do mínimo" : "perto do mínimo"} (${partes(i, av.qtd)[0]} de ${fq(i, av.min)})`;
        sub = `Gerado pelo ${esc(av.origem)}. `;
        extra = `<button type="button" class="btn-link" data-dono="${av.seq}">Ver a mensagem para o dono</button>`;
      } else return "";
      return `<li class="ev"><span class="ev__hora">${hora(e.hora)}</span><span class="ev__ico ${tom}">${ico(icone, "ico--18")}</span><div class="ev__corpo"><p class="ev__tit">${tit}</p>${sub ? `<p class="ev__sub">${sub}</p>` : ""}${extra}</div></li>`;
    }).join("");
  }

  /* ---------- Fichas ---------- */
  function renderFichas() {
    $("#fichas").innerHTML = CARDAPIO.map(p => `<article class="ficha"><div class="ficha__cab"><span class="ficha__img" style="--fundo-prod:${p.fundo}">${ilustra(p)}</span><div><h3>${p.nome}</h3><p>${brl(p.preco)}</p></div></div><ul>${Object.entries(p.ficha).map(([k, v]) => `<li><span>${ING[k].nome}</span><span>${fq(ING[k], v)}</span></li>`).join("")}</ul></article>`).join("");
  }

  /* ---------- Sino e topo ---------- */
  function renderSino() {
    const nao = st.alertas.filter(a => !a.lido).length;
    const c = $("#sinoConta");
    c.textContent = nao; c.hidden = nao === 0;
    $("#btnSino").setAttribute("aria-label", nao ? `Avisos: ${nao} ${nao === 1 ? "novo" : "novos"}` : "Avisos: nenhum novo");
    const lista = st.alertas.slice().reverse();
    $("#listaAvisos").innerHTML = lista.length ? lista.map(a => {
      const i = ING[a.ing];
      return `<li class="aviso${a.lido ? "" : " aviso--novo"}"><span class="aviso__ico ${a.nivel === "abaixo" ? "tom-verm" : "tom-most"}">${ico("i-alerta", "ico--18")}</span><div><p class="aviso__txt">${i.nome} ${a.nivel === "abaixo" ? "abaixo do mínimo" : "perto do mínimo"}: ${partes(i, a.qtd)[0]} de ${fq(i, a.min)}</p><p class="aviso__meta"><span>${hora(a.hora)} · ${esc(a.origem)}</span><button type="button" class="btn-link" data-dono="${a.seq}">Ver mensagem do dono</button></p></div></li>`;
    }).join("") : `<li class="vazio sino-vazio"><span class="vazio__ico vazio__ico--ok">${ico("i-check")}</span><b>Nenhum aviso</b><p>Quando um item chegar no mínimo, o aviso aparece aqui.</p></li>`;
  }
  function renderTopo() {
    $("#relogio").textContent = `Sábado, ${hora(st.relogio)}`;
    $("#relogio").title = "Hora simulada do exemplo";
    const ult = st.hist.reduce((a, e) => Math.max(a, e.hora), 0);
    const dif = st.relogio - ult;
    $("#atualizado").textContent = dif <= 0 ? "Atualizado agora" : `Atualizado há ${dif} min`;
  }

  function renderTudo() {
    renderTopo(); renderPedido(); renderKpis(); renderEstoque(); renderCompras(); renderHistorico(); renderSino();
  }

  /* ---------- Abas (lado direito no computador, barra de baixo no celular) ---------- */
  const mqDesk = window.matchMedia("(min-width: 960px)");
  const DIR = ["estoque", "compras", "historico", "fichas"];
  function aplicarAbas() {
    const desk = mqDesk.matches;
    const atual = desk ? ui.abaDir : ui.abaMovel;
    $("#app").dataset.aba = atual;
    $$(".aba").forEach(b => {
      const sel = b.dataset.aba === atual;
      b.setAttribute("aria-selected", String(sel));
      b.tabIndex = sel ? 0 : -1;
    });
    $("#p-pedido").hidden = desk ? false : ui.abaMovel !== "pedido";
    DIR.forEach(a => { $("#p-" + a).hidden = a !== atual; });
  }
  function irPara(aba, foco) {
    const desk = mqDesk.matches;
    if (desk) {
      if (aba === "pedido") { const b = $('#cardapio [data-passo="1"]'); if (b) b.focus(); return; }
      ui.abaDir = aba;
    } else {
      ui.abaMovel = aba;
    }
    aplicarAbas();
    if (aba === "estoque") renderEstoque();
    if (!desk) {
      const topo = $("#app").getBoundingClientRect().top + window.scrollY;
      if (window.scrollY > topo) window.scrollTo({ top: topo, behavior: "auto" });
    } else {
      const pr = $("#principal");
      const kp = $(".kpis").offsetHeight;
      if (pr.scrollTop > kp) pr.scrollTop = kp;
    }
    if (foco) $("#aba-" + aba).focus();
  }

  /* ---------- Entrada e ajuste ---------- */
  function abrirMov(id, tipo) {
    ui.movIng = id || ui.movIng || "pao";
    $("#movIng").value = ui.movIng;
    $$('#formMov [name="tipo"]').forEach(r => { r.checked = r.value === tipo; });
    preencherMov(true);
    $("#erroMov").hidden = true;
    $("#dlgMov").showModal();
    setTimeout(() => { const f = tipo === "ajuste" ? $("#movAjuste") : $("#movEntrada"); f.focus(); f.select(); }, 30);
  }
  function modoMov() { return ($('#formMov [name="tipo"]:checked') || {}).value || "entrada"; }
  function preencherMov(zerar) {
    const i = ING[ui.movIng];
    const s = sit(i.id);
    const modo = modoMov();
    $("#movTitulo").textContent = modo === "entrada" ? "Entrada de mercadoria" : "Ajuste manual";
    $("#movItem").innerHTML = `<span>Tem agora <b>${fq(i, st.estoque[i.id])}</b></span><span>mínimo ${fq(i, st.minimos[i.id])}</span><span class="pill pill--${s}"><span class="ponto" aria-hidden="true"></span>${ROTULO[s]}</span>`;
    ["#movUn1", "#movUn2", "#movUn3"].forEach(q => { $(q).textContent = unCampo(i); });
    $$(".mov-campos").forEach(c => { c.hidden = c.dataset.modo !== modo; });
    $("#movAtalhos").innerHTML = [1, 2, 5].map(n => `<button type="button" class="atalho" data-val="${n * i.pac}" title="${n} × ${i.pacNome}">+${fq(i, n * i.pac)}</button>`).join("");
    if (zerar) {
      $("#movEntrada").value = "";
      $("#movAjuste").value = st.estoque[i.id];
      $("#movMinimo").value = st.minimos[i.id];
      $("#movMotivo").selectedIndex = 0;
    }
    $("#erroMov").hidden = true;
  }
  function erroMov(txt) { const e = $("#erroMov"); e.innerHTML = `${ico("i-alerta", "ico--18")}<span>${txt}</span>`; e.hidden = false; }

  function salvarMov(ev) {
    ev.preventDefault();
    const i = ING[ui.movIng];
    const modo = modoMov();
    const antes = foto(st);
    if (modo === "entrada") {
      const raw = $("#movEntrada").value.trim();
      const v = Number(raw);
      if (!raw || !Number.isInteger(v) || v <= 0) { erroMov("Digite quanto chegou: um número inteiro maior que zero."); $("#movEntrada").focus(); return; }
      if (v > i.ideal * 5) { erroMov(`Isso parece demais para ${i.nome} (no máximo ${fq(i, i.ideal * 5)} por entrada). Confira o número.`); $("#movEntrada").focus(); return; }
      avancar();
      st.estoque[i.id] += v;
      st.hist.push({ tipo: "entrada", hora: st.relogio, ing: i.id, qtd: v, nota: "", depois: st.estoque[i.id] });
      marcarFlash({ [i.id]: v }, antes);
      salvar();
      $("#dlgMov").close();
      renderTudo();
      toast({ titulo: `Entrada salva: ${i.nome} +${fq(i, v)}`, texto: `Agora tem ${fq(i, st.estoque[i.id])} · ${ROTULO[sit(i.id)]}.` });
    } else {
      const rq = $("#movAjuste").value.trim(), rm = $("#movMinimo").value.trim();
      const q = Number(rq), m = Number(rm);
      if (rq === "" || !Number.isInteger(q) || q < 0) { erroMov("Digite a quantidade contada: um número inteiro, zero ou mais."); $("#movAjuste").focus(); return; }
      if (q > i.ideal * 5) { erroMov(`Isso parece demais para ${i.nome}. Confira a contagem.`); $("#movAjuste").focus(); return; }
      if (rm === "" || !Number.isInteger(m) || m < 1 || m >= i.ideal) { erroMov(`O mínimo precisa ser um número inteiro entre 1 e ${num(i.ideal - 1)}.`); $("#movMinimo").focus(); return; }
      if (q === st.estoque[i.id] && m === st.minimos[i.id]) { erroMov("Nada mudou: a quantidade e o mínimo são os mesmos de agora."); return; }
      avancar();
      const de = st.estoque[i.id], minDe = st.minimos[i.id];
      st.estoque[i.id] = q; st.minimos[i.id] = m;
      st.hist.push({ tipo: "ajuste", hora: st.relogio, ing: i.id, de, para: q, minDe, minPara: m, motivo: $("#movMotivo").value });
      const novos = gerarAvisos(st, antes, "ajuste manual");
      if (q !== de) marcarFlash({ [i.id]: q - de }, antes);
      salvar();
      $("#dlgMov").close();
      renderTudo();
      toast({ titulo: `Ajuste salvo: ${i.nome}`, texto: `Agora tem ${fq(i, q)}, mínimo ${fq(i, m)}.` });
      avisarNovos(novos, "ajuste manual");
    }
  }

  /* ---------- Mensagem para o dono ---------- */
  function abrirDono(seq) {
    ui.donoSeq = seq; ui.canal = "whats";
    fecharSino();
    renderDono();
    const d = $("#dlgDono");
    if (!d.open) d.showModal();
  }
  function renderDono() {
    const av = st.alertas.find(a => a.seq === ui.donoSeq);
    if (!av) return;
    const i = ING[av.ing];
    const estado = av.nivel === "abaixo" ? "abaixo do mínimo" : "perto do mínimo";
    const sug = Math.max(1, Math.ceil(Math.max(0, i.ideal - av.qtd) / i.pac));
    $$("#dlgDono [data-canal]").forEach(b => b.setAttribute("aria-selected", String(b.dataset.canal === ui.canal)));
    if (ui.canal === "whats") {
      $("#donoNota").textContent = "No sistema real, isto envia pelo WhatsApp oficial da empresa:";
      $("#donoMsg").innerHTML = `<div class="zap"><div class="zap__cab"><span class="avatar" aria-hidden="true">E!</span><span><b>Estoque Estrondo</b><small>para ${DONO} (dono)</small></span></div><p class="zap__balao"><b>Aviso de estoque · Estrondo Burger</b>
${i.nome} está ${estado}: ${fq(i, av.qtd)} (mínimo ${fq(i, av.min)}).
Sugestão de compra: ${sug} × ${i.pacNome} (${fq(i, sug * i.pac)}).
Gerado pelo ${esc(av.origem)}.<span class="zap__hora">${hora(av.hora)}</span></p></div>`;
    } else {
      const outros = INGS.filter(x => sit(x.id) !== "ok");
      $("#donoNota").textContent = "No sistema real, isto envia pelo e-mail cadastrado do dono:";
      $("#donoMsg").innerHTML = `<div class="mail"><div class="mail__cab"><span>Para: <b>${DONO} (dono)</b></span><span>Assunto: <b>Estoque: ${i.nome} ${estado} (${partes(i, av.qtd)[0]} de ${partes(i, av.min)[0]})</b></span></div><div class="mail__corpo"><p>Olá, ${DONO.split(" ")[0]}.</p><p>Às ${hora(av.hora)}, o ${esc(av.origem)} deixou <b>${i.nome}</b> ${estado}: ${fq(i, av.qtd)} (mínimo ${fq(i, av.min)}).</p>${outros.length ? `<p>Como está o estoque agora:</p><ul>${outros.map(x => `<li>${x.nome}: ${fq(x, st.estoque[x.id])} (${ROTULO[sit(x.id)].toLowerCase()})</li>`).join("")}</ul>` : ""}<p>A lista de compras já está atualizada no sistema.</p></div></div>`;
    }
  }

  function abrirSino() {
    const p = $("#painelSino");
    renderSino();
    const topo = mqDesk.matches ? 0 : Math.round($("#topoApp").getBoundingClientRect().bottom) + 6;
    p.style.top = topo ? `${topo}px` : "";
    p.style.maxHeight = topo ? `${Math.max(220, innerHeight - topo - 76)}px` : "";
    p.hidden = false;
    $("#btnSino").setAttribute("aria-expanded", "true");
    st.alertas.forEach(a => { a.lido = true; });
    salvar();
    const c = $("#sinoConta"); c.hidden = true;
    $("#btnSino").setAttribute("aria-label", "Avisos: nenhum novo");
  }
  function fecharSino() {
    const p = $("#painelSino");
    if (p.hidden) return;
    p.hidden = true;
    $("#btnSino").setAttribute("aria-expanded", "false");
    renderSino();
  }

  /* ---------- Eventos ---------- */
  function ligar() {
    $("#cardapio").addEventListener("click", e => {
      const b = e.target.closest("[data-passo]");
      if (!b) return;
      const id = b.closest(".prod").dataset.id;
      const q = Math.min(MAX_ITEM, Math.max(0, (carrinho[id] || 0) + Number(b.dataset.passo)));
      if (q) carrinho[id] = q; else delete carrinho[id];
      limparMensagens();
      renderPedido();
      if (b.disabled) { const outro = b.parentElement.querySelector(`[data-passo="${b.dataset.passo === "1" ? "-1" : "1"}"]`); if (outro) outro.focus(); }
    });
    $("#formPedido").addEventListener("submit", registrar);
    $("#btnLimpar").addEventListener("click", () => { carrinho = {}; limparMensagens(); renderPedido(); });
    $("#btnTeste").addEventListener("click", () => { carrinho = { ...PEDIDO_TESTE }; limparMensagens(); renderPedido(); });

    document.addEventListener("click", e => {
      const ir = e.target.closest("[data-ir]");
      if (ir) { irPara(ir.dataset.ir); return; }
      const dono = e.target.closest("[data-dono]");
      if (dono) { abrirDono(Number(dono.dataset.dono)); return; }
      const lf = e.target.closest("[data-limpar-filtro]");
      if (lf) { ui.filtro = "todos"; ui.busca = ""; $("#campoBusca").value = ""; renderEstoque(); return; }
      const sinoAberto = !$("#painelSino").hidden;
      if (sinoAberto && !e.target.closest(".sino-wrap")) fecharSino();
      const busca = $("#busca");
      if (busca.classList.contains("busca--aberta") && !e.target.closest("#busca") && !e.target.closest("#btnBuscaMovel")) fecharBuscaMovel();
    });

    $("#abas").addEventListener("click", e => { const b = e.target.closest(".aba"); if (b) irPara(b.dataset.aba); });
    $("#abas").addEventListener("keydown", e => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
      const vis = $$(".aba").filter(b => b.offsetParent !== null);
      const k = vis.indexOf(document.activeElement);
      if (k < 0) return;
      e.preventDefault();
      let n = e.key === "Home" ? 0 : e.key === "End" ? vis.length - 1 : k + (e.key === "ArrowRight" ? 1 : -1);
      n = (n + vis.length) % vis.length;
      irPara(vis[n].dataset.aba, true);
    });
    mqDesk.addEventListener("change", () => { aplicarAbas(); renderEstoque(); });

    $("#filtros").addEventListener("click", e => { const b = e.target.closest("[data-filtro]"); if (!b) return; ui.filtro = b.dataset.filtro; renderEstoque(); const nb = $(`[data-filtro="${ui.filtro}"]`); if (nb) nb.focus(); });
    $("#ordem").addEventListener("change", e => { ui.ordem = e.target.value; renderEstoque(); });
    $("#corpoEstoque").addEventListener("click", e => { const b = e.target.closest("[data-mov]"); if (b) abrirMov(b.dataset.mov, b.dataset.tipo); });
    $("#btnEntradaGeral").addEventListener("click", () => {
      const pior = ordenados()[0];
      abrirMov(pior ? pior.id : "pao", "entrada");
    });

    // Busca
    const campo = $("#campoBusca");
    campo.addEventListener("input", () => {
      ui.busca = campo.value;
      const atual = mqDesk.matches ? ui.abaDir : ui.abaMovel;
      if (atual !== "estoque") irPara("estoque"); else renderEstoque();
      if (!mqDesk.matches) {
        const alvo = $("#filtros").getBoundingClientRect().top;
        if (alvo > innerHeight * 0.6 || alvo < 100) window.scrollTo({ top: window.scrollY + alvo - 130 });
      }
    });
    campo.addEventListener("keydown", e => { if (e.key === "Escape") { if (campo.value) { campo.value = ""; ui.busca = ""; renderEstoque(); } else if (!mqDesk.matches) { fecharBuscaMovel(); $("#btnBuscaMovel").focus(); } e.stopPropagation(); } });
    $("#btnBuscaMovel").addEventListener("click", () => {
      const b = $("#busca");
      if (b.classList.contains("busca--aberta")) fecharBuscaMovel();
      else { b.classList.add("busca--aberta"); $("#btnBuscaMovel").setAttribute("aria-expanded", "true"); campo.focus(); }
    });
    document.addEventListener("keydown", e => {
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName) && !document.querySelector("dialog[open]")) {
        e.preventDefault();
        if (!mqDesk.matches) { $("#busca").classList.add("busca--aberta"); $("#btnBuscaMovel").setAttribute("aria-expanded", "true"); }
        campo.focus();
      }
      if (e.key === "Escape" && !$("#painelSino").hidden) { fecharSino(); $("#btnSino").focus(); }
    });

    // Compras
    $("#incluirPerto").addEventListener("change", e => { ui.incluirPerto = e.target.checked; renderCompras(); });
    $("#btnCopiar").addEventListener("click", copiarLista);

    // Sino
    $("#btnSino").addEventListener("click", () => { if ($("#painelSino").hidden) abrirSino(); else fecharSino(); });

    // Diálogo de movimento
    $("#movIng").addEventListener("change", e => { ui.movIng = e.target.value; preencherMov(true); });
    $$('#formMov [name="tipo"]').forEach(r => r.addEventListener("change", () => { preencherMov(false); }));
    $("#movAtalhos").addEventListener("click", e => { const b = e.target.closest("[data-val]"); if (b) { $("#movEntrada").value = b.dataset.val; $("#movEntrada").focus(); } });
    $("#formMov").addEventListener("submit", salvarMov);
    $$("dialog [data-fecha]").forEach(b => b.addEventListener("click", () => b.closest("dialog").close()));
    $$("dialog").forEach(d => d.addEventListener("click", e => { if (e.target === d) d.close(); }));
    $$("#dlgDono [data-canal]").forEach(b => b.addEventListener("click", () => { ui.canal = b.dataset.canal; renderDono(); }));

    // Faixa do exemplo
    $("#btnAD").addEventListener("click", () => {
      const ad = $("#antesDepois"), aberto = ad.hidden;
      ad.hidden = !aberto;
      $("#btnAD").setAttribute("aria-expanded", String(aberto));
      $("#btnAD span").textContent = aberto ? "Esconder o antes e depois" : "Ver o antes e depois";
    });
    $("#btnRecomecar").addEventListener("click", () => {
      try { localStorage.removeItem(CHAVE); } catch (e) { /* nada */ }
      st = semente();
      carrinho = {};
      Object.assign(ui, { filtro: "todos", busca: "", ordem: "situacao", incluirPerto: false, flash: null, abaDir: "estoque", abaMovel: "pedido" });
      campo.value = ""; $("#ordem").value = "situacao";
      $('[name="origem"][value="Balcão"]').checked = true;
      $("#toasts").innerHTML = "";
      fecharSino();
      limparMensagens();
      aplicarAbas();
      renderTudo();
      toast({ titulo: "Exemplo recomeçado", texto: "O estoque voltou ao início do exemplo (sábado, 19:12)." });
    });
  }
  function fecharBuscaMovel() { $("#busca").classList.remove("busca--aberta"); $("#btnBuscaMovel").setAttribute("aria-expanded", "false"); }

  /* ---------- Início ---------- */
  function init() {
    st = carregar();
    $("#movIng").innerHTML = INGS.map(i => `<option value="${i.id}">${i.nome}</option>`).join("");
    montarCardapio();
    renderFichas();
    ligar();
    aplicarAbas();
    renderTudo();
  }
  init();
})();
