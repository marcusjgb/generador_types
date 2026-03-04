const fieldsEl = document.getElementById("fields");
const rowTpl = document.getElementById("fieldRow");
const addBtn = document.getElementById("addField");
const genBtn = document.getElementById("generate");
const clearBtn = document.getElementById("clear");
const output = document.getElementById("output");
const copyBtn = document.getElementById("copy");
const downloadBtn = document.getElementById("download");
const errorsEl = document.getElementById("errors");
const langButtons = document.querySelectorAll("[data-lang]");

const I18N = {
  es: {
    title: "Generador de TYPE Oracle",
    subtitle: "Crea un TYPE con campos, tipos y precisión. Luego genera el output con indentación.",
    typeNameLabel: "Nombre del TYPE",
    typeNamePlaceholder: "MiTipo",
    addField: "+ Agregar campo",
    formatLabel: "Formato:",
    caseOriginal: "Original",
    caseUpper: "MAYÚSCULA",
    caseLower: "minúscula",
    colName: "Nombre",
    colType: "Tipo",
    colLength: "Longitud",
    colPrecision: "Precisión",
    colScale: "Escala",
    colCollection: "Colección",
    colSize: "Tamaño",
    generate: "Generar TYPE",
    clear: "Limpiar",
    outputLabel: "Output",
    copy: "Copiar",
    download: "Descargar .sql",
    fieldNamePlaceholder: "campo",
    lengthPlaceholder: "30",
    precisionPlaceholder: "10",
    scalePlaceholder: "2",
    collectionNone: "Ninguna",
    collectionSizePlaceholder: "50",
    remove: "Quitar",
    drag: "Arrastrar",
    errTypeName: "Ingresa el nombre del TYPE.",
    errFieldName: "falta el nombre del campo.",
    errFieldType: "falta el tipo de campo.",
    errLenReq: "requiere longitud.",
    errLenInvalid: "longitud inválida.",
    errPrecInvalid: "precisión inválida.",
    errScaleInvalid: "escala inválida.",
    errScaleNeedsPrec: "escala requiere precisión.",
    errVarraySizeReq: "VARRAY requiere tamaño.",
    errVarraySizeInvalid: "tamaño de VARRAY inválido.",
  },
  en: {
    title: "Oracle TYPE Generator",
    subtitle: "Create a TYPE with fields, types, and precision. Then generate indented output.",
    typeNameLabel: "TYPE Name",
    typeNamePlaceholder: "MyType",
    addField: "+ Add field",
    formatLabel: "Format:",
    caseOriginal: "Original",
    caseUpper: "UPPERCASE",
    caseLower: "lowercase",
    colName: "Name",
    colType: "Type",
    colLength: "Length",
    colPrecision: "Precision",
    colScale: "Scale",
    colCollection: "Collection",
    colSize: "Size",
    generate: "Generate TYPE",
    clear: "Clear",
    outputLabel: "Output",
    copy: "Copy",
    download: "Download .sql",
    fieldNamePlaceholder: "field",
    lengthPlaceholder: "30",
    precisionPlaceholder: "10",
    scalePlaceholder: "2",
    collectionNone: "None",
    collectionSizePlaceholder: "50",
    remove: "Remove",
    drag: "Drag",
    errTypeName: "Enter the TYPE name.",
    errFieldName: "missing field name.",
    errFieldType: "missing field type.",
    errLenReq: "requires length.",
    errLenInvalid: "invalid length.",
    errPrecInvalid: "invalid precision.",
    errScaleInvalid: "invalid scale.",
    errScaleNeedsPrec: "scale requires precision.",
    errVarraySizeReq: "VARRAY requires size.",
    errVarraySizeInvalid: "invalid VARRAY size.",
  },
};

let currentLang = "es";

function t(key) {
  return I18N[currentLang][key] || key;
}

function applyI18n() {
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    el.textContent = t(key);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    el.setAttribute("placeholder", t(key));
  });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    const key = el.getAttribute("data-i18n-title");
    el.setAttribute("title", t(key));
  });
}

function addRow(values = {}) {
  const node = rowTpl.content.cloneNode(true);
  const row = node.querySelector(".row");
  row.querySelectorAll("[data-key]").forEach((el) => {
    const key = el.getAttribute("data-key");
    if (values[key]) el.value = values[key];
  });
  row.querySelector("[data-action='remove']").addEventListener("click", () => {
    row.remove();
    scheduleBuild();
  });
  fieldsEl.appendChild(node);
}

