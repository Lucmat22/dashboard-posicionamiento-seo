# Panel de Posicionamiento SEO

Panel web **100 % estático y gratuito** que muestra el posicionamiento SEO de los productos
de una tienda a partir de un CSV exportado de **Google Search Console**. Sin servidores,
sin cuentas, sin APIs de pago: se abre el archivo, se sube el CSV y todo se procesa
localmente en el navegador.

Es la versión pública y genérica del panel real que uso para seguir el posicionamiento
de una tienda de tecnología: misma lógica (resumen por rangos y buscador por producto),
con un dataset de demostración completamente ficticio.

![Tipo](https://img.shields.io/badge/tipo-panel%20estatico-blue) ![Costo](https://img.shields.io/badge/costo-0%20USD-green) ![Dependencias](https://img.shields.io/badge/dependencias-ninguna-brightgreen)

## Qué demuestra

- **Lectura y normalización de datos reales**: parser CSV escrito desde cero que maneja
  campos entrecomillados con comas, comillas escapadas, CRLF, encabezados en español o
  inglés y los formatos numéricos de la exportación de Search Console (CTR como `2.5%`,
  `2,5%` o `0.025`; miles y decimales con punto o coma).
- **Criterio SEO aplicado**: resumen en lenguaje claro para gente no técnica, rangos de
  posición (1-10, 11-30, 31-50, +50) y posición promedio **ponderada por impresiones**,
  que es como la calcula Google Search Console.
- **Frontend sin frameworks**: HTML/CSS/JS vanilla, buscador instantáneo, tabla ordenable
  por clics, impresiones o posición, y gráfico de distribución hecho solo con CSS.
- **Código probado**: la lógica separable (parser y rangos) corre igual en el navegador y
  en Node.js, y tiene pruebas automáticas con `node:test`.

## Cómo usarlo

Opción rápida (recomendada, para que el botón de datos demo pueda leer el CSV):

```bash
cd dashboard-posicionamiento-seo
python3 -m http.server 8000
# abre http://localhost:8000 en el navegador
```

También puedes abrir `index.html` directamente con doble clic: todo funciona igual,
excepto el botón «Usar datos de demostración», porque los navegadores no permiten que
una página `file://` lea otros archivos locales. La carga de tu propio CSV sí funciona.

En el panel puedes:

1. **Subir tu CSV** de Search Console (Rendimiento → Exportar).
2. O pulsar **«Usar datos de demostración»** para verlo funcionar con datos ficticios.
3. Revisar el resumen: clics, impresiones, posición promedio y cuántas consultas o
   páginas están en primera página.
4. **Buscar un producto por nombre o SKU** y ordenar la tabla por clics o posición.

## Formato del CSV esperado

El de la exportación de Google Search Console. Se aceptan los nombres de columna en
español o en inglés:

| Columna (ES) | Columna (EN) | Obligatoria |
|---|---|---|
| Consulta | Query | Una de las dos primeras |
| Página | Page | Una de las dos primeras |
| Clics | Clicks | Sí |
| Impresiones | Impressions | Sí |
| CTR | CTR | No |
| Posición | Position | Sí |

Ejemplo:

```csv
Consulta,Página,Clics,Impresiones,CTR,Posición
mouse inalámbrico,https://tienda-demo.example/producto/mouse,342,8210,4.17%,3.2
"audífonos bluetooth, con micrófono",https://tienda-demo.example/producto/audifonos,231,6980,3.31%,4.2
```

En `data/demo.csv` hay un dataset ficticio de 41 productos genéricos de tecnología
con el mismo formato.

## Estructura

```
dashboard-posicionamiento-seo/
├── index.html          # Página del panel
├── css/
│   └── styles.css      # Estilos (modo claro, responsive)
├── js/
│   ├── csv.js          # Parser CSV + normalización GSC (navegador y Node)
│   ├── stats.js        # Rangos y resumen ponderado (navegador y Node)
│   └── app.js          # Interfaz: carga, resumen, gráfico, buscador, tabla
├── data/
│   └── demo.csv        # Dataset ficticio de demostración
└── test/
    ├── csv.test.js     # Pruebas del parser
    └── stats.test.js   # Pruebas de rangos y resumen
```

## Pruebas

```bash
npm test        # node --test con los dos archivos de test/ (13 pruebas)
```

Cubren: comas dentro de campos entrecomillados, comillas escapadas, CRLF, formatos
numéricos y de CTR, bordes de cada rango de posición y la ponderación por impresiones
de la posición promedio.

## Autor

**Lucas Matías Guanin Chusin** — Lucmatek, Quito, Ecuador.
Proyecto de portafolio. El panel real del que nace esta versión se usa con los datos
de Search Console de una tienda en producción; aquí no hay ningún dato real.

## Licencia

MIT — ver [LICENSE](LICENSE).
