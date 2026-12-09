// Lâmina Volt: página de exemplo da Ironleaf (empresa fictícia).
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const raiz = document.documentElement;
  raiz.classList.add("js");
  if (!reduz) raiz.classList.add("js-mov");

  /* ---------- Blocos surgem ao entrar na tela ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { (e.target._alvo || e.target).classList.add("visivel"); io.unobserve(e.target); }
  }), { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  $$(".cab, .neon-placa").forEach((el) => io.observe(el));
  $$(".item, .barbeiro, .como li, .tabela div").forEach((el, i) => {
    el.classList.add("surge");
    el.style.transitionDelay = (i % 3) * 90 + "ms";
    io.observe(el);
  });
  // clip-path zera a área visível do próprio bloco, então observa quem está em volta
  $$(".agenda").forEach((el) => { el.classList.add("limpa"); el.parentElement._alvo = el; io.observe(el.parentElement); });

  /* ---------- Brilho que segue o mouse (só computador) ---------- */
  const brilho = $(".brilho-cursor");
  if (!reduz && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let alvoX = innerWidth / 2, alvoY = innerHeight / 3, x = alvoX, y = alvoY, rodando = false;
    const anda = () => {
      x += (alvoX - x) * 0.16; y += (alvoY - y) * 0.16;
      brilho.style.transform = `translate3d(${x}px,${y}px,0)`;
      if (Math.abs(alvoX - x) + Math.abs(alvoY - y) > 0.5) requestAnimationFrame(anda); else rodando = false;
    };
    addEventListener("pointermove", (e) => {
      alvoX = e.clientX; alvoY = e.clientY;
      brilho.classList.add("on");
      if (!rodando) { rodando = true; requestAnimationFrame(anda); }
    }, { passive: true });
    document.addEventListener("pointerleave", () => brilho.classList.remove("on"));
  }

  /* ---------- Efeitos de rolagem ---------- */
  const flut = $("#whatsFlut");
  const abre = $(".abre");
  const movs = $$("[data-mov]").map((el) => ({ el, f: Number(el.dataset.mov) }));
  const poste = $(".poste");
  const paineis = $$(".painel").map((el) => ({ el, palavra: $(".painel__palavra", el), dir: Number(el.dataset.dir), larg: 0 }));
  const fimGigante = $(".fim__gigante"), fim = $(".fim");
  const faixas = $$(".faixa__trilho").map((el) => ({ el, dir: Number(el.dataset.vel), x: 0, metade: 1 }));
  let alturaAbre = 0;

  function medidas() {
    alturaAbre = abre.offsetHeight;
    faixas.forEach((f) => { f.metade = f.el.firstElementChild.offsetWidth || 1; });
    paineis.forEach((pn) => { pn.larg = pn.palavra.offsetWidth; });
  }

  const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  let ultimoY = scrollY, vel = 0, tAnt = performance.now();
  let faixasVisiveis = true;
  new IntersectionObserver((es) => { faixasVisiveis = es[0].isIntersecting; }).observe($(".faixas"));

  function quadro(agora) {
    const dt = Math.min(64, agora - tAnt) / 1000; tAnt = agora;
    const y = scrollY;
    vel += ((y - ultimoY) / Math.max(dt, 0.001) - vel) * 0.12;
    ultimoY = y;

    // Abertura: as palavras gigantes escorregam para os lados
    if (y < alturaAbre + 100) {
      movs.forEach(({ el, f }) => { el.style.transform = `translate3d(${y * f}px,0,0)`; });
      poste.style.transform = `translate3d(0,${y * -0.22}px,0) rotate(${y * 0.012}deg)`;
    }

    // Faixas: correm sempre e aceleram com a rolagem
    if (faixasVisiveis) {
      const turbo = 1 + Math.min(Math.abs(vel) / 220, 7);
      faixas.forEach((f) => {
        f.x -= f.dir * 70 * turbo * dt;
        f.x = ((f.x % f.metade) - f.metade) % f.metade;
        f.el.style.transform = `translate3d(${f.x}px,0,0)`;
      });
    }

    // Seção "estilo": cada palavra gigante corre para um lado conforme a rolagem
    paineis.forEach((pn) => {
      const r = pn.el.getBoundingClientRect();
      if (r.top > innerHeight + 50 || r.bottom < -50) return;
      const p = limita((innerHeight - r.top) / (innerHeight + r.height));
      const folga = Math.max(0, pn.larg - innerWidth), margem = innerWidth * 0.2;
      const de = pn.dir > 0 ? margem : -folga - margem, para = pn.dir > 0 ? -folga - margem : margem;
      pn.palavra.style.transform = `translate3d(${de + (para - de) * p}px,0,0)`;
    });

    // Chamada final: "SENTA AÍ." cresce
    const rf = fim.getBoundingClientRect();
    if (rf.top < innerHeight && rf.bottom > 0) {
      const p = limita((innerHeight - rf.top) / (innerHeight + rf.height * 0.4));
      fimGigante.style.transform = `scale(${0.6 + p * 0.5}) rotate(${-6 + p * 6}deg)`;
    }

    flut.classList.toggle("on", y > innerHeight * 0.8);
    requestAnimationFrame(quadro);
  }

  if (reduz) {
    const so = () => flut.classList.toggle("on", scrollY > innerHeight * 0.8);
    addEventListener("scroll", so, { passive: true }); so();
  } else {
    medidas();
    addEventListener("resize", medidas);
    document.fonts && document.fonts.ready.then(medidas);
    requestAnimationFrame((t) => { tAnt = t; quadro(t); });
  }

  /* ---------- Placa ABERTO / FECHADO (hora de Brasília) ---------- */
  const HORARIO = { 1: [9, 20], 2: [9, 20], 3: [9, 20], 4: [9, 20], 5: [9, 20], 6: [8, 17] };
  const DIAS_NOME = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  (function placa() {
    let dia, h, m;
    try {
      const partes = new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date());
      const v = (t) => (partes.find((p) => p.type === t) || {}).value;
      dia = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(v("weekday"));
      h = Number(v("hour")); m = Number(v("minute"));
    } catch (e) { const d = new Date(); dia = d.getDay(); h = d.getHours(); m = d.getMinutes(); }
    const min = h * 60 + m;
    const hj = HORARIO[dia];
    const el = $("#placaAberto"), txt = $("#placaTxt"), sub = $("#placaSub");
    if (hj && min >= hj[0] * 60 && min < hj[1] * 60) {
      if (min >= 720 && min < 780) { txt.textContent = "ALMOÇO"; sub.textContent = "volta às 13h"; el.classList.add("fechado"); }
      else { txt.textContent = "ABERTO"; sub.textContent = `agora · até ${hj[1]}h`; }
      return;
    }
    el.classList.add("fechado");
    txt.textContent = "FECHADO";
    // próximo dia aberto
    for (let i = 0; i < 8; i++) {
      const d = (dia + i) % 7, hor = HORARIO[d];
      if (!hor) continue;
      if (i === 0 && min >= hor[0] * 60) continue;
      sub.textContent = `abre ${i === 0 ? "hoje" : i === 1 ? "amanhã" : DIAS_NOME[d]} às ${hor[0]}h`;
      break;
    }
  })();

  /* ---------- Agendamento ---------- */
  const SERV = [
    { id: "corte", nome: "Corte", preco: 45, tempo: "40 min" },
    { id: "barba", nome: "Barba", preco: 35, tempo: "30 min" },
    { id: "combo", nome: "Corte + barba", preco: 70, tempo: "1h10" },
    { id: "pigmentacao", nome: "Pigmentação", preco: 30, tempo: "20 min" },
    { id: "sobrancelha", nome: "Sobrancelha", preco: 15, tempo: "10 min" },
    { id: "pezinho", nome: "Pezinho", preco: 20, tempo: "15 min" },
  ];
  const BARB = [
    { id: "Rafa", ini: "R", cor: "rosa", det: "degradê e corte curto" },
    { id: "Duda", ini: "D", cor: "lima", det: "barba e navalha" },
    { id: "Téo", ini: "T", cor: "branco", det: "tesoura e pigmentação" },
    { id: "qualquer", nome: "Tanto faz", ini: "?", cor: "qualquer", det: "quem estiver livre" },
  ];
  const real = (n) => "R$ " + n.toLocaleString("pt-BR");
  const cria = (tag, attrs = {}, filhos = []) => {
    const el = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => { if (k === "text") el.textContent = v; else el.setAttribute(k, v); });
    filhos.forEach((f) => el.append(f));
    return el;
  };

  // opções de serviço
  $("#opServicos").append(...SERV.map((s) => cria("label", { class: "op op--serv" }, [
    cria("input", { type: "checkbox", name: "serv", value: s.id }),
    cria("span", { class: "op__cara" }, [
      cria("span", { class: "op__nome", text: s.nome }),
      cria("span", { class: "op__det" }, ["a partir de ", cria("b", { text: real(s.preco) }), ` · ${s.tempo}`]),
    ]),
  ])));
  // opções de barbeiro
  $("#opBarbeiros").append(...BARB.map((b) => cria("label", { class: "op op--barb", "data-cor": b.cor }, [
    cria("input", { type: "radio", name: "barb", value: b.id }),
    cria("span", { class: "op__cara" }, [
      cria("span", { class: "op__ini", "aria-hidden": "true", text: b.ini }),
      cria("span", { class: "op__nome", text: b.nome || b.id }),
      cria("span", { class: "op__det", text: b.det }),
    ]),
  ])));

  const form = $("#formAgenda"), agenda = $("#agenda");
  const servEls = $$('input[name="serv"]');
  const servEl = (id) => servEls.find((i) => i.value === id);
  const avisoCombo = $("#avisoCombo");

  // Corte + barba juntos viram o combo (mais barato)
  function ajustaCombo(mudou) {
    const corte = servEl("corte"), barba = servEl("barba"), combo = servEl("combo");
    if (mudou === combo && combo.checked) { corte.checked = false; barba.checked = false; }
    if ((mudou === corte || mudou === barba) && mudou.checked && combo.checked) combo.checked = false;
    if (corte.checked && barba.checked) {
      corte.checked = false; barba.checked = false; combo.checked = true;
      avisoCombo.hidden = false;
    } else if (!combo.checked) avisoCombo.hidden = true;
  }
  servEls.forEach((i) => i.addEventListener("change", () => { ajustaCombo(i); limpaErro(1); atualiza(); }));

  // dias e horários
  const SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const fmtHora = (m) => `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, "0") : ""}`;
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  const DIAS = Array.from({ length: 10 }, (_, i) => { const d = new Date(hoje); d.setDate(d.getDate() + i); return d; });

  function horariosDo(d) {
    const hor = HORARIO[d.getDay()];
    if (!hor) return [];
    const lista = [];
    for (let m = hor[0] * 60; m < hor[1] * 60; m += 30) if (m < 720 || m >= 780) lista.push(m);
    return lista;
  }
  // "ocupado" pseudoaleatório, mas sempre igual para o mesmo dia, barbeiro e hora
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
  }
  const BARBEIROS_REAIS = BARB.filter((b) => b.id !== "qualquer").map((b) => b.id);
  function estado(d, barb, m) {
    if (d.getTime() === hoje.getTime()) {
      const agora = new Date(); const minAgora = agora.getHours() * 60 + agora.getMinutes();
      if (m <= minAgora + 20) return "passou";
    }
    const taxa = d.getDay() === 6 ? 0.5 : 0.34;
    const livre = (b) => hash(`${iso(d)}|${b}|${m}`) >= taxa;
    if (barb === "qualquer" || !barb) return BARBEIROS_REAIS.some(livre) ? "livre" : "ocupado";
    return livre(barb) ? "livre" : "ocupado";
  }

  const opDias = $("#opDias"), opHoras = $("#opHoras");
  const valor = (nome) => { const el = $(`input[name="${nome}"]:checked`, form); return el ? el.value : ""; };
  const diaSel = () => DIAS.find((d) => iso(d) === valor("dia"));

  function desenhaDias() {
    const barb = valor("barb");
    const atual = valor("dia");
    opDias.replaceChildren(...DIAS.map((d, i) => {
      const domingo = !HORARIO[d.getDay()];
      const livres = domingo ? 0 : horariosDo(d).filter((m) => estado(d, barb, m) === "livre").length;
      const rotulo = i === 0 ? "hoje" : i === 1 ? "amanhã" : SEMANA[d.getDay()];
      const nota = domingo ? "fechado" : livres ? MESES[d.getMonth()] : "lotado";
      const input = cria("input", { type: "radio", name: "dia", value: iso(d), "aria-label": `${rotulo}, ${d.getDate()} de ${MESES[d.getMonth()]}${domingo ? ", fechado" : livres ? "" : ", sem horário livre"}` });
      if (domingo || !livres) input.disabled = true;
      else if (iso(d) === atual) input.checked = true;
      return cria("label", { class: "dia" }, [input, cria("span", { "aria-hidden": "true" }, [cria("small", { text: rotulo }), cria("b", { text: String(d.getDate()) }), cria("em", { text: nota })])]);
    }));
  }

  function desenhaHoras() {
    const d = diaSel();
    const barb = valor("barb");
    const atual = valor("hora");
    if (!d) { opHoras.replaceChildren(cria("p", { class: "horas__vazio", text: "Escolha um dia primeiro." })); return; }
    const grupos = [["Manhã", (m) => m < 720], ["Tarde", (m) => m >= 780 && m < 1080], ["Noite", (m) => m >= 1080]];
    const lista = horariosDo(d);
    opHoras.replaceChildren(...grupos.map(([nome, filtro]) => {
      const ms = lista.filter(filtro);
      if (!ms.length) return "";
      return cria("div", { class: "turno", role: "group", "aria-label": nome }, [
        cria("h4", { text: nome, "aria-hidden": "true" }),
        cria("div", { class: "turno__grade" }, ms.map((m) => {
          const st = estado(d, barb, m);
          const input = cria("input", { type: "radio", name: "hora", value: String(m), "aria-label": fmtHora(m) + (st === "ocupado" ? ", ocupado" : st === "passou" ? ", já passou" : "") });
          const cara = cria("span", { "aria-hidden": "true" }, [fmtHora(m)]);
          if (st !== "livre") { input.disabled = true; cara.append(cria("small", { text: st === "ocupado" ? "ocupado" : "passou" })); }
          else if (String(m) === atual) input.checked = true;
          return cria("label", { class: "hora" }, [input, cara]);
        })),
      ]);
    }));
  }

  form.addEventListener("change", (e) => {
    const n = e.target.name;
    if (n === "barb") { limpaErro(2); desenhaDias(); desenhaHoras(); }
    if (n === "dia") { limpaErro(3); desenhaHoras(); }
    if (n === "hora") limpaErro(3);
    if (n !== "serv") atualiza();
  });
  $("#nome").addEventListener("input", () => { if ($("#nome").value.trim().length >= 2) limpaErro(4); atualiza(); });

  // comanda (resumo ao vivo)
  const dados = () => {
    const servs = servEls.filter((i) => i.checked).map((i) => SERV.find((s) => s.id === i.value));
    const barb = valor("barb");
    const d = diaSel();
    const hora = valor("hora");
    return {
      servs,
      total: servs.reduce((t, s) => t + s.preco, 0),
      barb,
      barbTxt: barb === "qualquer" ? "Tanto faz" : barb,
      dia: d,
      diaTxt: d ? `${DIAS_NOME[d.getDay()]}, ${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}` : "",
      hora: hora ? fmtHora(Number(hora)) : "",
      nome: $("#nome").value.trim(),
    };
  };
  const juntaServ = (lista) => lista.map((s, i) => (i ? s.nome.toLowerCase() : s.nome)).join(" + ");
  let totalAnt = 0;
  function atualiza() {
    const d = dados();
    $("#cServ").textContent = juntaServ(d.servs) || "—";
    $("#cBarb").textContent = d.barbTxt || "—";
    $("#cDia").textContent = d.diaTxt || "—";
    $("#cHora").textContent = d.hora || "—";
    $("#cNome").textContent = d.nome || "—";
    $("#cTotal").textContent = real(d.total);
    if (d.total !== totalAnt && !reduz) {
      const c = $("#comanda"); c.classList.remove("pisca"); void c.offsetWidth; c.classList.add("pisca");
    }
    totalAnt = d.total;
  }

  // passos
  const ERROS = {
    1: "Escolha pelo menos um serviço.",
    2: "Escolha um barbeiro ou marque “Tanto faz”.",
    dia: "Escolha o dia.",
    hora: "Escolha um horário livre.",
    4: "Escreva seu nome para o barbeiro saber quem vem.",
  };
  function erroDo(p) {
    const d = dados();
    if (p === 1 && !d.servs.length) return ERROS[1];
    if (p === 2 && !d.barb) return ERROS[2];
    if (p === 3 && !d.dia) return ERROS.dia;
    if (p === 3 && !d.hora) return ERROS.hora;
    if (p === 4 && d.nome.length < 2) return ERROS[4];
    return "";
  }
  function limpaErro(p) { $("#erro" + p).textContent = ""; if (p === 4) $("#nome").closest(".campo").classList.remove("invalido"); }
  function mostraErro(p, msg) {
    $("#erro" + p).textContent = msg;
    if (p === 4) { $("#nome").closest(".campo").classList.add("invalido"); $("#nome").focus(); }
  }

  let passo = 1, maxPasso = 1;
  const seguir = $("#seguir"), voltar = $("#voltar");
  function ir(n, foca = true) {
    passo = n; maxPasso = Math.max(maxPasso, n);
    agenda.dataset.passo = n;
    $$(".etapa", form).forEach((e) => { e.hidden = Number(e.dataset.etapa) !== n; });
    $$(".passos-barra button").forEach((b) => {
      const k = Number(b.dataset.ir);
      b.disabled = k > maxPasso;
      b.classList.toggle("feito", k < n || (k <= maxPasso && k !== n && !erroDo(k)));
      if (k === n) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
    });
    voltar.hidden = n === 1;
    seguir.textContent = n === 4 ? "Confirmar pelo WhatsApp" : "Continuar →";
    seguir.classList.toggle("zap", n === 4);
    if (n === 3) { desenhaDias(); desenhaHoras(); }
    if (foca) {
      const alvo = n === 4 ? $("#nome") : $(`.etapa[data-etapa="${n}"] legend`);
      alvo.focus({ preventScroll: true });
      const topo = agenda.getBoundingClientRect().top;
      if (topo < 0 || topo > innerHeight * 0.6) agenda.scrollIntoView({ behavior: reduz ? "auto" : "smooth", block: "start" });
    }
  }
  $$(".passos-barra button").forEach((b) => b.addEventListener("click", () => ir(Number(b.dataset.ir))));
  voltar.addEventListener("click", () => ir(Math.max(1, passo - 1)));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (passo < 4) {
      const msg = erroDo(passo);
      if (msg) { mostraErro(passo, msg); return; }
      ir(passo + 1);
      return;
    }
    // confirmação: confere tudo
    for (let p = 1; p <= 4; p++) {
      const msg = erroDo(p);
      if (msg) { if (p !== 4) ir(p); mostraErro(p, msg); return; }
    }
    abreAviso(mensagem(dados()));
  });

  function mensagem(d) {
    const linhas = [
      `Olá, Lâmina Volt! Aqui é ${d.nome}.`,
      "Quero marcar um horário:",
      `• Serviço: ${juntaServ(d.servs)}`,
      `• Barbeiro: ${d.barb === "qualquer" ? "tanto faz, quem estiver livre" : d.barb}`,
      `• Dia: ${d.diaTxt}`,
      `• Horário: ${d.hora}`,
      `Valor a partir de ${real(d.total)}. Pode confirmar?`,
    ];
    return linhas.join("\n");
  }

  // atalhos: "Marcar" nos serviços e nos barbeiros
  const vaiAgenda = () => $("#agendar").scrollIntoView({ behavior: reduz ? "auto" : "smooth", block: "start" });
  $$("[data-escolhe]").forEach((b) => b.addEventListener("click", () => {
    const i = servEl(b.dataset.escolhe);
    i.checked = true; ajustaCombo(i); limpaErro(1); atualiza();
    ir(1, false); vaiAgenda();
    setTimeout(() => i.focus({ preventScroll: true }), reduz ? 0 : 700);
  }));
  $$("[data-barbeiro]").forEach((b) => b.addEventListener("click", () => {
    const i = $(`input[name="barb"][value="${b.dataset.barbeiro}"]`);
    i.checked = true; limpaErro(2); atualiza();
    ir(1, false); vaiAgenda();
    setTimeout(() => $('.etapa[data-etapa="1"] legend').focus({ preventScroll: true }), reduz ? 0 : 700);
  }));

  desenhaDias(); desenhaHoras(); atualiza();

  /* ---------- Aviso do WhatsApp (demonstração: não abre número nenhum) ---------- */
  const modal = $("#modal");
  function abreAviso(txt) { $("#mensagem").textContent = txt; modal.showModal(); }
  flut.addEventListener("click", () => abreAviso("Olá, Lâmina Volt! Quero marcar um horário. Qual o próximo horário livre?"));
  $("#fecharModal").addEventListener("click", () => modal.close());
  modal.addEventListener("click", (ev) => { if (ev.target === modal) modal.close(); });
})();
