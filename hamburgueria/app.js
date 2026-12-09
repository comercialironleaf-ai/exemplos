// Estrondo Burger: página de exemplo da Ironleaf (empresa fictícia).
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const brl = (n) => "R$ " + n.toFixed(2).replace(".", ",");
  const brlCurto = (n) => "R$ " +(Number.isInteger(n) ? String(n) : n.toFixed(2).replace(".", ","));
  const root = document.documentElement;

  /* Altura da faixa do topo (o palco da abertura gruda logo abaixo dela) */
  const aviso = $("#avisoDemo");
  const medeFaixa = () => root.style.setProperty("--faixa", aviso.offsetHeight + "px");
  medeFaixa();

  /* Estrelas de quadrinho: data-estrela="pontas raioExt raioInt cx cy" */
  $$("polygon[data-estrela]").forEach((p) => {
    const [n, R, r, cx, cy] = p.dataset.estrela.split(" ").map(Number);
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const a = (Math.PI * i) / n - Math.PI / 2;
      const raio = i % 2 ? r : R;
      pts.push((cx + Math.cos(a) * raio).toFixed(1) + "," + (cy + Math.sin(a) * raio).toFixed(1));
    }
    p.setAttribute("points", pts.join(" "));
  });

  /* ------------------------------------------------------------------
     1. Camadas do lanche desenhadas em SVG (largura 200, coordenadas locais)
     ------------------------------------------------------------------ */
  const K = "#1a0f0a";
  const T = `stroke="${K}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"`;
  const D_TOPO = "M10 60C10 22 50 2 100 2C150 2 190 22 190 60Q190 66 184 66L16 66Q10 66 10 60Z";
  const D_BASE = "M12 0H188Q195 0 193 8L189 24Q186 34 173 34H27Q14 34 11 24L7 8Q5 0 12 0Z";
  const D_CARNE = "M16 5Q10 0 24 1H176Q190 0 184 5Q194 15 184 25Q190 31 176 30H24Q10 31 16 25Q6 15 16 5Z";
  const D_CARNE_F = "M16 4Q10 0 24 1H176Q190 0 184 4Q193 10 184 16Q190 21 176 20H24Q10 21 16 16Q7 10 16 4Z";
  const D_QUEIJO = "M4 1H196L193 9L199 24L184 10H160Q159 23 152.5 23Q146 23 146 10H112Q111 31 103 31Q95 31 95 10H62Q61 19 55.5 19Q50 19 50 10H17L1 24L7 9Z";

  const frango = (() => {
    let d = "M18 6";
    for (let x = 18; x < 182; x += 16.4) d += `Q${(x + 8.2).toFixed(1)} -1 ${(x + 16.4).toFixed(1)} 5`;
    d += "Q196 10 192 18Q198 26 184 31";
    for (let x = 184; x > 18; x -= 16.6) d += `Q${(x - 8.3).toFixed(1)} 38 ${(x - 16.6).toFixed(1)} 31`;
    return d + "Q2 26 8 18Q4 9 18 6Z";
  })();

  document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<pattern id="ht" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="3.5" cy="3.5" r="1.7" fill="${K}"/></pattern>
