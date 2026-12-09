// Velá Estética · exemplo da Ironleaf (empresa fictícia)
// Agenda online de demonstração: tudo acontece no navegador, nada é enviado.
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  const TRATAMENTOS = [
    { id: "limpeza", nome: "Limpeza de pele profunda", curto: "Limpeza de pele", min: 60, preco: 180, pedra: "argila",
      txt: "Remove impurezas e cravos com calma, sem deixar a pele marcada." },
    { id: "peeling", nome: "Peeling suave", curto: "Peeling suave", min: 45, preco: 220, pedra: "creme",
      txt: "Renova a camada de cima da pele e uniformiza o tom." },
    { id: "drenagem", nome: "Drenagem linfática", curto: "Drenagem", min: 50, preco: 150, pedra: "oliva",
      txt: "Movimentos leves que ajudam a desinchar e trazem leveza." },
    { id: "massagem", nome: "Massagem relaxante", curto: "Massagem", min: 60, preco: 160, pedra: "argila",
      txt: "Uma hora para soltar a tensão dos ombros e das costas." }
  ];
  const DIAS_SEMANA = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
  const SEM = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  const ABRE = 9 * 60, FECHA = 18 * 60, ALMOCO = [12 * 60, 13 * 60 + 30], PASSO = 30;

  const estado = { trat: null, dia: null, hora: null };

  /* ---------- utilidades ---------- */
  const hm = (m) => `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, "0") : ""}`;
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const ddmm = (d) => `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
  const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

  // Próximos 10 dias úteis (segunda a sexta), a partir de amanhã.
  function diasUteis(n = 10) {
    const out = [], d = new Date(); d.setHours(0, 0, 0, 0);
    while (out.length < n) { d.setDate(d.getDate() + 1); if (d.getDay() > 0 && d.getDay() < 6) out.push(new Date(d)); }
    return out;
  }
  const DIAS = diasUteis();

  // Horários de início que cabem no expediente para a duração escolhida.
  // "Ocupado" é determinístico: depende só do dia e da hora, então não muda ao recarregar.
  function horarios(dia, min) {
    const lista = [];
    for (let m = ABRE; m + min <= FECHA; m += PASSO) {
      const fim = m + min;
      if (m < ALMOCO[1] && fim > ALMOCO[0]) continue;
      const ocupado = hash(`${iso(dia)}|${m}`) % 100 < 38;
      lista.push({ m, fim, ocupado });
    }
    return lista;
  }

  /* ---------- cartões de tratamento ---------- */
  $("#cartoes").innerHTML = TRATAMENTOS.map((t, i) => `
    <article class="cartao revela" style="transition-delay:${i * 90}ms">
      <div class="cartao__pedra" style="background-image:url(assets/img/pedra-${t.pedra}.webp)"><b>${["i", "ii", "iii", "iv"][i]}</b></div>
      <h3>${t.nome}</h3>
      <p>${t.txt}</p>
      <div class="cartao__info"><span>${t.min} minutos</span><span>a partir de <strong>${brl(t.preco)}</strong></span></div>
      <a class="btn btn--linha" href="#agenda" data-escolhe="${t.id}">Agendar este</a>
    </article>`).join("");

  /* ---------- montagem da agenda ---------- */
  const optTrat = $("#optTrat"), optDia = $("#optDia"), optHora = $("#optHora");
  const etapas = $$(".etapa");

  optTrat.innerHTML = TRATAMENTOS.map((t) => `
    <label class="op"><input type="radio" name="trat" value="${t.id}"><span>${t.nome}<small>${t.min} min · a partir de ${brl(t.preco)}</small></span></label>`).join("");

  optDia.innerHTML = DIAS.map((d, i) => `
    <label class="op"><input type="radio" name="dia" value="${i}"><span><small>${SEM[d.getDay()]}</small><b>${String(d.getDate()).padStart(2, "0")}</b><small>${ddmm(d).slice(3)}/${String(d.getFullYear()).slice(2)}</small></span></label>`).join("");

  function montaHoras() {
    const t = TRATAMENTOS.find((x) => x.id === estado.trat);
    if (!t || estado.dia === null) { optHora.innerHTML = '<p class="vazio">Escolha um dia para ver os horários.</p>'; $("#legHora").textContent = ""; return; }
    const lista = horarios(DIAS[estado.dia], t.min);
    const livres = lista.filter((h) => !h.ocupado).length;
    $("#legHora").textContent = `${livres} livres`;
    optHora.innerHTML = lista.map((h) => `
      <label class="op"><input type="radio" name="hora" value="${h.m}"${h.ocupado ? " disabled" : ""}${estado.hora === h.m && !h.ocupado ? " checked" : ""}><span>${hm(h.m)}${h.ocupado ? '<small>ocupado</small>' : ""}</span></label>`).join("");
    if (estado.hora !== null && !lista.some((h) => h.m === estado.hora && !h.ocupado)) estado.hora = null;
  }

  function resumo(chave, valor) {
    const dd = $(`[data-r="${chave}"]`);
    if (dd.textContent === valor) return;
    dd.textContent = valor;
    dd.classList.remove("novo"); void dd.offsetWidth; dd.classList.add("novo");
  }

  function atualiza() {
    const t = TRATAMENTOS.find((x) => x.id === estado.trat);
    const d = estado.dia !== null ? DIAS[estado.dia] : null;
    resumo("trat", t ? t.curto : "—");
    resumo("dia", d ? `${SEM[d.getDay()]}, ${ddmm(d)}` : "—");
    resumo("hora", estado.hora !== null ? hm(estado.hora) : "—");
    const nivel = !t ? 1 : d === null ? 2 : estado.hora === null ? 3 : 4;
    etapas.forEach((e) => {
      const n = +e.dataset.etapa;
      e.disabled = n > nivel;
      e.classList.toggle("atual", n === nivel);
      e.classList.toggle("feita", n < nivel);
    });
  }

  $("#fluxo").addEventListener("change", (ev) => {
    const { name, value } = ev.target;
    if (name === "trat") { estado.trat = value; montaHoras(); }
    if (name === "dia") { estado.dia = +value; estado.hora = null; montaHoras(); }
    if (name === "hora") estado.hora = +value;
    atualiza();
    // No celular, leva a pessoa até a próxima etapa.
    if (matchMedia("(max-width:760px)").matches && name !== "hora") {
      const prox = $(`.etapa[data-etapa="${name === "trat" ? 2 : 3}"]`);
      setTimeout(() => prox.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    }
    if (name === "hora") setTimeout(() => $("#nome").focus({ preventScroll: matchMedia("(min-width:761px)").matches }), 80);
  });

  // "Agendar este" nos cartões já escolhe o tratamento.
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-escolhe]");
    if (!b) return;
    const r = $(`input[name="trat"][value="${b.dataset.escolhe}"]`);
    r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true }));
  });

  /* ---------- dados e validação ---------- */
  const nome = $("#nome"), cel = $("#cel");
  cel.addEventListener("input", () => {
    const d = cel.value.replace(/\D/g, "").slice(0, 11);
    let f = d;
    if (d.length > 2) f = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length > 7) f = `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    cel.value = f;
    if (cel.getAttribute("aria-invalid") === "true") validaCel();
  });
  nome.addEventListener("input", () => { resumo("nome", nome.value.trim().split(/\s+/)[0] || "—"); if (nome.getAttribute("aria-invalid") === "true") validaNome(); });

  function marca(input, erroEl, msg) {
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    erroEl.textContent = msg || "";
    return !msg;
  }
  function validaNome() {
    const v = nome.value.trim();
    return marca(nome, $("#erroNome"), !v ? "Escreva seu nome." : v.replace(/[^a-zA-ZÀ-ÿ]/g, "").length < 2 ? "Nome muito curto." : "");
  }
  function validaCel() {
    const d = cel.value.replace(/\D/g, "");
    return marca(cel, $("#erroCel"), !d ? "Informe um celular." : d.length !== 11 || d[2] !== "9" ? "Use DDD + 9 dígitos, ex.: (49) 99999-9999." : "");
  }
  nome.addEventListener("blur", () => nome.value && validaNome());
  cel.addEventListener("blur", () => cel.value && validaCel());

  /* ---------- confirmação ---------- */
  let reserva = null;
  $("#fluxo").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const ok = [validaNome(), validaCel()].every(Boolean);
    if (!ok) { (nome.getAttribute("aria-invalid") === "true" ? nome : cel).focus(); return; }
    const t = TRATAMENTOS.find((x) => x.id === estado.trat), d = DIAS[estado.dia];
    reserva = { t, d, ini: estado.hora, fim: estado.hora + t.min, nome: nome.value.trim().replace(/\s+/g, " "), cel: cel.value };
    const primeiro = reserva.nome.split(" ")[0];
    $("#fDia").textContent = `${DIAS_SEMANA[d.getDay()]}`;
    $("#fNome").textContent = primeiro;
    $("#fTrat").textContent = t.nome;
    $("#fQuando").textContent = `${ddmm(d)} às ${hm(reserva.ini)}`;
    $("#fDur").textContent = `${t.min} min (até ${hm(reserva.fim)})`;
    $("#fCel").textContent = reserva.cel;
    $("#fluxo").hidden = true;
    const f = $("#feito"); f.hidden = false;
    f.scrollIntoView({ behavior: "smooth", block: "center" });
    f.focus({ preventScroll: true });
  });

  $("#outro").addEventListener("click", () => {
    $("#fluxo").reset();
    Object.assign(estado, { trat: null, dia: null, hora: null });
    [nome, cel].forEach((i) => i.removeAttribute("aria-invalid"));
    $("#erroNome").textContent = $("#erroCel").textContent = "";
    resumo("nome", "—");
    montaHoras(); atualiza();
    $("#feito").hidden = true; $("#fluxo").hidden = false;
    $("#agenda").scrollIntoView({ behavior: "smooth" });
  });

  // Arquivo .ics para salvar na agenda do celular.
  $("#ics").addEventListener("click", () => {
    if (!reserva) return;
    const dt = (m) => `${iso(reserva.d).replace(/-/g, "")}T${String(Math.floor(m / 60)).padStart(2, "0")}${String(m % 60).padStart(2, "0")}00`;
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Ironleaf//Exemplo Vela Estetica//PT",
      "BEGIN:VEVENT",
      `UID:${Date.now()}@exemplo-vela`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
      `DTSTART:${dt(reserva.ini)}`, `DTEND:${dt(reserva.fim)}`,
      `SUMMARY:${reserva.t.nome} · Velá Estética (exemplo)`,
      "DESCRIPTION:Horário de demonstração criado na página de exemplo da Ironleaf. Empresa fictícia.",
      "END:VEVENT", "END:VCALENDAR"
    ].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = "vela-estetica-horario.ics";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });

  /* ---------- aviso do WhatsApp (demonstração) ---------- */
  const zap = $("#zap");
  function abreZap(msg) {
    $("#zapMsg").textContent = msg;
    const agora = new Date();
    $("#zapHora").textContent = `${String(agora.getHours()).padStart(2, "0")}:${String(agora.getMinutes()).padStart(2, "0")}`;
    $("#zapCopiar").textContent = "Copiar mensagem";
    if (typeof zap.showModal === "function") zap.showModal(); else zap.setAttribute("open", "");
  }
  document.addEventListener("click", (ev) => { const b = ev.target.closest("[data-zap]"); if (b) abreZap(b.dataset.zap); });
  $("#avisar").addEventListener("click", () => {
    if (!reserva) return;
    abreZap(`Olá, Velá Estética! Acabei de marcar pelo site:\n${reserva.t.nome}\n${DIAS_SEMANA[reserva.d.getDay()]}, ${ddmm(reserva.d)}, às ${hm(reserva.ini)}\nNome: ${reserva.nome}\nCelular: ${reserva.cel}`);
  });
  $("#zapCopiar").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText($("#zapMsg").textContent); $("#zapCopiar").textContent = "Copiada ✓"; }
    catch { $("#zapCopiar").textContent = "Não deu para copiar"; }
  });
  zap.addEventListener("click", (ev) => { if (ev.target === zap) zap.close(); });

  /* ---------- próximo horário livre (abertura) ---------- */
  (function proximoLivre() {
    const t = TRATAMENTOS[0];
    for (let i = 0; i < DIAS.length; i++) {
      const h = horarios(DIAS[i], t.min).find((x) => !x.ocupado);
      if (h) {
        const quando = i === 0 && (DIAS[0] - new Date().setHours(0, 0, 0, 0)) / 864e5 === 1 ? "Amanhã" : `${SEM[DIAS[i].getDay()][0].toUpperCase()}${SEM[DIAS[i].getDay()].slice(1)}, ${ddmm(DIAS[i])}`;
        $("#proximoLivre strong").textContent = `${quando}, ${hm(h.m)}`;
        $("#proximoLivre").addEventListener("click", () => {
          const r = $(`input[name="trat"][value="${t.id}"]`); r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true }));
          const dr = $(`input[name="dia"][value="${i}"]`); dr.checked = true; dr.dispatchEvent(new Event("change", { bubbles: true }));
        });
        return;
      }
    }
  })();

  /* ---------- efeitos de página ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visivel"); io.unobserve(e.target); } }), { threshold: 0.12 });
  $$(".revela").forEach((el) => io.observe(el));
  const topo = $("#topo");
  const rola = () => topo.classList.toggle("solido", scrollY > 40);
  addEventListener("scroll", rola, { passive: true }); rola();

  atualiza();
})();
