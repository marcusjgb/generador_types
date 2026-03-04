# Oracle TYPE Generator

Pequeña app en HTML/CSS/JS para construir `CREATE TYPE` de Oracle con campos, tipos, precisión y colecciones (`VARRAY`/`TABLE OF`). Incluye generación en tiempo real, ordenamiento por drag & drop y exportación a `.sql`.

## Features
- Generación en tiempo real con debounce
- Reordenar campos por drag & drop (SortableJS)
- Validaciones básicas de tipos y tamaños
- Colecciones `VARRAY` y `TABLE OF`
- Copiar output y descargar `.sql`
- UI bilingüe ES/EN

## Uso
1. Abre `index.html` en tu navegador.
2. Ingresa el nombre del TYPE.
3. Agrega campos, selecciona tipo y parámetros.
4. (Opcional) Elige colección y tamaño.
5. Copia o descarga el SQL generado.

## Estructura
- `index.html`
- `styles.css`
- `app.js`

## Notas
- Para `VARCHAR2` y `CHAR` la longitud es obligatoria.
- Para `NUMBER` la precisión es opcional; la escala requiere precisión.
- `VARRAY` requiere tamaño.

## Licencia
MIT (puedes cambiarla si prefieres otra).
