// Brisa Clima: página de exemplo da Ironleaf (empresa fictícia).
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mil = (n) => n.toLocaleString("pt-BR");

  /* Topo fica sólido depois da abertura */
  const topo = $("#topo");
  const flut = $(".whats-flut");
  const topoTema = () => {
    topo.classList.toggle("solido", scrollY > 80);
    flut.classList.toggle("on", scrollY > innerHeight * 0.8);
  };
  addEventListener("scroll", topoTema, { passive: true });
  topoTema();

  /* Seções surgem ao entrar na tela (só com JS; sem JS tudo aparece) */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("visivel"); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  $$(".cab, .serv, .passos li, .faq details, .calc > *, .pedido > *").forEach((el, i) => {
    el.classList.add("surge");
    el.style.transitionDelay = (i % 4) * 70 + "ms";
    io.observe(el);
  });

  /* Visor do aparelho: 30 °C descendo até 22 °C */
  const temp = $("#temp");
  if (reduz) temp.textContent = "22";
  else {
    let t = 30;
    const desce = setInterval(() => { t -= 1; temp.textContent = t; if (t <= 22) clearInterval(desce); }, 420);
  }

  /* Contadores (− / +) */
  const limites = { pessoas: [1, 10], aparelhos: [0, 8], qtd: [1, 10] };
  $$(".contador").forEach((c) => {
    const alvo = c.dataset.alvo;
    const saida = $("#" + alvo);
    c.addEventListener("click", (ev) => {
      const b = ev.target.closest("button");
      if (!b) return;
      const [min, max] = limites[alvo];
      saida.value = String(Math.min(max, Math.max(min, Number(saida.value) + Number(b.dataset.d))));
      saida.textContent = saida.value;
      if (alvo !== "qtd") calcula();
    });
  });

  /* Calculadora de BTU
     Regra prática: 600 BTU/h por m² (800 com sol da tarde),
     mais 600 por pessoa além da primeira e 600 por aparelho ligado. */
  const MODELOS = [9000, 12000, 18000, 24000, 30000];
  const area = $("#area"), areaVal = $("#areaVal b"), btuEl = $("#btu"), arco = $("#arco");
  const conta = $("#conta"), botaoCalc = $("#usarCalc");
  let atual = 12000, resultado = null;

  function anima(de, para) {
    if (reduz) { btuEl.textContent = typeof para === "number" ? mil(para) : para; return; }
    if (typeof para !== "number") { btuEl.textContent = para; return; }
    const ini = performance.now(), dur = 600;
    const passo = (agora) => {
      const k = Math.min(1, (agora - ini) / dur), e = 1 - Math.pow(1 - k, 3);
      btuEl.textContent = mil(Math.round((de + (para - de) * e) / 100) * 100);
      if (k < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }

  function calcula() {
    const m2 = Number(area.value);
    const sol = $('input[name="sol"]:checked').value === "sim";
    const pessoas = Number($("#pessoas").value);
    const aparelhos = Number($("#aparelhos").value);
    const porM2 = sol ? 800 : 600;
    const extras = Math.max(0, pessoas - 1);
    const total = m2 * porM2 + extras * 600 + aparelhos * 600;
    // Modelo comercial mais próximo: o menor que cobre a necessidade (tolerância de 5%).
    const modelo = MODELOS.find((m) => m >= total * 0.95) || null;

    areaVal.textContent = m2;
    area.style.setProperty("--v", ((m2 - area.min) / (area.max - area.min)) * 100 + "%");

    const partes = [`${m2} m² × ${porM2}${sol ? " (sol da tarde)" : ""}`];
    if (extras) partes.push(`${extras} ${extras === 1 ? "pessoa a mais" : "pessoas a mais"} × 600`);
    if (aparelhos) partes.push(`${aparelhos} ${aparelhos === 1 ? "aparelho" : "aparelhos"} × 600`);
    conta.textContent = `${partes.join(" + ")} = ${mil(total)} BTU/h → ${modelo ? "modelo de " + mil(modelo) : "acima de 30.000"}`;

    $$("#modelos li").forEach((li) => li.classList.toggle("on", Number(li.dataset.m) === modelo));
    arco.style.strokeDashoffset = String(252 * (1 - Math.min(total / 32000, 1)));
    arco.style.stroke = modelo ? "" : "var(--laranja)";

    if (modelo) {
      anima(atual, modelo);
      atual = modelo;
      botaoCalc.textContent = `Pedir instalação de ${mil(modelo)} BTUs`;
    } else {
      anima(atual, "30.000+");
      atual = 30000;
      botaoCalc.textContent = "Pedir visita para avaliar o cômodo";
    }
    resultado = { m2, sol, modelo, total };
  }
  area.addEventListener("input", calcula);
  $$('input[name="sol"]').forEach((r) => r.addEventListener("change", calcula));
  calcula();

  /* Calculadora preenche o pedido */
  const form = $("#pedidoForm"), resumo = $("#resumo");
  botaoCalc.addEventListener("click", () => {
    const { m2, sol, modelo } = resultado;
    $('input[name="servico"][value="Instalação"]').checked = true;
    $("#qtd").value = "1"; $("#qtd").textContent = "1";
    $("#obs").value = modelo
      ? `Potência estimada na calculadora: ${mil(modelo)} BTUs (cômodo de ${m2} m²${sol ? ", com sol da tarde" : ""}).`
      : `Cômodo de ${m2} m²${sol ? " com sol da tarde" : ""}: a calculadora passou de 30.000 BTUs, preciso de avaliação.`;
    limpaErro("servico");
    mostraForm();
    $("#pedido").scrollIntoView({ behavior: reduz ? "auto" : "smooth" });
    setTimeout(() => $("#bairro").focus({ preventScroll: true }), reduz ? 0 : 700);
  });

  /* Celular: máscara e validação */
  const cel = $("#cel");
  const digitos = (v) => v.replace(/\D/g, "").slice(0, 11);
  cel.addEventListener("input", () => {
    const d = digitos(cel.value);
    let f = d;
    if (d.length > 2) f = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length > 7) f = `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    cel.value = f;
    if (celValido()) limpaErro("cel");
  });
  const celValido = () => /^[1-9][1-9]9\d{8}$/.test(digitos(cel.value));

  /* Validação do pedido */
  const campoDe = (nome) => $(`[data-erro="${nome}"]`).closest(".campo");
  const marcaErro = (nome) => campoDe(nome).classList.add("invalido");
  function limpaErro(nome) { campoDe(nome).classList.remove("invalido"); }
  $$('input[name="servico"]').forEach((r) => r.addEventListener("change", () => limpaErro("servico")));
  ["bairro", "nome"].forEach((id) => $("#" + id).addEventListener("input", (e) => { if (e.target.value.trim()) limpaErro(id); }));

  const dados = () => ({
    servico: ($('input[name="servico"]:checked') || {}).value,
    qtd: Number($("#qtd").value),
    turno: $('input[name="turno"]:checked').value,
    bairro: $("#bairro").value.trim(),
    nome: $("#nome").value.trim(),
    cel: cel.value,
    obs: $("#obs").value.trim(),
  });

  function mostraForm() { resumo.hidden = true; form.hidden = false; }

  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const d = dados();
    const erros = [];
    if (!d.servico) erros.push("servico");
    if (!d.bairro) erros.push("bairro");
    if (!d.nome) erros.push("nome");
    if (!celValido()) erros.push("cel");
    ["servico", "bairro", "nome", "cel"].forEach((n) => (erros.includes(n) ? marcaErro(n) : limpaErro(n)));
    if (erros.length) {
      const primeiro = campoDe(erros[0]);
      primeiro.scrollIntoView({ behavior: reduz ? "auto" : "smooth", block: "center" });
      const foco = primeiro.querySelector("input");
      if (foco) foco.focus({ preventScroll: true });
      return;
    }
    const linhas = [
      ["Serviço", d.servico],
      ["Aparelhos", d.qtd === 1 ? "1 aparelho" : `${d.qtd} aparelhos`],
      ["Bairro", d.bairro],
      ["Turno", d.turno[0].toUpperCase() + d.turno.slice(1)],
      ["Nome", d.nome],
      ["Celular", d.cel],
    ];
    if (d.obs) linhas.push(["Observação", d.obs]);
    const dl = $("#resumoLista");
    dl.replaceChildren(...linhas.flatMap(([k, v]) => {
      const dt = document.createElement("dt"); dt.textContent = k;
      const dd = document.createElement("dd"); dd.textContent = v;
      return [dt, dd];
    }));
    form.hidden = true;
    resumo.hidden = false;
    resumo.scrollIntoView({ behavior: reduz ? "auto" : "smooth", block: "center" });
    resumo.focus({ preventScroll: true });
  });
  $("#editar").addEventListener("click", () => { mostraForm(); $("#nome").focus(); });

  /* Aviso do WhatsApp (demonstração: não abre número nenhum) */
  const modal = $("#modal");
  function mensagem(d) {
    const qtd = d.qtd === 1 ? "1 aparelho" : `${d.qtd} aparelhos`;
    let m = `Olá, Brisa Clima! Aqui é ${d.nome}.\n`;
    m += `Quero pedir uma visita para ${d.servico.toLowerCase()} de ${qtd}, no bairro ${d.bairro}, de preferência pela ${d.turno}.`;
    if (d.obs) m += `\n${d.obs}`;
    m += `\nMeu celular: ${d.cel}.`;
    return m;
  }
  $("#abrirWhats").addEventListener("click", () => {
    $("#mensagem").textContent = mensagem(dados());
    modal.showModal();
  });
  $("#fecharModal").addEventListener("click", () => modal.close());
  modal.addEventListener("click", (ev) => { if (ev.target === modal) modal.close(); });
})();
