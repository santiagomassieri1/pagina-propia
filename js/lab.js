/* =========================================================
   lab.js — abre y cierra el panel del Laboratorio de Python.

   No ejecuta nada: eso lo hace runner.js, que no se toca. Este archivo
   solo decide que se ve.

   - Las tres tarjetas funcionan como selector. Debajo de la fila hay un
     panel compartido (lab-stage) con la consola y el codigo de cada script.
   - "▶ Ejecutar" muestra la consola de ese script. El mismo clic lo
     escucha runner.js, que arranca la ejecucion. lab.js se carga antes,
     asi el panel ya esta abierto cuando runner.js escribe en la consola.
   - "Ver codigo" muestra u oculta el codigo de ese script.
   - Se ve un script por vez: elegir otra tarjeta cambia el panel.
   - Sin JS no se esconde nada: el CSS solo cierra el panel cuando <html>
     tiene la clase "js".
   ========================================================= */

(function () {
  'use strict';

  function iniciar() {
    var stage = document.getElementById('lab-stage');
    if (!stage) return;

    var tarjetas = [].slice.call(document.querySelectorAll('.lab-card'));
    var activo = null;
    var menosMovimiento = window.matchMedia
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function el(id) { return document.getElementById(id); }
    function panel(n) { return el('panel-' + n); }
    function consola(n) { return el('consola-' + n); }
    function codigo(n) { return el('codigo-panel-' + n); }
    function abierto(nodo) { return nodo.classList.contains('is-open'); }

    function activar(n) {
      if (activo === n) return;
      if (activo !== null) panel(activo).classList.remove('is-open');
      activo = n;
      panel(n).classList.add('is-open');
      tarjetas.forEach(function (t) {
        t.classList.toggle('is-active', t.getAttribute('data-script') === n);
      });
    }

    function mostrarStage() {
      stage.classList.add('is-open');
      // En celular el panel queda debajo de las tres tarjetas: hay que
      // traerlo a la vista. "nearest" no mueve nada si ya se ve entero.
      window.requestAnimationFrame(function () {
        stage.scrollIntoView({ block: 'nearest', behavior: menosMovimiento ? 'auto' : 'smooth' });
      });
    }

    function cerrarSiQuedaVacio() {
      if (activo === null) return;
      if (!abierto(consola(activo)) && !abierto(codigo(activo))) {
        panel(activo).classList.remove('is-open');
        stage.classList.remove('is-open');
        tarjetas.forEach(function (t) { t.classList.remove('is-active'); });
        activo = null;
      }
    }

    // El boton "Ver codigo" dice la verdad sobre lo que hay en pantalla.
    function sincronizarBotones() {
      document.querySelectorAll('.lab-ver').forEach(function (b) {
        var n = b.getAttribute('data-script');
        var visible = activo === n && abierto(codigo(n));
        b.setAttribute('aria-expanded', visible ? 'true' : 'false');
        b.textContent = visible ? 'Ocultar código' : 'Ver código';
      });
    }

    document.querySelectorAll('.lab-card .frame-run').forEach(function (boton) {
      boton.addEventListener('click', function () {
        var n = boton.closest('.lab-card').getAttribute('data-script');
        activar(n);
        consola(n).classList.add('is-open');
        mostrarStage();
        sincronizarBotones();
      });
    });

    document.querySelectorAll('.lab-ver').forEach(function (boton) {
      boton.addEventListener('click', function () {
        var n = boton.getAttribute('data-script');
        if (activo === n && abierto(codigo(n))) {
          codigo(n).classList.remove('is-open');
          cerrarSiQuedaVacio();
        } else {
          activar(n);
          codigo(n).classList.add('is-open');
          mostrarStage();
        }
        sincronizarBotones();
      });
    });

    document.querySelectorAll('.panel-close').forEach(function (boton) {
      boton.addEventListener('click', function () {
        var n = boton.getAttribute('data-script');
        var cual = boton.getAttribute('data-cierra');
        (cual === 'codigo' ? codigo(n) : consola(n)).classList.remove('is-open');
        cerrarSiQuedaVacio();
        sincronizarBotones();
        // El foco vuelve al boton que abrio lo que se acaba de cerrar.
        var origen = document.querySelector(cual === 'codigo'
          ? '.lab-ver[data-script="' + n + '"]'
          : '.lab-card[data-script="' + n + '"] .frame-run');
        if (origen) origen.focus({ preventScroll: true });
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();
