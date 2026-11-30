'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const SeoCsv = require('../js/csv.js');

test('parsea filas simples separadas por comas', () => {
  const filas = SeoCsv.parseCSV('a,b,c\n1,2,3');
  assert.deepEqual(filas, [['a', 'b', 'c'], ['1', '2', '3']]);
});

test('respeta comas dentro de campos entrecomillados', () => {
  const filas = SeoCsv.parseCSV('consulta,clics\n"mouse inalámbrico, recargable",42');
  assert.deepEqual(filas[1], ['mouse inalámbrico, recargable', '42']);
});

test('desescapa comillas dobles dentro de un campo', () => {
  const filas = SeoCsv.parseCSV('a\n"dijo ""hola"""');
  assert.deepEqual(filas[1], ['dijo "hola"']);
});

test('maneja CRLF y salto de línea dentro de comillas', () => {
  const filas = SeoCsv.parseCSV('a,b\r\n"línea1\nlínea2",7\r\nx,8');
  assert.deepEqual(filas, [['a', 'b'], ['línea1\nlínea2', '7'], ['x', '8']]);
});

test('parseNumero entiende miles y decimales con punto o coma', () => {
  assert.equal(SeoCsv.parseNumero('1.234,56'), 1234.56);
  assert.equal(SeoCsv.parseNumero('1,234.56'), 1234.56);
  assert.equal(SeoCsv.parseNumero('8210'), 8210);
  assert.equal(SeoCsv.parseNumero(''), 0);
});

test('parseCTR entiende porcentaje y fracción', () => {
  assert.equal(SeoCsv.parseCTR('2.5%'), 2.5);
  assert.equal(SeoCsv.parseCTR('0.025'), 2.5);
  assert.equal(SeoCsv.parseCTR(''), 0);
});

test('csvARegistros normaliza el formato GSC en español', () => {
  const csv = [
    'Consulta,Página,Clics,Impresiones,CTR,Posición',
    'mouse,https://demo.example/mouse,10,200,5%,3.5',
    '"teclado, mecánico",https://demo.example/teclado,4,100,4%,12'
  ].join('\n');
  const registros = SeoCsv.csvARegistros(csv);
  assert.equal(registros.length, 2);
  assert.deepEqual(registros[0], {
    consulta: 'mouse',
    pagina: 'https://demo.example/mouse',
    clics: 10,
    impresiones: 200,
    ctr: 5,
    posicion: 3.5
  });
  assert.equal(registros[1].consulta, 'teclado, mecánico');
  assert.equal(registros[1].posicion, 12);
});

test('csvARegistros acepta encabezados en inglés', () => {
  const csv = 'Query,Page,Clicks,Impressions,CTR,Position\nmouse,https://x.example,1,10,10%,2';
  const registros = SeoCsv.csvARegistros(csv);
  assert.equal(registros[0].clics, 1);
  assert.equal(registros[0].posicion, 2);
});

test('csvARegistros falla con mensaje claro si faltan columnas clave', () => {
  assert.throws(() => SeoCsv.csvARegistros('Consulta,Página\na,b'), /clics, impresiones y posición/);
});
