'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const SeoStats = require('../js/stats.js');

test('rangoDe clasifica los bordes de cada rango', () => {
  assert.equal(SeoStats.rangoDe(1), '1-10');
  assert.equal(SeoStats.rangoDe(10), '1-10');
  assert.equal(SeoStats.rangoDe(10.6), '11-30'); // se redondea como en GSC
  assert.equal(SeoStats.rangoDe(11), '11-30');
  assert.equal(SeoStats.rangoDe(30), '11-30');
  assert.equal(SeoStats.rangoDe(31), '31-50');
  assert.equal(SeoStats.rangoDe(50), '31-50');
  assert.equal(SeoStats.rangoDe(51), '+50');
  assert.equal(SeoStats.rangoDe(120), '+50');
});

test('resumir suma clics e impresiones y cuenta por rango', () => {
  const registros = [
    { consulta: 'a', pagina: '', clics: 10, impresiones: 100, ctr: 10, posicion: 5 },
    { consulta: 'b', pagina: '', clics: 5, impresiones: 50, ctr: 10, posicion: 20 },
    { consulta: 'c', pagina: '', clics: 1, impresiones: 10, ctr: 10, posicion: 80 }
  ];
  const r = SeoStats.resumir(registros);
  assert.equal(r.totalClics, 16);
  assert.equal(r.totalImpresiones, 160);
  assert.equal(r.totalRegistros, 3);
  assert.deepEqual(r.porRango, { '1-10': 1, '11-30': 1, '31-50': 0, '+50': 1 });
});

test('la posición promedio se pondera por impresiones (criterio GSC)', () => {
  const registros = [
    { consulta: 'a', pagina: '', clics: 0, impresiones: 1000, ctr: 0, posicion: 3 },
    { consulta: 'b', pagina: '', clics: 0, impresiones: 10, ctr: 0, posicion: 40 }
  ];
  const r = SeoStats.resumir(registros);
  // (3*1000 + 40*10) / 1010 = 3.366..., no el promedio simple (21.5).
  assert.ok(Math.abs(r.posicionPromedio - 3400 / 1010) < 1e-9);
});

test('resumir con cero registros no divide por cero', () => {
  const r = SeoStats.resumir([]);
  assert.equal(r.posicionPromedio, 0);
  assert.equal(r.ctrPromedio, 0);
  assert.deepEqual(r.porRango, { '1-10': 0, '11-30': 0, '31-50': 0, '+50': 0 });
});