function debounce(fn, wait) {
  let t = null;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

const scheduleBuild = debounce(buildType, 200);

function getCaseMode() {
  return document.querySelector("input[name='case']:checked").value;
}

function applyCase(str) {
  const mode = getCaseMode();
  if (mode === "upper") return str.toUpperCase();
  if (mode === "lower") return str.toLowerCase();
  return str;
}

function buildType() {
  const typeName = document.getElementById("typeName").value.trim();
  const rows = [...fieldsEl.querySelectorAll(".row")];
  errorsEl.textContent = "";

  if (!typeName || rows.length === 0) {
    output.value = "";
    if (!typeName) errorsEl.textContent = t("errTypeName");
    return;
  }

  const errors = [];
  const lines = rows
    .map((row, idx) => {
      const name = row.querySelector("[data-key='name']").value.trim();
      const type = row.querySelector("[data-key='type']").value.trim();
      const length = row.querySelector("[data-key='length']").value.trim();
      const precision = row.querySelector("[data-key='precision']").value.trim();
      const scale = row.querySelector("[data-key='scale']").value.trim();
      const collection = row.querySelector("[data-key='collection']").value.trim();
      const collectionSize = row
        .querySelector("[data-key='collectionSize']")
        .value.trim();
      const label = `Fila ${idx + 1}`;

      if (!name) {
        errors.push(`${label}: ${t("errFieldName")}`);
        return null;
      }
      if (!type) {
        errors.push(`${label}: ${t("errFieldType")}`);
        return null;
      }

      let suffix = "";
      if (type === "VARCHAR2" || type === "CHAR") {
        if (!length) {
          errors.push(`${label}: ${type} ${t("errLenReq")}`);
        } else if (!/^\d+$/.test(length)) {
          errors.push(`${label}: ${t("errLenInvalid")}`);
        } else {
          suffix = `(${length})`;
        }
      } else if (type === "NUMBER") {
        const hasPrecision = precision.length > 0;
        const hasScale = scale.length > 0;
        if (hasPrecision && !/^\d+$/.test(precision)) {
          errors.push(`${label}: ${t("errPrecInvalid")}`);
        }
        if (hasScale && !/^\d+$/.test(scale)) {
          errors.push(`${label}: ${t("errScaleInvalid")}`);
        }
        if (hasScale && !hasPrecision) {
          errors.push(`${label}: ${t("errScaleNeedsPrec")}`);
        }
        if (hasPrecision && hasScale) suffix = `(${precision},${scale})`;
        else if (hasPrecision) suffix = `(${precision})`;
      }

      let baseType = `${type}${suffix}`;
      if (collection) {
        if (collection === "VARRAY") {
          if (!collectionSize) {
            errors.push(`${label}: ${t("errVarraySizeReq")}`);
          } else if (!/^\d+$/.test(collectionSize)) {
            errors.push(`${label}: ${t("errVarraySizeInvalid")}`);
          }
          baseType = `VARRAY(${collectionSize}) OF ${baseType}`;
        } else if (collection === "TABLE") {
          baseType = `TABLE OF ${baseType}`;
        }
      }

      const def = `${name} ${baseType}`;
      return "  " + def;
    })
    .filter(Boolean);

  if (errors.length > 0) {
    errorsEl.textContent = errors[0];
    output.value = "";
    return;
  }

  const body = lines.join(",\n");
  const full = `CREATE OR REPLACE TYPE ${typeName} AS OBJECT (\n${body}\n);`;
  output.value = applyCase(full);
}

addBtn.addEventListener("click", () => addRow());
langButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentLang = btn.getAttribute("data-lang");
    applyI18n();
    buildType();
  });
});

genBtn.addEventListener("click", buildType);

clearBtn.addEventListener("click", () => {
  fieldsEl.innerHTML = "";
  output.value = "";
  document.getElementById("typeName").value = "";
  errorsEl.textContent = "";
});

copyBtn.addEventListener("click", async () => {
  if (!output.value) return;
  try {
    await navigator.clipboard.writeText(output.value);
    copyBtn.textContent = "Copiado";
    setTimeout(() => (copyBtn.textContent = "Copiar"), 1200);
  } catch {
    // fallback
    output.select();
    document.execCommand("copy");
  }
});

downloadBtn.addEventListener("click", () => {
  if (!output.value) return;
  const typeName = document.getElementById("typeName").value.trim() || "type";
  const blob = new Blob([output.value + "\n"], { type: "text/sql" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${typeName}.sql`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

document.getElementById("typeName").addEventListener("input", scheduleBuild);
document.querySelectorAll("input[name='case']").forEach((el) => {
  el.addEventListener("change", buildType);
});
fieldsEl.addEventListener("input", scheduleBuild);
fieldsEl.addEventListener("change", scheduleBuild);

const sortable = new Sortable(fieldsEl, {
  handle: ".handle",
  animation: 150,
  onStart: (evt) => evt.item.classList.add("dragging"),
  onEnd: (evt) => {
    evt.item.classList.remove("dragging");
    buildType();
  },
});

addRow({ name: "id", type: "NUMBER", precision: "10" });
addRow({ name: "nombre", type: "VARCHAR2", length: "100" });
applyI18n();
buildType();
