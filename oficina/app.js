/* Giro Alto: página de exemplo da Ironleaf (empresa fictícia). Sem bibliotecas. */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const raiz = document.documentElement;
  raiz.classList.add('js');
  if (!reduz) raiz.classList.add('js-mov');

  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs, pai) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (pai) pai.appendChild(n);
    return n;
  };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const suave = t => t * t * (3 - 2 * t);
  const reais = v => 'R$ ' + v.toLocaleString('pt-BR');
  const r1 = v => Math.round(v * 10) / 10;

  /* altura da faixa de exemplo (os palcos fixos ficam logo abaixo dela) */
  const aviso = $('#avisoDemo');
  const faixaPx = () => (aviso ? aviso.offsetHeight : 0);
  const medeFaixa = () => raiz.style.setProperty('--faixa', faixaPx() + 'px');
  medeFaixa();
  if ('ResizeObserver' in window && aviso) new ResizeObserver(medeFaixa).observe(aviso);
  else addEventListener('resize', medeFaixa);

  const vaiPara = sel => {
    const alvo = $(sel);
    if (alvo) alvo.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
  };

  /* ---------------- dados ---------------- */
  const SERVICOS = [
    { id: 'revisao', nome: 'Revisão completa', base: 290, desc: 'Óleo, filtros, fluidos e correias conferidos de ponta a ponta.',
      ico: 'M22 8h20v8H22z M14 12h8 M42 12h8v44H14V12 M22 34l7 7 13-14' },
    { id: 'oleo', nome: 'Troca de óleo + filtro', base: 180, desc: 'Óleo certo para o seu motor e filtro novo.',
      ico: 'M32 8C32 8 16 28 16 39a16 16 0 0 0 32 0C48 28 32 8 32 8z M24 40a8 8 0 0 0 8 8' },
    { id: 'freio', nome: 'Freios (pastilhas)', base: 220, desc: 'Pastilhas novas e disco medido. Freio firme de novo.',
      ico: 'M32 12a20 20 0 1 0 .01 0z M32 26a6 6 0 1 0 .01 0z M45 9l9 7-3 17-9-3z' },
    { id: 'suspensao', nome: 'Suspensão', base: 350, desc: 'Amortecedor, bandeja e buchas. Acaba o barulho na lombada.',
      ico: 'M20 8h24 M20 56h24 M32 8v4 M32 52v4 M22 16l20 6-20 6 20 6-20 6 20 6' },
    { id: 'alinhamento', nome: 'Alinhamento + balanceamento', base: 120, desc: 'Carro reto na pista e pneu gastando por igual.',
      ico: 'M32 16a16 16 0 1 0 .01 0z M32 26a6 6 0 1 0 .01 0z M4 32h8 M52 32h8 M9 26l-5 6 5 6 M55 26l5 6-5 6' },
    { id: 'diagnostico', nome: 'Injeção e diagnóstico', base: 150, desc: 'Leitura com scanner para achar o porquê da luz acesa.',
      ico: 'M8 12h48v32H8z M14 29h8l4-8 6 16 4-8h14 M24 54h16 M32 44v10' },
    { id: 'ar', nome: 'Ar-condicionado', base: 250, desc: 'Limpeza, carga de gás e filtro de cabine. Volta a gelar.',
      ico: 'M32 6v52 M9.5 19l45 26 M9.5 45l45-26 M25 10l7 7 7-7 M25 54l7-7 7 7' },
    { id: 'embreagem', nome: 'Embreagem', base: 950, desc: 'Kit completo: disco, platô e rolamento.',
      ico: 'M32 10a22 22 0 1 0 .01 0z M32 24a8 8 0 1 0 .01 0z M32 10v7 M32 47v7 M10 32h7 M47 32h7' },
  ];
  const S = Object.fromEntries(SERVICOS.map(s => [s.id, s]));

  const ICO = {
    freio: 'M24 12a12 12 0 1 0 .01 0z M24 17v9 M24 30.5v1 M10 13a18 18 0 0 0 0 22 M38 13a18 18 0 0 1 0 22',
    motor: 'M8 20h4v-4h8v-4h10v4h6l4 4h3v-3h3v16h-3v-3h-3v7H18l-4-4h-2v-4H8z',
    puxa: 'M10 42L17 6 M38 42L31 6 M24 40c0-10 0-17 9-25 M27 13l6 2-1 6',
    ar: 'M24 6v36 M8.4 15l31.2 18 M8.4 33l31.2-18 M19 9l5 5 5-5 M19 39l5-5 5 5',
    pedal: 'M15 6l7 22 M8 30h20a4 4 0 0 1 0 8H8a4 4 0 0 1 0-8z M31 16l9-4 M33 24h9',
    agenda: 'M8 12h32v28H8z M8 20h32 M16 7v9 M32 7v9 M17 30l5 5 9-9',
    lombada: 'M3 40h9c7 0 7-11 12-11s5 11 12 11h9 M24 9a7 7 0 1 0 .01 0z M9 12l4 4 M39 12l-4 4',
    volante: 'M24 8a16 16 0 1 0 .01 0z M8 24h11 M29 24h11 M24 29v11 M24 20a4 4 0 1 0 .01 0z M3 18v12 M45 18v12',
    oleo: 'M5 24h8l5-5h13l13-6v4L33 29H13l-8-3z M24 19v-5 M19 14h10 M44 24c0 3-1.2 5-2.2 5s-2.2-2-2.2-5c0-2 2.2-4 2.2-4s2.2 2 2.2 4z',
    bateria: 'M7 14h34v24H7z M13 9h7v5 M28 9h7v5 M13 26h7 M31 22v8 M27 26h8',
    temp: 'M24 6v20 M20 6h8 M24 26a6 6 0 1 0 .01 0z M28 11h6 M28 17h6 M5 42c4-3 8 3 12 0s8 3 12 0 8 3 12 0',
  };

  const SINTOMAS = [
    { id: 'frear', nome: 'Barulho ao frear', pode: 'Pastilha no fim ou disco riscado. Quanto antes trocar, menos peça vai junto.', servs: ['freio'], ico: ICO.freio },
    { id: 'luz', nome: 'Luz acesa no painel', pode: 'Sensor, vela ou bobina avisando que algo saiu do normal. O scanner diz o quê.', servs: ['diagnostico'], ico: ICO.motor },
    { id: 'puxa', nome: 'Puxando para um lado', pode: 'Alinhamento fora ou peça da suspensão com folga.', servs: ['alinhamento', 'suspensao'], ico: ICO.puxa },
    { id: 'ar', nome: 'Ar não gela', pode: 'Falta de gás, filtro sujo ou vazamento no sistema.', servs: ['ar'], ico: ICO.ar },
    { id: 'embreagem', nome: 'Pedal da embreagem duro', pode: 'Kit de embreagem gasto ou cabo pedindo ajuste.', servs: ['embreagem'], ico: ICO.pedal },
    { id: 'revisao', nome: 'Hora da revisão', pode: 'Passou dos 10 mil km ou de um ano? Óleo e filtros pedem troca.', servs: ['revisao', 'oleo'], ico: ICO.agenda },
    { id: 'lombada', nome: 'Barulho na lombada', pode: 'Amortecedor, bucha ou bieleta batendo.', servs: ['suspensao'], ico: ICO.lombada },
    { id: 'volante', nome: 'Volante tremendo', pode: 'Roda desbalanceada ou disco de freio empenado.', servs: ['alinhamento', 'freio'], ico: ICO.volante },
  ];
  const SIN = Object.fromEntries(SINTOMAS.map(s => [s.id, s]));

  const TIPOS = [
    { id: 'hatch', nome: 'Hatch', nota: 'compacto', mult: 1, ini: 8, fim: 120, rodas: [30, 98],
      corpo: 'M8 42V31Q8 25 18 24L40 21L56 10H90L106 23L114 25Q120 27 120 33V42', vidro: 'M58 13L51 21.5H101L91 13Z' },
    { id: 'sedan', nome: 'Sedã', nota: 'com porta-malas', mult: 1, ini: 6, fim: 132, rodas: [29, 108],
      corpo: 'M6 42V32Q6 26 16 25L38 22L54 11H84L100 22L124 24Q132 25 132 31V42', vidro: 'M56 14L48 21.5H97L86 14Z' },
    { id: 'suv', nome: 'SUV', nota: 'mais alto', mult: 1.2, ini: 8, fim: 130, rodas: [31, 106],
      corpo: 'M8 42V26Q8 20 16 19L30 17L42 6H106L114 18L122 19Q130 20 130 26V42', vidro: 'M45 9.5L37 17.5H111L105 9.5Z' },
    { id: 'picape', nome: 'Picape', nota: 'com caçamba', mult: 1.3, ini: 6, fim: 134, rodas: [28, 110],
      corpo: 'M6 42V30Q6 25 14 24L32 22L44 9H74L78 22H134V42', vidro: 'M46 12L39 20.5H73V12Z M78 22V30H134' },
  ];
  const TIPO = Object.fromEntries(TIPOS.map(t => [t.id, t]));
  const svgCarro = t => {
    const [a, b] = t.rodas;
    const chao = `M${t.ini} 42H${a - 11} M${a + 11} 42H${b - 11} M${b + 11} 42H${t.fim}`;
    return `<svg viewBox="0 0 140 56" aria-hidden="true"><path d="${t.corpo} ${chao}"/><path d="${t.vidro}"/><circle cx="${a}" cy="42" r="9"/><circle cx="${b}" cy="42" r="9"/></svg>`;
  };
  const preco = (id, tipo) => {
    const s = S[id], t = TIPO[tipo] || TIPO.hatch;
    if (id === 'diagnostico' || t.mult === 1) return s.base;
    return Math.ceil(s.base * t.mult / 10) * 10;
  };

  /* ---------------- 1. conta-giros ---------------- */
  const giro = $('#giro');
  const PG = (r, a) => { const t = a * Math.PI / 180; return [300 + r * Math.sin(t), 300 - r * Math.cos(t)]; };
  const angDe = rpm => -135 + 270 * rpm / 8;
  const leds = [], luzes = [];
  let ponteiro, lcd, ultLeds = -1, ultLcd = '';

  if (giro) {
    const marcas = $('#giroMarcas');
    for (let i = 0; i <= 32; i++) {
      const rpm = i / 4, a = angDe(rpm), len = i % 4 === 0 ? 34 : i % 2 === 0 ? 22 : 12;
      const [x1, y1] = PG(258, a), [x2, y2] = PG(258 - len, a);
      svgEl('line', { x1: r1(x1), y1: r1(y1), x2: r1(x2), y2: r1(y2), 'stroke-width': i % 4 === 0 ? 6 : i % 2 === 0 ? 4 : 2.5, class: rpm >= 6.5 ? 'v' : '' }, marcas);
    }
    for (let n = 0; n <= 8; n++) {
      const [x, y] = PG(188, angDe(n));
      svgEl('text', { x: r1(x), y: r1(y), class: n >= 7 ? 'v' : '' }, marcas).textContent = n;
    }
    const [zx1, zy1] = PG(240, angDe(6.5)), [zx2, zy2] = PG(240, angDe(8));
    $('#giroZona').setAttribute('d', `M${r1(zx1)} ${r1(zy1)}A240 240 0 0 1 ${r1(zx2)} ${r1(zy2)}`);

    const gl = $('#giroLeds');
    svgEl('rect', { x: 86, y: -66, width: 428, height: 60, rx: 30 }, gl);
    for (let i = 0; i < 10; i++) {
      const c = i < 4 ? '#3dff7a' : i < 7 ? '#ffb020' : '#ff3b1f';
      leds.push(svgEl('circle', { cx: 300 + (i - 4.5) * 40, cy: -36, r: 13, style: `--c:${c}` }, gl));
    }

    const gz = $('#giroLuzes');
    [['motor', 'ambar'], ['oleo', 'verm'], ['bateria', 'verm'], ['freio', 'verm'], ['temp', 'verm']].forEach(([ico, cor], i) => {
      const g = svgEl('g', { class: `luz luz--${cor}`, transform: `translate(${188 + i * 56} 522) scale(.8) translate(-25 -24)` }, gz);
      svgEl('path', { d: ICO[ico] }, g);
      luzes.push(g);
    });
    ponteiro = $('#giroPonteiro');
    lcd = $('#giroLcd');
  }

  const palco = $('.abre__palco'), abre = $('#inicio'), painelGiro = $('.painel-giro'), role = $('.abre__role');
  function desenhaGiro(rpm, t) {
    if (!giro) return;
    ponteiro.setAttribute('transform', `rotate(${angDe(rpm).toFixed(2)} 300 300)`);
    const txt = String(Math.max(0, Math.round(rpm * 20) * 50)).padStart(4, '0');
    if (txt !== ultLcd) { lcd.textContent = txt; ultLcd = txt; }
    let n = Math.round(clamp((rpm - 4) / 3) * 10);
    if (rpm > 7.15 && Math.floor(t / 75) % 2) n = 0;
    if (n !== ultLeds) { leds.forEach((l, i) => l.classList.toggle('on', i < n)); ultLeds = n; }
    const quente = rpm > 6.5;
    if (palco.classList.contains('quente') !== quente) palco.classList.toggle('quente', quente);
    palco.style.setProperty('--calor', clamp((rpm - 2.5) / 5).toFixed(3));
  }
  const luzesOn = k => luzes.forEach((l, i) => l.classList.toggle('on', i >= k));

  /* ---------------- 2. faixa e placas de serviço ---------------- */
  const faixa = $('.faixa'), trilho = $('#faixaTrilho');
  const placas = $('#placas');
  SERVICOS.forEach((s, i) => {
    const li = document.createElement('li');
    li.className = 'placa surge';
    li.style.transitionDelay = (i % 4) * 80 + 'ms';
    li.innerHTML = `<div class="placa__topo"><svg class="placa__ico" viewBox="0 0 64 64" aria-hidden="true"><path d="${s.ico}"/></svg><span class="placa__n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span></div>
      <h3>${s.nome}</h3><p>${s.desc}</p>
      <p class="placa__preco"><small>a partir de</small><b>R$&nbsp;${s.base.toLocaleString('pt-BR')}</b></p>
      <button type="button" class="placa__btn" data-serv="${s.id}" aria-label="Orçar ${s.nome}">Orçar este</button>`;
    placas.appendChild(li);
  });

  /* ---------------- 3. sintomas no painel ---------------- */
  const painelLuzes = $('#painelLuzes'), tela = $('#painelTela');
  SINTOMAS.forEach(s => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'luzbtn';
    b.dataset.sint = s.id;
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${s.ico}"/></svg><span>${s.nome}</span>`;
    painelLuzes.appendChild(b);
  });
  painelLuzes.addEventListener('click', e => {
    const b = e.target.closest('.luzbtn');
    if (!b) return;
    $$('.luzbtn', painelLuzes).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    const s = SIN[b.dataset.sint];
    const total = s.servs.reduce((a, id) => a + S[id].base, 0);
    tela.classList.remove('liga');
    void tela.offsetWidth;
    tela.innerHTML = `<p class="tela__tit">${s.nome}</p>
      <dl><div class="tela__bloco"><dt>Pode ser</dt><dd>${s.pode}</dd></div>
      <div class="tela__bloco"><dt>Serviço indicado</dt><dd>${s.servs.map(id => S[id].nome).join(' + ')}</dd></div></dl>
      <p class="tela__preco">Para começar, a partir de <b>${reais(total)}</b></p>
      <button type="button" class="btn btn--laranja tela__acao" data-orcar="${s.id}">Orçar isso →</button>`;
    tela.classList.add('liga');
  });
  tela.addEventListener('click', e => {
    const b = e.target.closest('[data-orcar]');
    if (b) marcaSintoma(b.dataset.orcar);
  });

  /* ---------------- 4. freio em vista explodida ---------------- */
  const exSvg = $('#explodido'), legenda = $('#legenda');
  const K = 0.42;
  const PECAS = [
    { n: 7, nome: 'Cubo', desc: 'Onde a roda gira. Rolamento gasto faz ronco na estrada.', mont: [26, 0], expl: [330, 0], anc: [0, -100], off: [34, -96] },
    { n: 6, nome: 'Suporte e parafusos', desc: 'Prende a pinça no carro. A gente confere folga e trava.', mont: [44, 0], expl: [222, -40], anc: [8, -214], off: [52, -46] },
    { n: 4, nome: 'Pastilha interna', desc: 'Aperta o disco por dentro. Troca sempre em par.', mont: [26, 0], expl: [118, 0], anc: [7, -178], off: [30, -76] },
    { n: 2, nome: 'Disco', desc: 'Gira junto com a roda. Fino ou riscado, troca.', mont: [0, 0], expl: [-252, 0], anc: [13, -180], off: [-36, -82] },
    { n: 3, nome: 'Pastilha externa', desc: 'Aperta o disco por fora. É a peça que mais gasta.', mont: [-19, 0], expl: [-142, 0], anc: [10, -178], off: [-30, -74] },
    { n: 5, nome: 'Pinça', desc: 'Recebe o fluido e empurra as pastilhas contra o disco.', mont: [-38, 0], expl: [-20, -120], anc: [43, -214], off: [-112, -24] },
    { n: 1, nome: 'Porcas da roda', desc: 'Seguram a roda no cubo, apertadas na medida certa.', mont: [-34, 0], expl: [-404, 0], anc: [-11, -57], off: [-24, -104] },
  ];
  const f1 = v => Math.round(v * 10) / 10;
  const elipse = (x, R, y = 0) => `M${f1(x)} ${f1(y - R)}A${f1(R * K)} ${R} 0 0 1 ${f1(x)} ${f1(y + R)}A${f1(R * K)} ${R} 0 0 1 ${f1(x)} ${f1(y - R)}Z`;
  const corpo = (xa, xb, R, y = 0) => `M${f1(xa)} ${f1(y - R)}L${f1(xb)} ${f1(y - R)}A${f1(R * K)} ${R} 0 0 1 ${f1(xb)} ${f1(y + R)}L${f1(xa)} ${f1(y + R)}A${f1(R * K)} ${R} 0 0 1 ${f1(xa)} ${f1(y - R)}Z`;
  const pt = (x, r, a) => [x + r * K * Math.sin(a), -r * Math.cos(a)];
  const arco = (x, r, a1, a2, passos = 12) => {
    const p = [];
    for (let i = 0; i <= passos; i++) p.push(pt(x, r, lerp(a1, a2, i / passos)));
    return p;
  };
  const poli = pts => 'M' + pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L') + 'Z';
  const face = (x, ra, rb, a1, a2) => poli([...arco(x, rb, a1, a2), ...arco(x, ra, a2, a1)]);
  // bloco em forma de setor (pastilha, pinça, suporte), visto de frente pela esquerda
  function setor(g, xa, xb, ra, rb, a1, a2, clFrente, clFundo) {
    svgEl('path', { d: face(xb, ra, rb, a1, a2), class: clFundo }, g);
    svgEl('path', { d: poli([...arco(xa, rb, a1, a2), ...arco(xb, rb, a2, a1)]), class: clFundo }, g);
    svgEl('path', { d: poli([pt(xa, ra, a2), pt(xa, rb, a2), pt(xb, rb, a2), pt(xb, ra, a2)]), class: clFundo }, g);
    svgEl('path', { d: face(xa, ra, rb, a1, a2), class: clFrente }, g);
  }
  const A5 = [0, 1, 2, 3, 4].map(i => i * 2 * Math.PI / 5);

  const desenhaPeca = {
    1(g) { // porcas
      A5.forEach(a => {
        const [cx, cy] = pt(0, 46, a);
        svgEl('path', { d: corpo(cx - 22, cx, 11, cy), class: 'ch2' }, g);
        svgEl('path', { d: elipse(cx - 22, 11, cy), class: 'ch' }, g);
        svgEl('path', { d: elipse(cx - 22, 5, cy), class: 'esc' }, g);
      });
    },
    2(g) { // disco
      svgEl('path', { d: corpo(0, 26, 180), class: 'ch' }, g);
      svgEl('path', { d: elipse(0, 180), class: 'ch2' }, g);
      svgEl('path', { d: elipse(0, 102), class: 'ln ln-f' }, g);
      for (let i = 0; i < 14; i++) {
        const [hx, hy] = pt(0, 142, i * 2 * Math.PI / 14 + 0.2);
        svgEl('path', { d: elipse(hx, 6, hy), class: 'esc' }, g);
      }
      svgEl('path', { d: corpo(-34, 0, 72), class: 'ch2' }, g);
      svgEl('path', { d: elipse(-34, 72), class: 'ch' }, g);
      svgEl('path', { d: elipse(-34, 26), class: 'esc' }, g);
      A5.forEach(a => { const [hx, hy] = pt(-34, 46, a); svgEl('path', { d: elipse(hx, 7, hy), class: 'esc' }, g); });
    },
    3(g) { // pastilha externa: base de aço à esquerda, lona encostando no disco
      setor(g, 0, 5, 102, 178, -0.68, 0.68, 'ch2', 'ch');
      setor(g, 5, 19, 108, 172, -0.6, 0.6, 'pad', 'pad');
    },
    4(g) { // pastilha interna
      setor(g, 0, 14, 108, 172, -0.6, 0.6, 'pad', 'pad');
      setor(g, 14, 19, 102, 178, -0.68, 0.68, 'ch2', 'ch');
    },
    5(g) { // pinça
      setor(g, 0, 86, 96, 204, -0.72, 0.72, 'lar', 'lar2');
      setor(g, 12, 74, 204, 216, -0.42, 0.42, 'lar', 'lar2');
      svgEl('path', { d: face(0, 124, 186, -0.46, 0.46), class: 'ln' }, g);
      const [bx, by] = pt(0, 160, 0.2);
      svgEl('path', { d: corpo(bx - 16, bx, 9, by), class: 'ch2' }, g);
      svgEl('path', { d: elipse(bx - 16, 9, by), class: 'esc' }, g);
    },
    6(g) { // suporte e parafusos
      setor(g, 0, 16, 196, 214, -0.88, 0.88, 'ch2', 'ch');
      setor(g, 0, 16, 112, 214, 0.64, 0.88, 'ch2', 'ch');
      setor(g, 0, 16, 112, 214, -0.88, -0.64, 'ch2', 'ch');
      [-0.76, 0.76].forEach(a => {
        const [bx, by] = pt(0, 136, a);
        svgEl('path', { d: corpo(bx - 34, bx + 40, 7, by), class: 'ch' }, g);
        svgEl('path', { d: corpo(bx - 46, bx - 34, 12, by), class: 'ch2' }, g);
        svgEl('path', { d: elipse(bx - 46, 12, by), class: 'ch' }, g);
      });
    },
    7(g) { // cubo
      svgEl('path', { d: corpo(14, 92, 74), class: 'ch' }, g);
      svgEl('path', { d: corpo(0, 14, 100), class: 'ch2' }, g);
      svgEl('path', { d: elipse(0, 100), class: 'ch' }, g);
      svgEl('path', { d: elipse(0, 32), class: 'esc' }, g);
      svgEl('path', { d: elipse(0, 17), class: 'ch2' }, g);
      A5.forEach(a => {
        const [cx, cy] = pt(0, 46, a);
        svgEl('path', { d: corpo(cx - 60, cx, 5, cy), class: 'ch' }, g);
        svgEl('path', { d: elipse(cx - 60, 5, cy), class: 'esc' }, g);
      });
    },
  };

  const mqCel = matchMedia('(max-width: 820px)');
  let exCel = false, exUlt = { e: -1, ativo: -1 };
  function montaExplodido() {
    if (!exSvg) return;
    exCel = mqCel.matches;
    exSvg.textContent = '';
    exSvg.setAttribute('viewBox', exCel ? '-236 -500 672 1000' : '-470 -390 940 600');
    const raizG = svgEl('g', exCel ? { transform: 'rotate(90)' } : {}, exSvg);
    svgEl('line', { x1: -462, y1: 0, x2: 462, y2: 0, class: 'eixo' }, raizG);
    const pecasG = svgEl('g', {}, raizG);
    const chamG = svgEl('g', {}, raizG);
    PECAS.forEach(pc => {
      pc.g = svgEl('g', { class: 'peca' }, pecasG);
      desenhaPeca[pc.n](pc.g);
      pc.call = svgEl('g', { class: 'call' }, chamG);
      pc.tr = pc.mont[1] !== pc.expl[1] ? svgEl('line', { class: 'ln-tr' }, pc.call) : null;
      pc.linha = svgEl('line', {}, pc.call);
      pc.circ = svgEl('circle', { r: 19 }, pc.call);
      pc.num = svgEl('text', { class: 'num' }, pc.call);
      pc.num.textContent = pc.n;
      pc.rot = svgEl('text', { class: 'nome' }, pc.call);
      pc.rot.textContent = pc.nome.toUpperCase();
    });
    exUlt = { e: -1, ativo: -1 };
  }
  function poeExplodido(e, ativo) {
    if (!exSvg || (Math.abs(e - exUlt.e) < 0.0005 && ativo === exUlt.ativo)) return;
    exUlt = { e, ativo };
    PECAS.forEach(pc => {
      const t = suave(clamp(e * 1.6 - (pc.n - 1) * 0.1));
      const x = lerp(pc.mont[0], pc.expl[0], t), y = lerp(pc.mont[1], pc.expl[1], t);
      pc.g.setAttribute('transform', `translate(${f1(x)} ${f1(y)})`);
      const at = pc.n === ativo;
      if (pc.g.classList.contains('ativa') !== at) pc.g.classList.toggle('ativa', at);
      const ax = x + pc.anc[0], ay = y + pc.anc[1], lx = ax + pc.off[0], ly = ay + pc.off[1];
      pc.linha.setAttribute('x1', f1(ax)); pc.linha.setAttribute('y1', f1(ay));
      pc.linha.setAttribute('x2', f1(lx)); pc.linha.setAttribute('y2', f1(ly));
      pc.circ.setAttribute('cx', f1(lx)); pc.circ.setAttribute('cy', f1(ly));
      pc.num.setAttribute('x', f1(lx)); pc.num.setAttribute('y', f1(ly));
      if (exCel) pc.num.setAttribute('transform', `rotate(-90 ${f1(lx)} ${f1(ly)})`);
      if (pc.tr) {
        pc.tr.setAttribute('x1', f1(pc.mont[0] + pc.anc[0])); pc.tr.setAttribute('y1', f1(pc.mont[1] + pc.anc[1]));
        pc.tr.setAttribute('x2', f1(ax)); pc.tr.setAttribute('y2', f1(ay));
      }
      const fim = pc.off[0] < 0 || lx > 150;
      pc.rot.setAttribute('x', f1(fim ? lx - 30 : lx + 30));
      pc.rot.setAttribute('y', f1(ly));
      pc.rot.setAttribute('text-anchor', fim ? 'end' : 'start');
      pc.call.classList.toggle('on', t > 0.9);
      pc.call.classList.toggle('mostra', at && !exCel);
    });
    $$('li', legenda).forEach((li, i) => {
      li.classList.toggle('ativo', i + 1 === ativo);
      li.classList.toggle('feito', ativo > 0 && i + 1 < ativo);
    });
  }
  if (legenda) {
    legenda.innerHTML = [...PECAS].sort((a, b) => a.n - b.n)
      .map(pc => `<li><span class="legenda__n">${pc.n}</span><b>${pc.nome}</b><span>${pc.desc}</span></li>`).join('');
  }
  montaExplodido();
  const trocaCel = () => { montaExplodido(); if (reduz) poeExplodido(1, 0); };
  if (mqCel.addEventListener) mqCel.addEventListener('change', trocaCel); else mqCel.addListener(trocaCel);

  /* ---------------- 5. orçamento e agendamento ---------------- */
  const orc = $('#orc'), form = $('#formOrc');
  const opSintomas = $('#opSintomas'), opTipos = $('#opTipos'), opServicos = $('#opServicos');
  const opDias = $('#opDias'), opHoras = $('#opHoras');
  const sugestao = $('#sugestao'), sugestaoTxt = $('#sugestaoTxt');
  const estimValor = $('#estimValor'), dica3 = $('#dica3');
  const voltar = $('#voltar'), seguir = $('#seguir');
  const os = $('#os');
  const ANO = new Date().getFullYear();

  opSintomas.innerHTML = SINTOMAS.map(s => `<label class="op"><input type="checkbox" name="sintoma" value="${s.id}"><span class="sint__cara"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="${s.ico}"/></svg>${s.nome}</span></label>`).join('');
  opTipos.innerHTML = TIPOS.map(t => `<label class="op"><input type="radio" name="tipo" value="${t.id}"><span class="tipo__cara">${svgCarro(t)}${t.nome}<small>${t.nota}</small></span></label>`).join('');
  opServicos.innerHTML = SERVICOS.map(s => `<label class="op"><input type="checkbox" name="servico" value="${s.id}"><span class="serv__cara"><span class="serv__caixa" aria-hidden="true"></span><span class="serv__nome">${s.nome}<span class="serv__tag" hidden>sugerido</span></span><span class="serv__desc">${s.desc}</span><span class="serv__preco">a partir de <b data-preco="${s.id}">${reais(s.base)}</b></span></span></label>`).join('');

  // dias: a partir de amanhã, 10 dias seguidos
  const SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const SEM_L = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const MES_L = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const hoje = new Date(); hoje.setHours(12, 0, 0, 0);
  const DIAS = [];
  for (let i = 1; i <= 10; i++) { const d = new Date(hoje); d.setDate(hoje.getDate() + i); DIAS.push(d); }
  const DIA = Object.fromEntries(DIAS.map(d => [iso(d), d]));
  opDias.innerHTML = DIAS.map(d => {
    const w = d.getDay(), fechado = w === 0;
    const em = fechado ? 'fechado' : w === 6 ? 'só manhã' : MES[d.getMonth()];
    const nomeAc = `${SEM_L[w]}, ${d.getDate()} de ${MES_L[d.getMonth()]}${fechado ? ', fechado' : w === 6 ? ', só de manhã' : ''}`;
    return `<label class="dia"><input type="radio" name="dia" value="${iso(d)}" aria-label="${nomeAc}"${fechado ? ' disabled' : ''}><span aria-hidden="true"><small>${SEM[w]}</small><b>${d.getDate()}</b><em>${em}</em></span></label>`;
  }).join('');
  const rotDia = d => `${SEM_L[d.getDay()]}, ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;

  const MANHA = ['07:30', '08:30', '09:30', '10:30'], TARDE = ['13:30', '14:30', '15:30', '16:30'];
  const rotHora = h => `${+h.slice(0, 2)}h${h.slice(3)}`;
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  function renderHoras(diaIso) {
    const d = DIA[diaIso];
    if (!d) { opHoras.innerHTML = '<p class="horas__vazio">Escolha um dia primeiro.</p>'; return; }
    const turnos = [['Manhã', MANHA]];
    if (d.getDay() !== 6) turnos.push(['Tarde', TARDE]);
    const todos = turnos.flatMap(([, hs]) => hs);
    const oc = Object.fromEntries(todos.map(h => [h, hash(diaIso + '|' + h) % 10 < 3]));
    if (todos.every(h => oc[h])) oc[todos[todos.length - 1]] = false;
    opHoras.innerHTML = turnos.map(([nome, hs]) => `<div class="turno"><h4>${nome}</h4><div class="turno__grade">${hs.map(h =>
      `<label class="hora"><input type="radio" name="hora" value="${h}"${oc[h] ? ' disabled' : ''}><span>${rotHora(h)}${oc[h] ? '<small>ocupado</small>' : ''}</span></label>`).join('')}</div></div>`).join('');
  }

  // serviços: os sugeridos pelos sintomas entram marcados, até a pessoa mexer neles
  const tocado = new Map();
  const marcados = nome => $$(`input[name="${nome}"]:checked`, form).map(i => i.value);
  const valor = nome => { const i = $(`input[name="${nome}"]:checked`, form); return i ? i.value : ''; };
  function aplicaSugestao() {
    const sug = new Set(marcados('sintoma').flatMap(id => SIN[id].servs));
    $$('input[name="servico"]', form).forEach(i => {
      $('.serv__tag', i.parentNode).hidden = !sug.has(i.value);
      if (!tocado.has(i.value)) i.checked = sug.has(i.value);
    });
    sugestao.hidden = sug.size === 0;
    sugestaoTxt.textContent = [...sug].map(id => S[id].nome).join(', ');
  }

  const kmLimpo = () => $('#km').value.replace(/[.\s]/g, '');
  function dados() {
    const tipo = valor('tipo');
    const servs = marcados('servico');
    const total = servs.reduce((a, id) => a + preco(id, tipo), 0);
    const km = kmLimpo();
    const carro = [tipo ? TIPO[tipo].nome : '', $('#modelo').value.trim(), $('#ano').value.trim(), /^\d+$/.test(km) ? (+km).toLocaleString('pt-BR') + ' km' : '']
      .filter(Boolean).join(' · ');
    const sint = marcados('sintoma').map(id => SIN[id].nome);
    const relato = $('#relato').value.trim();
    if (relato) sint.push(`"${relato}"`);
    const dia = valor('dia'), hora = valor('hora');
    return {
      tipo, servs, total, carro, sint,
      dia: dia ? rotDia(DIA[dia]) : '', hora: hora ? rotHora(hora) : '',
      leva: $('#levaBusca').checked, nome: $('#nome').value.trim(),
    };
  }

  let ultTotal = -1;
  function atualiza() {
    const d = dados();
    $$('[data-preco]', opServicos).forEach(b => { b.textContent = reais(preco(b.dataset.preco, d.tipo)); });
    dica3.textContent = 'Pode escolher mais de um. Na dúvida, marque o diagnóstico.' +
      (d.tipo && TIPO[d.tipo].mult > 1 ? ` Preços já ajustados para ${TIPO[d.tipo].nome}.` : '');
    const tot = d.total ? `<small>a partir de</small>${reais(d.total)}` : '';
    estimValor.innerHTML = tot || 'escolha um serviço';
    $('#oTotal').innerHTML = tot || '—';
    $('#oCarro').textContent = d.carro || '—';
    $('#oSint').textContent = d.sint.join(', ') || '—';
    $('#oServ').textContent = d.servs.map(id => S[id].nome).join(', ') || '—';
    $('#oDia').textContent = d.dia || '—';
    $('#oHora').textContent = d.hora || '—';
    $('#oLeva').textContent = d.leva ? 'sim' : 'não';
    $('#oNome').textContent = d.nome || '—';
    if (d.total !== ultTotal && ultTotal !== -1 && !reduz) {
      os.classList.remove('pisca'); void os.offsetWidth; os.classList.add('pisca');
    }
    ultTotal = d.total;
  }

  function erroDo(p) {
    if (p === 2) {
      if (!valor('tipo')) return { msg: 'Escolha o tipo do carro.', campo: $('input[name="tipo"]', form) };
      const modelo = $('#modelo');
      if (modelo.value.trim().length < 2) return { msg: 'Escreva o modelo do carro.', campo: modelo };
      const ano = $('#ano'), a = ano.value.trim();
      if (!/^\d{4}$/.test(a) || +a < 1980 || +a > ANO + 1) return { msg: `Escreva o ano com 4 números, entre 1980 e ${ANO + 1}.`, campo: ano };
      const km = kmLimpo();
      if (km && !/^\d{1,7}$/.test(km)) return { msg: 'Quilometragem só com números, ou deixe em branco.', campo: $('#km') };
    }
    if (p === 3 && !marcados('servico').length)
      return { msg: 'Escolha pelo menos um serviço. Na dúvida, marque o diagnóstico.', campo: $('input[name="servico"]', form) };
    if (p === 4) {
      if (!valor('dia')) return { msg: 'Escolha o dia em que você deixa o carro.', campo: $('input[name="dia"]:not(:disabled)', form) };
      if (!valor('hora')) return { msg: 'Escolha um horário livre.', campo: $('input[name="hora"]:not(:disabled)', form) };
    }
    if (p === 5 && $('#nome').value.trim().length < 2) return { msg: 'Escreva seu nome para a oficina saber com quem fala.', campo: $('#nome') };
    return null;
  }
  function limpaErros() {
    $$('.erro', form).forEach(e => { e.textContent = ''; });
    $$('[aria-invalid]', form).forEach(i => i.removeAttribute('aria-invalid'));
    $$('.campo.invalido', form).forEach(c => c.classList.remove('invalido'));
  }
  function mostraErro(p, err) {
    const caixa = $('#erro' + p);
    if (caixa) caixa.textContent = err.msg;
    if (err.campo) {
      const c = err.campo.closest('.campo');
      if (c) { c.classList.add('invalido'); err.campo.setAttribute('aria-invalid', 'true'); }
      err.campo.focus({ preventScroll: true });
      const r = err.campo.getBoundingClientRect();
      if (r.top < faixaPx() + 20 || r.bottom > innerHeight - 20) err.campo.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'center' });
    }
  }

  let passo = 1, maxPasso = 1;
  const barra = $('.passos-barra');
  function ir(n) {
    passo = n;
    orc.dataset.passo = n;
    limpaErros();
    $$('.etapa', form).forEach(e => { e.hidden = +e.dataset.etapa !== n; });
    $$('button', barra).forEach(b => {
      const k = +b.dataset.ir;
      b.disabled = k > maxPasso;
      if (k === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      b.classList.toggle('feito', k < maxPasso && k !== n);
    });
    voltar.hidden = n === 1;
    seguir.textContent = n === 5 ? 'Enviar pelo WhatsApp' : 'Continuar →';
    seguir.classList.toggle('zap', n === 5);
    const alvo = $(`.etapa[data-etapa="${n}"] legend, .etapa[data-etapa="${n}"] .etapa__tit`);
    if (alvo) alvo.focus({ preventScroll: true });
    const topo = barra.getBoundingClientRect().top;
    if (topo < faixaPx() || topo > innerHeight * 0.45) scrollTo({ top: scrollY + topo - faixaPx() - 14, behavior: reduz ? 'auto' : 'smooth' });
  }

  function mensagem() {
    const d = dados();
    return [
      `Olá, Giro Alto! Aqui é ${d.nome}.`,
      'Quero orçar e agendar um serviço:',
      `• Carro: ${d.carro}`,
      `• O que está fazendo: ${d.sint.length ? d.sint.join(', ') : 'não sei dizer, quero uma avaliação'}`,
      `• Serviços: ${d.servs.map(id => S[id].nome).join(', ')}`,
      `• Estimativa: a partir de ${reais(d.total)} (sei que o valor final sai depois da avaliação)`,
      `• Dia: ${d.dia}`,
      `• Horário: ${d.hora} (deixar o carro)`,
      `• Levar e buscar: ${d.leva ? 'sim' : 'não'}`,
      'Pode confirmar?',
    ].join('\n');
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const err = erroDo(passo);
    if (err) { mostraErro(passo, err); return; }
    if (passo < 5) { maxPasso = Math.max(maxPasso, passo + 1); ir(passo + 1); return; }
    for (let p = 2; p <= 5; p++) {
      const er = erroDo(p);
      if (er) { ir(p); mostraErro(p, er); return; }
    }
    abreModal(mensagem());
  });
  voltar.addEventListener('click', () => { if (passo > 1) ir(passo - 1); });
  barra.addEventListener('click', e => {
    const b = e.target.closest('button[data-ir]');
    if (b && !b.disabled) ir(+b.dataset.ir);
  });
  form.addEventListener('change', e => {
    const t = e.target;
    if (t.name === 'sintoma') aplicaSugestao();
    if (t.name === 'servico') tocado.set(t.value, t.checked);
    if (t.name === 'dia') renderHoras(t.value);
    atualiza();
  });
  form.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'ano') t.value = t.value.replace(/\D/g, '');
    if (t.id === 'km') t.value = t.value.replace(/[^\d.]/g, '');
    if (t.getAttribute('aria-invalid')) { t.removeAttribute('aria-invalid'); const c = t.closest('.campo'); if (c) c.classList.remove('invalido'); }
    const caixa = $('#erro' + passo);
    if (caixa && caixa.textContent) caixa.textContent = '';
    atualiza();
  });
  form.addEventListener('change', () => { const caixa = $('#erro' + passo); if (caixa) caixa.textContent = ''; });

  function marcaSintoma(id) {
    const i = $(`input[name="sintoma"][value="${id}"]`, form);
    if (i) i.checked = true;
    aplicaSugestao(); atualiza();
    if (passo !== 1) ir(1);
    vaiPara('#orcamento');
  }
  function marcaServico(id) {
    const i = $(`input[name="servico"][value="${id}"]`, form);
    if (i) { i.checked = true; tocado.set(id, true); }
    atualiza();
    vaiPara('#orcamento');
  }
  placas.addEventListener('click', e => {
    const b = e.target.closest('[data-serv]');
    if (b) marcaServico(b.dataset.serv);
  });
  atualiza();

  /* ---------------- 6. engrenagens ---------------- */
  const engSvg = $('#engrenagens');
  const ENG = [];
  if (engSvg) {
    const M = 16;
    const caminho = n => {
      const r = M * n / 2, ro = r + M, rr = r - 1.25 * M, tp = 2 * Math.PI / n;
      const P = (rad, a) => `${f1(rad * Math.cos(a))} ${f1(rad * Math.sin(a))}`;
      let d = `M${P(rr, -0.3 * tp)}`;
      for (let i = 0; i < n; i++) {
        const c = i * tp;
        d += `L${P(ro, c - 0.15 * tp)}L${P(ro, c + 0.15 * tp)}L${P(rr, c + 0.3 * tp)}A${f1(rr)} ${f1(rr)} 0 0 1 ${P(rr, c + 0.7 * tp)}`;
      }
      d += 'Z';
      const h = r * 0.2;
      d += `M${f1(h)} 0A${f1(h)} ${f1(h)} 0 1 0 ${f1(-h)} 0A${f1(h)} ${f1(h)} 0 1 0 ${f1(h)} 0Z`;
      if (n >= 14) {
        const furos = n >= 20 ? 6 : 5, rf = (rr - h) * 0.27, rc = (rr + h) / 2;
        for (let i = 0; i < furos; i++) {
          const a = i * 2 * Math.PI / furos + Math.PI / furos;
          const x = rc * Math.cos(a), y = rc * Math.sin(a);
          d += `M${f1(x + rf)} ${f1(y)}A${f1(rf)} ${f1(rf)} 0 1 0 ${f1(x - rf)} ${f1(y)}A${f1(rf)} ${f1(rf)} 0 1 0 ${f1(x + rf)} ${f1(y)}Z`;
        }
      }
      return d;
    };
    const g1 = { n: 24, x: 620, y: 290, cor: '#22282d' };
    const ang12 = 140, ang23 = 70;
    const d12 = M * (24 + 14) / 2, d23 = M * (14 + 10) / 2;
    const g2 = { n: 14, x: g1.x + d12 * Math.cos(ang12 * Math.PI / 180), y: g1.y + d12 * Math.sin(ang12 * Math.PI / 180), cor: '#ff6a13' };
    const g3 = { n: 10, x: g2.x + d23 * Math.cos(ang23 * Math.PI / 180), y: g2.y + d23 * Math.sin(ang23 * Math.PI / 180), cor: '#3a4148' };
    [g1, g2, g3].forEach(g => {
      g.el = svgEl('path', { d: caminho(g.n), class: 'eng', fill: g.cor }, engSvg);
      svgEl('circle', { cx: f1(g.x), cy: f1(g.y), r: 9, fill: '#9aa3ab' }, engSvg);
      ENG.push(g);
    });
    ENG.fase = θ1 => {
      const θ2 = -(24 / 14) * θ1 + ang12 * (1 + 24 / 14) + 180 - 180 / 14;
      const θ3 = -(14 / 10) * θ2 + ang23 * (1 + 14 / 10) + 180 - 180 / 10;
      [θ1, θ2, θ3].forEach((θ, i) => ENG[i].el.setAttribute('transform', `translate(${f1(ENG[i].x)} ${f1(ENG[i].y)}) rotate(${(θ % 360).toFixed(2)})`));
    };
    ENG.fase(6);
  }

  /* ---------------- 7. aberta ou fechada (horário de Chapecó) ---------------- */
  const sinal = $('#sinal');
  function placa() {
    if (!sinal) return;
    let w = new Date().getDay(), min = new Date().getHours() * 60 + new Date().getMinutes();
    try {
      const partes = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      const g = t => (partes.find(p => p.type === t) || {}).value;
      const mapa = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      let h = +g('hour'); if (h === 24) h = 0;
      w = mapa[g('weekday')]; min = h * 60 + +g('minute');
    } catch (e) { /* usa o relógio local */ }
    const fecha = w >= 1 && w <= 5 ? 18 * 60 : w === 6 ? 12 * 60 : 0;
    const aberta = fecha && min >= 450 && min < fecha;
    sinal.classList.toggle('fechado', !aberta);
    $('#sinalTxt').textContent = aberta ? 'ABERTA' : 'FECHADA';
    $('#sinalSub').textContent = aberta ? `agora · fecha às ${w === 6 ? '12h' : '18h'}`
      : (min < 450 && w >= 1) ? 'abre hoje às 7h30' : w <= 5 ? 'abre amanhã às 7h30' : 'abre segunda às 7h30';
  }
  placa();
  setInterval(placa, 60000);

  /* ---------------- aviso de WhatsApp (demonstração) ---------------- */
  const modal = $('#modal');
  function abreModal(txt) {
    $('#mensagem').textContent = txt;
    if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
  }
  $('#fecharModal').addEventListener('click', () => (modal.close ? modal.close() : modal.removeAttribute('open')));
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
  const MSG_PADRAO = 'Olá, Giro Alto! Quero fazer um orçamento para o meu carro. Qual o próximo horário livre?';
  const flut = $('#whatsFlut');
  flut.addEventListener('click', () => abreModal(MSG_PADRAO));
  $('#fimWhats').addEventListener('click', () => abreModal(MSG_PADRAO));
  const zonas = [$('#orc'), $('#fim')].filter(Boolean);
  const flutua = () => {
    const sobre = zonas.some(z => { const r = z.getBoundingClientRect(); return r.top < innerHeight * 0.85 && r.bottom > innerHeight * 0.15; });
    flut.classList.toggle('on', scrollY > innerHeight * 0.8 && !sobre);
  };
  addEventListener('scroll', flutua, { passive: true });
  flutua();

  /* ---------------- revelar ao rolar ---------------- */
  $$('.como li').forEach((li, i) => { li.classList.add('surge'); li.style.transitionDelay = i * 90 + 'ms'; });
  const alvosRev = $$('.cab, .surge');
  if (reduz || !('IntersectionObserver' in window)) alvosRev.forEach(a => a.classList.add('visivel'));
  else {
    const io = new IntersectionObserver(ents => ents.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('visivel');
      io.unobserve(en.target);
      if (en.target.classList.contains('placa')) setTimeout(() => { en.target.style.transitionDelay = ''; }, 1400);
    }), { rootMargin: '0px 0px -10% 0px' });
    alvosRev.forEach(a => io.observe(a));
  }

  /* ---------------- movimento ---------------- */
  const planta = $('#planta'), plantaPalco = $('.planta__palco');
  const fim = $('#fim'), fimSpans = $$('.fim__gigante span');
  const progPlanta = () => {
    const r = planta.getBoundingClientRect(), total = planta.offsetHeight - plantaPalco.offsetHeight;
    return total > 0 ? clamp((faixaPx() - r.top) / total) : 1;
  };

  if (reduz) {
    desenhaGiro(3.1, 0);
    luzesOn(5);
    poeExplodido(1, 0);
    return;
  }

  const visivel = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
  const t0 = performance.now();
  let rpm = 0, vRpm = 0, tAnt = t0, ultY = scrollY, velS = 0, posFaixa = 0;

  function quadro(t) {
    const dtf = Math.min(3, (t - tAnt) / 16.67); tAnt = t;
    const y = scrollY;
    velS = lerp(velS, y - ultY, 0.25); ultY = y;
    const ti = t - t0;

    // conta-giros: partida, depois acompanha a rolagem
    if (palco && visivel(abre)) {
      const total = abre.offsetHeight - palco.offsetHeight;
      const p = total > 0 ? clamp((faixaPx() - abre.getBoundingClientRect().top) / total) : 0;
      if (ti < 1650) {
        if (ti < 260) rpm = 0;
        else if (ti < 860) rpm = 8 * (1 - Math.pow(1 - (ti - 260) / 600, 3));
        else rpm = lerp(8, 0.85, suave((ti - 860) / 790));
        vRpm = 0;
        luzesOn(ti < 950 ? 0 : Math.floor((ti - 950) / 140) + 1);
      } else {
        luzesOn(5);
        let alvo = 0.85 + 7.0 * clamp(p / 0.8) + Math.sin(t / 190) * 0.03;
        vRpm += (alvo - rpm) * 0.1 * dtf;
        vRpm *= Math.pow(0.8, dtf);
        rpm += vRpm * dtf;
        if (rpm > 6.6) rpm += (Math.random() - 0.5) * 0.14;
        rpm = clamp(rpm, 0, 8.2);
      }
      desenhaGiro(rpm, t);
      const q = palco.classList.contains('quente');
      const sx = q ? (Math.random() - 0.5) * 4 : 0, sy = q ? (Math.random() - 0.5) * 4 : 0;
      painelGiro.style.transform = `translate3d(${sx.toFixed(1)}px,${(sy - p * 26).toFixed(1)}px,0) scale(${(1 + p * 0.06).toFixed(4)})`;
      if (role) role.style.opacity = p > 0.03 ? '0' : '';
    }

    // faixa laranja: letreiro acelera com a rolagem, marca de pneu aparece
    if (faixa && visivel(faixa)) {
      const meio = trilho.scrollWidth / 2;
      posFaixa -= (1.1 + Math.min(Math.abs(velS) * 0.55, 28)) * dtf;
      if (posFaixa <= -meio) posFaixa += meio;
      trilho.style.transform = `translate3d(${posFaixa.toFixed(1)}px,0,0)`;
      const rf = faixa.getBoundingClientRect();
      faixa.style.setProperty('--rastro', clamp((innerHeight - rf.top) / (innerHeight * 0.7)).toFixed(3));
    }

    // freio explodido
    if (planta && visivel(planta)) {
      const q = progPlanta();
      const ativo = 1 + Math.min(6, Math.floor(clamp((q - 0.3) / 0.68) * 7));
      poeExplodido(clamp(q / 0.36), ativo);
    }

    // engrenagens giram com a rolagem
    if (engSvg && ENG.fase && visivel(engSvg)) ENG.fase(y * 0.14);

    // chamada final: as duas linhas se encontram no meio
    if (fim && visivel(fim)) {
      const rf = fim.getBoundingClientRect();
      const off = 1 - clamp((innerHeight - rf.top) / (innerHeight * 0.75));
      if (fimSpans[0]) fimSpans[0].style.transform = `translate3d(${(-off * 28).toFixed(2)}%,0,0)`;
      if (fimSpans[1]) fimSpans[1].style.transform = `translate3d(${(off * 28).toFixed(2)}%,0,0)`;
    }

    requestAnimationFrame(quadro);
  }
  desenhaGiro(0, 0);
  luzesOn(0);
  poeExplodido(0, 1);
  requestAnimationFrame(quadro);
})();
