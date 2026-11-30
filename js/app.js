/*
 * app.js — Lógica de la interfaz del Panel de Posicionamiento SEO.
 * Solo navegador. Usa SeoCsv (csv.js) y SeoStats (stats.js).
 */
(function () {
  'use strict';

  var registros = [];
  var orden = { clave: 'clics', direccion: -1 }; // clics descendente por defecto

  var el = {
    archivo: document.getElementById('archivoCsv'),
    botonDemo: document.getElementById('botonDemo'),
    mensaje: document.getElementById('mensajeCarga'),
    panel: document.getElementById('panel'),
    resumen: document.getElementById('resumen'),
    grafico: document.getElementById('grafico'),
    buscador: document.getElementById('buscador'),
    conteo: document.getElementById('conteoResultados'),
    cuerpo: document.getElementById('tablaCuerpo')
  };

  function formatoNumero(n) {
    return Math.round(n).toLocaleString('es-EC');
  }

  function formatoPosicion(p) {
    return (Math.round(p * 10) / 10).toLocaleString('es-EC');
  }

  function mostrarMensaje(texto, esError) {
    el.mensaje.textContent = texto;
    el.mensaje.classList.toggle('error', !!esError);
  }

  function cargarTextoCsv(texto, origen) {
    try {
      var datos = SeoCsv.csvARegistros(texto);
      if (datos.length === 0) {
        mostrarMensaje('El archivo no trajo filas de datos. Revisa el formato.', true);
        return;
      }
      registros = datos;
      orden = { clave: 'clics', direccion: -1 };
      el.buscador.value = '';
      el.panel.classList.remove('oculto');
      pintarResumen();
      pintarGrafico();
      pintarTabla();
      mostrarMensaje('Datos cargados desde ' + origen + ': ' + datos.length + ' filas.', false);
    } catch (err) {
      mostrarMensaje('No se pudo leer el CSV: ' + err.message, true);
    }
  }

  function pintarResumen() {
    var r = SeoStats.resumir(registros);
    var tarjetas = [
      { valor: formatoNumero(r.totalClics), etiqueta: 'Clics totales', detalle: 'Visitas que llegaron desde Google' },
      { valor: formatoNumero(r.totalImpresiones), etiqueta: 'Impresiones', detalle: 'Veces que aparecimos en resultados' },
      { valor: formatoPosicion(r.posicionPromedio), etiqueta: 'Posición promedio', detalle: 'Ponderada por impresiones, como en Search Console' },
      { valor: r.porRango['1-10'] + ' de ' + r.totalRegistros, etiqueta: 'En primera página', detalle: 'Consultas o páginas en posiciones 1 a 10' }
    ];
    el.resumen.innerHTML = tarjetas.map(function (t) {
      return '<article class="tarjeta metrica">' +
        '<div class="metrica-valor">' + t.valor + '</div>' +
        '<div class="metrica-etiqueta">' + t.etiqueta + '</div>' +
        '<div class="metrica-detalle">' + t.detalle + '</div>' +
        '</article>';
    }).join('');
  }

  function pintarGrafico() {
    var r = SeoStats.resumir(registros);
    var maximo = Math.max.apply(null, SeoStats.RANGOS.map(function (rg) { return r.porRango[rg.id]; })) || 1;
    el.grafico.innerHTML = SeoStats.RANGOS.map(function (rg) {
      var cantidad = r.porRango[rg.id];
      var ancho = Math.round((cantidad / maximo) * 100);
      return '<div class="barra-fila">' +
        '<div class="barra-etiqueta"><strong>' + rg.etiqueta + '</strong><span>' + rg.descripcion + '</span></div>' +
        '<div class="barra-pista"><div class="barra barra-' + rg.id.replace('+', 'mas') + '" style="width:' + ancho + '%"></div></div>' +
        '<div class="barra-valor">' + cantidad + '</div>' +
        '</div>';
    }).join('');
  }

  function registrosFiltrados() {
    var texto = SeoCsv.normalizar(el.buscador.value);
    var lista = registros.filter(function (reg) {
      if (!texto) return true;
      return SeoCsv.normalizar(reg.consulta + ' ' + reg.pagina).indexOf(texto) !== -1;
    });
    // direccion -1 = descendente (mayor primero), 1 = ascendente.
    lista.sort(function (a, b) {
      return (a[orden.clave] - b[orden.clave]) * orden.direccion;
    });
    return lista;
  }

  function escaparHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function pintarTabla() {
    var lista = registrosFiltrados();
    el.conteo.textContent = lista.length === registros.length
      ? 'Mostrando las ' + lista.length + ' filas cargadas.'
      : 'Encontradas ' + lista.length + ' de ' + registros.length + ' filas.';
    if (lista.length === 0) {
      el.cuerpo.innerHTML = '<tr><td colspan="6" class="sin-resultados">Sin resultados para esa búsqueda.</td></tr>';
      return;
    }
    el.cuerpo.innerHTML = lista.map(function (reg) {
      var nombre = reg.consulta || reg.pagina;
      var detalle = reg.consulta && reg.pagina ? '<small>' + escaparHtml(reg.pagina) + '</small>' : '';
      var rango = SeoStats.rangoDe(reg.posicion);
      return '<tr>' +
        '<td class="col-nombre">' + escaparHtml(nombre) + detalle + '</td>' +
        '<td>' + formatoNumero(reg.clics) + '</td>' +
        '<td>' + formatoNumero(reg.impresiones) + '</td>' +
        '<td>' + (Math.round(reg.ctr * 100) / 100).toLocaleString('es-EC') + '%</td>' +
        '<td>' + formatoPosicion(reg.posicion) + '</td>' +
        '<td><span class="chip chip-' + rango.replace('+', 'mas') + '">' + rango + '</span></td>' +
        '</tr>';
    }).join('');
    document.querySelectorAll('.orden').forEach(function (btn) {
      var activa = btn.getAttribute('data-clave') === orden.clave;
      btn.querySelector('.flecha').textContent = activa ? (orden.direccion === -1 ? '↓' : '↑') : '';
    });
  }

  // -------------------------------------------------------------- eventos
  el.archivo.addEventListener('change', function () {
    var archivo = el.archivo.files[0];
    if (!archivo) return;
    var lector = new FileReader();
    lector.onload = function () {
      cargarTextoCsv(String(lector.result), 'el archivo «' + archivo.name + '»');
    };
    lector.onerror = function () {
      mostrarMensaje('No se pudo leer el archivo seleccionado.', true);
    };
    lector.readAsText(archivo, 'UTF-8');
  });

  el.botonDemo.addEventListener('click', function () {
    fetch('data/demo.csv')
      .then(function (resp) {
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        return resp.text();
      })
      .then(function (texto) {
        cargarTextoCsv(texto, 'el dataset de demostración');
      })
      .catch(function () {
        mostrarMensaje(
          'No se pudo cargar el dataset demo. Si abriste el archivo con doble clic (file://), ' +
          'sirve la carpeta con un servidor estático: python3 -m http.server', true);
      });
  });

  el.buscador.addEventListener('input', pintarTabla);

  document.querySelectorAll('.orden').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var clave = btn.getAttribute('data-clave');
      if (orden.clave === clave) {
        orden.direccion *= -1;
      } else {
        orden = { clave: clave, direccion: clave === 'posicion' ? 1 : -1 };
      }
      pintarTabla();
    });
  });
})();
