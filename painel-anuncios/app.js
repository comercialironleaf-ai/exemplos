/* Painel de Anúncios · Velá Estética (empresa fictícia) · exemplo da Ironleaf
   Todos os números são dados de exemplo, gerados aqui com semente fixa. */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- formatação ---------- */
  const fmtR0 = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  const fmtR2 = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtN = new Intl.NumberFormat('pt-BR');
  const fmtP = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
  const reais = v => fmtR0.format(Math.round(v));
  const reais2 = v => fmtR2.format(v);
  const num = v => fmtN.format(v);
  const pct = v => fmtP.format(v * 100) + '%';
  const SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const dd = n => String(n).padStart(2, '0');
  const dataCurta = d => `${dd(d.getDate())}/${dd(d.getMonth() + 1)}`;
  const dataLonga = d => `${dataCurta(d)}/${d.getFullYear()}`;

  /* ---------- dados de exemplo (semente fixa) ---------- */
  const N = 180;                          // dias gerados: 90 do maior período + 90 anteriores
  const FIM = new Date(2026, 11, 14);     // último dia com dados: 14/12/2026
  const DATAS = Array.from({ length: N }, (_, i) => {
    const d = new Date(FIM); d.setDate(FIM.getDate() - (N - 1 - i)); return d;
  });

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const rnd = mulberry32(20261214);
  function poisson(l) {
    if (l <= 0) return 0;
    if (l > 40) {
      const z = Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
      return Math.max(0, Math.round(l + z * Math.sqrt(l)));
    }
    const L = Math.exp(-l); let k = 0, p = 1;
    do { k++; p *= rnd(); } while (p > L);
    return k - 1;
  }
  function binom(n, p) { let k = 0; for (let i = 0; i < n; i++) if (rnd() < p) k++; return k; }

  /* desde / ate = dias atrás (0 = 14/12). gasto = R$ por dia; cpc = custo por clique;
     cpl = custo por contato esperado; ag = parte dos contatos que agenda; vem = parte que comparece;
     zap = parte dos contatos que chega pelo WhatsApp (o resto, pelo formulário) */
  const CAMPANHAS = [
    { id: 'limpeza-dez', nome: 'Limpeza de pele · dezembro', canal: 'meta', desde: 13, ate: 0, gasto: 30, cpc: 0.88, cpl: 13, ag: 0.36, vem: 0.86, zap: 0.78 },
    { id: 'limpeza-nov', nome: 'Limpeza de pele · novembro', canal: 'meta', desde: 44, ate: 14, gasto: 24, cpc: 0.95, cpl: 15, ag: 0.32, vem: 0.84, zap: 0.76 },
    { id: 'harmo-remk', nome: 'Harmonização · remarketing', canal: 'meta', desde: 179, ate: 0, gasto: 13, cpc: 1.25, cpl: 16, ag: 0.31, vem: 0.88, zap: 0.82 },
    { id: 'toxina-semelhante', nome: 'Toxina botulínica · público semelhante', canal: 'meta', desde: 68, ate: 0, gasto: 19, cpc: 1.05, cpl: 25, ag: 0.15, vem: 0.78, zap: 0.7 },
    { id: 'drenagem-verao', nome: 'Drenagem linfática · verão', canal: 'meta', desde: 40, ate: 0, gasto: 16, cpc: 0.8, cpl: 14, ag: 0.3, vem: 0.82, zap: 0.8 },
    { id: 'insta-perfil', nome: 'Mensagens no Instagram · perfil', canal: 'meta', desde: 179, ate: 75, gasto: 14, cpc: 0.7, cpl: 12, ag: 0.27, vem: 0.84, zap: 0.95 },
    { id: 'g-laser', nome: 'Pesquisa Google · depilação a laser', canal: 'google', desde: 179, ate: 0, gasto: 24, cpc: 2.6, cpl: 21, ag: 0.42, vem: 0.9, zap: 0.5 },
    { id: 'g-limpeza', nome: 'Pesquisa Google · limpeza de pele', canal: 'google', desde: 120, ate: 0, gasto: 13, cpc: 2.1, cpl: 19, ag: 0.33, vem: 0.88, zap: 0.48 },
    { id: 'g-marca', nome: 'Pesquisa Google · nome da clínica', canal: 'google', desde: 179, ate: 0, gasto: 6, cpc: 0.9, cpl: 6, ag: 0.46, vem: 0.92, zap: 0.55 },
    { id: 'g-maps', nome: 'Google Maps · estética perto de mim', canal: 'google', desde: 179, ate: 0, gasto: 8, cpc: 1.4, cpl: 11, ag: 0.3, vem: 0.86, zap: 0.62 },
    { id: 'g-display', nome: 'Rede de Display · banners', canal: 'google', desde: 95, ate: 0, gasto: 11, cpc: 0.42, cpl: 30, ag: 0.19, vem: 0.8, zap: 0.4 }
  ];
  const RITMO_SEMANA = [0.7, 1.12, 1.1, 1.05, 1.02, 0.96, 0.78]; // contatos por dia da semana (dom..sáb)

  CAMPANHAS.forEach(c => { c.ini = N - 1 - c.desde; c.fimI = N - 1 - c.ate; c.d = new Array(N).fill(null); });
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    const estacao = 0.82 + 0.28 * t + (i > N - 25 ? 0.12 : 0); // verba sobe perto do fim do ano
    const semana = RITMO_SEMANA[DATAS[i].getDay()];
    for (const c of CAMPANHAS) {
      if (i < c.ini || i > c.fimI) continue;
      const aquece = Math.min(1, 0.55 + (i - c.ini) * 0.09); // primeiros dias gastam menos
      const invest = Math.round(c.gasto * estacao * aquece * (0.78 + rnd() * 0.44) * 100) / 100;
      const cliques = poisson(invest / (c.cpc * (0.88 + rnd() * 0.24)));
      const taxa = Math.min(0.6, (c.cpc / c.cpl) * semana);
      const contatos = Math.min(cliques, poisson(cliques * taxa));
      const zap = binom(contatos, c.zap);
      const agend = binom(contatos, c.ag);
      const comp = binom(agend, c.vem);
      c.d[i] = { invest, cliques, zap, form: contatos - zap, agend, comp };
    }
  }

  /* ---------- somas ---------- */
  const zero = () => ({ invest: 0, cliques: 0, zap: 0, form: 0, agend: 0, comp: 0 });
  const somaEm = (a, r) => { a.invest += r.invest; a.cliques += r.cliques; a.zap += r.zap; a.form += r.form; a.agend += r.agend; a.comp += r.comp; };
  const contatosDe = t => t.zap + t.form;
  const div = (a, b) => (b > 0 ? a / b : null);

  function somar(ini, fim, canal) {
    const tot = zero(), porCanal = { meta: zero(), google: zero() }, porCamp = new Map(), diario = [];
    for (let i = ini; i <= fim; i++) {
      const dia = zero();
      for (const c of CAMPANHAS) {
        const r = c.d[i]; if (!r) continue;
        somaEm(porCanal[c.canal], r);
        if (canal !== 'todos' && c.canal !== canal) continue;
        somaEm(dia, r); somaEm(tot, r);
        if (!porCamp.has(c.id)) porCamp.set(c.id, zero());
        somaEm(porCamp.get(c.id), r);
      }
      dia.i = i; diario.push(dia);
    }
    return { tot, porCanal, porCamp, diario };
  }

  /* ---------- ícones (um só conjunto, traço 1.75) ---------- */
  const P = {
    resumo: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/>',
    dia: '<path d="M4 4v16h16"/><path d="m8 14 3.5-3.5 3 3L19 9"/>',
    funil: '<path d="M4 5h16l-6 7.5v5.5l-4 2v-7.5z"/>',
    campanhas: '<path d="M4 10.5v3a1 1 0 0 0 1 1h2.5L13 18V6L7.5 9.5H5a1 1 0 0 0-1 1z"/><path d="M16.5 9.5a3.5 3.5 0 0 1 0 5"/><path d="M19 7a7 7 0 0 1 0 10"/>',
    sugestao: '<path d="M9.5 17.5h5"/><path d="M10.5 20.5h3"/><path d="M12 3.5a5.8 5.8 0 0 0-3.4 10.5c.6.5.9 1.1.9 1.9v.1h5v-.1c0-.8.3-1.4.9-1.9A5.8 5.8 0 0 0 12 3.5z"/>',
    busca: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    sino: '<path d="M6.5 9a5.5 5.5 0 0 1 11 0c0 5.5 2.5 7.5 2.5 7.5H4s2.5-2 2.5-7.5"/><path d="M10.2 20a2 2 0 0 0 3.6 0"/>',
    recomecar: '<path d="M4 12a8 8 0 1 0 2.6-5.9L4 8.5"/><path d="M4 4v4.5h4.5"/>',
    chevron: '<path d="m6.5 9.5 5.5 5.5 5.5-5.5"/>',
    agenda: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/><path d="m9.5 15 1.8 1.8 3.4-3.4"/>',
    social: '<circle cx="17.5" cy="5.5" r="2.5"/><circle cx="6.5" cy="12" r="2.5"/><circle cx="17.5" cy="18.5" r="2.5"/><path d="m8.7 13.3 6.6 3.9M15.3 6.8l-6.6 3.9"/>',
    invest: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18"/><path d="M7 14.5h4"/>',
    cliques: '<path d="m5 4 5.6 15.5 2.3-6.6 6.6-2.3z"/><path d="m13.5 13.5 5 5"/>',
    contatos: '<path d="M20 11.6a7.9 7.9 0 0 1-11.4 7.1L4 20l1.3-4.3A7.9 7.9 0 1 1 20 11.6z"/>',
    cpl: '<path d="M3.5 12.6V4.5a1 1 0 0 1 1-1h8.1l8 8a1.5 1.5 0 0 1 0 2.1l-6.9 6.9a1.5 1.5 0 0 1-2.1 0z"/><circle cx="8.5" cy="8.5" r="1.3"/>',
    cpa: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".9"/>',
    pausar: '<circle cx="12" cy="12" r="8.5"/><path d="M10 9v6M14 9v6"/>',
    mover: '<path d="M4.5 8h14"/><path d="m15 4.5 3.5 3.5-3.5 3.5"/><path d="M19.5 16h-14"/><path d="m9 12.5-3.5 3.5L9 19.5"/>',
    reforcar: '<path d="m3.5 17 5.5-5.5 4 4 7.5-7.5"/><path d="M14.5 8h6v6"/>',
    faltas: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    ajuda: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.7"/><path d="M12 17h.01"/>',
    seta: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    baixo: '<path d="M12 5v14"/><path d="m6.5 13.5 5.5 5.5 5.5-5.5"/>',
    x: '<path d="M7 7l10 10M17 7 7 17"/>',
    vazio: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/><path d="M8.5 11h5"/>'
  };
  const ic = nome => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${P[nome] || ''}</svg>`;
  $$('[data-ic]').forEach(el => { el.innerHTML = ic(el.dataset.ic); });

  /* ---------- estado ---------- */
  const CHAVE = 'ironleaf-painel-anuncios';
  const padrao = () => ({ periodo: 30, canal: 'todos', ordem: { col: 'invest', dir: 'desc' } });
  let estado = padrao();
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) || 'null');
    if (salvo && [7, 30, 90].includes(salvo.periodo) && ['todos', 'meta', 'google'].includes(salvo.canal)) estado = { ...padrao(), ...salvo };
  } catch (e) { /* sem armazenamento: segue com o padrão */ }
  const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (e) { /* ignora */ } };

  let busca = ''; // busca da barra de topo (não fica salva)
  let atual = null, anterior = null, intervalo = null, recente = null;

  function calcular() {
    const n = estado.periodo;
    const fim = N - 1, ini = N - n;
    const pFim = ini - 1, pIni = ini - n;
    intervalo = { ini, fim, pIni, pFim };
    atual = somar(ini, fim, estado.canal);
    anterior = somar(pIni, pFim, estado.canal);
    recente = somar(N - 20, N - 1, estado.canal).diario; // para as minilinhas (14 dias + 6 de janela)
  }

  const semAcento = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const esc = s => s.replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

  /* ---------- topo e filtros ---------- */
  const NOME_CANAL = { todos: 'todos os canais', meta: 'Meta (Instagram/Facebook)', google: 'Google' };
  function desenharTopo() {
    const { ini, fim, pIni, pFim } = intervalo;
    $('#periodoTxt').innerHTML =
      `Últimos ${estado.periodo} dias, <strong>${dataCurta(DATAS[ini])} a ${dataLonga(DATAS[fim])}</strong> · ${NOME_CANAL[estado.canal]} · comparado a ${dataCurta(DATAS[pIni])} a ${dataCurta(DATAS[pFim])}`;
    $$('#fPeriodo button').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.periodo) === estado.periodo)));
    $$('#fCanal button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.canal === estado.canal)));
  }

  /* ---------- cartões ---------- */
  const SETA_SOBE = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 9.5v-7M3 5.5l3-3 3 3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const SETA_DESCE = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 2.5v7M3 6.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const IGUAL = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6h7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';

  function variacao(cur, prev, bom) {
    if (cur == null || prev == null || prev === 0) {
      return '<span class="var">sem base</span>';
    }
    const p = (cur - prev) / prev;
    const dir = Math.abs(p) < 0.005 ? 'igual' : (p > 0 ? 'sobe' : 'desce');
    const classe = !bom || dir === 'igual' ? '' : (dir === bom ? ' var--bom' : ' var--ruim');
    const seta = dir === 'sobe' ? SETA_SOBE : dir === 'desce' ? SETA_DESCE : IGUAL;
    const palavra = dir === 'sobe' ? 'subiu' : dir === 'desce' ? 'caiu' : 'ficou igual';
    const leitura = dir === 'igual' ? `ficou igual aos ${estado.periodo} dias anteriores` : `${palavra} ${pct(Math.abs(p))} contra os ${estado.periodo} dias anteriores`;
    return `<span class="var${classe}" title="${leitura}">${seta}<span aria-hidden="true">${dir === 'igual' ? '0%' : pct(Math.abs(p))}</span><span class="sr">${leitura}</span></span><span class="var__vs" aria-hidden="true">vs. anterior</span>`;
  }

  const DICAS = {
    cpl: '<b>Custo por contato</b> é quanto o anúncio custou, em média, para uma pessoa chamar no WhatsApp ou mandar o formulário. Conta: investimento ÷ contatos.',
    cpa: '<b>Custo por agendamento</b> é quanto custou, em média, cada horário marcado que veio do anúncio. Conta: investimento ÷ agendamentos. É o número que mostra se o anúncio se paga.',
    cliques: '<b>Cliques</b> são as vezes que alguém tocou no anúncio para ver mais. Clique ainda não é cliente.'
  };
  const dica = (id, nome) =>
    `<span class="dica"><button type="button" class="dica__btn" aria-label="O que é ${nome}?" aria-expanded="false" aria-describedby="dica-${id}">${ic('ajuda')}</button><span class="dica__balao" role="tooltip" id="dica-${id}">${DICAS[id]}</span></span>`;

  const KPIS = [
    { id: 'invest', rot: 'Investimento', v: t => t.invest, f: reais, bom: null, sub: t => `${reais(div(t.invest, estado.periodo))} por dia, em média` },
    { id: 'cliques', rot: 'Cliques', v: t => t.cliques, f: num, bom: 'sobe', dica: 'cliques', sub: t => t.invest ? `${reais2(div(t.invest, t.cliques) || 0)} por clique` : '' },
    { id: 'contatos', rot: 'Contatos', v: contatosDe, f: num, bom: 'sobe', sub: t => `${num(t.zap)} WhatsApp · ${num(t.form)} formulário` },
    { id: 'agend', rot: 'Agendamentos', ic: 'agenda', v: t => t.agend, f: num, bom: 'sobe', sub: t => `${num(t.comp)} compareceram` },
    { id: 'cpl', rot: 'Custo por contato', v: t => div(t.invest, contatosDe(t)), f: reais2, bom: 'desce', dica: 'cpl', razao: true, sub: () => 'investimento ÷ contatos' },
    { id: 'cpa', rot: 'Custo por agendamento', v: t => div(t.invest, t.agend), f: reais2, bom: 'desce', dica: 'cpa', razao: true, destaque: true, sub: () => 'investimento ÷ agendamentos' }
  ];

  // minilinha dos últimos 14 dias (custos usam a média móvel de 7 dias)
  function serie14(k) {
    const out = [];
    for (let j = 6; j < recente.length; j++) {
      if (k.razao) {
        const s = zero();
        for (let w = j - 6; w <= j; w++) somaEm(s, recente[w]);
        out.push(k.v(s));
      } else out.push(k.v(recente[j]));
    }
    return out;
  }
  function sparkline(vals) {
    const ok = vals.filter(v => v != null);
    if (ok.length < 2) return '';
    const min = Math.min(...ok), max = Math.max(...ok), amp = max - min || 1;
    const W = 100, H = 30, n = vals.length;
    const pts = [];
    vals.forEach((v, i) => { if (v != null) pts.push([(i / (n - 1)) * W, 3 + (1 - (v - min) / amp) * (H - 6)]); });
    const linha = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
    const ult = pts[pts.length - 1];
    return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path class="a" d="${linha} L${ult[0].toFixed(1)},${H} L${pts[0][0].toFixed(1)},${H} Z"/>
      <path class="l" d="${linha}"/>
      <path class="p" d="M${ult[0].toFixed(1)},${ult[1].toFixed(1)}h0"/></svg>`;
  }

  function desenharKpis() {
    $('#kpis').innerHTML = KPIS.map(k => {
      const cur = k.v(atual.tot), prev = k.v(anterior.tot);
      return `<article class="kpi${k.destaque ? ' kpi--destaque' : ''}">
        <div class="kpi__topo"><span class="kpi__icone">${ic(k.ic || k.id)}</span><p class="kpi__rot">${k.rot}</p>${k.dica ? dica(k.dica, k.rot.toLowerCase()) : ''}</div>
        <p class="kpi__val">${cur == null ? '—' : k.f(cur)}</p>
        <div class="kpi__linha">${variacao(cur, prev, k.bom)}</div>
        <p class="kpi__sub">${k.sub(atual.tot)}</p>
        ${sparkline(serie14(k))}
      </article>`;
    }).join('');
  }

  /* ---------- gráfico ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  let grafico = null; // guarda medidas para a dica

  function tetoBonito(v) {
    if (v <= 0) return 4;
    const bruto = v / 4;
    const mag = Math.pow(10, Math.floor(Math.log10(bruto)));
    const passo = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= bruto);
    return passo * 4;
  }
  // barra com topo arredondado e base reta
  function barra(x0, y0, w, base) {
    const h = base - y0, r = Math.min(4, w / 2, h);
    const f = v => v.toFixed(1);
    return `M${f(x0)},${f(base)}V${f(y0 + r)}Q${f(x0)},${f(y0)} ${f(x0 + r)},${f(y0)}H${f(x0 + w - r)}Q${f(x0 + w)},${f(y0)} ${f(x0 + w)},${f(y0 + r)}V${f(base)}Z`;
  }

  function desenharGrafico() {
    const area = $('#grafico');
    const W = Math.max(280, Math.round(area.clientWidth));
    const estreito = W < 560;
    const H = estreito ? 220 : 264;
    const m = { t: 12, r: estreito ? 24 : 34, b: 28, l: estreito ? 44 : 54 };
    const dias = atual.diario, n = dias.length;
    const iw = W - m.l - m.r, ih = H - m.t - m.b, passo = iw / n;
    const maxI = tetoBonito(Math.max(...dias.map(d => d.invest)));
    const maxA = Math.max(4, Math.ceil(Math.max(...dias.map(d => d.agend)) / 4) * 4);
    const x = i => m.l + passo * (i + 0.5);
    const yI = v => m.t + ih - (v / maxI) * ih;
    const yA = v => m.t + ih - (v / maxA) * ih;
    const base = m.t + ih;

    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="${NS}" tabindex="0" role="img"
      aria-label="Gráfico do investimento e dos agendamentos por dia, ${n} dias. Use as setas para ver cada dia.">
      <defs><linearGradient id="gradInvest" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#c98f78" stop-opacity=".2"/><stop offset="1" stop-color="#c98f78" stop-opacity="0"/>
      </linearGradient></defs>`;
    for (let k = 0; k <= 4; k++) {
      const y = m.t + ih - (k / 4) * ih;
      s += `<line class="${k ? 'g-grade' : 'g-base'}" x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}"${k ? ' stroke-dasharray="2 4"' : ''}/>`;
      s += `<text class="g-eixo" x="${m.l - 8}" y="${y + 4}" text-anchor="end">${k === 0 ? 'R$ 0' : reais(maxI * k / 4).replace(/ /g, ' ')}</text>`;
      s += `<text class="g-eixo" x="${W - m.r + 8}" y="${y + 4}">${maxA * k / 4}</text>`;
    }
    const bw = Math.max(2, Math.min(passo * 0.62, 18));
    s += '<g id="gBarras">' + dias.map((d, i) =>
      d.agend ? `<path class="g-barra" d="${barra(x(i) - bw / 2, yA(d.agend), bw, base)}"/>` : '<path d=""/>'
    ).join('') + '</g>';
    const pts = dias.map((d, i) => `${x(i).toFixed(1)},${yI(d.invest).toFixed(1)}`);
    s += `<path class="g-area" d="M${x(0).toFixed(1)},${base} L${pts.join(' L')} L${x(n - 1).toFixed(1)},${base} Z"/>`;
    s += `<path class="g-linha" d="M${pts.join(' L')}"/>`;
    const cada = n <= 7 ? 1 : n <= 30 ? (estreito ? 7 : 4) : (estreito ? 30 : 14);
    dias.forEach((d, i) => {
      if ((n - 1 - i) % cada !== 0) return;
      const dt = DATAS[d.i];
      const rot = n <= 7 && !estreito ? `${SEMANA[dt.getDay()].slice(0, 3)} ${dataCurta(dt)}` : dataCurta(dt);
      s += `<text class="g-eixo" x="${x(i)}" y="${H - 6}" text-anchor="middle">${rot}</text>`;
    });
    s += `<line class="g-guia" id="gGuia" x1="0" x2="0" y1="${m.t}" y2="${base}" visibility="hidden"/>`;
    s += `<circle class="g-foco" id="gFoco" r="4.5" cx="0" cy="0" visibility="hidden"/>`;
    s += `<rect id="gToque" x="${m.l}" y="0" width="${iw}" height="${H}" fill="transparent"/>`;
    s += '</svg><div class="dica-g" id="dicaG" aria-hidden="true"></div><p class="sr" id="graficoVivo" aria-live="polite"></p>';
    area.innerHTML = s;
    grafico = { W, H, m, passo, n, x, yI, base, sel: null };

    const svg = $('svg', area);
    const indice = ev => {
      const r = svg.getBoundingClientRect();
      const px = (ev.clientX - r.left) * (W / r.width);
      return Math.max(0, Math.min(n - 1, Math.floor((px - m.l) / passo)));
    };
    svg.addEventListener('pointermove', ev => mostrarDia(indice(ev)));
    svg.addEventListener('pointerdown', ev => mostrarDia(indice(ev)));
    svg.addEventListener('pointerleave', ev => { if (ev.pointerType === 'mouse') esconderDia(); });
    svg.addEventListener('blur', esconderDia);
    svg.addEventListener('keydown', ev => {
      const atualSel = grafico.sel == null ? n : grafico.sel;
      let novo = null;
      if (ev.key === 'ArrowLeft') novo = Math.max(0, atualSel - 1);
      else if (ev.key === 'ArrowRight') novo = grafico.sel == null ? n - 1 : Math.min(n - 1, atualSel + 1);
      else if (ev.key === 'Home') novo = 0;
      else if (ev.key === 'End') novo = n - 1;
      else if (ev.key === 'Escape') { esconderDia(); return; }
      if (novo == null) return;
      ev.preventDefault(); mostrarDia(novo, true);
    });

    const melhor = dias.reduce((a, d) => (d.agend > a.agend ? d : a), dias[0]);
    const diasSem = dias.filter(d => d.agend === 0).length;
    $('#graficoResumo').innerHTML = melhor.agend
      ? `Dia com mais agendamentos: <strong>${SEMANA[DATAS[melhor.i].getDay()]}, ${dataCurta(DATAS[melhor.i])}</strong> (${melhor.agend}, com ${reais(melhor.invest)} investidos).` +
        (diasSem ? ` ${diasSem} ${diasSem === 1 ? 'dia ficou' : 'dias ficaram'} sem agendamento.` : ' Todos os dias tiveram agendamento.')
      : 'Nenhum agendamento no período.';
  }

  function mostrarDia(i, teclado) {
    if (!grafico) return;
    const g = grafico, d = atual.diario[i];
    if (!d) return;
    g.sel = i;
    const area = $('#grafico'), svg = $('svg', area);
    const cx = g.x(i), cy = g.yI(d.invest);
    const guia = $('#gGuia', svg), foco = $('#gFoco', svg);
    guia.setAttribute('x1', cx); guia.setAttribute('x2', cx); guia.setAttribute('visibility', 'visible');
    foco.setAttribute('cx', cx); foco.setAttribute('cy', cy); foco.setAttribute('visibility', 'visible');
    $$('#gBarras path', svg).forEach((r, k) => r.classList.toggle('on', k === i));

    const dt = DATAS[d.i], cont = contatosDe(d);
    const caixa = $('#dicaG');
    caixa.innerHTML = `<b>${SEMANA[dt.getDay()]}, ${dataCurta(dt)}</b>
      <div><span><i style="background:#c98f78"></i>Investimento</span><strong>${reais2(d.invest)}</strong></div>
      <div><span><i style="background:transparent"></i>Cliques</span><strong>${num(d.cliques)}</strong></div>
      <div><span><i style="background:transparent"></i>Contatos</span><strong>${num(cont)}</strong></div>
      <div><span><i style="background:#b9c2a4"></i>Agendamentos</span><strong>${num(d.agend)}</strong></div>`;
    caixa.classList.add('on');
    const escala = svg.getBoundingClientRect().width / g.W;
    const largura = caixa.offsetWidth, total = area.clientWidth;
    let left = cx * escala + 14;
    if (left + largura > total) left = cx * escala - largura - 14;
    caixa.style.left = Math.max(0, Math.min(total - largura, left)) + 'px';
    if (teclado) {
      $('#graficoVivo').textContent = `${SEMANA[dt.getDay()]}, ${dataCurta(dt)}: ${reais2(d.invest)} investidos, ${d.cliques} cliques, ${cont} contatos, ${d.agend} agendamentos.`;
    }
  }
  function esconderDia() {
    if (!grafico) return;
    grafico.sel = null;
    const svg = $('#grafico svg'); if (!svg) return;
    ['#gGuia', '#gFoco'].forEach(s => $(s, svg).setAttribute('visibility', 'hidden'));
    $$('#gBarras path', svg).forEach(r => r.classList.remove('on'));
    $('#dicaG').classList.remove('on');
  }

  /* ---------- campanhas (base da tabela e das sugestões) ---------- */
  function linhasCampanhas() {
    const linhas = CAMPANHAS
      .filter(c => atual.porCamp.has(c.id) && atual.porCamp.get(c.id).invest > 0)
      .map(c => {
        const t = atual.porCamp.get(c.id);
        return { c, nome: c.nome, t, invest: t.invest, contatos: contatosDe(t), agend: t.agend, cpa: div(t.invest, t.agend), ativa: c.fimI >= N - 1 };
      });
    const media = div(atual.tot.invest, atual.tot.agend);
    const limite = media == null ? null : media * 1.5;
    linhas.forEach(l => {
      l.revisar = limite != null && (l.cpa == null ? l.invest > limite : l.cpa > limite);
      l.vezes = media && l.cpa ? l.cpa / media : null;
    });
    return { linhas, media, limite };
  }

  /* ---------- o que mudar esta semana ---------- */
  const xVezes = v => fmtP.format(v).replace(/,0$/, '') + 'x';
  let sugestoes = [];
  function calcularSugestoes() {
    const { linhas, media } = linhasCampanhas();
    const out = [];
    const ativas = linhas.filter(l => l.ativa);
    let pausada = null;
    if (media != null) {
      // 1. pausar a campanha que custa 2x a média ou mais (ou gasta sem agendar)
      const caras = ativas
        .filter(l => (l.cpa != null && l.cpa >= media * 2) || (l.cpa == null && l.invest > media * 2))
        .sort((a, b) => (b.cpa == null ? Infinity : b.cpa) - (a.cpa == null ? Infinity : a.cpa));
      if (caras.length) {
        const l = caras[0]; pausada = l;
        const semana = l.invest / estado.periodo * 7;
        out.push({
          tipo: 'pausar', icone: 'pausar', camp: l.nome,
          titulo: `Pausar “${l.nome}”`,
          texto: l.cpa == null
            ? `Gastou <strong>${reais(l.invest)}</strong> sem trazer agendamento. Pausar libera cerca de <strong>${reais(semana)} por semana</strong>.`
            : `Cada agendamento saiu por <strong>${reais2(l.cpa)}</strong>, ${xVezes(l.vezes)} a média de ${reais2(media)}. Pausar libera cerca de <strong>${reais(semana)} por semana</strong>.`
        });
      } else {
        const rev = ativas.filter(l => l.revisar).sort((a, b) => (b.vezes || 0) - (a.vezes || 0))[0];
        if (rev) out.push({
          tipo: 'revisar', icone: 'ajuda', camp: rev.nome,
          titulo: `Revisar “${rev.nome}”`,
          texto: rev.cpa == null
            ? `Gastou <strong>${reais(rev.invest)}</strong> e ainda não trouxe agendamento. Vale trocar o anúncio ou o público antes de pôr mais verba.`
            : `Agendamento a <strong>${reais2(rev.cpa)}</strong>, ${xVezes(rev.vezes)} a média. Vale trocar o anúncio ou o público antes de pôr mais verba.`
        });
      }

      // 2. mover verba para o canal mais barato (sem contar a campanha pausada acima)
      const pc = { meta: { ...atual.porCanal.meta }, google: { ...atual.porCanal.google } };
      if (pausada) { pc[pausada.c.canal].invest -= pausada.t.invest; pc[pausada.c.canal].agend -= pausada.t.agend; }
      const cm = div(pc.meta.invest, pc.meta.agend), cg = div(pc.google.invest, pc.google.agend);
      if (cm != null && cg != null) {
        const barato = cm <= cg ? 'meta' : 'google', caro = barato === 'meta' ? 'google' : 'meta';
        const cb = Math.min(cm, cg), cc = Math.max(cm, cg);
        if (cc / cb - 1 >= 0.1) {
          const nome = { meta: 'Meta', google: 'Google' };
          out.push({
            tipo: 'mover', icone: 'mover',
            titulo: `Levar verba para o ${nome[barato]}`,
            texto: `No ${nome[barato]}, cada agendamento saiu por <strong>${reais2(cb)}</strong>; no ${nome[caro]}, por <strong>${reais2(cc)}</strong>, ${pct(cc / cb - 1)} a mais${pausada ? ', já sem a campanha acima' : ''}. A verba liberada rende mais lá.`
          });
        }
      }

      // 3. reforçar a campanha mais barata com volume
      const boa = ativas.filter(l => l.agend >= 5 && l.cpa != null && l.cpa <= media * 0.8).sort((a, b) => a.cpa - b.cpa)[0];
      if (boa) out.push({
        tipo: 'reforcar', icone: 'reforcar', camp: boa.nome,
        titulo: `Reforçar “${boa.nome}”`,
        texto: `É o agendamento mais barato do período: <strong>${reais2(boa.cpa)}</strong>, ${pct(1 - boa.cpa / media)} abaixo da média, com ${num(boa.agend)} horários marcados.`
      });
    }

    // 4. faltas: confirmar na véspera
    const t = atual.tot, taxa = div(t.comp, t.agend);
    if (taxa != null && taxa < 0.88) out.push({
      tipo: 'faltas', icone: 'faltas',
      titulo: 'Confirmar horários na véspera',
      texto: `<strong>${num(t.agend - t.comp)} de ${num(t.agend)}</strong> pessoas que agendaram não vieram (${pct(1 - taxa)}). Uma mensagem no WhatsApp na véspera ajuda a segurar esses horários.`
    });
    return out.slice(0, 3);
  }

  function desenharSugestoes() {
    sugestoes = calcularSugestoes();
    $('#sugSub').textContent = `Calculado com os últimos ${estado.periodo} dias · ${NOME_CANAL[estado.canal]}.`;
    $('#sugLista').innerHTML = sugestoes.length ? sugestoes.map(s => `<li class="sug sug--${s.tipo}">
        <span class="sug__icone">${ic(s.icone)}</span>
        <div><h3>${esc(s.titulo)}</h3><p>${s.texto}</p>
        ${s.camp ? `<button type="button" class="btn btn--texto" data-ver="${esc(s.camp)}">Ver na tabela ${ic('seta')}</button>` : ''}</div>
      </li>`).join('')
      : `<li class="sug sug--ok"><span class="sug__icone">${ic('check')}</span>
        <div><h3>Tudo em ordem</h3><p>Nenhuma campanha passou do limite e os canais estão parecidos. Vale manter como está.</p></div></li>`;
    const n = sugestoes.length;
    $('#sinoN').textContent = n ? String(n) : '';
    $('#sino').setAttribute('aria-label', n ? `Sugestões da semana: ${n}` : 'Sugestões da semana: tudo em ordem');
  }

  /* ---------- funil ---------- */
  function desenharFunil() {
    const t = atual.tot, cont = contatosDe(t);
    const etapas = [
      { nome: 'Cliques', v: t.cliques, w: 100, c: 'f1' },
      { nome: 'Contatos', v: cont, w: 82, c: 'f2', taxa: div(cont, t.cliques), txt: 'dos cliques viraram contato' },
      { nome: 'Agendamentos', v: t.agend, w: 66, c: 'f3', taxa: div(t.agend, cont), txt: 'dos contatos marcaram horário' },
      { nome: 'Compareceram', v: t.comp, w: 52, c: 'f4', taxa: div(t.comp, t.agend), txt: 'de quem agendou compareceu' }
    ];
    $('#funilLista').innerHTML = etapas.map(e => `<li class="funil__etapa">
        ${e.txt ? `<p class="funil__taxa">${ic('baixo')}<span><strong>${e.taxa == null ? '—' : pct(e.taxa)}</strong> ${e.txt}</span></p>` : ''}
        <div class="funil__barra ${e.c}" style="--w:${e.w}%"><span>${e.nome}</span><strong>${num(e.v)}</strong></div>
      </li>`).join('');
    const porVisita = div(t.invest, t.comp);
    $('#funilPe').innerHTML = porVisita == null ? 'Ninguém compareceu ainda neste período.'
      : `Cada cliente que veio à clínica custou <strong>${reais2(porVisita)}</strong> em anúncio.`;
  }

  /* ---------- canais ---------- */
  const GLIFO = { meta: 'social', google: 'busca' };
  function desenharCanais() {
    const pc = atual.porCanal;
    const totalInv = pc.meta.invest + pc.google.invest;
    const cpa = { meta: div(pc.meta.invest, pc.meta.agend), google: div(pc.google.invest, pc.google.agend) };
    let maisBarato = null;
    if (cpa.meta != null && cpa.google != null) maisBarato = cpa.meta <= cpa.google ? 'meta' : 'google';
    const info = { meta: ['Meta', 'Instagram e Facebook'], google: ['Google', 'Pesquisa, Maps e Display'] };
    $('#canais').innerHTML = ['meta', 'google'].map(k => {
      const t = pc[k], parte = div(t.invest, totalInv) || 0;
      const fora = estado.canal !== 'todos' && estado.canal !== k;
      return `<div class="canal canal--${k}${fora ? ' fora' : ''}">
        <div class="canal__topo">
          <span class="canal__nome"><span class="glifo glifo--${k}">${ic(GLIFO[k])}</span>${info[k][0]} <small>${info[k][1]}</small></span>
          ${maisBarato === k ? `<span class="canal__selo">${ic('check')}Agendamento mais barato</span>` : ''}
        </div>
        <div class="canal__trilho" aria-hidden="true"><i style="width:${(parte * 100).toFixed(1)}%"></i></div>
        <p class="canal__parte">${pct(parte)} do investimento</p>
        <div class="canal__nums">
          <div><span>Investimento</span><strong>${reais(t.invest)}</strong></div>
          <div><span>Contatos</span><strong>${num(contatosDe(t))}</strong></div>
          <div><span>Agendamentos</span><strong>${num(t.agend)}</strong></div>
          <div><span>Custo por agend.</span><strong>${cpa[k] == null ? '—' : reais2(cpa[k])}</strong></div>
        </div>
      </div>`;
    }).join('') + (estado.canal !== 'todos' ? '<p class="canais__nota">Este quadro sempre mostra os dois canais, para comparar. O canal fora do filtro aparece mais claro.</p>' : '');

    // de onde chegam os contatos (respeita o filtro de canal)
    const t = atual.tot, cont = contatosDe(t);
    const pz = div(t.zap, cont) || 0;
    $('#origem').innerHTML = `<p class="origem__tit">Como os contatos chegaram${estado.canal === 'todos' ? '' : ` · ${estado.canal === 'meta' ? 'Meta' : 'Google'}`}</p>
      <div class="origem__barra" aria-hidden="true"><i class="origem__zap" style="width:${(pz * 100).toFixed(1)}%"></i><i class="origem__form" style="width:${((1 - pz) * 100).toFixed(1)}%"></i></div>
      <ul class="origem__leg">
        <li><i class="origem__zap"></i>WhatsApp <strong>${num(t.zap)}</strong> <span>(${pct(pz)})</span></li>
        <li><i class="origem__form"></i>Formulário do site <strong>${num(t.form)}</strong> <span>(${pct(cont ? 1 - pz : 0)})</span></li>
      </ul>`;
  }

  /* ---------- tabela ---------- */
  function desenharTabela() {
    const { linhas: todas, media, limite } = linhasCampanhas();
    const termo = semAcento(busca);
    const linhas = termo ? todas.filter(l => semAcento(l.nome).includes(termo)) : todas;

    const { col, dir } = estado.ordem;
    const sinal = dir === 'asc' ? 1 : -1;
    linhas.sort((a, b) => {
      if (col === 'nome') return sinal * a.nome.localeCompare(b.nome, 'pt-BR');
      const va = a[col] == null ? Infinity : a[col], vb = b[col] == null ? Infinity : b[col];
      return va === vb ? a.nome.localeCompare(b.nome, 'pt-BR') : sinal * (va - vb);
    });

    $$('.tabela th').forEach(th => {
      if (th.dataset.col === col) th.setAttribute('aria-sort', dir === 'asc' ? 'ascending' : 'descending');
      else th.removeAttribute('aria-sort');
    });

    const maxCpa = Math.max(0, ...todas.map(l => l.cpa || 0));
    $('#tabelaCorpo').innerHTML = linhas.length ? linhas.map(l => {
      const c = l.c;
      const situacao = l.ativa ? 'ativa' : `encerrada em ${dataCurta(DATAS[c.fimI])}`;
      const canal = c.canal === 'meta' ? 'Meta' : 'Google';
      const selo = l.revisar
        ? `<span class="selo-revisar" title="${l.vezes ? xVezes(l.vezes) + ' a média' : 'gastou mais que 1,5x a média sem agendamento'}">Vale revisar</span>` : '';
      const largura = l.cpa && maxCpa ? Math.max(4, (l.cpa / maxCpa) * 100) : 0;
      return `<tr${l.revisar ? ' class="revisar"' : ''}>
        <td class="esq"><span class="camp"><span class="glifo glifo--${c.canal}" title="${canal}">${ic(GLIFO[c.canal])}</span><span><b>${c.nome}</b><small><i class="status${l.ativa ? '' : ' status--fim'}"></i>${canal} · ${situacao}</small></span></span></td>
        <td>${reais2(l.invest)}</td>
        <td>${num(l.contatos)}</td>
        <td>${num(l.agend)}</td>
        <td><span class="cpa"><span class="cpa__topo">${selo}${l.cpa == null ? '<span class="semdado">sem agendamento</span>' : reais2(l.cpa)}</span>${largura ? `<span class="cpa__barra" aria-hidden="true"><i style="width:${largura.toFixed(1)}%"></i></span>` : ''}</span></td>
      </tr>`;
    }).join('') : (termo
      ? `<tr><td class="vazio" colspan="5"><span class="vazio__icone">${ic('vazio')}</span><p>Nenhuma campanha com “${esc(busca.trim())}” neste período.</p><button type="button" class="btn btn--texto" data-limpar>Limpar busca</button></td></tr>`
      : `<tr><td class="vazio" colspan="5"><span class="vazio__icone">${ic('campanhas')}</span><p>Nenhuma campanha rodou neste período.</p></td></tr>`);

    const soma = zero(); linhas.forEach(l => somaEm(soma, l.t));
    const cpaSoma = div(soma.invest, soma.agend);
    $('#tabelaPe').innerHTML = linhas.length ? `<tr>
        <td class="esq">Total · ${linhas.length} ${linhas.length === 1 ? 'campanha' : 'campanhas'}${termo ? ' na busca' : ''}</td>
        <td>${reais2(soma.invest)}</td><td>${num(contatosDe(soma))}</td><td>${num(soma.agend)}</td>
        <td>${cpaSoma == null ? '—' : reais2(cpaSoma)}</td></tr>` : '';

    const fb = $('#filtroBusca');
    if (termo) {
      fb.hidden = false;
      fb.innerHTML = `<span>Filtrando por <strong>“${esc(busca.trim())}”</strong> · ${linhas.length} de ${todas.length}</span><button type="button" class="btn btn--texto" data-limpar>${ic('x')}Limpar busca</button>`;
    } else { fb.hidden = true; fb.innerHTML = ''; }

    const marcadas = todas.filter(l => l.revisar).length;
    $('#avisoRevisar').innerHTML = media == null
      ? 'Sem agendamentos no período, então não há média para comparar.'
      : `Média do período: <strong>${reais2(media)}</strong> por agendamento. ` +
        (marcadas
          ? `${marcadas === 1 ? 'Uma campanha passou' : `${marcadas} campanhas passaram`} de ${reais2(limite)} (1,5x a média) e ${marcadas === 1 ? 'ganhou' : 'ganharam'} o selo <strong>Vale revisar</strong>.`
          : `Tudo em ordem: nenhuma campanha passou de ${reais2(limite)} (1,5x a média).`);
  }

  /* ---------- tudo ---------- */
  function desenhar() {
    calcular();
    desenharTopo();
    desenharKpis();
    desenharGrafico();
    desenharSugestoes();
    desenharFunil();
    desenharCanais();
    desenharTabela();
  }

  /* ---------- eventos ---------- */
  $('#fPeriodo').addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    estado.periodo = Number(b.dataset.periodo); salvar(); desenhar();
  });
  $('#fCanal').addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    estado.canal = b.dataset.canal; salvar(); desenhar();
  });
  $('.tabela thead').addEventListener('click', ev => {
    const th = ev.target.closest('th'); if (!th || !ev.target.closest('button')) return;
    const col = th.dataset.col;
    if (estado.ordem.col === col) estado.ordem.dir = estado.ordem.dir === 'asc' ? 'desc' : 'asc';
    else estado.ordem = { col, dir: col === 'nome' ? 'asc' : 'desc' };
    salvar(); desenharTabela();
  });

  // busca da barra de topo: filtra a tabela de campanhas
  const campoBusca = $('#busca');
  const irPara = sel => $(sel).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  campoBusca.addEventListener('input', () => { busca = campoBusca.value; desenharTabela(); });
  campoBusca.addEventListener('keydown', ev => {
    if (ev.key === 'Enter') { ev.preventDefault(); irPara('#campanhas'); }
    if (ev.key === 'Escape' && campoBusca.value) { campoBusca.value = ''; busca = ''; desenharTabela(); }
  });
  function limparBusca() { campoBusca.value = ''; busca = ''; desenharTabela(); }

  document.addEventListener('click', ev => {
    if (ev.target.closest('[data-limpar]')) { limparBusca(); campoBusca.focus({ preventScroll: true }); return; }
    const ver = ev.target.closest('[data-ver]');
    if (ver) { campoBusca.value = ver.dataset.ver; busca = ver.dataset.ver; desenharTabela(); irPara('#campanhas'); }
  });

  // sino: leva às sugestões da semana
  $('#sino').addEventListener('click', () => {
    const alvo = $('#sugestoes');
    fixar('sugestoes');
    irPara('#sugestoes');
    alvo.focus({ preventScroll: true });
    alvo.classList.remove('pisca'); void alvo.offsetWidth; alvo.classList.add('pisca');
  });

  // dicas "?": abrem ao passar o mouse, no foco do teclado ou ao tocar
  function fecharDicas(exceto) {
    $$('.dica.aberta').forEach(d => { if (d !== exceto) { d.classList.remove('aberta'); $('.dica__btn', d).setAttribute('aria-expanded', 'false'); } });
  }
  document.addEventListener('click', ev => {
    const btn = ev.target.closest('.dica__btn');
    if (!btn) { fecharDicas(null); return; }
    const d = btn.parentElement;
    fecharDicas(d);
    const aberta = d.classList.toggle('aberta');
    btn.setAttribute('aria-expanded', String(aberta));
  });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape') fecharDicas(null); });

  let avisoT = null;
  function aviso(txt) {
    const el = $('#aviso'); el.innerHTML = `${ic('check')}<span>${txt}</span>`; el.classList.add('on');
    clearTimeout(avisoT); avisoT = setTimeout(() => el.classList.remove('on'), 2600);
  }
  $('#recomecar').addEventListener('click', () => {
    try { localStorage.removeItem(CHAVE); } catch (e) { /* ignora */ }
    estado = padrao();
    campoBusca.value = ''; busca = '';
    desenhar();
    aviso('Exemplo recomeçado: últimos 30 dias, todos os canais.');
  });

  // menus (lateral e inferior): marcam a seção visível
  const secoes = ['resumo', 'evolucao', 'sugestoes', 'funil', 'campanhas'];
  let fixo = null, fixoAte = 0; // escolha feita no menu quando duas seções dividem a mesma linha
  function fixar(id) { fixo = id; fixoAte = Date.now() + 1500; setTimeout(marcarMenu, 0); }
  $$('[data-nav]').forEach(a => a.addEventListener('click', () => fixar(a.dataset.nav)));
  function marcarMenu() {
    const meio = window.innerHeight * 0.35;
    let ativo = 'resumo';
    secoes.forEach(id => { if ($('#' + id).getBoundingClientRect().top < meio) ativo = id; });
    const mesmaLinha = Math.abs($('#evolucao').getBoundingClientRect().top - $('#sugestoes').getBoundingClientRect().top) < 2;
    if (mesmaLinha && (ativo === 'evolucao' || ativo === 'sugestoes')) ativo = fixo === 'sugestoes' ? 'sugestoes' : 'evolucao';
    else if (ativo !== fixo && Date.now() > fixoAte) fixo = null;
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) ativo = 'campanhas';
    $$('[data-nav]').forEach(a => {
      const on = a.dataset.nav === ativo;
      a.classList.toggle('ativo', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', marcarMenu, { passive: true });

  // altura da faixa do topo (pode quebrar em duas linhas no celular)
  function medirFaixa() { document.documentElement.style.setProperty('--faixa', $('#faixa').offsetHeight + 'px'); }

  let larguraG = 0;
  const obs = new ResizeObserver(() => {
    const w = Math.round($('#grafico').clientWidth);
    if (w && w !== larguraG) { larguraG = w; if (atual) { desenharGrafico(); } }
    medirFaixa();
  });

  medirFaixa();
  desenhar();
  larguraG = Math.round($('#grafico').clientWidth);
  obs.observe($('#grafico'));
  window.addEventListener('resize', () => { medirFaixa(); marcarMenu(); });
  marcarMenu();
})();
