/* Titan Estudios · idiomas y animaciones de la web */
(function () {
  "use strict";

  var IDIOMAS = ["es", "en", "fr", "it", "de", "ja"];
  var NOMBRES = { es: "ES", en: "EN", fr: "FR", it: "IT", de: "DE", ja: "日本" };
  var menosMovimiento = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function leer(clave) { try { return localStorage.getItem(clave); } catch (e) { return null; } }
  function guardar(clave, valor) { try { localStorage.setItem(clave, valor); } catch (e) {} }

  /* ---------- Idioma ---------- */
  function idiomaInicial() {
    var param = new URLSearchParams(location.search).get("lang");
    if (param && IDIOMAS.indexOf(param) >= 0) return param;
    var guardado = leer("titan-idioma");
    if (guardado && IDIOMAS.indexOf(guardado) >= 0) return guardado;
    var lista = navigator.languages || [navigator.language || "en"];
    for (var i = 0; i < lista.length; i++) {
      var codigo = String(lista[i]).slice(0, 2).toLowerCase();
      if (IDIOMAS.indexOf(codigo) >= 0) return codigo;
    }
    return "en";
  }

  function aplicarIdioma(lang) {
    var textos = (window.TEXTOS && window.TEXTOS[lang]) || window.TEXTOS.es;
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-t]").forEach(function (el) {
      var t = textos[el.getAttribute("data-t")];
      if (t !== undefined) el.textContent = t;
    });
    document.querySelectorAll("[data-t-aria]").forEach(function (el) {
      var t = textos[el.getAttribute("data-t-aria")];
      if (t !== undefined) el.setAttribute("aria-label", t);
    });
    document.title = textos["meta.titulo"];
    var actual = document.querySelector(".idioma-actual");
    if (actual) actual.textContent = NOMBRES[lang];
    document.querySelectorAll(".idioma-lista button").forEach(function (b) {
      b.setAttribute("aria-selected", b.getAttribute("data-lang") === lang ? "true" : "false");
    });
  }

  aplicarIdioma(idiomaInicial());

  var botonIdioma = document.querySelector(".idioma-boton");
  var listaIdioma = document.querySelector(".idioma-lista");
  if (botonIdioma && listaIdioma) {
    botonIdioma.addEventListener("click", function (e) {
      e.stopPropagation();
      var abierta = !listaIdioma.hidden;
      listaIdioma.hidden = abierta;
      botonIdioma.setAttribute("aria-expanded", String(!abierta));
    });
    listaIdioma.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-lang]");
      if (!b) return;
      var lang = b.getAttribute("data-lang");
      guardar("titan-idioma", lang);
      aplicarIdioma(lang);
      listaIdioma.hidden = true;
      botonIdioma.setAttribute("aria-expanded", "false");
    });
    document.addEventListener("click", function () {
      listaIdioma.hidden = true;
      botonIdioma.setAttribute("aria-expanded", "false");
    });
  }

  /* ---------- Cabecera con fondo al bajar ---------- */
  var cabecera = document.querySelector(".cabecera");
  function alBajar() { if (cabecera) cabecera.classList.toggle("con-fondo", window.scrollY > 20); }
  window.addEventListener("scroll", alBajar, { passive: true });
  alBajar();

  /* ---------- Año del pie ---------- */
  var anio = document.querySelector(".anio");
  if (anio) anio.textContent = String(new Date().getFullYear());

  /* ---------- Aparecer al hacer scroll ---------- */
  var revelar = document.querySelectorAll(".revelar");
  if ("IntersectionObserver" in window && !menosMovimiento) {
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revelar.forEach(function (el) { io.observe(el); });
  } else {
    revelar.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- Contadores de la portada ---------- */
  var contadores = document.querySelectorAll(".contador");
  function animarContador(el) {
    var hasta = parseInt(el.getAttribute("data-hasta"), 10) || 0;
    if (menosMovimiento) { el.textContent = hasta; return; }
    var inicio = null, dur = 1400;
    function paso(t) {
      if (!inicio) inicio = t;
      var p = Math.min(1, (t - inicio) / dur);
      el.textContent = Math.round(hasta * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(paso);
    }
    el.textContent = "0";
    requestAnimationFrame(paso);
  }
  contadores.forEach(animarContador);

  /* ---------- Filtros de apps ---------- */
  var filtros = document.querySelectorAll(".filtros button");
  filtros.forEach(function (b) {
    b.addEventListener("click", function () {
      filtros.forEach(function (x) { x.classList.toggle("activo", x === b); });
      var f = b.getAttribute("data-filtro");
      document.querySelectorAll(".app").forEach(function (app) {
        var ver = f === "todas" || app.getAttribute("data-grupo") === f;
        app.classList.toggle("oculta", !ver);
        if (ver) app.classList.add("visible");
      });
    });
  });

  /* ---------- Carrusel de webs ---------- */
  var pista = document.querySelector(".carrusel-pista");
  if (pista) {
    var diapos = pista.querySelectorAll(".diapo");
    var puntos = document.querySelectorAll(".carrusel-puntos button");
    var actual = 0, pausa = false;
    function marcar(i) {
      actual = i;
      puntos.forEach(function (p, k) { p.setAttribute("aria-current", k === i ? "true" : "false"); });
    }
    function ir(i) {
      var n = diapos.length;
      i = (i + n) % n;
      pista.scrollTo({ left: diapos[i].offsetLeft - pista.offsetLeft, behavior: menosMovimiento ? "auto" : "smooth" });
      marcar(i);
    }
    var temporizador = null;
    pista.addEventListener("scroll", function () {
      clearTimeout(temporizador);
      temporizador = setTimeout(function () {
        var i = Math.round(pista.scrollLeft / Math.max(1, pista.clientWidth));
        marcar(Math.min(diapos.length - 1, Math.max(0, i)));
      }, 80);
    }, { passive: true });
    document.querySelectorAll(".carrusel-flecha").forEach(function (b) {
      b.addEventListener("click", function () { ir(actual + parseInt(b.getAttribute("data-dir"), 10)); });
    });
    puntos.forEach(function (p) {
      p.addEventListener("click", function () { ir(parseInt(p.getAttribute("data-ir"), 10)); });
    });
    pista.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); ir(actual + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); ir(actual - 1); }
    });
    var caja = pista.closest(".carrusel");
    ["mouseenter", "focusin", "touchstart"].forEach(function (ev) { caja.addEventListener(ev, function () { pausa = true; }, { passive: true }); });
    ["mouseleave", "focusout"].forEach(function (ev) { caja.addEventListener(ev, function () { pausa = false; }); });
    marcar(0);
    if (!menosMovimiento) {
      setInterval(function () {
        if (!pausa && !document.hidden) ir(actual + 1);
      }, 5000);
    }
  }

  /* ---------- Estrellas de fondo ---------- */
  var lienzo = document.querySelector(".estrellas");
  if (lienzo && lienzo.getContext) {
    var ctx = lienzo.getContext("2d");
    var estrellas = [], ancho = 0, alto = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    function medir() {
      ancho = lienzo.clientWidth; alto = lienzo.clientHeight;
      lienzo.width = ancho * dpr; lienzo.height = alto * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(ancho * alto / 9000);
      estrellas = [];
      for (var i = 0; i < n; i++) {
        estrellas.push({ x: Math.random() * ancho, y: Math.random() * alto, r: Math.random() * 1.4 + .3, f: Math.random() * Math.PI * 2, v: Math.random() * .25 + .05 });
      }
    }
    function dibujar(t) {
      ctx.clearRect(0, 0, ancho, alto);
      for (var i = 0; i < estrellas.length; i++) {
        var s = estrellas[i];
        var brillo = .35 + .65 * (0.5 + 0.5 * Math.sin(s.f + t / 900));
        ctx.globalAlpha = brillo;
        ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
        if (!menosMovimiento) { s.y -= s.v; if (s.y < -2) { s.y = alto + 2; s.x = Math.random() * ancho; } }
      }
      ctx.globalAlpha = 1;
      if (!menosMovimiento) requestAnimationFrame(dibujar);
    }
    medir();
    window.addEventListener("resize", medir);
    requestAnimationFrame(dibujar);
  }
})();
