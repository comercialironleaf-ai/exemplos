// Quintal Vet: página de exemplo da Ironleaf (empresa fictícia).
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- datas ---------- */
  const SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  const SEMANA_LONGA = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
  const FERIADOS = ["01-01", "04-21", "05-01", "09-07", "10-12", "11-02", "11-15", "11-20", "12-25"];
  const dois = (n) => String(n).padStart(2, "0");
  const ddmm = (d) => `${dois(d.getDate())}/${dois(d.getMonth() + 1)}`;
  const ddmmaaaa = (d) => `${ddmm(d)}/${d.getFullYear()}`;
  const iso = (d) => `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
  const hoje0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const ehUtil = (d) => d.getDay() > 0 && d.getDay() < 6 && !FERIADOS.includes(`${dois(d.getMonth() + 1)}-${dois(d.getDate())}`);
  function proximosUteis(n) {
    const out = [];
    const d = hoje0();
    while (out.length < n) { d.setDate(d.getDate() + 1); if (ehUtil(d)) out.push(new Date(d)); }
    return out;
  }
  const DIAS = proximosUteis(6);
  const amanha = (() => { const d = hoje0(); d.setDate(d.getDate() + 1); return d; })();
  const rotuloDia = (d) => (d.getTime() === amanha.getTime() ? "amanhã" : SEMANA[d.getDay()]);

  const prox = $("#proximoDia");
  if (prox) prox.textContent = `${rotuloDia(DIAS[0])}, ${ddmm(DIAS[0])}`;

  /* ---------- topo e surgir ---------- */
  const topo = $("#topo");
  const marcaTopo = () => topo.classList.toggle("rolou", scrollY > 10);
  addEventListener("scroll", marcaTopo, { passive: true });
  marcaTopo();
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("visivel"); io.unobserve(e.target); }
    }), { threshold: 0.15 });
    $$(".surge").forEach((el) => io.observe(el));
  } else {
    $$(".surge").forEach((el) => el.classList.add("visivel"));
  }

  /* ---------- aviso (no lugar do WhatsApp ou do telefone real) ---------- */
  const aviso = $("#aviso");
  const avisoTitulo = $("#avisoTitulo");
  const avisoMsg = $("#avisoMsg");
  let antesDoAviso = null;
  function abreAviso(msg, titulo = "Na página real, isto abre o WhatsApp da empresa com esta mensagem:") {
    antesDoAviso = document.activeElement;
    avisoTitulo.textContent = titulo;
    avisoMsg.textContent = msg;
    aviso.hidden = false;
    document.body.style.overflow = "hidden";
    $(".aviso__ok", aviso).focus();
  }
  function fechaAviso() {
    aviso.hidden = true;
    document.body.style.overflow = "";
    if (antesDoAviso) antesDoAviso.focus();
  }
  aviso.addEventListener("click", (e) => { if (e.target === aviso || e.target.closest(".aviso__fechar, .aviso__ok")) fechaAviso(); });
  addEventListener("keydown", (e) => {
    if (aviso.hidden) return;
    if (e.key === "Escape") fechaAviso();
    if (e.key === "Tab") { // mantém o foco dentro do aviso
      const f = $$("button", aviso); const i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  $$("[data-zap]").forEach((b) => b.addEventListener("click", () => abreAviso(b.dataset.zap)));
  $("#ligar").addEventListener("click", () => abreAviso(
    "Ligando para a Quintal Vet…\nNa página de uma clínica de verdade, o toque já abre a ligação no celular.",
    "Na página real, este botão liga direto para a clínica."
  ));

  /* ---------- agendamento ---------- */
  const form = $("#formAgenda");
  const etapas = $$(".etapa", form);
  const barra = $("#agendaProg");
  const mini = $$(".mini-passos li");
  const btVoltar = $("#voltar");
  const btAvancar = $("#avancar");
  const confirma = $("#confirma");
  const grupoPorte = $("#grupoPorte");
  let atual = 0;

  // dias disponíveis
  $("#dias").innerHTML = DIAS.map((d, i) => `
    <label class="dia"><input type="radio" name="dia" value="${iso(d)}" aria-label="${SEMANA_LONGA[d.getDay()]}, ${ddmm(d)}">
    <span><small>${rotuloDia(d)}</small><b>${dois(d.getDate())}</b><em>${["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"][d.getMonth()]}</em></span></label>`).join("");

  // gato não tem porte
  form.addEventListener("change", (e) => {
    if (e.target.name === "especie") {
      const gato = e.target.value === "Gato";
      grupoPorte.hidden = gato;
      if (gato) $$('input[name="porte"]', form).forEach((r) => (r.checked = false));
    }
    if (e.target.name) limpaErro();
  });

  // máscara do celular
  const cel = form.elements.celular;
  cel.addEventListener("input", () => {
    const n = cel.value.replace(/\D/g, "").slice(0, 11);
    let v = n;
    if (n.length > 2) v = `(${n.slice(0, 2)}) ${n.slice(2, 3)}`;
    if (n.length > 3) v += ` ${n.slice(3, 7)}`;
    if (n.length > 7) v += `-${n.slice(7)}`;
    cel.value = v;
  });

  const valor = (nome) => { const el = form.elements[nome]; return el ? (el.value || "").trim() : ""; };
  function marcaErro(msg, campo) {
    const p = $(".erro", etapas[atual]);
    p.textContent = msg;
    if (campo) { campo.setAttribute("aria-invalid", "true"); campo.focus(); }
    etapas[atual].animate([{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }], { duration: 260 });
  }
  function limpaErro() {
    $$(".erro", form).forEach((p) => (p.textContent = ""));
    $$("[aria-invalid]", form).forEach((c) => c.removeAttribute("aria-invalid"));
  }
  form.addEventListener("input", (e) => { if (e.target.hasAttribute("aria-invalid")) limpaErro(); });

  function celularValido(v) {
    const n = v.replace(/\D/g, "");
    return n.length === 11 && Number(n.slice(0, 2)) >= 11 && n[2] === "9";
  }
  function valida() {
    limpaErro();
    if (atual === 0) {
      if (!valor("especie")) return marcaErro("Escolha se é cão ou gato."), false;
      if (valor("especie") === "Cão" && !valor("porte")) return marcaErro("Escolha o porte do cão."), false;
      if (valor("pet").length < 2) return marcaErro("Escreva o nome do pet.", form.elements.pet), false;
    }
    if (atual === 1 && !valor("servico")) return marcaErro("Escolha um serviço."), false;
    if (atual === 2) {
      if (!valor("dia")) return marcaErro("Escolha um dia."), false;
      if (!valor("turno")) return marcaErro("Escolha manhã ou tarde."), false;
    }
    if (atual === 3) {
      if (!/\p{L}{2,}/u.test(valor("tutor"))) return marcaErro("Escreva o seu nome.", form.elements.tutor), false;
      if (!celularValido(valor("celular"))) return marcaErro("Confira o celular: DDD + 9 dígitos, começando com 9.", cel), false;
    }
    return true;
  }

  function mostra(i) {
    atual = i;
    etapas.forEach((f, k) => f.classList.toggle("ativa", k === i));
    barra.style.width = `${(i + 1) * 25}%`;
    mini.forEach((li, k) => li.classList.toggle("on", k <= i));
    btVoltar.hidden = i === 0;
    btAvancar.textContent = i === etapas.length - 1 ? "Pedir horário" : "Continuar";
  }

  btVoltar.addEventListener("click", () => { limpaErro(); mostra(Math.max(0, atual - 1)); });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!valida()) return;
    if (atual < etapas.length - 1) {
      mostra(atual + 1);
      const primeiro = $("input", etapas[atual]);
      if (primeiro && matchMedia("(min-width: 981px)").matches) primeiro.focus({ preventScroll: true });
      return;
    }
    concluir();
  });

  let mensagemZap = "";
  function concluir() {
    const d = new Date(`${valor("dia")}T12:00:00`);
    const pet = valor("pet");
    const especie = valor("especie");
    const porte = valor("porte");
    const quemVem = especie === "Gato" ? `${pet} · gato` : `${pet} · cão de porte ${porte.toLowerCase()}`;
    const diaTxt = `${SEMANA_LONGA[d.getDay()]}, ${ddmm(d)}`;
    const linhas = [
      ["Pet", quemVem],
      ["Serviço", valor("servico")],
      ["Dia", diaTxt],
      ["Turno", valor("turno") === "Manhã" ? "Manhã (8h às 12h)" : "Tarde (13h às 19h)"],
      ["Tutor", valor("tutor")],
      ["Celular", valor("celular")],
    ];
    const resumo = $("#resumo");
    resumo.innerHTML = "";
    linhas.forEach(([k, v]) => {
      const dt = document.createElement("dt"); dt.textContent = k;
      const dd = document.createElement("dd"); dd.textContent = v;
      resumo.append(dt, dd);
    });
    $("#confirmaSub").textContent = `A equipe confirma o horário exato de ${pet} pelo celular ${valor("celular")}.`;
    mensagemZap = `Olá, Quintal Vet! Quero confirmar meu agendamento:\n• Pet: ${quemVem}\n• Serviço: ${valor("servico")}\n• Dia: ${diaTxt}, ${valor("turno").toLowerCase()}\n• Tutor: ${valor("tutor")}`;
    form.hidden = true;
    barra.style.width = "100%";
    mini.forEach((li) => li.classList.add("on"));
    confirma.hidden = false;
    confirma.focus({ preventScroll: true });
    const r = $("#agenda").getBoundingClientRect();
    if (r.top < 70) $("#agenda").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  $("#zapConfirma").addEventListener("click", () => abreAviso(mensagemZap));
  $("#novoAgendamento").addEventListener("click", () => {
    form.reset();
    grupoPorte.hidden = false;
    limpaErro();
    confirma.hidden = true;
    form.hidden = false;
    mostra(0);
  });

  // links "Agendar" dos serviços já escolhem o serviço
  function escolheServico(nome) {
    const r = $(`input[name="servico"][value="${nome}"]`, form);
    if (r) r.checked = true;
  }
  $$("[data-servico]").forEach((a) => a.addEventListener("click", () => escolheServico(a.dataset.servico)));

  mostra(0);

  /* ---------- lembrete de vacina ---------- */
  const fv = $("#formVacina");
  const ultima = $("#ultima");
  const tela = $("#vacTela");
  const hoje = hoje0();
  ultima.max = iso(hoje);
  const limite = new Date(hoje); limite.setFullYear(limite.getFullYear() - 5);
  ultima.min = iso(limite);

  function maisUmAno(d) {
    const n = new Date(d.getFullYear() + 1, d.getMonth(), d.getDate());
    if (n.getMonth() !== d.getMonth()) n.setDate(0); // 29/02 vira 28/02
    return n;
  }
  const balao = (html, cls = "") => `<div class="balao ${cls}">${html}</div>`;
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  fv.addEventListener("submit", (e) => {
    e.preventDefault();
    const erro = $(".erro", fv);
    erro.textContent = "";
    $$("[aria-invalid]", fv).forEach((c) => c.removeAttribute("aria-invalid"));
    const nome = fv.elements.petVac.value.trim();
    if (nome.length < 2) { erro.textContent = "Escreva o nome do pet."; fv.elements.petVac.setAttribute("aria-invalid", "true"); fv.elements.petVac.focus(); return; }
    if (!ultima.value) { erro.textContent = "Informe a data da última vacina."; ultima.setAttribute("aria-invalid", "true"); ultima.focus(); return; }
    const u = new Date(`${ultima.value}T00:00:00`);
    if (isNaN(u) || u > hoje) { erro.textContent = "A data da última vacina não pode ser no futuro."; ultima.setAttribute("aria-invalid", "true"); ultima.focus(); return; }
    if (u < limite) { erro.textContent = "Data muito antiga. Use a da última dose aplicada."; ultima.setAttribute("aria-invalid", "true"); ultima.focus(); return; }

    const proxima = maisUmAno(u);
    const n = esc(nome);
    const dataTxt = `${ddmmaaaa(proxima)} (${SEMANA_LONGA[proxima.getDay()]})`;
    const dias = Math.round((proxima - hoje) / 864e5);
    let html;
    if (dias < 0) {
      html = balao(`Oi! Aqui é da Quintal Vet. A vacina anual de <b>${n}</b> venceu em <b>${ddmmaaaa(proxima)}</b>. Vale marcar o reforço o quanto antes.<br><a class="mini" href="#agendar" data-vac>Agendar vacina</a><time>hoje, 9:00</time>`, "balao--alerta");
    } else {
      const aviso = new Date(proxima); aviso.setDate(aviso.getDate() - 7);
      const quando = aviso <= hoje ? "hoje, 9:00" : `${ddmmaaaa(aviso)}, 9:00`;
      html = balao(`Oi! Aqui é da Quintal Vet.<time>${quando}</time>`) +
        balao(`A vacina anual de <b>${n}</b> vence em <b>${dataTxt}</b>. ${dias === 0 ? "É hoje!" : `Faltam ${dias} dia${dias === 1 ? "" : "s"}.`}<time>${quando}</time>`) +
        balao(`Quer deixar o horário marcado?<br><a class="mini" href="#agendar" data-vac>Agendar vacina</a><time>${quando}</time>`);
    }
    tela.innerHTML = html;
    $$("[data-vac]", tela).forEach((a) => a.addEventListener("click", () => {
      escolheServico("Vacina");
      if (!form.elements.pet.value) form.elements.pet.value = nome;
    }));
  });

  /* ---------- horário de atendimento (hora de Brasília) ---------- */
  function agoraBrasilia() {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23", month: "2-digit", day: "2-digit" })
      .formatToParts(new Date()).map((x) => [x.type, x.value]));
    const dia = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
    return { dia, min: Number(p.hour) * 60 + Number(p.minute), md: `${p.month}-${p.day}` };
  }
  function atualizaStatus() {
    const { dia, min, md } = agoraBrasilia();
    const feriado = FERIADOS.includes(md);
    const fecha = dia >= 1 && dia <= 5 ? 19 * 60 : dia === 6 ? 13 * 60 : 0;
    const aberto = !feriado && fecha && min >= 8 * 60 && min < fecha;
    const st = $("#statusAberto");
    st.classList.toggle("aberto", !!aberto);
    st.textContent = aberto ? `Aberto agora · até ${fecha / 60}h` : "Fechado agora";
    $$("#horas li").forEach((li) => li.classList.toggle("hoje", !feriado && li.dataset.dias.split(",").map(Number).includes(dia)));
  }
  atualizaStatus();
  setInterval(atualizaStatus, 60000);
})();