${[["gPao", "#ffd27a", "#f29a2e", "#c25a16"], ["gPaoAus", "#a86640", "#74391b", "#4a2210"], ["gPaoBat", "#ffe9a0", "#f8c04c", "#d98a20"],
    ["gCarne1", "#a8502e", "#7a2d16", "#4c1a0b"], ["gCarne2", "#86421f", "#5a2810", "#381406"], ["gCarne3", "#5e2e16", "#3e1c0a", "#240c04"],
    ["gQcheddar", "#ffc21a", "#ffa412", "#ee7a0c"], ["gQprato", "#ffe066", "#ffd03a", "#f2b012"], ["gQsuico", "#fff4c2", "#fbe592", "#efcc62"],
    ["gTomate", "#ff6a48", "#ee2c1a", "#b8140a"], ["gAlface", "#a6e360", "#6cc43f", "#3a9628"], ["gBacon", "#e0654a", "#c2412f", "#8f2416"],
    ["gFrango", "#ffc65a", "#eb9a30", "#b8601a"], ["gVeggie", "#d98b42", "#b4652a", "#7c3c14"], ["gOvo", "#ffffff", "#fff8ea", "#f2e2c6"]]
    .map(([id, a, b, c]) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join("")}
<clipPath id="cpTopo"><path d="${D_TOPO}"/></clipPath>
<clipPath id="cpBase"><path d="${D_BASE}"/></clipPath>
<clipPath id="cpCarne"><path d="${D_CARNE}"/></clipPath>
<clipPath id="cpCarneF"><path d="${D_CARNE_F}"/></clipPath>
<clipPath id="cpFrango"><path d="${frango}"/></clipPath>
</defs></svg>`);

  const GERGELIM = [[58, 20, -20], [82, 12, 8], [110, 11, -6], [136, 16, 18], [158, 27, -28], [44, 36, 28], [72, 30, -12], [100, 26, 14], [126, 31, -16], [150, 43, 24], [34, 50, -6], [174, 47, 10], [88, 45, 4], [116, 47, -24], [62, 49, 12], [140, 56, 8]];
  const PINTAS = [[34, 12, 1], [58, 20, 0], [80, 9, 1], [104, 18, 0], [126, 11, 1], [150, 21, 0], [170, 13, 1], [46, 24, 1], [92, 25, 1], [138, 25, 1], [116, 6, 0], [66, 6, 0]];

  const CAM = {
    topo(v = "brioche") {
      const g = { brioche: "gPao", australiano: "gPaoAus", batata: "gPaoBat" }[v] || "gPao";
      let s = `<path d="${D_TOPO}" fill="url(#${g})"/>`;
      s += `<g clip-path="url(#cpTopo)"><ellipse cx="172" cy="72" rx="92" ry="54" fill="url(#ht)" opacity=".3"/><rect x="0" y="58" width="200" height="10" fill="${K}" opacity=".16"/></g>`;
      if (v === "brioche") s += GERGELIM.map(([x, y, r]) => `<ellipse rx="5" ry="2.5" transform="translate(${x} ${y}) rotate(${r})" fill="#fff6dc" stroke="${K}" stroke-width="1.3"/>`).join("");
      if (v === "australiano") s += GERGELIM.filter((_, i) => i % 2).map(([x, y, r]) => `<ellipse rx="4.5" ry="1.7" transform="translate(${x} ${y}) rotate(${r + 40})" fill="#e3bf8a" stroke="${K}" stroke-width="1"/>`).join("");
      s += `<path d="M30 42C34 24 54 11 82 8" fill="none" stroke="#fff6dc" stroke-width="7" stroke-linecap="round" opacity=".92"/><circle cx="26" cy="53" r="3.8" fill="#fff6dc" opacity=".92"/>`;
      s += `<path d="${D_TOPO}" fill="none" ${T}/>`;
      return { h: 66, ov: 8, svg: s };
    },
    base(v = "brioche") {
      const g = { brioche: "gPao", australiano: "gPaoAus", batata: "gPaoBat" }[v] || "gPao";
      const miolo = { brioche: "#ffe3a8", australiano: "#c48a5c", batata: "#fff1bd" }[v] || "#ffe3a8";
      let s = `<path d="${D_BASE}" fill="url(#${g})"/>`;
      s += `<g clip-path="url(#cpBase)"><rect x="0" y="0" width="200" height="8" fill="${miolo}"/><rect x="0" y="21" width="200" height="16" fill="url(#ht)" opacity=".32"/></g>`;
      s += `<path d="M24 16Q30 26 46 27" fill="none" stroke="#fff6dc" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
      s += `<path d="${D_BASE}" fill="none" ${T}/>`;
      return { h: 34, ov: 0, svg: s };
    },
    carne(v = "ao ponto", fina) {
      const g = { "mal passada": "gCarne1", "ao ponto": "gCarne2", "bem passada": "gCarne3" }[v] || "gCarne2";
      const d = fina ? D_CARNE_F : D_CARNE, h = fina ? 20 : 30;
      let s = `<path d="${d}" fill="url(#${g})"/>`;
      s += `<g clip-path="url(#${fina ? "cpCarneF" : "cpCarne"})"><rect x="0" y="${h * 0.55}" width="200" height="${h}" fill="url(#ht)" opacity=".45"/>`;
      s += PINTAS.filter(([, y]) => !fina || y < 18).map(([x, y, c]) => `<ellipse cx="${x}" cy="${fina ? y * 0.6 + 3 : y}" rx="${c ? 3.6 : 2.6}" ry="1.8" fill="${c ? "#c47a46" : "#1c0904"}" opacity=".85"/>`).join("");
      s += `</g><path d="M24 ${fina ? 5 : 6}Q100 ${fina ? 1 : 2} 176 ${fina ? 5 : 6}" fill="none" stroke="#d08a55" stroke-width="3" stroke-linecap="round" opacity=".9"/>`;
      s += `<path d="${d}" fill="none" ${T}/>`;
      return { h, ov: 3, svg: s };
    },
    fina(v) { return CAM.carne(v, true); },
    queijo(v = "cheddar") {
      if (v === "sem") return null;
      let s = `<path d="${D_QUEIJO}" fill="url(#gQ${v})" ${T}/>`;
      s += `<path d="M22 5H84" stroke="#fff7c8" stroke-width="3" stroke-linecap="round" opacity=".9"/><circle cx="103" cy="24" r="2.4" fill="#fff7c8"/>`;
      if (v === "suico") s += `<ellipse cx="132" cy="5.5" rx="5" ry="2.2" fill="#d9b24a"/><ellipse cx="170" cy="5" rx="3.5" ry="1.8" fill="#d9b24a"/><ellipse cx="40" cy="6" rx="3" ry="1.6" fill="#d9b24a"/>`;
      return { h: 10, ov: 3, svg: s };
    },
    tomate() {
      const fatia = (x, w) => `<rect x="${x}" y="1" width="${w}" height="11" rx="5.5" fill="url(#gTomate)" ${T}/><rect x="${x + 9}" y="4.2" width="${w - 18}" height="4.6" rx="2.3" fill="#ff9a7c" opacity=".85"/>` +
        [0.25, 0.5, 0.75].map((k) => `<ellipse cx="${(x + w * k).toFixed(1)}" cy="6.5" rx="2.4" ry="1.3" fill="#ffe3c4"/>`).join("");
      return { h: 13, ov: 3, svg: fatia(98, 92) + fatia(10, 94) };
    },
    alface() {
      let d = "M-2 8";
      for (let x = -2; x < 202; x += 20.4) d += `Q${(x + 10.2).toFixed(1)} 0 ${(x + 20.4).toFixed(1)} 7`;
      d += "L203 13";
      const n = 12, w = 205 / n;
      for (let i = 0; i < n; i++) { const x = 203 - i * w; d += `Q${(x - w / 2).toFixed(1)} ${i % 2 ? 25 : 20} ${(x - w).toFixed(1)} 13`; }
      d += "Z";
      let s = `<path d="${d}" fill="url(#gAlface)" ${T}/>`;
      s += `<path d="M20 9Q26 13 28 19M62 8Q66 13 64 20M104 8Q110 12 112 21M146 9Q150 14 148 19M182 8Q186 12 190 17" fill="none" stroke="#2f7d1f" stroke-width="2" stroke-linecap="round"/>`;
      s += `<path d="M6 7Q16 3 26 6" fill="none" stroke="#e2ffb0" stroke-width="2.6" stroke-linecap="round"/>`;
      return { h: 16, ov: 4, svg: s };
    },
    bacon() {
      const d = "M2 4C30 -2 50 10 80 4S130 -2 160 4S190 8 198 3L198 11C190 16 170 8 160 12S110 18 80 12S30 10 2 12Z";
      return { h: 12, ov: 3, svg: `<path d="${d}" fill="url(#gBacon)" ${T}/><path d="M9 8C30 4 50 12 80 8S130 4 160 8S186 10 192 7" fill="none" stroke="#ffd2bb" stroke-width="2.6" stroke-linecap="round"/>` };
    },
    cebola() {
      const fio = (y, c) => `<path d="M8 ${y}C22 ${y - 4} 30 ${y + 5} 44 ${y}S66 ${y - 4} 78 ${y + 1}S100 ${y + 5} 114 ${y}S140 ${y - 4} 152 ${y + 1}S178 ${y + 5} 192 ${y}" fill="none" stroke="${c}" stroke-width="${c === K ? 8 : 4.4}" stroke-linecap="round"/>`;
      return { h: 10, ov: 2, svg: fio(4, K) + fio(6.5, K) + fio(4, "#c9822f") + fio(6.5, "#9a541f") };
    },
    picles() {
      return { h: 8, ov: 2, svg: [30, 64, 98, 132, 166].map((x) => `<ellipse cx="${x}" cy="4" rx="15" ry="4.5" fill="#88b83a" ${T}/><ellipse cx="${x}" cy="4" rx="8" ry="2" fill="#c4e276"/>`).join("") };
    },
    jalapeno() {
      return { h: 8, ov: 2, svg: [24, 52, 80, 108, 136, 164].map((x) => `<ellipse cx="${x + 6}" cy="4" rx="11" ry="4.2" fill="#2f9e3e" ${T}/><ellipse cx="${x + 6}" cy="4" rx="5.5" ry="1.8" fill="#d8f39a"/>`).join("") };
    },
    cogumelo() {
      return { h: 11, ov: 3, svg: [12, 46, 80, 114, 148].map((x) => `<path d="M${x} 10Q${x} 1 ${x + 18} 1Q${x + 36} 1 ${x + 36} 10Z" fill="#a8703f" ${T}/><path d="M${x + 6} 7Q${x + 18} 3 ${x + 30} 7" fill="none" stroke="#efd1a8" stroke-width="2.4" stroke-linecap="round"/>`).join("") };
    },
    ovo() {
      const d = "M4 10Q2 2 22 3Q50 -1 80 3Q100 0 130 2Q170 0 190 4Q201 8 195 13Q170 17 140 14Q100 18 60 14Q20 17 8 14Q2 13 4 10Z";
      return { h: 15, ov: 3, svg: `<path d="${d}" fill="url(#gOvo)" ${T}/><ellipse cx="104" cy="5" rx="24" ry="8" fill="#ffb30f" ${T}/><ellipse cx="96" cy="2.5" rx="6" ry="2" fill="#fff3c0"/>` };
    },
    frango() {
      let s = `<path d="${frango}" fill="url(#gFrango)"/>`;
      s += `<g clip-path="url(#cpFrango)"><rect x="0" y="20" width="200" height="20" fill="url(#ht)" opacity=".35"/>` +
        PINTAS.map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="${c ? 2.2 : 1.7}" fill="${c ? "#ffe39a" : "#9a4a14"}"/>`).join("") + "</g>";
      s += `<path d="${frango}" fill="none" ${T}/>`;
      return { h: 34, ov: 3, svg: s };
    },
    veggie() {
      let s = `<path d="${D_CARNE}" fill="url(#gVeggie)"/>`;
      s += `<g clip-path="url(#cpCarne)"><rect x="0" y="17" width="200" height="16" fill="url(#ht)" opacity=".35"/>` +
        PINTAS.map(([x, y, c]) => `<ellipse cx="${x}" cy="${y}" rx="2.8" ry="1.6" fill="${c ? "#5aa83a" : "#ffd28a"}"/>`).join("") + "</g>";
      s += `<path d="${D_CARNE}" fill="none" ${T}/>`;
      return { h: 30, ov: 3, svg: s };
    },
  };

  // Monta um lanche inteiro num único SVG. receita: de baixo para cima.
  function lanche(receita, alturaFixa) {
    const cs = receita.map(([t, v]) => ({ t, v, ...(CAM[t](v) || {}) })).filter((c) => c.svg);
    const pos = [];
    let topo = 0;
    cs.forEach((c, i) => { const b = i ? topo - c.ov : 0; pos.push(b); topo = b + c.h; });
    const H = alturaFixa || topo + 16;
    const fundo = H - 8;
    const vistos = {};
    let g = `<ellipse cx="100" cy="${fundo + 1}" rx="92" ry="7" fill="${K}" opacity=".22"/>`;
    cs.forEach((c, i) => {
      const k = c.t + (c.v || "");
      vistos[k] = (vistos[k] || 0) + 1;
      g += `<g transform="translate(0 ${(fundo - pos[i] - c.h).toFixed(1)})"><g class="cm" data-k="${k}#${vistos[k]}">${c.svg}</g></g>`;
    });
    return `<svg viewBox="-6 -4 212 ${H + 6}" aria-hidden="true" focusable="false" overflow="visible">${g}</svg>`;
  }

  /* Ícones de acompanhamentos e bebidas (viewBox 120×120) */
  const ICO = {
    batata(cb) {
      const palitos = [[38, 18, -12], [50, 10, -4], [62, 14, 4], [74, 8, 10], [84, 20, 16], [56, 24, -8], [70, 26, 2]]
        .map(([x, y, r]) => `<rect x="${x}" y="${y}" width="10" height="48" rx="2" transform="rotate(${r} ${x + 5} ${y + 24})" fill="#ffd34d" ${T}/>`).join("");
      let s = palitos + `<path d="M20 52H100L90 112H30Z" fill="#e8261c" ${T}/><path d="M24 62Q60 74 96 62" fill="none" stroke="#fff4df" stroke-width="5"/><path d="M60 80l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#ffc21a" ${T}/>`;
      s += `<clipPath id="cpCx${cb ? 2 : 1}"><path d="M20 52H100L90 112H30Z"/></clipPath><rect x="56" y="52" width="60" height="60" fill="url(#ht)" opacity=".25" clip-path="url(#cpCx${cb ? 2 : 1})"/>`;
      if (cb) s += `<path d="M26 54Q34 40 46 48Q56 36 66 47Q78 36 90 48Q98 44 96 56Q94 66 88 58Q84 72 78 58Q70 64 64 56Q56 70 50 57Q42 64 38 56Q30 62 26 54Z" fill="#ffa412" ${T}/><rect x="40" y="44" width="7" height="5" rx="1" fill="#c2412f" stroke="${K}" stroke-width="1.6"/><rect x="66" y="42" width="7" height="5" rx="1" fill="#c2412f" stroke="${K}" stroke-width="1.6" transform="rotate(20 70 44)"/><rect x="82" y="49" width="6" height="5" rx="1" fill="#c2412f" stroke="${K}" stroke-width="1.6"/>`;
      return s;
    },
    aneis() {
      const anel = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.62}" fill="none" stroke="${K}" stroke-width="17"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.62}" fill="none" stroke="#f2a83c" stroke-width="10.5"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.62}" fill="none" stroke="#ffd98a" stroke-width="3" stroke-dasharray="3 7"/>`;
      return anel(60, 92, 38) + anel(48, 64, 30) + anel(72, 38, 26);
    },
    lata() {
      return `<rect x="34" y="14" width="52" height="96" rx="9" fill="#e8261c" ${T}/><rect x="34" y="50" width="52" height="26" fill="#ffc21a" ${T}/><ellipse cx="60" cy="17" rx="24" ry="5" fill="#d9d2c8" ${T}/><rect x="62" y="14" width="22" height="94" fill="url(#ht)" opacity=".25"/><text x="60" y="70" text-anchor="middle" font-family="Bowlby One, sans-serif" font-size="17" fill="#140d0b">E!</text><path d="M42 26V44" stroke="#fff4df" stroke-width="5" stroke-linecap="round"/>`;
    },
    suco() {
      return `<path d="M76 6L64 40" stroke="${K}" stroke-width="9" stroke-linecap="round"/><path d="M76 6L64 40" stroke="#ffc21a" stroke-width="5" stroke-linecap="round"/><path d="M28 30H92L84 112H36Z" fill="#fff4df" ${T}/><path d="M31 46H89L84 108H36Z" fill="#ffa412"/><path d="M28 30H92L84 112H36Z" fill="none" ${T}/><rect x="62" y="46" width="24" height="62" fill="url(#ht)" opacity=".22"/><circle cx="30" cy="32" r="16" fill="#ffc21a" ${T}/><circle cx="30" cy="32" r="10" fill="#ffe27a"/><path d="M30 22V42M20 32H40M23 25L37 39M37 25L23 39" stroke="#ffc21a" stroke-width="2"/><path d="M40 56V96" stroke="#fff4df" stroke-width="5" stroke-linecap="round" opacity=".7"/>`;
    },
    shake() {
      return `<path d="M70 2L60 40" stroke="${K}" stroke-width="9" stroke-linecap="round"/><path d="M70 2L60 40" stroke="#e8261c" stroke-width="5" stroke-linecap="round" stroke-dasharray="5 5"/><path d="M30 40Q30 22 46 26Q50 12 64 18Q78 12 82 28Q94 26 90 42Z" fill="#fff8ee" ${T}/><circle cx="62" cy="14" r="8" fill="#e8261c" ${T}/><path d="M64 7Q68 0 74 0" fill="none" stroke="${K}" stroke-width="2.4"/><path d="M28 42H92L82 112H38Z" fill="#ff9ab0" ${T}/><path d="M33 62H87M36 84H84" stroke="#fff4df" stroke-width="6"/><path d="M28 42H92L82 112H38Z" fill="none" ${T}/><rect x="64" y="44" width="26" height="66" fill="url(#ht)" opacity=".2"/>`;
    },
  };
  const icone = (nome) => `<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false" overflow="visible">${nome === "batataCB" ? ICO.batata(true) : ICO[nome]()}</svg>`;

  /* ------------------------------------------------------------------
     2. Cardápio
     ------------------------------------------------------------------ */
  const B = (v = "brioche") => ["base", v], TP = (v = "brioche") => ["topo", v];
  const LANCHES = [
    { id: "classico", nome: "Estrondo Clássico", desc: "Carne de 160 g, cheddar, alface, tomate e maionese da casa.", preco: 34,
      r: [B(), ["carne"], ["queijo", "cheddar"], ["tomate"], ["alface"], TP()] },
    { id: "bacon", nome: "Bacon Bomba", desc: "Carne de 160 g, cheddar, muito bacon crocante e cebola caramelizada.", preco: 39, selo: "Crocante!",
      r: [B(), ["carne"], ["queijo", "cheddar"], ["bacon"], ["cebola"], ["bacon"], TP()] },
    { id: "smash", nome: "Smash Duplo", desc: "Duas carnes finas prensadas na chapa, queijo prato, picles e cebola.", preco: 36,
      r: [B("batata"), ["fina"], ["queijo", "prato"], ["fina"], ["queijo", "prato"], ["picles"], TP("batata")] },
    { id: "trovao", nome: "Trovão Picante", desc: "Carne de 160 g, queijo prato, jalapeño, alface e maionese picante.", preco: 38, selo: "Picante!",
      r: [B(), ["carne"], ["queijo", "prato"], ["jalapeno"], ["alface"], TP()] },
    { id: "floresta", nome: "Floresta", desc: "Carne de 160 g, queijo suíço e cogumelos na manteiga no pão australiano.", preco: 42,
      r: [B("australiano"), ["carne"], ["queijo", "suico"], ["cogumelo"], TP("australiano")] },
    { id: "monstro", nome: "Monstro Triplo", desc: "Três carnes, cheddar em cada uma e bacon. Para quem chegou com fome.", preco: 48, selo: "Gigante",
      r: [B(), ["carne"], ["queijo", "cheddar"], ["carne"], ["queijo", "cheddar"], ["carne"], ["queijo", "cheddar"], ["bacon"], TP()] },
    { id: "frango", nome: "Frango Crocante", desc: "Frango empanado na hora, alface, tomate e maionese de limão.", preco: 32,
      r: [B("batata"), ["frango"], ["tomate"], ["alface"], TP("batata")] },
    { id: "veggie", nome: "Grão Veggie", desc: "Hambúrguer de grão-de-bico, queijo prato, tomate, alface e molho de ervas.", preco: 33, selo: "Sem carne",
      r: [B(), ["veggie"], ["queijo", "prato"], ["tomate"], ["alface"], TP()] },
  ];
  const ACOMP = [
    { id: "batata", nome: "Batata rústica", desc: "Com casca, alecrim e sal.", preco: 18, ico: "batata" },
    { id: "batata-cb", nome: "Batata cheddar e bacon", desc: "A rústica, coberta de cheddar e bacon.", preco: 26, ico: "batataCB" },
    { id: "aneis", nome: "Anéis de cebola", desc: "Empanados, com maionese da casa.", preco: 22, ico: "aneis" },
  ];
  const BEBIDAS = [
    { id: "refri", nome: "Refrigerante lata", desc: "350 ml. Diga o sabor na observação.", preco: 7, ico: "lata" },
    { id: "suco", nome: "Suco natural", desc: "Laranja ou limão, 400 ml.", preco: 12, ico: "suco" },
    { id: "shake", nome: "Milkshake", desc: "Chocolate, morango ou baunilha.", preco: 19, ico: "shake" },
  ];
  const PRODUTOS = Object.fromEntries([...LANCHES, ...ACOMP, ...BEBIDAS].map((p) => [p.id, p]));

  const acaoHTML = (p) => `
    <div class="acao" data-id="${p.id}">
      <button class="btn-add" type="button" data-add="${p.id}" aria-label="Adicionar ${p.nome}"><span aria-hidden="true">+</span> Adicionar</button>
      <div class="passo" hidden role="group" aria-label="Quantidade de ${p.nome}">
        <button type="button" data-menos="${p.id}" aria-label="Tirar um ${p.nome}">−</button>
        <output aria-live="polite">0</output>
        <button type="button" data-mais="${p.id}" aria-label="Mais um ${p.nome}">+</button>
      </div>
    </div>`;

  $("#gradeLanches").innerHTML = LANCHES.map((p, i) => `
    <article class="card surge" style="--i:${i % 4}">
      <div class="card__lanche">${lanche(p.r)}</div>
      ${p.selo ? `<span class="card__selo">${p.selo}</span>` : ""}
      <div class="card__info">
        <h3>${p.nome}</h3>
        <p>${p.desc}</p>
        <div class="card__pe">
          <p class="preco">a partir de <b>${brlCurto(p.preco)}</b></p>
          ${acaoHTML(p)}
        </div>
      </div>
    </article>`).join("");

  const miniCard = (p, i) => `
    <article class="mini surge" style="--i:${i}">
      <div class="mini__ico">${icone(p.ico)}</div>
      <div class="mini__info">
        <h4>${p.nome}</h4>
        <p>${p.desc}</p>
        <p class="preco">a partir de <b>${brlCurto(p.preco)}</b></p>
      </div>
      ${acaoHTML(p)}
    </article>`;
  $("#gradeAcomp").innerHTML = ACOMP.map(miniCard).join("");
  $("#gradeBebidas").innerHTML = BEBIDAS.map(miniCard).join("");

  /* ------------------------------------------------------------------
     3. Abertura: o lanche explode com a rolagem e se monta de novo
     ------------------------------------------------------------------ */
  const hero = $("#inicio"), palco = $("#palco"), pilha = $("#pilha");
  const RECEITA_HERO = [["base", "brioche"], ["carne", "ao ponto"], ["queijo", "cheddar"], ["bacon"], ["tomate"], ["alface"], ["topo", "brioche"]];
  const ETQ = { base: "Pão selado na chapa", carne: "Carne moída na casa", queijo: "Cheddar que escorre", bacon: "Bacon crocante", tomate: "Tomate fresco", alface: "Alface crocante", topo: "Brioche com gergelim" };
  const DX = [0.05, -0.1, 0.12, -0.08, 0.1, -0.12, 0.06];
  const ROT = [-7, 9, -11, 8, -9, 12, -8];
  pilha.innerHTML = RECEITA_HERO.map(([t, v], i) => {
    const c = CAM[t](v);
    const lado = DX[i] < 0 ? "dir" : "esq";
    // coluna invertida: a margem de baixo faz a camada "sentar" na de baixo
    return `<div class="cam cam--${t}" style="margin-bottom:${i ? -c.ov / 2 : 0}%">
      <svg viewBox="0 0 200 ${c.h}" overflow="visible" aria-hidden="true" focusable="false">${c.svg}</svg>
      <span class="etq etq--${lado}" aria-hidden="true">${ETQ[t]}</span></div>`;
  }).join("");
  const cams = [...pilha.children];
  const geo = cams.map(() => ({ dx: 0, dy: 0, r: 0 }));

  function offsetEm(el, anc) {
    let y = 0;
    while (el && el !== anc) { y += el.offsetTop; el = el.offsetParent; }
    return y;
  }
  function mede() {
    medeFaixa();
    const Hs = palco.clientHeight;
    const larg = pilha.offsetWidth;
    const topoPilha = offsetEm(pilha, palco);
    const celular = innerWidth < 860;
    const n = cams.length;
    const centro = celular ? Hs * 0.47 : Hs * 0.5;
    const span = Math.min(Hs * (celular ? 0.74 : 0.8), larg * 2.3);
    cams.forEach((c, i) => {
      const ci = topoPilha + c.offsetTop + c.offsetHeight / 2;
      const k = n - 1 - i; // 0 = pão de cima
      const alvo = centro - span / 2 + (span * k) / (n - 1);
      geo[i] = { dx: DX[i] * larg, dy: alvo - ci, r: ROT[i] };
    });
  }

  const easeOutBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  function curva(p) {
    if (p < 0.04) return 0;
    if (p < 0.34) return easeOutBack((p - 0.04) / 0.3);
    if (p < 0.56) return 1;
    if (p < 0.88) return 1 - easeOutBack((p - 0.56) / 0.32);
    return 0;
  }
  function progresso() {
    const r = hero.getBoundingClientRect();
    const tot = hero.offsetHeight - palco.offsetHeight;
    const faixa = aviso.offsetHeight;
    return tot > 0 ? clamp((faixa - r.top) / tot, 0, 1) : 0;
  }

  let e = 0, rodando = false, heroVisivel = true, ultimoP = -1;
  const t0 = performance.now();
  function quadro(agora) {
    if (!heroVisivel) { rodando = false; return; }
    const p = progresso();
    const alvo = curva(p);
    e += (alvo - e) * 0.16;
    if (Math.abs(alvo - e) < 0.0005) e = alvo;
    const t = (agora - t0) / 1000;
    const solto = clamp(e, 0, 1.2);
    cams.forEach((c, i) => {
      const g = geo[i];
      const w = Math.sin(t * 1.8 + i * 1.7) * solto;
      const sq = e < 0 ? -e : 0;
      const x = g.dx * e + w * 7;
      const y = g.dy * e + Math.cos(t * 1.4 + i) * 6 * solto;
      const r = g.r * e + w * 3.5;
      c.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${r.toFixed(2)}deg) scale(${(1 + sq * 0.6).toFixed(3)},${(1 - sq * 1.1).toFixed(3)})`;
    });
    palco.style.setProperty("--e", e.toFixed(3));
    if (p !== ultimoP) {
      palco.classList.toggle("pronto-on", p > 0.86 && p < 0.999);
      palco.classList.toggle("rolou", p > 0.02);
      ultimoP = p;
    }
    requestAnimationFrame(quadro);
  }
  const liga = () => { if (!rodando && !reduz) { rodando = true; requestAnimationFrame(quadro); } };

  if (reduz) {
    hero.classList.add("parado");
  } else {
    new IntersectionObserver((es) => { heroVisivel = es[0].isIntersecting; if (heroVisivel) liga(); }, { rootMargin: "100px 0px" }).observe(hero);
    mede();
    liga();
    let tm;
    addEventListener("resize", () => { clearTimeout(tm); tm = setTimeout(mede, 120); });
    if (document.fonts) document.fonts.ready.then(mede);
  }

  /* ------------------------------------------------------------------
     4. Monte o seu
     ------------------------------------------------------------------ */
  const MONTE_BASE = 30;
  const P_PAO = { brioche: 0, australiano: 2, batata: 0 };
  const P_CARNE = { simples: 0, dupla: 12 };
  const P_QUEIJO = { cheddar: 0, prato: 0, suico: 2, sem: 0 };
  const P_EXTRA = { bacon: 6, ovo: 4, cebola: 4, cogumelo: 6, picles: 3, jalapeno: 3 };
  const NOME_PAO = { brioche: "pão brioche", australiano: "pão australiano", batata: "pão de batata" };
  const NOME_QUEIJO = { cheddar: "cheddar", prato: "queijo prato", suico: "queijo suíço", sem: "sem queijo" };
  const NOME_EXTRA = { bacon: "bacon", ovo: "ovo", cebola: "cebola caramelizada", cogumelo: "cogumelos", picles: "picles", jalapeno: "jalapeño" };
  const ORDEM_EXTRA = ["bacon", "cogumelo", "cebola", "ovo", "picles", "jalapeno"];

  const monteForm = $("#monteForm"), previa = $("#previa");
  function escolha() {
    const f = new FormData(monteForm);
    return {
      pao: f.get("pao"), carne: f.get("carne"), ponto: f.get("ponto"), queijo: f.get("queijo"),
      extras: ORDEM_EXTRA.filter((x) => f.getAll("extra").includes(x)),
      salada: f.get("salada") === "sim", molho: f.get("molho"),
    };
  }
  const precoMonte = (c) => MONTE_BASE + P_PAO[c.pao] + P_CARNE[c.carne] + P_QUEIJO[c.queijo] + c.extras.reduce((s, x) => s + P_EXTRA[x], 0);
  function descMonte(c) {
    const partes = [NOME_PAO[c.pao], (c.carne === "dupla" ? "carne dupla " : "carne ") + c.ponto, NOME_QUEIJO[c.queijo], ...c.extras.map((x) => NOME_EXTRA[x])];
    partes.push(c.salada ? "alface e tomate" : "sem salada");
    partes.push("molho " + c.molho);
    return partes.join(", ");
  }
  let chavesAntes = null;
  function desenhaMonte() {
    const c = escolha();
    const r = [["base", c.pao], ["carne", c.ponto], ["queijo", c.queijo]];
    if (c.carne === "dupla") r.push(["carne", c.ponto], ["queijo", c.queijo]);
    c.extras.forEach((x) => r.push([x]));
    if (c.salada) r.push(["tomate"], ["alface"]);
    r.push(["topo", c.pao]);
    previa.innerHTML = lanche(r, 300);
    const agora = new Set();
    $$(".cm", previa).forEach((g, i) => {
      agora.add(g.dataset.k);
      if (chavesAntes && !chavesAntes.has(g.dataset.k) && !reduz) { g.classList.add("cai"); g.style.animationDelay = Math.min(i, 3) * 30 + "ms"; }
    });
    chavesAntes = agora;
    $("#montePreco").textContent = "a partir de " + brlCurto(precoMonte(c));
  }
  monteForm.addEventListener("change", desenhaMonte);
  desenhaMonte();

  /* ------------------------------------------------------------------
     5. Sacola: estado, lista, totais, memória no navegador
     ------------------------------------------------------------------ */
  const CHAVE = "estrondo-sacola-v1";
  const TAXA = 6;
  let est = { itens: [], form: {} };
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) || "null");
    if (salvo && Array.isArray(salvo.itens)) {
      est.itens = salvo.itens.filter((it) => it && typeof it.id === "string" && Number(it.qtd) > 0 && Number(it.preco) > 0)
        .map((it) => ({ id: it.id, nome: String(it.nome), det: it.det ? String(it.det) : "", preco: Number(it.preco), qtd: Math.min(20, Math.floor(Number(it.qtd))) }));
      est.form = salvo.form && typeof salvo.form === "object" ? salvo.form : {};
    }
  } catch (_) { /* memória indisponível: segue sem */ }
  const salva = () => { try { localStorage.setItem(CHAVE, JSON.stringify(est)); } catch (_) { /* sem memória */ } };

  const qtdTotal = () => est.itens.reduce((s, it) => s + it.qtd, 0);
  const subtotal = () => est.itens.reduce((s, it) => s + it.qtd * it.preco, 0);
  const modo = () => ($('input[name="modo"]:checked') || {}).value || "entrega";
  const totalEst = () => subtotal() + (modo() === "entrega" && est.itens.length ? TAXA : 0);
  const anuncio = $("#anuncio");
  const anuncia = (t) => { anuncio.textContent = ""; setTimeout(() => (anuncio.textContent = t), 30); };

  function muda(id, delta, extra) {
    let it = est.itens.find((x) => x.id === id);
    if (!it && delta > 0) {
      const p = PRODUTOS[id];
      it = extra ? { id, nome: extra.nome, det: extra.det, preco: extra.preco, qtd: 0 } : { id, nome: p.nome, det: "", preco: p.preco, qtd: 0 };
      est.itens.push(it);
    }
    if (!it) return;
    it.qtd = clamp(it.qtd + delta, 0, 20);
    if (!it.qtd) est.itens = est.itens.filter((x) => x !== it);
    salva();
    atualiza();
    anuncia(it.qtd ? `${it.nome}: ${it.qtd} na sacola.` : `${it.nome} saiu da sacola.`);
  }

  const itensEl = $("#itens");
  function atualiza() {
    const n = qtdTotal();
    $$(".conta-itens").forEach((b) => { b.textContent = n; b.classList.toggle("tem", n > 0); });
    $$("[data-abre-sacola]").forEach((b) => { if (b.classList.contains("btn-sacola")) b.setAttribute("aria-label", `Abrir sacola, ${n} ${n === 1 ? "item" : "itens"}`); });
    $("#barraQtd").textContent = n ? `${n} ${n === 1 ? "item" : "itens"} · estimativa` : "Sacola vazia";
    $("#barraTotal").textContent = brl(totalEst());
    barraCheck();

    // cartões do cardápio
    $$(".acao").forEach((a) => {
      const it = est.itens.find((x) => x.id === a.dataset.id);
      const q = it ? it.qtd : 0;
      a.querySelector(".btn-add").hidden = q > 0;
      a.querySelector(".passo").hidden = q === 0;
      a.querySelector("output").textContent = q;
      a.closest(".card, .mini").classList.toggle("na-sacola", q > 0);
    });

    // lista da sacola
    $("#sacolaVazia").hidden = n > 0;
    itensEl.replaceChildren(...est.itens.map((it) => {
      const li = document.createElement("li");
      li.className = "item";
      li.innerHTML = `<div class="item__txt"><b></b><small></small><span class="item__preco"></span></div>
        <div class="passo" role="group">
          <button type="button" data-menos="${it.id}">−</button><output>${it.qtd}</output><button type="button" data-mais="${it.id}">+</button>
        </div>`;
      li.querySelector("b").textContent = it.nome;
      li.querySelector("small").textContent = it.det;
      li.querySelector(".item__preco").textContent = `${it.qtd} × a partir de ${brl(it.preco)}`;
      li.querySelector(".passo").setAttribute("aria-label", "Quantidade de " + it.nome);
      li.querySelector("[data-menos]").setAttribute("aria-label", "Tirar um " + it.nome);
      li.querySelector("[data-mais]").setAttribute("aria-label", "Mais um " + it.nome);
      return li;
    }));
    $("#subtotal").textContent = brl(subtotal());
    $("#linhaTaxa").hidden = modo() !== "entrega";
    $("#total").textContent = brl(totalEst());
    if (n) $("#erroVazia").classList.remove("on");
  }

  /* Barra fixa: aparece com itens na sacola ou depois da abertura */
  const barra = $("#barra");
  function barraCheck() {
    const passou = hero.getBoundingClientRect().bottom < innerHeight * 0.6;
    barra.classList.toggle("on", qtdTotal() > 0 || passou);
  }
  addEventListener("scroll", barraCheck, { passive: true });

  /* Cliques de + / − (cardápio e sacola) */
  document.addEventListener("click", (ev) => {
    const add = ev.target.closest("[data-add]");
    const mais = ev.target.closest("[data-mais]");
    const menos = ev.target.closest("[data-menos]");
    if (add) {
      const id = add.dataset.add;
      voa(add, id);
      muda(id, 1);
      const passo = add.parentElement.querySelector(".passo");
      passo.querySelector("[data-mais]").focus();
      pula(add.closest(".card, .mini"));
    } else if (mais) {
      const id = mais.dataset.mais;
      const dentroSacola = !!mais.closest(".sacola");
      if (!dentroSacola) voa(mais, id);
      muda(id, 1);
      pula(mais.closest(".card, .mini"));
      if (dentroSacola) { const b = itensEl.querySelector(`[data-mais="${CSS.escape(id)}"]`); if (b) b.focus(); }
    } else if (menos) {
      const id = menos.dataset.menos;
      const dentroSacola = !!menos.closest(".sacola");
      const it = est.itens.find((x) => x.id === id);
      const vaiZerar = it && it.qtd === 1;
      muda(id, -1);
      if (vaiZerar && !dentroSacola) { const a = menos.closest(".acao"); if (a) a.querySelector(".btn-add").focus(); }
      if (dentroSacola) {
        const b = itensEl.querySelector(`[data-menos="${CSS.escape(id)}"]`);
        (b || $("#fecharSacola")).focus();
      }
    }
  });

  function pula(el) {
    if (!el || reduz) return;
    el.classList.remove("pulo"); void el.offsetWidth; el.classList.add("pulo");
  }

  /* Animação: o item voa até a sacola */
  function alvoSacola() {
    if (barra.classList.contains("on")) return $(".barra__ico", barra);
    return $(".btn-sacola");
  }
  function voa(origem, id) {
    if (reduz || !origem.animate) return;
    const alvo = alvoSacola();
    const a = origem.getBoundingClientRect(), b = alvo.getBoundingClientRect();
    if (b.bottom < 0 || b.top > innerHeight) return;
    const p = PRODUTOS[id];
    const el = document.createElement("div");
    el.className = "voando";
    el.innerHTML = p && p.r ? lanche(p.r) : p && p.ico ? icone(p.ico) : lanche(RECEITA_HERO);
    document.body.appendChild(el);
    const x0 = a.left + a.width / 2 - 32, y0 = a.top + a.height / 2 - 32;
    const x1 = b.left + b.width / 2 - 32, y1 = b.top + b.height / 2 - 32;
    const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 140;
    const anim = el.animate([
      { transform: `translate(${x0}px,${y0}px) scale(.6) rotate(0)`, opacity: 1 },
      { transform: `translate(${mx}px,${my}px) scale(1.25) rotate(200deg)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${x1}px,${y1}px) scale(.35) rotate(380deg)`, opacity: 0.9 },
    ], { duration: 720, easing: "cubic-bezier(.45,0,.3,1)" });
    anim.onfinish = () => {
      el.remove();
      alvo.classList.remove("bate"); void alvo.offsetWidth; alvo.classList.add("bate");
    };
  }

  /* Monte o seu: pôr na sacola */
  monteForm.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const c = escolha();
    const det = descMonte(c);
    const id = "monte:" + det;
    voa($("#monteAdd"), null);
    muda(id, 1, { nome: "Monte o seu", det, preco: precoMonte(c) });
    const btn = $("#monteAdd");
    btn.textContent = "Foi para a sacola!";
    pula($(".previa-prato"));
    setTimeout(() => (btn.textContent = "Pôr na sacola"), 1600);
  });

  /* ------------------------------------------------------------------
     6. Sacola (gaveta) e pedido
     ------------------------------------------------------------------ */
  const sacola = $("#sacola"), form = $("#pedidoForm");
  let quemAbriu = null;
  function abreSacola(ev) {
    quemAbriu = ev && ev.currentTarget ? ev.currentTarget : document.activeElement;
    atualiza();
    sacola.showModal();
    document.body.classList.add("trava");
  }
  $$("[data-abre-sacola]").forEach((b) => b.addEventListener("click", abreSacola));
  $("#fecharSacola").addEventListener("click", () => sacola.close());
  sacola.addEventListener("click", (ev) => { if (ev.target === sacola) sacola.close(); });
  sacola.addEventListener("close", () => {
    document.body.classList.remove("trava");
    if (quemAbriu && document.contains(quemAbriu)) quemAbriu.focus({ preventScroll: true });
  });
  $("#irCardapio").addEventListener("click", () => sacola.close());
  $("#limparSacola").addEventListener("click", () => {
    if (!est.itens.length) return;
    est.itens = [];
    salva(); atualiza(); anuncia("Sacola esvaziada.");
    $("#fecharSacola").focus();
  });

  // Restaura e guarda os campos do pedido
  const campos = ["nome", "bairro", "troco", "obs"];
  const f0 = est.form;
  campos.forEach((id) => { if (typeof f0[id] === "string") $("#" + id).value = f0[id]; });
  if (f0.modo) { const r = $(`input[name="modo"][value="${f0.modo === "retirada" ? "retirada" : "entrega"}"]`); if (r) r.checked = true; }
  if (["pix", "cartao", "dinheiro"].includes(f0.pag)) $(`input[name="pag"][value="${f0.pag}"]`).checked = true;
  $("#semTroco").checked = !!f0.semTroco;

  function guardaForm() {
    est.form = {
      modo: modo(), pag: ($('input[name="pag"]:checked') || {}).value || "",
      nome: $("#nome").value, bairro: $("#bairro").value, troco: $("#troco").value, obs: $("#obs").value,
      semTroco: $("#semTroco").checked,
    };
    salva();
  }
  function ajustaForm() {
    const entrega = modo() === "entrega";
    $("#campoBairro").hidden = !entrega;
    $("#rotCartao").textContent = entrega ? "Cartão na entrega" : "Cartão no balcão";
    const pag = ($('input[name="pag"]:checked') || {}).value;
    $("#campoTroco").hidden = pag !== "dinheiro";
    $("#troco").disabled = $("#semTroco").checked;
  }
  form.addEventListener("input", () => { guardaForm(); limpaErros(true); });
  form.addEventListener("change", () => { ajustaForm(); guardaForm(); atualiza(); limpaErros(true); });
  ajustaForm();

  const campoDe = (n) => $(`[data-erro="${n}"]`).closest(".campo");
  const marca = (n, on) => campoDe(n).classList.toggle("invalido", on);
  function valorTroco() {
    const v = $("#troco").value.replace(/[^\d,.]/g, "").replace(/\.(?=\d{3}\b)/g, "").replace(",", ".");
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : NaN;
  }
  function erros() {
    const lista = [];
    if (!$("#nome").value.trim()) lista.push("nome");
    if (modo() === "entrega" && !$("#bairro").value.trim()) lista.push("bairro");
    const pag = ($('input[name="pag"]:checked') || {}).value;
    if (!pag) lista.push("pag");
    if (pag === "dinheiro" && !$("#semTroco").checked) {
      const t = valorTroco();
      if (!(t > 0)) { lista.push("troco"); $('[data-erro="troco"]').textContent = "Diga para quanto precisa de troco ou marque que não precisa."; }
      else if (t < totalEst()) { lista.push("troco"); $('[data-erro="troco"]').textContent = `O troco precisa ser para mais que o total estimado (${brl(totalEst())}).`; }
    }
    return lista;
  }
  function limpaErros(soCorrigidos) {
    if (!soCorrigidos) { ["nome", "bairro", "pag", "troco"].forEach((n) => marca(n, false)); return; }
    const atuais = erros();
    ["nome", "bairro", "pag", "troco"].forEach((n) => { if (!atuais.includes(n)) marca(n, false); });
  }

  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    guardaForm();
    const vazia = !est.itens.length;
    $("#erroVazia").classList.toggle("on", vazia);
    const lista = erros();
    ["nome", "bairro", "pag", "troco"].forEach((n) => marca(n, lista.includes(n)));
    if (vazia) { $("#erroVazia").scrollIntoView({ block: "center" }); $("#fecharSacola").focus(); return; }
    if (lista.length) {
      const c = campoDe(lista[0]);
      c.scrollIntoView({ behavior: reduz ? "auto" : "smooth", block: "center" });
      const foco = c.querySelector("input:not([disabled])");
      if (foco) foco.focus({ preventScroll: true });
      return;
    }
    $("#mensagem").textContent = mensagem();
    $("#modal").showModal();
  });

  function mensagem() {
    const entrega = modo() === "entrega";
    const pag = $('input[name="pag"]:checked').value;
    let m = "Olá, Estrondo Burger! Quero fazer um pedido:\n\n";
    m += est.itens.map((it) => `• ${it.qtd}x ${it.nome}${it.det ? ` (${it.det})` : ""}: ${brl(it.qtd * it.preco)}`).join("\n");
    m += `\n\nSubtotal: ${brl(subtotal())}`;
    if (entrega) m += `\nEntrega: a partir de ${brl(TAXA)}`;
    m += `\nTotal estimado: ${brl(totalEst())}\n\n`;
    m += entrega ? `Entrega no bairro ${$("#bairro").value.trim()}.` : "Vou retirar no balcão.";
    m += `\nNome: ${$("#nome").value.trim()}`;
    const PAG = { pix: "Pix", cartao: entrega ? "cartão na entrega" : "cartão no balcão", dinheiro: "dinheiro" };
    let pg = PAG[pag];
    if (pag === "dinheiro") pg += $("#semTroco").checked ? ", não preciso de troco" : `, troco para ${brl(valorTroco())}`;
    m += `\nPagamento: ${pg}`;
    const obs = $("#obs").value.trim();
    if (obs) m += `\nObservação: ${obs}`;
    m += "\n\nAguardo a confirmação do total.";
    return m;
  }

  const modal = $("#modal");
  $("#fecharModal").addEventListener("click", () => modal.close());
  modal.addEventListener("click", (ev) => { if (ev.target === modal) modal.close(); });

  /* ------------------------------------------------------------------
     7. Blocos surgem ao entrar na tela (sem JS, tudo aparece)
     ------------------------------------------------------------------ */
  $$(".cab, .passos li, .painel, .monte__previa, .monte__form, .cta h2").forEach((el) => el.classList.add("surge"));
  if (reduz || !("IntersectionObserver" in window)) {
    $$(".surge").forEach((el) => el.classList.add("visivel"));
  } else {
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("visivel"); io.unobserve(en.target); }
    }), { threshold: 0.12 });
    $$(".surge").forEach((el) => io.observe(el));
  }

  atualiza();
})();
