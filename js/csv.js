(function (global) {
  'use strict';

  function parseCSV(texto) {
    var filas = [];
    var fila = [];
    var campo = '';
    var enComillas = false;
    var i = 0;
    var n = texto.length;

    function finCampo() {
      fila.push(campo);
      campo = '';
    }
    function finFila() {
      finCampo();
      filas.push(fila);
      fila = [];
    }

    while (i < n) {
      var c = texto[i];
      if (enComillas) {
        if (c === '"') {
          if (texto[i + 1] === '"') {
            campo += '"';
            i += 2;
          } else {
            enComillas = false;
            i += 1;
          }
        } else {
          campo += c;
          i += 1;
        }
      } else if (c === '"') {
        enComillas = true;
        i += 1;
      } else if (c === ',') {
        finCampo();
        i += 1;
      } else if (c === '\n') {
        finFila();
        i += 1;
      } else if (c === '\r') {
        i += 1;
      } else {
        campo += c;
        i += 1;
      }
    }
    if (campo !== '' || fila.length > 0) {
      finFila();
    }
    return filas.filter(function (f) {
      return f.length > 1 || (f.length === 1 && f[0].trim() !== '');
    });
  }

  function normalizar(texto) {
    return String(texto || '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function parseNumero(valor) {
    if (valor === null || valor === undefined) return 0;
    var s = String(valor).trim();
    if (s === '') return 0;
    var tieneComa = s.indexOf(',') !== -1;
    var tienePunto = s.indexOf('.') !== -1;
    if (tieneComa && tienePunto) {
      if (s.lastIndexOf(',') > s.lastIndexOf('.')) {
        s = s.replace(/\./g, '').replace(',', '.');
      } else {
        s = s.replace(/,/g, '');
      }
    } else if (tieneComa) {
      s = s.replace(',', '.');
    }
    var num = parseFloat(s);
    return isNaN(num) ? 0 : num;
  }

  function parseCTR(valor) {
    if (valor === null || valor === undefined) return 0;
    var s = String(valor).trim();
    if (s === '') return 0;
    if (s.indexOf('%') !== -1) {
      return parseNumero(s.replace('%', ''));
    }
    var num = parseNumero(s);
    return num <= 1 ? num * 100 : num;
  }

  var ALIAS = {
    consulta: ['consulta', 'consultas', 'query', 'queries', 'termino', 'palabra clave'],
    pagina: ['pagina', 'paginas', 'page', 'pages', 'url', 'pagina de destino'],
    clics: ['clics', 'clicks', 'clic'],
    impresiones: ['impresiones', 'impressions', 'impresion'],
    ctr: ['ctr'],
    posicion: ['posicion', 'position', 'posicion promedio', 'average position']
  };

  function indiceColumna(encabezados, aliasList) {
    for (var a = 0; a < aliasList.length; a++) {
      var idx = encabezados.indexOf(aliasList[a]);
      if (idx !== -1) return idx;
    }
    return -1;
  }


  function csvARegistros(texto) {
    var filas = parseCSV(texto);
    if (filas.length < 2) return [];
    var encabezados = filas[0].map(normalizar);
    var col = {};
    Object.keys(ALIAS).forEach(function (clave) {
      col[clave] = indiceColumna(encabezados, ALIAS[clave]);
    });
    if (col.clics === -1 || col.impresiones === -1 || col.posicion === -1) {
      throw new Error(
        'El CSV debe incluir al menos las columnas de clics, impresiones y posición.'
      );
    }
    var registros = [];
    for (var r = 1; r < filas.length; r++) {
      var f = filas[r];
      registros.push({
        consulta: col.consulta !== -1 ? (f[col.consulta] || '').trim() : '',
        pagina: col.pagina !== -1 ? (f[col.pagina] || '').trim() : '',
        clics: Math.round(parseNumero(f[col.clics])),
        impresiones: Math.round(parseNumero(f[col.impresiones])),
        ctr: col.ctr !== -1 ? parseCTR(f[col.ctr]) : 0,
        posicion: parseNumero(f[col.posicion])
      });
    }
    return registros;
  }

  var api = {
    parseCSV: parseCSV,
    csvARegistros: csvARegistros,
    parseNumero: parseNumero,
    parseCTR: parseCTR,
    normalizar: normalizar
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.SeoCsv = api;
})(typeof window !== 'undefined' ? window : globalThis);
