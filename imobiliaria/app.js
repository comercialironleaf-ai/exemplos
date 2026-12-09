// Vésper Imóveis: página de exemplo da Ironleaf (empresa fictícia).
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const toque = matchMedia("(hover: none), (pointer: coarse)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  document.documentElement.classList.add("js");

  const brl0 = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0, minimumFractionDigits: 0 });
  const brl2 = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 2, minimumFractionDigits: 2 });
  const mil = (n) => Math.round(n).toLocaleString("pt-BR");

  /* Sorteio com semente: cada desenho sai sempre igual */
  const semente = (txt) => { let h = 1779033703; for (const c of txt) h = Math.imul(h ^ c.charCodeAt(0), 3432918353), h = (h << 13) | (h >>> 19); return h >>> 0; };
  const sorteio = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  /* ------------------------------------------------------------------
     Imóveis (fictícios)
  ------------------------------------------------------------------ */
  const IMOVEIS = [
    { cod: "VS-101", negocio: "venda", tipo: "apartamento", bairro: "Centro", quartos: 3, vagas: 2, m2: 128, preco: 890000, titulo: "Apartamento alto no Centro", desc: "Andar alto, sacada com churrasqueira e vista para o pôr do sol. Dá para resolver quase tudo a pé.", arte: "torre", ceu: 0 },
    { cod: "VS-102", negocio: "venda", tipo: "apartamento", bairro: "Passo dos Fortes", quartos: 2, vagas: 1, m2: 68, preco: 395000, titulo: "Apartamento pronto para morar", desc: "Dois quartos, cozinha integrada e sol da manhã. Prédio com elevador e salão de festas.", arte: "torre", ceu: 1 },
    { cod: "VS-103", negocio: "venda", tipo: "casa", bairro: "Jardim Itália", quartos: 3, vagas: 2, m2: 180, preco: 980000, titulo: "Casa moderna com pátio", desc: "Três quartos, sendo uma suíte, sala ampla e pátio com grama para as crianças e os bichos.", arte: "moderna", ceu: 2 },
    { cod: "VS-104", negocio: "venda", tipo: "casa", bairro: "Efapi", quartos: 2, vagas: 1, m2: 92, preco: 340000, titulo: "Casa com quintal", desc: "Boa para o primeiro imóvel: dois quartos, garagem coberta e quintal nos fundos.", arte: "simples", ceu: 0 },
    { cod: "VS-105", negocio: "venda", tipo: "terreno", bairro: "Presidente Médici", quartos: 0, vagas: 0, m2: 360, preco: 260000, titulo: "Terreno plano de esquina", desc: "Terreno plano, de esquina, pronto para construir. Rua calçada, com água e luz.", arte: "terreno", ceu: 2 },
    { cod: "VS-106", negocio: "venda", tipo: "casa", bairro: "Santa Maria", quartos: 4, vagas: 3, m2: 290, preco: 1650000, titulo: "Casa com piscina", desc: "Quatro quartos, piscina, espaço gourmet e jardim. Pensada para receber a família inteira.", arte: "piscina", ceu: 1 },
    { cod: "VS-107", negocio: "venda", tipo: "sala", bairro: "Centro", quartos: 0, vagas: 1, m2: 45, preco: 310000, titulo: "Sala comercial no Centro", desc: "Sala com banheiro, ar-condicionado e uma vaga. Boa para consultório ou escritório.", arte: "vidro", ceu: 1 },
    { cod: "VS-108", negocio: "venda", tipo: "apartamento", bairro: "Jardim Itália", quartos: 4, vagas: 3, m2: 210, preco: 1480000, titulo: "Cobertura com terraço", desc: "Cobertura de dois andares, terraço com piscina e vista aberta para a cidade.", arte: "cobertura", ceu: 0 },
    { cod: "VS-201", negocio: "aluguel", tipo: "apartamento", bairro: "Centro", quartos: 1, vagas: 1, m2: 48, preco: 1900, titulo: "Apartamento de um quarto", desc: "Compacto e bem localizado, com armários na cozinha. Bom para quem trabalha no Centro.", arte: "torre", ceu: 2 },
    { cod: "VS-202", negocio: "aluguel", tipo: "casa", bairro: "Passo dos Fortes", quartos: 3, vagas: 2, m2: 140, preco: 3800, titulo: "Casa com garagem para dois", desc: "Três quartos, churrasqueira e pátio fechado. Aceita animais.", arte: "moderna", ceu: 0 },
    { cod: "VS-203", negocio: "aluguel", tipo: "sala", bairro: "Presidente Médici", quartos: 0, vagas: 2, m2: 80, preco: 3200, titulo: "Sala térrea com vitrine", desc: "Térreo, com vitrine para a rua, dois banheiros e duas vagas na frente.", arte: "loja", ceu: 2 },
    { cod: "VS-204", negocio: "aluguel", tipo: "apartamento", bairro: "Efapi", quartos: 2, vagas: 1, m2: 62, preco: 1600, titulo: "Apartamento com sacada", desc: "Dois quartos, sacada e área de serviço separada. Condomínio com portaria.", arte: "torre", ceu: 1 },
  ];
  const DESTAQUES = ["VS-101", "VS-106", "VS-108", "VS-202", "VS-105"];
  const TIPO_NOME = { apartamento: "Apartamento", casa: "Casa", terreno: "Terreno", sala: "Sala comercial" };
  const porCod = (c) => IMOVEIS.find((i) => i.cod === c);
  const precoTxt = (im) => im.negocio === "venda" ? brl0.format(im.preco) : brl0.format(im.preco) + "/mês";
  const dadosTxt = (im) => {
    const p = [];
    if (im.quartos) p.push(im.quartos + (im.quartos === 1 ? " quarto" : " quartos"));
    if (im.vagas) p.push(im.vagas + (im.vagas === 1 ? " vaga" : " vagas"));
    p.push(im.m2 + " m²");
    return p.join(" · ");
  };

  /* ------------------------------------------------------------------
     Ilustrações dos imóveis (SVG desenhado aqui, sem fotos)
  ------------------------------------------------------------------ */
  const CEUS = [
    ["#140a2a", "#6a2468", "#ff8a6b", "#ff9a72", "#3b1d55"],
    ["#0a0718", "#2a1650", "#8c3c7c", "#d488a8", "#2c1a4c"],
    ["#1a0f33", "#9a3a6a", "#ffb38a", "#ffc38f", "#4a2160"],
  ];
  let nArte = 0;
  function janelas(r, x0, y0, w, h, cw, ch, gx, gy, prob = 0.45) {
    let s = "";
    const cols = Math.max(1, Math.floor((w + gx) / (cw + gx)));
    const rows = Math.max(1, Math.floor((h + gy) / (ch + gy)));
    const ox = x0 + (w - (cols * cw + (cols - 1) * gx)) / 2;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const v = r();
      const cor = v < prob ? (r() < 0.22 ? "#cdbcff" : "#ffc895") : "#251a3c";
      s += `<rect x="${(ox + i * (cw + gx)).toFixed(1)}" y="${(y0 + j * (ch + gy)).toFixed(1)}" width="${cw}" height="${ch}" fill="${cor}"/>`;
    }
    return s;
  }
  function arvore(x, y, k, cor = "#120b22") {
    return `<g fill="${cor}"><rect x="${x - 1.5 * k}" y="${y - 22 * k}" width="${3 * k}" height="${22 * k}"/><circle cx="${x}" cy="${y - 30 * k}" r="${14 * k}"/><circle cx="${x - 10 * k}" cy="${y - 22 * k}" r="${10 * k}"/><circle cx="${x + 10 * k}" cy="${y - 23 * k}" r="${11 * k}"/></g>`;
  }
  function arte(im) {
    const id = "a" + ++nArte;
    const r = sorteio(semente(im.cod));
    const c = CEUS[im.ceu];
    const solX = 90 + r() * 220;
    let s = `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>
      <linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient>
      <radialGradient id="${id}s"><stop offset="0" stop-color="#fff0d2"/><stop offset=".3" stop-color="${c[3]}" stop-opacity=".85"/><stop offset="1" stop-color="${c[3]}" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}p" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2e1d4d"/><stop offset=".3" stop-color="#1c1235"/><stop offset="1" stop-color="#0e0a1e"/></linearGradient>
      <linearGradient id="${id}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe0b4"/><stop offset="1" stop-color="#ff9e7c"/></linearGradient>
      <linearGradient id="${id}n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0716" stop-opacity="0"/><stop offset="1" stop-color="#0a0716" stop-opacity=".85"/></linearGradient>
      <linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8e9bff"/><stop offset="1" stop-color="#d6c8ff"/></linearGradient>
    </defs><rect width="400" height="300" fill="url(#${id}c)"/>`;
    for (let k = 0; k < 16; k++) s += `<circle cx="${(r() * 400).toFixed(0)}" cy="${(r() * 110).toFixed(0)}" r="${(0.5 + r() * 0.9).toFixed(1)}" fill="#fff" opacity="${(0.3 + r() * 0.6).toFixed(2)}"/>`;
    s += `<circle cx="${solX.toFixed(0)}" cy="232" r="130" fill="url(#${id}s)"/>`;
    // horizonte distante
    let x = -10;
    while (x < 410) { const w = 18 + r() * 40, h = 30 + r() * 80; s += `<rect x="${x.toFixed(0)}" y="${(250 - h).toFixed(0)}" width="${w.toFixed(0)}" height="${(h + 60).toFixed(0)}" fill="${c[4]}" opacity=".85"/>`; x += w + r() * 6; }
    const chao = `<rect y="250" width="400" height="50" fill="#0c0819"/><rect y="250" width="400" height="1.5" fill="${c[3]}" opacity=".35"/>`;

    if (im.arte === "torre" || im.arte === "cobertura") {
      // prédio vizinho atrás
      const vx = r() < 0.5 ? 40 + r() * 40 : 260 + r() * 40, vt = 90 + r() * 50;
      s += `<rect x="${vx}" y="${vt}" width="90" height="${300 - vt}" fill="#1a1130"/>` + janelas(r, vx + 10, vt + 12, 70, 240 - vt, 6, 8, 7, 8, 0.25);
      const w = im.arte === "cobertura" ? 150 : 120 + r() * 30, x0 = 200 - w / 2 + (r() - 0.5) * 30;
      const topo = im.arte === "cobertura" ? 78 : 36 + r() * 30;
      s += `<rect x="${x0}" y="${topo}" width="${w}" height="${300 - topo}" fill="url(#${id}p)"/><rect x="${x0}" y="${topo}" width="2.5" height="${300 - topo}" fill="#ff9a72" opacity=".55"/>`;
      s += janelas(r, x0 + 12, topo + 14, w - 24, 236 - topo, 10, 12, 7, 9, 0.5);
      for (let y = topo + 30; y < 250; y += 21) s += `<rect x="${x0 - 4}" y="${y.toFixed(0)}" width="${w + 8}" height="2" fill="#c9b6ff" opacity=".16"/>`;
      if (im.arte === "cobertura") {
        // dois andares recuados com vidro aceso e piscina no terraço
        s += `<rect x="${x0 + 18}" y="${topo - 48}" width="${w - 36}" height="48" fill="#160e2b"/><rect x="${x0 + 26}" y="${topo - 42}" width="${w - 70}" height="36" fill="url(#${id}v)"/>`;
        s += `<g stroke="#160e2b" stroke-width="3"><line x1="${x0 + 50}" y1="${topo - 42}" x2="${x0 + 50}" y2="${topo - 6}"/><line x1="${x0 + 76}" y1="${topo - 42}" x2="${x0 + 76}" y2="${topo - 6}"/></g>`;
        s += `<rect x="${x0 + w - 42}" y="${topo - 10}" width="30" height="7" fill="url(#${id}a)"/><rect x="${x0 + 6}" y="${topo - 64}" width="${w - 12}" height="16" fill="#241a40"/><rect x="${x0 - 6}" y="${topo - 2}" width="${w + 12}" height="4" fill="#ffb38a" opacity=".5"/>`;
      } else {
        s += `<rect x="${x0 + w * 0.3}" y="${topo - 16}" width="${w * 0.4}" height="16" fill="#140c26"/><line x1="${x0 + w / 2}" y1="${topo - 16}" x2="${x0 + w / 2}" y2="${topo - 50}" stroke="#2a1d44" stroke-width="2"/><circle cx="${x0 + w / 2}" cy="${topo - 50}" r="2.6" fill="#ff5a6a"/>`;
      }
      s += chao + arvore(x0 - 14, 262, 0.9) + arvore(x0 + w + 16, 264, 1.1);
    } else if (im.arte === "moderna" || im.arte === "piscina") {
      s += chao + `<rect y="236" width="400" height="64" fill="#0f0a1f"/>`;
      s += `<ellipse cx="170" cy="246" rx="140" ry="12" fill="#ffb38a" opacity=".18"/>`;
      s += `<rect x="62" y="166" width="238" height="72" fill="url(#${id}p)"/><rect x="88" y="176" width="140" height="58" fill="url(#${id}v)"/>`;
      s += `<g stroke="#1a1030" stroke-width="2.5"><line x1="123" y1="176" x2="123" y2="234"/><line x1="158" y1="176" x2="158" y2="234"/><line x1="193" y1="176" x2="193" y2="234"/></g>`;
      s += `<rect x="240" y="186" width="44" height="52" fill="#1a1131"/><rect x="246" y="192" width="32" height="40" fill="#2b1d46"/>`;
      s += `<rect x="130" y="112" width="232" height="56" fill="#1d1336"/><rect x="146" y="126" width="196" height="24" fill="${im.arte === "piscina" ? "url(#" + id + "v)" : "#cdbcff"}" opacity="${im.arte === "piscina" ? 1 : 0.85}"/>`;
      s += `<g stroke="#1d1336" stroke-width="2.5"><line x1="195" y1="126" x2="195" y2="150"/><line x1="244" y1="126" x2="244" y2="150"/><line x1="293" y1="126" x2="293" y2="150"/></g>`;
      s += `<rect x="122" y="106" width="248" height="7" fill="#2f2152"/><rect x="122" y="106" width="248" height="1.5" fill="#ffb38a" opacity=".6"/><rect x="56" y="160" width="250" height="6" fill="#2f2152"/>`;
      s += `<rect x="62" y="166" width="2.5" height="72" fill="#ff9a72" opacity=".5"/>`;
      // silhuetas dentro (sofá e luminária)
      s += `<g fill="#3a1d3a" opacity=".75"><rect x="100" y="214" width="70" height="16" rx="5"/><rect x="196" y="200" width="3" height="30"/><path d="M190 200h15l-3-8h-9z"/></g>`;
      if (im.arte === "piscina") {
        s += `<rect x="40" y="254" width="320" height="22" fill="url(#${id}a)" opacity=".85"/><g stroke="#fff" stroke-opacity=".45" stroke-width="1.2"><line x1="70" y1="262" x2="130" y2="262"/><line x1="170" y1="268" x2="250" y2="268"/><line x1="280" y1="261" x2="330" y2="261"/></g>`;
        s += arvore(28, 240, 1.3) + arvore(384, 244, 1.5);
      } else {
        s += arvore(30, 240, 1.2) + arvore(380, 246, 1.4) + `<rect x="0" y="238" width="400" height="3" fill="#2a1d44"/>`;
      }
    } else if (im.arte === "simples") {
      s += chao + `<rect y="238" width="400" height="62" fill="#0f0a1f"/>`;
      s += `<rect x="118" y="168" width="160" height="70" fill="url(#${id}p)"/><path d="M106 172 L198 108 L290 172 Z" fill="#231636"/><path d="M106 172 L198 108" stroke="#ffb38a" stroke-opacity=".7" stroke-width="2"/>`;
      s += `<rect x="136" y="186" width="34" height="30" fill="url(#${id}v)"/><rect x="226" y="186" width="34" height="30" fill="#cdbcff" opacity=".85"/><g stroke="#1c1232" stroke-width="2"><line x1="153" y1="186" x2="153" y2="216"/><line x1="243" y1="186" x2="243" y2="216"/></g>`;
      s += `<rect x="186" y="194" width="24" height="44" fill="#120b22"/><rect x="186" y="190" width="24" height="4" fill="#ffc895"/><circle cx="191" cy="200" r="4" fill="#ffc895" opacity=".25"/>`;
      s += `<rect x="278" y="194" width="66" height="44" fill="#170f2c"/><path d="M272 196 L350 196 L344 188 L278 188 Z" fill="#231636"/>`;
      for (let y = 202; y < 236; y += 6) s += `<rect x="286" y="${y}" width="50" height="2" fill="#2a1d44"/>`;
      s += `<g fill="#1a1030">${Array.from({ length: 20 }, (_, i) => `<rect x="${i * 20 + 2}" y="232" width="4" height="10"/>`).join("")}</g><rect y="236" width="400" height="2" fill="#1a1030"/>`;
      s += arvore(60, 236, 1.3) + arvore(372, 238, 1.1);
    } else if (im.arte === "terreno") {
      s += `<path d="M0 214 C 70 196, 120 204, 180 198 S 300 186, 400 204 V300 H0z" fill="#22153c"/>`;
      for (let k = 0; k < 26; k++) s += `<circle cx="${(r() * 400).toFixed(0)}" cy="${(204 + r() * 6).toFixed(0)}" r=".9" fill="${r() < 0.7 ? "#ffc895" : "#cdbcff"}"/>`;
      s += `<path d="M0 222 C 120 214, 260 216, 400 222 V300 H0z" fill="#130c24"/>`;
      s += `<path d="M120 230 L292 230 L364 292 L36 292 Z" fill="#c9b6ff" fill-opacity=".07" stroke="#c9b6ff" stroke-opacity=".8" stroke-width="1.6" stroke-dasharray="6 5"/>`;
      for (const [px, py] of [[120, 230], [292, 230], [364, 292], [36, 292]]) s += `<line x1="${px}" y1="${py}" x2="${px}" y2="${py - 12}" stroke="#ffb38a" stroke-width="2"/><circle cx="${px}" cy="${py - 13}" r="2.6" fill="#ff8a6b"/>`;
      for (let k = 0; k < 40; k++) { const gx = 30 + r() * 340, gy = 236 + r() * 60; s += `<line x1="${gx.toFixed(0)}" y1="${gy.toFixed(0)}" x2="${(gx + (r() - 0.5) * 4).toFixed(0)}" y2="${(gy - 3 - r() * 4).toFixed(0)}" stroke="#3a2a5c" stroke-width="1"/>`; }
      s += arvore(372, 236, 1.2, "#100a1e");
    } else if (im.arte === "vidro") {
      const x0 = 110, w = 180, topo = 34;
      s += `<rect x="${x0}" y="${topo}" width="${w}" height="${300 - topo}" fill="#17123a"/><rect x="${x0}" y="${topo}" width="3" height="${300 - topo}" fill="#ff9a72" opacity=".5"/>`;
      const alvoAndar = 6;
      for (let k = 0, y = topo + 10; y < 238; y += 19, k++) {
        const lit = k === alvoAndar ? 1 : r();
        const cor = k === alvoAndar ? "url(#" + id + "v)" : lit > 0.55 ? "#cdbcff" : "#2a2458";
        s += `<rect x="${x0 + 6}" y="${y}" width="${w - 12}" height="12" fill="${cor}" opacity="${k === alvoAndar ? 1 : lit > 0.55 ? 0.55 : 0.9}"/>`;
        if (k === alvoAndar) s += `<rect x="${x0 + 2}" y="${y - 3}" width="${w - 4}" height="18" fill="none" stroke="#ffb38a" stroke-width="1.5"/>`;
      }
      for (let xx = x0 + 18; xx < x0 + w; xx += 18) s += `<rect x="${xx}" y="${topo}" width="1.5" height="${238 - topo}" fill="#0e0a24" opacity=".8"/>`;
      s += `<rect x="${x0 + 20}" y="238" width="${w - 40}" height="14" fill="url(#${id}v)" opacity=".9"/>`;
      s += `<rect x="20" y="150" width="80" height="150" fill="#1a1130"/>` + janelas(r, 28, 160, 64, 80, 6, 8, 7, 8, 0.3);
      s += `<rect x="300" y="120" width="90" height="180" fill="#1a1130"/>` + janelas(r, 308, 130, 74, 110, 6, 8, 7, 8, 0.3);
      s += chao + arvore(96, 264, 0.9) + arvore(306, 266, 1);
    } else if (im.arte === "loja") {
      s += `<rect x="30" y="110" width="110" height="190" fill="#1a1130"/>` + janelas(r, 40, 122, 90, 90, 7, 9, 8, 9, 0.35);
      s += `<rect x="270" y="96" width="120" height="204" fill="#1a1130"/>` + janelas(r, 280, 108, 100, 104, 7, 9, 8, 9, 0.35);
      s += `<rect x="70" y="140" width="270" height="110" fill="url(#${id}p)"/><rect x="70" y="140" width="2.5" height="110" fill="#ff9a72" opacity=".5"/>`;
      s += janelas(r, 86, 150, 240, 20, 30, 14, 12, 4, 0.6);
      s += `<rect x="64" y="182" width="282" height="12" fill="#ff8a6b"/><rect x="64" y="182" width="282" height="3" fill="#ffd2b5" opacity=".7"/>`;
      s += `<rect x="86" y="198" width="238" height="50" fill="url(#${id}v)"/><g stroke="#1c1232" stroke-width="2.5"><line x1="146" y1="198" x2="146" y2="248"/><line x1="206" y1="198" x2="206" y2="248"/><line x1="266" y1="198" x2="266" y2="248"/></g>`;
      s += `<ellipse cx="205" cy="256" rx="150" ry="9" fill="#ffb38a" opacity=".22"/>` + chao;
    }
    s += `<rect y="170" width="400" height="130" fill="url(#${id}n)"/></svg>`;
    return s;
  }

  /* ------------------------------------------------------------------
     Barra fixa (faixa + topo)
  ------------------------------------------------------------------ */
  const fixo = $("#fixo"), topo = $("#topo"), flut = $(".whats-flut");
  const medeFixo = () => document.documentElement.style.setProperty("--fixo-h", fixo.offsetHeight + "px");

  /* ------------------------------------------------------------------
     Abertura: cidade desenhada em camadas
  ------------------------------------------------------------------ */
  const palco = $("#palco"), heroEl = $("#inicio"), heroTxt = $("#heroTxt"), veu = $("#veu"), rolar = $("#rolar"), etiqueta = $("#etiqueta");
  const camadas = $$(".camada").map((el) => ({ el, prof: Number(el.dataset.prof) }));
  const todasJanelas = [];

  // estrelas
  (() => {
    const r = sorteio(7), box = $("#estrelas");
    const n = toque ? 40 : 70;
    let h = "";
    for (let i = 0; i < n; i++) h += `<i class="${r() < 0.15 ? "g" : ""}" style="left:${(r() * 100).toFixed(2)}%;top:${(Math.pow(r(), 1.4) * 100).toFixed(2)}%;--d:${(2.5 + r() * 4).toFixed(1)}s;--a:${(-r() * 5).toFixed(1)}s"></i>`;
    box.innerHTML = h;
  })();

  // horizonte em SVG (longe e meio)
  function skyline(svg, o) {
    const r = sorteio(o.seed);
    let s = "", x = -20;
    if (o.grad) s += `<defs><linearGradient id="${o.grad}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o.cor[0]}"/><stop offset="1" stop-color="${o.cor[1]}"/></linearGradient></defs>`;
    while (x < o.w + 20) {
      const w = o.minW + r() * (o.maxW - o.minW);
      const h = o.minH + Math.pow(r(), 1.3) * (o.maxH - o.minH);
      const y = o.h - h;
      const fill = o.grad ? `url(#${o.grad})` : o.cor[0];
      s += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${(h + 2).toFixed(0)}" fill="${fill}"/>`;
      if (o.borda) s += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="2" height="${h.toFixed(0)}" fill="#ff9a72" opacity=".28"/>`;
      if (r() < o.antena) { s += `<rect x="${(x + w / 2).toFixed(0)}" y="${(y - 40).toFixed(0)}" width="2" height="40" fill="${o.cor[0]}"/><circle class="pisca" cx="${(x + w / 2 + 1).toFixed(0)}" cy="${(y - 41).toFixed(0)}" r="3"/>`; }
      else if (r() < 0.35) s += `<rect x="${(x + w * 0.2).toFixed(0)}" y="${(y - 14).toFixed(0)}" width="${(w * 0.35).toFixed(0)}" height="14" fill="${o.cor[0]}"/>`;
      // janelas
      const cols = Math.floor((w - 12) / o.gx), rows = Math.floor((h - 20) / o.gy);
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        if (r() > o.dens) continue;
        s += `<rect class="j" x="${(x + 8 + i * o.gx).toFixed(0)}" y="${(y + 12 + j * o.gy).toFixed(0)}" width="${o.jw}" height="${o.jh}"/>`;
      }
      x += w + (r() < 0.3 ? r() * 20 : 0);
    }
    svg.innerHTML = s;
    return $$(".j", svg);
  }
  const fator = toque ? 0.55 : 1;
  todasJanelas.push(...skyline($("#skyLonge"), { seed: 11, w: 1600, h: 600, minW: 40, maxW: 110, minH: 90, maxH: 420, cor: ["#3a2058"], gx: 13, gy: 18, jw: 5, jh: 8, dens: 0.55 * fator, antena: 0.08 }));
  todasJanelas.push(...skyline($("#skyMeio"), { seed: 23, w: 1600, h: 700, minW: 80, maxW: 180, minH: 150, maxH: 560, cor: ["#251640", "#120b22"], grad: "gMeio", gx: 20, gy: 28, jw: 9, jh: 14, dens: 0.6 * fator, antena: 0.12, borda: true }));

  // torres da frente: janelas em grade (uma delas é a "nossa" janela)
  const INTERIOR = `<svg viewBox="0 0 70 100" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="gIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe6bd"/><stop offset=".6" stop-color="#ffb08a"/><stop offset="1" stop-color="#d9707a"/></linearGradient><radialGradient id="gLamp" cx=".5" cy=".38" r=".45"><stop offset="0" stop-color="#fff8ea"/><stop offset="1" stop-color="#fff8ea" stop-opacity="0"/></radialGradient></defs><rect width="70" height="100" fill="url(#gIn)"/><rect width="70" height="100" fill="url(#gLamp)"/><g fill="#3a1c38"><rect x="34.4" y="0" width="1.2" height="28"/><path d="M28 34h14l-3-7h-8z"/><rect x="6" y="74" width="44" height="14" rx="4"/><rect x="4" y="68" width="8" height="20" rx="3"/><rect x="44" y="68" width="8" height="20" rx="3"/><rect x="56" y="80" width="8" height="10"/><ellipse cx="60" cy="72" rx="6" ry="9"/><ellipse cx="55" cy="66" rx="4" ry="7"/></g><g stroke="#2a1430" stroke-width="2.2"><line x1="35" y1="0" x2="35" y2="100" stroke-width="1.6" opacity=".55"/><line x1="0" y1="44" x2="70" y2="44" opacity=".55"/></g><rect x="0" y="0" width="70" height="100" fill="none" stroke="#2a1430" stroke-width="5"/></svg>`;
  let portal = null;
  $$(".torre__janelas").forEach((g) => {
    const cols = Number(g.dataset.cols), rows = Number(g.dataset.rows);
    g.style.gridTemplateColumns = `repeat(${cols},1fr)`;
    g.style.gridTemplateRows = `repeat(${rows},1fr)`;
    const pr = g.dataset.portal ? Number(g.dataset.portal) : -1;
    const frag = document.createDocumentFragment();
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const el = document.createElement("i");
      if (j === pr && i === Math.floor(cols / 2)) { el.className = "portal"; el.innerHTML = INTERIOR; portal = el; }
      else todasJanelas.push(el);
      frag.append(el);
    }
    g.append(frag);
  });

  // janelas acendendo uma a uma
  (() => {
    const r = sorteio(99);
    const lista = todasJanelas.slice().sort(() => r() - 0.5);
    const acende = (el) => { el.classList.add("acesa"); if (r() < 0.2) el.classList.add("fria"); };
    const meta = Math.floor(lista.length * 0.42);
    const inicio = Math.floor(lista.length * (reduz ? 0.42 : 0.1));
    for (let i = 0; i < inicio; i++) acende(lista[i]);
    if (reduz) return;
    let i = inicio, heroVisivel = true;
    new IntersectionObserver(([e]) => { heroVisivel = e.isIntersecting; }).observe(heroEl);
    const passo = setInterval(() => {
      if (!heroVisivel) return;
      const n = Math.ceil((meta - inicio) / 70);
      for (let k = 0; k < n && i < meta; k++) acende(lista[i++]);
      if (i >= meta) {
        clearInterval(passo);
        // depois, a cidade continua viva: uma luz acende, outra apaga
        setInterval(() => {
          if (!heroVisivel) return;
          const el = lista[Math.floor(r() * lista.length)];
          if (el.classList.contains("acesa")) el.classList.remove("acesa", "fria"); else acende(el);
        }, 380);
      }
    }, 90);
  })();

  /* ------------------------------------------------------------------
     Movimento: rolagem, mouse, câmera entrando na janela
  ------------------------------------------------------------------ */
  let heroTop = 0, heroDist = 1, origem = [0, 0], escalaMax = 30;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0, px: innerWidth / 2, py: innerHeight / 2 };
  const facho = $("#facho");
  const usaFacho = !toque && !reduz;
  const pinMQ = matchMedia("(min-width: 901px)");
  const destSec = $("#destaques"), mover = $("#destMover"), barra = $("#progresso");
  let destTop = 0, destDist = 0, cartoesPos = [];

  function medeHero() {
    camadas.forEach((c) => (c.el.style.transform = "none"));
    const pr = palco.getBoundingClientRect(), r = portal.getBoundingClientRect();
    origem = [r.left + r.width / 2 - pr.left, r.top + r.height / 2 - pr.top];
    escalaMax = Math.max(pr.width / r.width, pr.height / r.height) * 1.5;
    camadas.forEach((c) => (c.el.style.transformOrigin = `${origem[0]}px ${origem[1]}px`));
    heroTop = heroEl.getBoundingClientRect().top + scrollY;
    heroDist = Math.max(1, heroEl.offsetHeight - innerHeight);
  }
  function medeDest() {
    const ativo = pinMQ.matches && !reduz;
    if (!ativo) { destSec.style.height = ""; mover.style.transform = ""; destDist = 0; return; }
    destDist = Math.max(0, mover.scrollWidth - innerWidth);
    destSec.style.height = innerHeight + destDist + "px";
    destTop = destSec.getBoundingClientRect().top + scrollY;
    cartoesPos = $$(".vcard", mover).map((el) => ({ el, c: el.offsetLeft + $("#trilho").offsetLeft + el.offsetWidth / 2 }));
  }
  function mede() { medeFixo(); medeDest(); medeHero(); quadro(); }

  let pedido = false;
  const agenda = () => { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } };

  function quadro() {
    pedido = false;
    const y = scrollY, vh = innerHeight, vw = innerWidth;
    topo.classList.toggle("solido", y > 40);
    flut.classList.toggle("on", y > heroTop + heroDist + vh * 0.2);

    // mouse suavizado
    mouse.x += (mouse.tx - mouse.x) * 0.08;
    mouse.y += (mouse.ty - mouse.y) * 0.08;
    const mexendo = Math.abs(mouse.tx - mouse.x) > 0.001 || Math.abs(mouse.ty - mouse.y) > 0.001;

    if (!reduz) {
      // câmera entrando na janela acesa
      const p = clamp((y - heroTop) / heroDist);
      const zp = clamp((p - 0.03) / 0.92);
      const zz = zp * zp * (1.6 - 0.6 * zp);
      const sF = Math.pow(escalaMax, zz);
      if (p < 1 || zp < 1) {
        camadas.forEach((c) => {
          const s = Math.pow(sF, c.prof < 1 ? c.prof * 0.8 : 1);
          const solta = 1 - clamp(zp * 3);
          const tx = -mouse.x * 34 * c.prof * solta;
          const ty = -mouse.y * 20 * c.prof * solta + (c.prof < 1 ? p * 60 * (1 - c.prof) : 0);
          c.el.style.transform = `translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) scale(${s.toFixed(4)})`;
        });
      }
      heroTxt.style.opacity = String(1 - clamp(p / 0.22));
      heroTxt.style.transform = `translate3d(0,${(-p * 260).toFixed(1)}px,0)`;
      rolar.style.opacity = String(1 - clamp(p * 10));
      etiqueta.style.opacity = String(1 - clamp(zp * 6));
      const v = clamp((zp - 0.7) / 0.22);
      veu.style.opacity = String(v);
      veu.firstElementChild.style.transform = `scale(${(1.25 - v * 0.25).toFixed(3)})`;

      // destaques passando de lado
      if (destDist > 0) {
        const q = clamp((y - destTop) / destDist);
        const dx = -q * destDist;
        mover.style.transform = `translate3d(${dx.toFixed(1)}px,0,0)`;
        barra.style.transform = `scaleX(${q.toFixed(4)})`;
        cartoesPos.forEach(({ el, c }) => {
          const d = (c + dx - vw / 2) / vw;
          const rot = clamp(d, -1, 1) * -16;
          const sc = 1 - Math.min(Math.abs(d), 1) * 0.08;
          el.style.transform = `perspective(1300px) rotateY(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
          el.classList.toggle("brilha", Math.abs(d) < 0.14);
        });
      }
    }
    if (usaFacho) facho.style.transform = `translate3d(${mouse.px}px,${mouse.py}px,0)`;
    if (mexendo && !reduz) agenda();
  }
  addEventListener("scroll", agenda, { passive: true });
  if (!toque && !reduz) {
    addEventListener("pointermove", (e) => {
      mouse.tx = (e.clientX / innerWidth) * 2 - 1;
      mouse.ty = (e.clientY / innerHeight) * 2 - 1;
      mouse.px = e.clientX; mouse.py = e.clientY;
      facho.classList.add("on");
      agenda();
    }, { passive: true });
    document.addEventListener("pointerleave", () => facho.classList.remove("on"));
  }
  let tRes;
  addEventListener("resize", () => { clearTimeout(tRes); tRes = setTimeout(mede, 120); });

  /* ------------------------------------------------------------------
     Destaques
  ------------------------------------------------------------------ */
  const trilho = $("#trilho");
  trilho.innerHTML = DESTAQUES.map((cod, i) => {
    const im = porCod(cod);
    return `<article class="vcard">
      <span class="vcard__num" aria-hidden="true">0${i + 1}</span>
      <div class="vcard__arte">${arte(im)}</div>
      <div class="vcard__info">
        <p class="vcard__tag">${im.negocio === "venda" ? "Venda" : "Aluguel"} · ${im.bairro}</p>
        <h3>${im.titulo}</h3>
        <p class="vcard__dados">${dadosTxt(im)}</p>
        <div class="vcard__pe">
          <p class="preco">a partir de <b>${precoTxt(im)}</b></p>
          <button class="btn btn--vidro btn--peq" type="button" data-abre="${im.cod}" aria-label="Ver detalhes: ${im.titulo}, ${im.bairro}">Ver detalhes</button>
        </div>
      </div>
    </article>`;
  }).join("");

  /* ------------------------------------------------------------------
     Busca com filtros
  ------------------------------------------------------------------ */
  const FAIXAS = {
    venda: [["Qualquer valor", 0, Infinity], ["Até R$ 400 mil", 0, 400000], ["R$ 400 mil a R$ 900 mil", 400001, 900000], ["R$ 900 mil a R$ 1,5 milhão", 900001, 1500000], ["Acima de R$ 1,5 milhão", 1500001, Infinity]],
    aluguel: [["Qualquer valor", 0, Infinity], ["Até R$ 2.000 por mês", 0, 2000], ["R$ 2.000 a R$ 3.500 por mês", 2001, 3500], ["Acima de R$ 3.500 por mês", 3501, Infinity]],
  };
  const formF = $("#filtros"), fBairro = $("#fBairro"), fPreco = $("#fPreco"), grade = $("#grade"), vazio = $("#vazio"), contagem = $("#contagem");
  const BAIRROS = [...new Set(IMOVEIS.map((i) => i.bairro))].sort((a, b) => a.localeCompare(b, "pt-BR"));
  fBairro.innerHTML = `<option value="todos">Todos os bairros</option>` + BAIRROS.map((b) => `<option>${b}</option>`).join("");
  const montaFaixas = (neg) => { fPreco.innerHTML = FAIXAS[neg].map((f, i) => `<option value="${i}">${f[0]}</option>`).join(""); };
  montaFaixas("venda");

  const ICONE = {
    quartos: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7M3 15h18M6 9V6h5v3M13 9V6h5v3M3 18v2M21 18v2"/></svg>',
    vagas: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 16l1.5-5.5A2 2 0 0 1 8.4 9h7.2a2 2 0 0 1 1.9 1.5L19 16M4 16h16v3H4zM7 19v2M17 19v2"/></svg>',
    m2: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4zM4 9h5M15 4v5"/></svg>',
  };
  const cartoes = new Map();
  IMOVEIS.forEach((im) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "card";
    b.dataset.abre = im.cod;
    b.setAttribute("aria-label", `${im.titulo}, ${im.bairro}, a partir de ${precoTxt(im)}. Ver detalhes`);
    const dados = [];
    if (im.quartos) dados.push(`<span>${ICONE.quartos}${im.quartos} ${im.quartos === 1 ? "quarto" : "quartos"}</span>`);
    if (im.vagas) dados.push(`<span>${ICONE.vagas}${im.vagas} ${im.vagas === 1 ? "vaga" : "vagas"}</span>`);
    dados.push(`<span>${ICONE.m2}${im.m2} m²</span>`);
    b.innerHTML = `<span class="card__arte">${arte(im)}<span class="card__cod">${im.cod}</span><span class="card__neg card__neg--${im.negocio}">${im.negocio === "venda" ? "Venda" : "Aluguel"}</span></span>
      <span class="card__corpo">
        <span class="card__tipo">${TIPO_NOME[im.tipo]} · ${im.bairro}</span>
        <span class="card__tit">${im.titulo}</span>
        <span class="card__dados">${dados.join("")}</span>
        <span class="card__pe"><span class="preco">a partir de <b>${precoTxt(im)}</b></span><span class="card__ver" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></span>
      </span>`;
    cartoes.set(im.cod, b);
    grade.append(b);
  });

  const estado = () => ({
    negocio: $('input[name="negocio"]:checked').value,
    tipo: $('input[name="tipo"]:checked').value,
    bairro: fBairro.value,
    quartos: Number($('input[name="quartos"]:checked').value),
    faixa: Number(fPreco.value),
  });
  const filtra = (e) => {
    const [, min, max] = FAIXAS[e.negocio][e.faixa] || FAIXAS[e.negocio][0];
    return IMOVEIS.filter((im) => im.negocio === e.negocio && (e.tipo === "todos" || im.tipo === e.tipo) && (e.bairro === "todos" || im.bairro === e.bairro) && im.quartos >= e.quartos && im.preco >= min && im.preco <= max);
  };

  let ficha = 0;
  const EASE = "cubic-bezier(.2,.8,.2,1)";
  function aplica(animar = true) {
    const meu = ++ficha;
    const lista = filtra(estado());
    const visiveis = new Set(lista.map((i) => i.cod));
    cartoes.forEach((el) => { if (el._saida) { el._saida.cancel(); el._saida = null; } });
    const saem = [...cartoes.entries()].filter(([cod, el]) => !el.hidden && !visiveis.has(cod)).map(([, el]) => el);
    const n = lista.length;
    contagem.innerHTML = n ? `<b>${n}</b> ${n === 1 ? "imóvel encontrado" : "imóveis encontrados"}` : "<b>0</b> imóveis encontrados";

    const troca = () => {
      if (meu !== ficha) return;
      const antes = new Map();
      cartoes.forEach((el) => { if (!el.hidden) antes.set(el, el.getBoundingClientRect()); if (el._saida) { el._saida.cancel(); el._saida = null; } });
      lista.forEach((im) => grade.append(cartoes.get(im.cod)));
      cartoes.forEach((el, cod) => (el.hidden = !visiveis.has(cod)));
      vazio.hidden = n > 0;
      grade.hidden = n === 0;
      if (!animar || reduz) return;
      lista.forEach((im, idx) => {
        const el = cartoes.get(im.cod), a = antes.get(el), d = el.getBoundingClientRect();
        if (a) {
          const dx = a.left - d.left, dy = a.top - d.top;
          if (Math.abs(dx) > 1 || Math.abs(dy) > 1) el.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], { duration: 650, easing: EASE });
        } else {
          el.animate([{ opacity: 0, transform: "translateY(40px) scale(.94)" }, { opacity: 1, transform: "none" }], { duration: 650, delay: Math.min(idx, 8) * 60, easing: EASE, fill: "backwards" });
        }
      });
      if (n === 0) vazio.animate([{ opacity: 0, transform: "translateY(20px)" }, { opacity: 1, transform: "none" }], { duration: 500, easing: EASE });
    };
    if (animar && !reduz && saem.length) {
      saem.forEach((el) => (el._saida = el.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.92)" }], { duration: 220, easing: "ease-in", fill: "forwards" })));
      setTimeout(troca, 220);
    } else troca();
  }
  formF.addEventListener("change", (e) => {
    if (e.target.name === "negocio") montaFaixas(e.target.value);
    aplica();
  });
  function limpa() {
    $('input[name="tipo"][value="todos"]').checked = true;
    $('input[name="quartos"][value="0"]').checked = true;
    fBairro.value = "todos";
    fPreco.value = "0";
    aplica();
  }
  $("#limpar").addEventListener("click", limpa);
  $("#limpar2").addEventListener("click", limpa);
  aplica(false);

  /* ------------------------------------------------------------------
     Detalhe do imóvel + pedido de visita
  ------------------------------------------------------------------ */
  const detalhe = $("#detalhe"), visitaForm = $("#visitaForm"), visNome = $("#visNome");
  let atual = null;
  function abreDetalhe(cod) {
    const im = porCod(cod);
    if (!im) return;
    atual = im;
    $("#detArte").innerHTML = arte(im);
    $("#detCod").textContent = `${im.cod} · ${im.negocio === "venda" ? "Venda" : "Aluguel"} · ${TIPO_NOME[im.tipo]}`;
    $("#detTit").textContent = im.titulo;
    $("#detPreco").innerHTML = `a partir de <b>${precoTxt(im)}</b>`;
    const itens = [];
    itens.push(im.quartos ? [im.quartos, im.quartos === 1 ? "quarto" : "quartos"] : ["—", "quartos"]);
    itens.push(im.vagas ? [im.vagas, im.vagas === 1 ? "vaga" : "vagas"] : ["—", "vagas"]);
    itens.push([im.m2, "m²"]);
    itens.push([im.bairro.split(" ")[0] === "Presidente" ? "Pres. Médici" : im.bairro, "bairro"]);
    $("#detDados").innerHTML = itens.map(([v, k], i) => `<li><b${i === 3 ? ' style="font-size:17px;font-family:var(--sans);font-weight:600;padding:6px 0 3px"' : ""}>${v}</b>${k}</li>`).join("");
    $("#detDesc").textContent = im.desc;
    $("#detSimular").hidden = im.negocio !== "venda";
    visitaForm.querySelector(".campo").classList.remove("invalido");
    detalhe.showModal();
    detalhe.scrollTop = 0;
  }
  document.addEventListener("click", (e) => {
    const alvo = e.target.closest("[data-abre]");
    if (alvo) abreDetalhe(alvo.dataset.abre);
  });
  $("#detFechar").addEventListener("click", () => detalhe.close());
  detalhe.addEventListener("click", (e) => { if (e.target === detalhe) detalhe.close(); });
  visNome.addEventListener("input", () => { if (visNome.value.trim().length >= 2) visNome.closest(".campo").classList.remove("invalido"); });
  visitaForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const nome = visNome.value.trim();
    if (nome.length < 2) {
      visNome.closest(".campo").classList.add("invalido");
      visNome.focus();
      return;
    }
    const hora = $('input[name="hora"]:checked').value;
    const im = atual;
    const msg = `Olá, Vésper Imóveis! Aqui é ${nome}.\nQuero visitar o imóvel ${im.cod}: ${im.titulo}, no bairro ${im.bairro} (${im.negocio === "venda" ? "venda" : "aluguel"}, a partir de ${precoTxt(im)}).\nMelhor horário para mim: ${hora}.`;
    detalhe.close();
    abreWhats(msg);
  });
  $("#detSimular").addEventListener("click", () => {
    const im = atual;
    detalhe.close();
    simLista.value = im.cod;
    usaImovel(im.cod);
    $("#simulador").scrollIntoView({ behavior: reduz ? "auto" : "smooth" });
    setTimeout(() => simValor.focus({ preventScroll: true }), reduz ? 0 : 900);
  });

  /* ------------------------------------------------------------------
     Simulador de financiamento (SAC e Price)
     Taxa anual efetiva convertida para mensal equivalente: i = (1 + a)^(1/12) − 1
     SAC: amortização fixa A = P/n; parcela k = A + saldo(k−1) × i
     Price: parcela fixa = P × i / (1 − (1 + i)^−n)
  ------------------------------------------------------------------ */
  const simLista = $("#simLista"), simValor = $("#simValor"), simEntrada = $("#simEntrada"), simPrazo = $("#simPrazo"), simTaxa = $("#simTaxa");
  simLista.innerHTML = `<option value="">Nenhum, vou digitar o valor</option>` + IMOVEIS.filter((i) => i.negocio === "venda").map((i) => `<option value="${i.cod}">${i.cod} · ${i.titulo} · ${brl0.format(i.preco)}</option>`).join("");
  let simImovel = null, simUlt = null;
  const digitos = (v) => v.replace(/\D/g, "").replace(/^0+/, "");
  const lerValor = () => Number(digitos(simValor.value) || 0);
  const lerTaxa = () => { const t = Number(simTaxa.value.replace(/\s|%/g, "").replace(",", ".")); return isFinite(t) ? t : NaN; };
  function usaImovel(cod) {
    simImovel = cod ? porCod(cod) : null;
    if (simImovel) simValor.value = mil(simImovel.preco);
    calcSim();
  }
  simLista.addEventListener("change", () => usaImovel(simLista.value));
  simValor.addEventListener("input", () => {
    const d = digitos(simValor.value).slice(0, 9);
    simValor.value = d ? mil(Number(d)) : "";
    if (simImovel && Number(d) !== simImovel.preco) { simImovel = null; simLista.value = ""; }
    calcSim();
  });
  [simEntrada, simPrazo].forEach((el) => el.addEventListener("input", calcSim));
  simTaxa.addEventListener("input", calcSim);
  simTaxa.addEventListener("blur", () => { const t = lerTaxa(); if (t >= 1 && t <= 30) simTaxa.value = String(t).replace(".", ","); });
  $$('input[name="sistema"]').forEach((r) => r.addEventListener("change", calcSim));

  function simula(V, pctEntrada, anos, taxaAno, sistema) {
    const E = V * pctEntrada / 100, P = V - E, n = anos * 12;
    const i = Math.pow(1 + taxaAno / 100, 1 / 12) - 1;
    let primeira, ultima, total;
    const anual = [];
    if (sistema === "sac") {
      const A = P / n;
      primeira = A + P * i;
      ultima = A + A * i;
      total = P + i * A * n * (n + 1) / 2;
      for (let y = 0; y < anos; y++) { const k = y * 12 + 1, saldo = P - A * (k - 1); anual.push([A, saldo * i]); }
    } else {
      const pmt = P * i / (1 - Math.pow(1 + i, -n));
      primeira = ultima = pmt;
      total = pmt * n;
      for (let y = 0; y < anos; y++) { const k = y * 12 + 1, f = Math.pow(1 + i, k - 1); const saldo = P * f - pmt * (f - 1) / i; const j = saldo * i; anual.push([pmt - j, j]); }
    }
    return { V, E, P, n, i, primeira, ultima, total, juros: total - P, anual };
  }

  const svgG = $("#grafico"), NS = "http://www.w3.org/2000/svg";
  const G = { x0: 86, x1: 592, y0: 14, y1: 186 };
  let barras = [], textos = null, anterior = [], animGraf = 0;
  function desenhaGrafico(res) {
    const anos = res.anual.length;
    const max = Math.max(...res.anual.map(([a, j]) => a + j)) * 1.08;
    const passo = (G.x1 - G.x0) / anos, bw = Math.max(3, passo * 0.68);
    if (!textos) {
      svgG.innerHTML = "";
      const grade = document.createElementNS(NS, "g"); grade.id = "gGrade"; svgG.append(grade);
      const corpo = document.createElementNS(NS, "g"); corpo.id = "gCorpo"; svgG.append(corpo);
      textos = document.createElementNS(NS, "g"); svgG.append(textos);
    }
    // linhas de referência
    const gGrade = $("#gGrade", svgG);
    gGrade.innerHTML = [0, 0.5, 1].map((f) => {
      const yy = G.y1 - (G.y1 - G.y0) * f / 1.08;
      const val = max / 1.08 * f;
      return `<line x1="${G.x0}" x2="${G.x1}" y1="${yy}" y2="${yy}" stroke="rgba(201,182,255,${f ? 0.14 : 0.35})" stroke-dasharray="${f ? "3 5" : ""}"/><text x="${G.x0 - 10}" y="${yy + 4}" text-anchor="end">${f ? (val >= 1000 ? "R$ " + (val / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " mil" : brl0.format(val)) : "R$ 0"}</text>`;
    }).join("");
    textos.innerHTML = `<text x="${G.x0}" y="210" text-anchor="start">1º ano</text><text x="${G.x0 + passo * (Math.floor(anos / 2) + 0.5)}" y="210" text-anchor="middle">${Math.floor(anos / 2) + 1}º</text><text x="${G.x1}" y="210" text-anchor="end">${anos}º ano</text>`;
    const corpo = $("#gCorpo", svgG);
    while (barras.length < anos) {
      const g = document.createElementNS(NS, "g");
      const a = document.createElementNS(NS, "rect"); a.setAttribute("fill", "#c9b6ff"); a.setAttribute("rx", "1.5");
      const j = document.createElementNS(NS, "rect"); j.setAttribute("fill", "#ff8a6b"); j.setAttribute("rx", "1.5");
      g.append(a, j); corpo.append(g); barras.push({ g, a, j });
    }
    while (barras.length > anos) barras.pop().g.remove();
    const alvo = res.anual.map(([a, j]) => [a / max, j / max]);
    const de = alvo.map((_, k) => anterior[k] || [0, 0]);
    const H = G.y1 - G.y0;
    const pinta = (t) => {
      alvo.forEach(([a, j], k) => {
        const aa = de[k][0] + (a - de[k][0]) * t, jj = de[k][1] + (j - de[k][1]) * t;
        const x = G.x0 + k * passo + (passo - bw) / 2;
        const ha = aa * H, hj = jj * H;
        const b = barras[k];
        if (!b) return;
        b.a.setAttribute("x", x.toFixed(1)); b.a.setAttribute("width", bw.toFixed(1)); b.a.setAttribute("y", (G.y1 - ha).toFixed(1)); b.a.setAttribute("height", Math.max(0, ha).toFixed(1));
        b.j.setAttribute("x", x.toFixed(1)); b.j.setAttribute("width", bw.toFixed(1)); b.j.setAttribute("y", (G.y1 - ha - hj - 1).toFixed(1)); b.j.setAttribute("height", Math.max(0, hj).toFixed(1));
      });
    };
    anterior = alvo;
    cancelAnimationFrame(animGraf);
    if (reduz) { pinta(1); return; }
    const ini = performance.now();
    const anima = (agora) => { const t = clamp((agora - ini) / 520); pinta(1 - Math.pow(1 - t, 3)); if (t < 1) animGraf = requestAnimationFrame(anima); };
    animGraf = requestAnimationFrame(anima);
  }

  const campoDe = (el) => el.closest(".campo");
  function calcSim() {
    const V = lerValor(), pct = Number(simEntrada.value), anos = Number(simPrazo.value), taxa = lerTaxa();
    const sistema = $('input[name="sistema"]:checked').value;
    simEntrada.style.setProperty("--v", ((pct - 20) / 70) * 100 + "%");
    simPrazo.style.setProperty("--v", ((anos - 5) / 30) * 100 + "%");
    $("#simEntradaOut").innerHTML = `${V ? brl0.format(V * pct / 100) : "R$ 0"} <small>(${pct}%)</small>`;
    $("#simPrazoOut").innerHTML = `${anos} anos <small>(${anos * 12} parcelas)</small>`;
    const okV = V >= 50000 && V <= 20000000, okT = taxa >= 1 && taxa <= 30;
    campoDe(simValor).classList.toggle("invalido", !okV);
    campoDe(simTaxa).classList.toggle("invalido", !okT);
    if (!okV || !okT) {
      simUlt = null;
      ["#resPrimeira", "#resUltima", "#resFinanciado", "#resTotal", "#resJuros", "#resRenda"].forEach((s) => ($(s).textContent = "—"));
      return;
    }
    const res = simula(V, pct, anos, taxa, sistema);
    simUlt = { ...res, pct, anos, taxa, sistema };
    $("#resPrimeira").textContent = brl2.format(res.primeira);
    if (sistema === "sac") { $("#rotPrimeira").textContent = "Primeira parcela"; $("#rotUltima").textContent = "Última parcela"; $("#resUltima").textContent = brl2.format(res.ultima); }
    else { $("#rotPrimeira").textContent = "Parcela fixa"; $("#rotUltima").textContent = "Última parcela"; $("#resUltima").textContent = "igual à primeira"; }
    $("#resFinanciado").textContent = brl0.format(res.P);
    $("#resTotal").textContent = brl0.format(res.total);
    $("#resJuros").textContent = brl0.format(res.juros);
    $("#resRenda").textContent = brl0.format(Math.ceil(res.primeira / 0.3 / 10) * 10) + "/mês";
    $("#simWhats").textContent = "Falar com um corretor sobre esta simulação";
    desenhaGrafico(res);
  }
  calcSim();

  $("#simWhats").addEventListener("click", () => {
    if (!simUlt) {
      const ruim = campoDe(simValor).classList.contains("invalido") ? simValor : simTaxa;
      campoDe(ruim).classList.add("invalido");
      ruim.focus();
      return;
    }
    const s = simUlt;
    let m = "Olá, Vésper Imóveis! Fiz uma simulação no site e quero falar com um corretor.\n";
    if (simImovel) m += `Imóvel: ${simImovel.cod}, ${simImovel.titulo} (${simImovel.bairro}).\n`;
    m += `Valor do imóvel: ${brl0.format(s.V)}\nEntrada: ${brl0.format(s.E)} (${s.pct}%)\nPrazo: ${s.anos} anos (${s.n} parcelas)\nJuros: ${String(s.taxa).replace(".", ",")}% ao ano, sistema ${s.sistema === "sac" ? "SAC" : "Price"}\n`;
    m += s.sistema === "sac" ? `Primeira parcela: ${brl2.format(s.primeira)}. Última: ${brl2.format(s.ultima)}.\n` : `Parcela fixa: ${brl2.format(s.primeira)}.\n`;
    m += `Total pago: ${brl0.format(s.total)} (simulação aproximada).`;
    abreWhats(m);
  });

  /* ------------------------------------------------------------------
     Aviso do WhatsApp (demonstração: não abre número nenhum)
  ------------------------------------------------------------------ */
  const modal = $("#modal");
  function abreWhats(texto) {
    $("#mensagem").textContent = texto;
    if (detalhe.open) detalhe.close();
    modal.showModal();
  }
  const MENSAGENS = {
    geral: () => "Olá, Vésper Imóveis! Vim pelo site e quero falar com um corretor sobre imóveis em Chapecó.",
    anunciar: () => "Olá, Vésper Imóveis! Tenho um imóvel em Chapecó e quero anunciar com vocês. Podemos conversar?",
    procura: () => {
      const e = estado();
      const tipo = e.tipo === "todos" ? "um imóvel" : { apartamento: "um apartamento", casa: "uma casa", terreno: "um terreno", sala: "uma sala comercial" }[e.tipo];
      let m = `Olá, Vésper Imóveis! Procuro ${tipo} para ${e.negocio === "venda" ? "comprar" : "alugar"}`;
      if (e.bairro !== "todos") m += ` no bairro ${e.bairro}`;
      if (e.quartos) m += `, com ${e.quartos} quartos ou mais`;
      if (e.faixa) m += `, na faixa de ${FAIXAS[e.negocio][e.faixa][0].replace(/^./, (c) => c.toLowerCase())}`;
      return m + ". Não achei no site. Vocês podem procurar para mim?";
    },
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-whats]");
    if (b) abreWhats(MENSAGENS[b.dataset.whats]());
  });
  $("#fecharModal").addEventListener("click", () => modal.close());
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });

  /* ------------------------------------------------------------------
     Revelações ao rolar
  ------------------------------------------------------------------ */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    // títulos com máscara: o recorte zera a área, então observamos o pai
    if (e.target._revela) e.target._revela.forEach((el) => el.classList.add("visivel"));
    else e.target.classList.add("visivel");
    io.unobserve(e.target);
  }), { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  $$(".revela").forEach((el) => {
    const pai = el.parentElement;
    (pai._revela ||= []).push(el);
    io.observe(pai);
  });
  $$(".cab__sub, .filtros, .simul__form, .simul__res, .trilha h3, .passos li, .final__txt > p, .final__acoes, .destaques__dica").forEach((el, i) => {
    el.classList.add("surge");
    el.style.transitionDelay = (i % 3) * 90 + "ms";
    io.observe(el);
  });

  /* Medidas: agora e quando as fontes terminarem de carregar */
  mede();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(mede);
  addEventListener("load", mede);
})();
