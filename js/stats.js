/*
 * stats.js — Resumen y rangos de posicionamiento SEO.
 * Compatible con navegador (window.SeoStats) y Node.js (module.exports).
 *
 * Rangos de posición (promedio de Google Search Console):
 *   1-10   → primera página
 *   11-30  → páginas 2-3
 *   31-50  → páginas 4-5
 *   +50    → más allá de la quinta página
 */
(function (global) {
  'use strict';

  var RANGOS = [
    { id: '1-10', etiqueta: 'Posiciones 1 a 10', descripcion: 'Primera página de Google', min: 1, max: 10 },
    { id: '11-30', etiqueta: 'Posiciones 11 a 30', descripcion: 'Páginas 2 y 3', min: 11, max: 30 },
    { id: '31-50', etiqueta: 'Posiciones 31 a 50', descripcion: 'Páginas 4 y 5', min: 31, max: 50 },
    { id: '+50', etiqueta: 'Más de 50', descripcion: 'Casi invisible en Google', min: 51, max: Infinity }
  ];

  function rangoDe(posicion) {
    var p = Math.round(Number(posicion) || 0);
    for (var i = 0; i < RANGOS.length; i++) {
      if (p >= RANGOS[i].min && p <= RANGOS[i].max) return RANGOS[i].id;
    }
    return '+50';
  }

  /*
   * Resumen en lenguaje claro.
   * La posición promedio se pondera por impresiones, igual que hace
   * Google Search Console: una consulta con 1.000 impresiones en
   * posición 3 pesa más que una con 2 impresiones en posición 40.
   */
  function resumir(registros) {
    var totalClics = 0;
    var totalImpresiones = 0;
    var sumaPonderada = 0;
    var porRango = {};
    RANGOS.forEach(function (r) {
      porRango[r.id] = 0;
    });

    registros.forEach(function (reg) {
      totalClics += reg.clics || 0;
      totalImpresiones += reg.impresiones || 0;
      sumaPonderada += (reg.posicion || 0) * (reg.impresiones || 0);
      porRango[rangoDe(reg.posicion)] += 1;
    });

    return {
      totalRegistros: registros.length,
      totalClics: totalClics,
      totalImpresiones: totalImpresiones,
      posicionPromedio: totalImpresiones > 0 ? sumaPonderada / totalImpresiones : 0,
      ctrPromedio: totalImpresiones > 0 ? (totalClics / totalImpresiones) * 100 : 0,
      porRango: porRango
    };
  }

  var api = { RANGOS: RANGOS, rangoDe: rangoDe, resumir: resumir };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.SeoStats = api;
})(typeof window !== 'undefined' ? window : globalThis);
