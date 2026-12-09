/* Cerne Marcenaria (exemplo Ironleaf): galeria, tela cheia, orçamento em 3 passos e aviso do WhatsApp */
(function () {
  "use strict";
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Aviso do WhatsApp ---------- */
  var zap = $("#zap"), zapMsg = $("#zap-msg"), zapCopiar = $("#zap-copiar"), zapOrigem = null;
  function abrirZap(texto) {
    zapOrigem = document.activeElement;
    zapMsg.textContent = texto;
    zapCopiar.textContent = "Copiar mensagem";
    if (typeof zap.showModal === "function") zap.showModal(); else zap.setAttribute("open", "");
    $("#zap-fechar").focus();
  }
  function fecharZap() { if (zap.open) zap.close(); }
  zap.addEventListener("close", function () { if (zapOrigem && zapOrigem.focus) zapOrigem.focus(); });
  zap.addEventListener("click", function (e) { if (e.target === zap) fecharZap(); });
  $("#zap-fechar").addEventListener("click", fecharZap);
  zapCopiar.addEventListener("click", function () {
    var t = zapMsg.textContent, ok = function () { zapCopiar.textContent = "Copiado ✓"; };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(t).then(ok, function () { copiaAntiga(t); ok(); });
    } else { copiaAntiga(t); ok(); }
  });
  function copiaAntiga(t) {
    var a = document.createElement("textarea");
    a.value = t; a.setAttribute("readonly", ""); a.style.position = "fixed"; a.style.opacity = "0";
    zap.appendChild(a); a.select();
    try { document.execCommand("copy"); } catch (e) {}
    zap.removeChild(a);
  }
  $("#zap-fixo").addEventListener("click", function () {
    abrirZap("Olá! Vi o site da Cerne e quero um orçamento de móveis planejados.");
  });

  /* ---------- Galeria com filtro ---------- */
  var pecas = $$(".peca"), filtros = $$(".filtro"), status = $("#filtro-status");
  var nomes = { todos: "todos os ambientes", cozinha: "Cozinha", dormitorio: "Dormitório", office: "Home office", banheiro: "Banheiro" };
  filtros.forEach(function (f) {
    var k = f.dataset.filtro;
    var n = k === "todos" ? pecas.length : pecas.filter(function (p) { return p.dataset.amb === k; }).length;
    f.querySelector("b").textContent = n;
    f.addEventListener("click", function () { filtrar(k); });
  });
  function filtrar(k) {
    filtros.forEach(function (f) {
      var on = f.dataset.filtro === k;
      f.classList.toggle("ativo", on);
      f.setAttribute("aria-pressed", on ? "true" : "false");
    });
    var vis = 0;
    pecas.forEach(function (p) {
      var mostra = k === "todos" || p.dataset.amb === k;
      p.classList.remove("entra");
      p.classList.toggle("some", !mostra);
      if (mostra) {
        vis++;
        if (!calmo) { void p.offsetWidth; p.style.animationDelay = (vis - 1) * 50 + "ms"; p.classList.add("entra"); }
      }
    });
    status.textContent = "Mostrando " + vis + (vis === 1 ? " projeto" : " projetos") + " de " + nomes[k] + ".";
  }

  /* ---------- Tela cheia ---------- */
  var tela = $("#tela"), telaImg = $("#tela-img"), telaLeg = $("#tela-leg"), telaCont = $("#tela-cont");
  var lista = [], atual = 0, origem = null;
  function visiveis() { return pecas.filter(function (p) { return !p.classList.contains("some"); }); }
  function mostrar(i) {
    atual = (i + lista.length) % lista.length;
    var p = lista[atual], img = p.querySelector("img"), leg = p.querySelector(".peca__leg");
    telaImg.src = img.getAttribute("src");
    telaImg.alt = img.alt;
    telaLeg.innerHTML = "";
    var b = document.createElement("b");
    b.textContent = leg.querySelector("b").textContent;
    telaLeg.appendChild(b);
    telaLeg.appendChild(document.createTextNode(leg.textContent.replace(b.textContent, "").trim()));
    telaCont.textContent = (atual + 1) + " / " + lista.length;
    var unico = lista.length < 2;
    $("#tela-ant").hidden = unico; $("#tela-prox").hidden = unico;
  }
  pecas.forEach(function (p) {
    p.querySelector("button").addEventListener("click", function () {
      lista = visiveis();
      origem = this;
      mostrar(lista.indexOf(p));
      if (typeof tela.showModal === "function") tela.showModal(); else tela.setAttribute("open", "");
      $("#tela-fechar").focus();
    });
  });
  $("#tela-ant").addEventListener("click", function () { mostrar(atual - 1); });
  $("#tela-prox").addEventListener("click", function () { mostrar(atual + 1); });
  $("#tela-fechar").addEventListener("click", function () { tela.close(); });
  tela.addEventListener("click", function (e) { if (e.target === tela) tela.close(); });
  tela.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { e.preventDefault(); mostrar(atual + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); mostrar(atual - 1); }
  });
  tela.addEventListener("close", function () { if (origem) origem.focus(); });
  // arrastar com o dedo
  var x0 = null;
  tela.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  tela.addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50 && lista.length > 1) mostrar(atual + (dx < 0 ? 1 : -1));
  });

  /* ---------- Entrada ao rolar e régua do processo ---------- */
  var alvos = $$(".cab, .filtros, .galeria, .oficina, .orc");
  var etapas = $$(".etapa");
  if ("IntersectionObserver" in window && !calmo) {
    alvos.forEach(function (el) { el.classList.add("revela"); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visivel"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    alvos.forEach(function (el) { io.observe(el); });
  } else {
    etapas.forEach(function (e) { e.classList.add("on"); });
  }
  var regua = $("#regua"), linha = $(".regua__linha i"), pedido = false;
  function medirRegua() {
    pedido = false;
    var r = regua.getBoundingClientRect(), vh = window.innerHeight;
    var p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
    linha.style.setProperty("--p", (p * 100).toFixed(1) + "%");
    etapas.forEach(function (e, i) {
      var er = e.getBoundingClientRect();
      var ligado = calmo || er.top < vh * 0.88 && (window.innerWidth < 981 || p >= i / etapas.length);
      if (ligado) e.classList.add("on");
    });
  }
  window.addEventListener("scroll", function () { if (!pedido) { pedido = true; requestAnimationFrame(medirRegua); } }, { passive: true });
  window.addEventListener("resize", medirRegua);
  medirRegua();

  /* ---------- Orçamento em 3 passos ---------- */
  var form = $("#orc"), passo = 1;
  var etapasOrc = $$(".orc__etapa", form), marcas = $$(".orc__passos li", form);
  var campo = function (n) { return form.elements[n]; };

  function irPara(n, focar) {
    passo = n;
    etapasOrc.forEach(function (et) {
      var on = Number(et.dataset.etapa) === n;
      et.hidden = !on;
      et.classList.toggle("ativo", on);
    });
    marcas.forEach(function (m) {
      var k = Number(m.dataset.p);
      m.classList.toggle("ativo", k === n);
      m.classList.toggle("feito", k < n);
      if (k === n) m.setAttribute("aria-current", "step"); else m.removeAttribute("aria-current");
    });
    $$(".erro", form).forEach(function (e) { e.textContent = ""; });
    if (focar !== false) {
      var et = $('[data-etapa="' + n + '"]', form);
      var alvo = n === 4 ? et : et.querySelector(n === 2 ? "input:checked" : "input");
      if (alvo) alvo.focus({ preventScroll: true });
      var topo = form.getBoundingClientRect().top + window.scrollY - 120;
      if (window.scrollY > topo + 40 || form.getBoundingClientRect().top > window.innerHeight * 0.6) {
        window.scrollTo({ top: topo, behavior: calmo ? "auto" : "smooth" });
      }
    }
  }

  function erro(n, msg, el) {
    $("#erro-" + n).textContent = msg;
    if (el) { if (el.setAttribute && el.type !== "checkbox" && el.type !== "radio") el.setAttribute("aria-invalid", "true"); el.focus(); }
    return false;
  }
  function numero(v) { v = String(v || "").trim().replace(/\s/g, "").replace(",", "."); return v === "" ? NaN : Number(v); }
  function digitos(v) { return String(v || "").replace(/\D/g, ""); }

  function validar(n) {
    $$("[aria-invalid]", form).forEach(function (e) { e.removeAttribute("aria-invalid"); });
    $("#erro-" + n).textContent = "";
    if (n === 1) {
      if (!$$('input[name="amb"]:checked', form).length) return erro(1, "Marque pelo menos um ambiente.", $('input[name="amb"]', form));
    }
    if (n === 2) {
      if (form.elements.medida.value === "sei") {
        var l = numero(campo("largura").value), a = numero(campo("altura").value);
        if (!(l > 0 && l < 30)) return erro(2, "Informe a largura aproximada em metros (ex.: 3,20) ou escolha a visita técnica.", campo("largura"));
        if (campo("altura").value.trim() && !(a > 0 && a < 10)) return erro(2, "A altura parece estranha. Use metros, como 2,60, ou deixe em branco.", campo("altura"));
      }
      if (!form.elements.prazo.value) return erro(2, "Escolha para quando você gostaria.", $('input[name="prazo"]', form));
    }
    if (n === 3) {
      var nome = campo("nome").value.trim();
      if (nome.length < 2) return erro(3, "Escreva o seu nome para a gente saber com quem falar.", campo("nome"));
      var d = digitos(campo("celular").value);
      if (d.length < 10 || d.length > 11) return erro(3, "Confira o celular: DDD e número, como (49) 99999-0000.", campo("celular"));
    }
    return true;
  }

  // limpa o aviso de erro quando a pessoa corrige
  form.addEventListener("input", function (e) {
    if (e.target.hasAttribute("aria-invalid")) e.target.removeAttribute("aria-invalid");
    var et = e.target.closest(".orc__etapa");
    if (et) $("#erro-" + et.dataset.etapa).textContent = "";
  });
  form.addEventListener("change", function (e) {
    if (e.target.name === "medida") ajustaMedidas();
    var et = e.target.closest(".orc__etapa");
    if (et && (e.target.type === "checkbox" || e.target.type === "radio")) $("#erro-" + et.dataset.etapa).textContent = "";
  });
  function ajustaMedidas() {
    var visita = form.elements.medida.value === "visita";
    var m = $("#medidas");
    m.classList.toggle("off", visita);
    $$("input", m).forEach(function (i) { i.disabled = visita; });
  }
  ajustaMedidas();

  // máscara do celular: (49) 99999-0000
  campo("celular").addEventListener("input", function () {
    var d = digitos(this.value).slice(0, 11), s = d;
    if (d.length > 0) s = "(" + d.slice(0, 2);
    if (d.length >= 3) s += ") " + (d.length === 11 ? d.slice(2, 7) + (d.length > 7 ? "-" + d.slice(7) : "") : d.slice(2, 6) + (d.length > 6 ? "-" + d.slice(6) : ""));
    this.value = s;
  });

  $$("[data-ir]", form).forEach(function (b) {
    b.addEventListener("click", function () {
      var n = Number(b.dataset.ir);
      if (n > passo && !validar(passo)) return;
      irPara(n);
    });
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (passo !== 3) { if (validar(passo)) irPara(passo + 1); return; }
    if (!validar(3)) return;
    montarResumo();
    irPara(4);
  });

  var pedidoAtual = [];
  function montarResumo() {
    var amb = $$('input[name="amb"]:checked', form).map(function (i) { return i.value; });
    var medida;
    if (form.elements.medida.value === "visita") medida = "Quero visita técnica para medir";
    else {
      var l = campo("largura").value.trim().replace(".", ","), a = campo("altura").value.trim().replace(".", ",");
      medida = "Parede de " + l + " m" + (a ? " × " + a + " m" : "") + " (aproximado)";
    }
    var invest = form.elements.invest.value || "Prefiro não dizer";
    pedidoAtual = [
      ["Ambientes", amb.join(", ")],
      ["Medidas", medida],
      ["Prazo", form.elements.prazo.value],
      ["Investimento", invest],
      ["Nome", campo("nome").value.trim()],
      ["Celular", campo("celular").value.trim()]
    ];
    if (campo("bairro").value.trim()) pedidoAtual.push(["Bairro", campo("bairro").value.trim()]);
    var ficha = $("#ficha");
    ficha.innerHTML = "";
    pedidoAtual.forEach(function (par) {
      var dt = document.createElement("dt"), dd = document.createElement("dd");
      dt.textContent = par[0]; dd.textContent = par[1];
      ficha.appendChild(dt); ficha.appendChild(dd);
    });
  }
  $("#enviar-zap").addEventListener("click", function () {
    var nome = campo("nome").value.trim().split(/\s+/)[0];
    var linhas = ["Olá! Sou " + nome + " e quero um orçamento de móveis planejados.", ""];
    pedidoAtual.forEach(function (par) { if (par[0] !== "Nome") linhas.push("• " + par[0] + ": " + par[1]); });
    linhas.push("", "Pedido feito pelo site.");
    abrirZap(linhas.join("\n"));
  });
})();
