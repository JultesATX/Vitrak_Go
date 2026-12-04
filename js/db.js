const DB_NAME = "VitrinaVisualDB";
const DB_VERSION = 3;
const STORE_PRODUCTOS = "productos";
const STORE_PROYECTOS = "proyectos";
const STORE_AJUSTES = "ajustes";

function normalizarTexto(texto) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function similitudTexto(a, b) {
  const na = normalizarTexto(a);
  const nb = normalizarTexto(b);
  if (!na || !nb) return 0;
  if (na === nb) return 1;
  if (na.includes(nb) || nb.includes(na)) {
    return Math.min(na.length, nb.length) / Math.max(na.length, nb.length);
  }
  const tokensA = new Set(na.split(" "));
  const tokensB = new Set(nb.split(" "));
  let comunes = 0;
  tokensA.forEach((t) => {
    if (tokensB.has(t)) comunes += 1;
  });
  const union = new Set([...tokensA, ...tokensB]).size;
  return union > 0 ? comunes / union : 0;
}

function buscarProductoSimilar(productos, nombreCandidato) {
  let mejor = null;
  let mejorScore = 0;
  for (const prod of productos) {
    const score = similitudTexto(prod.nombre, nombreCandidato);
    if (score >= 0.72 && score > mejorScore) {
      mejor = prod;
      mejorScore = score;
    }
  }
  return mejor;
}

function abrirDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_PRODUCTOS)) {
        const os = db.createObjectStore(STORE_PRODUCTOS, { keyPath: "id", autoIncrement: true });
        os.createIndex("proyectoId", "proyectoId", { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_PROYECTOS)) {
        db.createObjectStore(STORE_PROYECTOS, { keyPath: "id", autoIncrement: true });
      }
      if (!db.objectStoreNames.contains(STORE_AJUSTES)) {
        db.createObjectStore(STORE_AJUSTES, { keyPath: "clave" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function listarProyectos() {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PROYECTOS, "readonly");
    const req = tx.objectStore(STORE_PROYECTOS).getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function guardarProyecto(proy) {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PROYECTOS, "readwrite");
    const req = proy.id ? tx.objectStore(STORE_PROYECTOS).put(proy) : tx.objectStore(STORE_PROYECTOS).add(proy);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function borrarProyectoYProductos(proyectoId) {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_PROYECTOS, STORE_PRODUCTOS], "readwrite");
    tx.objectStore(STORE_PROYECTOS).delete(Number(proyectoId));
    const prodStore = tx.objectStore(STORE_PRODUCTOS);
    const req = prodStore.openCursor();
    req.onsuccess = (e) => {
      const cursor = e.target.result;
      if (cursor) {
        if (cursor.value.proyectoId === Number(proyectoId)) {
          cursor.delete();
        }
        cursor.continue();
      }
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function leerAjuste(clave) {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_AJUSTES, "readonly");
    const req = tx.objectStore(STORE_AJUSTES).get(clave);
    req.onsuccess = () => resolve(req.result ? req.result.valor : null);
    req.onerror = () => reject(req.error);
  });
}

async function escribirAjuste(clave, valor) {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_AJUSTES, "readwrite");
    const req = tx.objectStore(STORE_AJUSTES).put({ clave, valor });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function obtenerProyectoActivo() {
  const proyectos = await listarProyectos();
  if (proyectos.length === 0) {
    return null;
  }
  const activoId = await leerAjuste("proyectoActivoId");
  const actual = proyectos.find((p) => p.id === activoId) || proyectos[0];
  if (actual.id !== activoId) {
    await escribirAjuste("proyectoActivoId", actual.id);
  }
  return actual;
}

async function cambiarProyectoActivo(id) {
  await escribirAjuste("proyectoActivoId", id === null ? null : Number(id));
}

async function aplicarTemaProyecto(proy) {
  document.body.dataset.tema = proy && proy.tema ? proy.tema : "neutro";
  const titulos = document.querySelectorAll("#titulo-proyecto");
  titulos.forEach((el) => {
    if (el.dataset.fijo === "1") {
      el.textContent = el.dataset.textoBase || el.textContent;
      return;
    }
    if (!el.dataset.textoBase) {
      el.dataset.textoBase = el.textContent;
    }
    const existenteLogo = el.parentElement.querySelector(".logo-marca");
    if (existenteLogo) existenteLogo.remove();

    if (!proy) {
      el.textContent = el.dataset.textoBase;
      return;
    }

    const modo = proy.modoMarca || (proy.logo ? "solo-logo" : "solo-nombre");
    if (proy.logo && (modo === "solo-logo" || modo === "logo-y-nombre")) {
      const img = document.createElement("img");
      img.src = proy.logo;
      img.alt = proy.nombre;
      img.className = "logo-marca";
      el.parentElement.insertBefore(img, el);
      if (modo === "solo-logo") {
        el.textContent = "";
      } else {
        el.textContent = proy.nombre;
      }
    } else {
      el.textContent = proy.nombre;
    }
  });

  const capa = document.getElementById("capa-fondo");
  if (capa) {
    if (proy && proy.fondo) {
      capa.style.backgroundImage = `url("${proy.fondo}")`;
      capa.classList.add("activa");
    } else {
      capa.style.backgroundImage = "";
      capa.classList.remove("activa");
    }
  }
}

async function listarProductos(proyectoId = null) {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PRODUCTOS, "readonly");
    const req = tx.objectStore(STORE_PRODUCTOS).getAll();
    req.onsuccess = () => {
      const todos = req.result;
      resolve(proyectoId === null ? todos : todos.filter((p) => p.proyectoId === proyectoId));
    };
    req.onerror = () => reject(req.error);
  });
}

async function agregarProducto(prod) {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PRODUCTOS, "readwrite");
    const req = tx.objectStore(STORE_PRODUCTOS).add(prod);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function guardarCambios(prod) {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PRODUCTOS, "readwrite");
    const req = tx.objectStore(STORE_PRODUCTOS).put(prod);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function borrarProductoDefinitivo(id) {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PRODUCTOS, "readwrite");
    const req = tx.objectStore(STORE_PRODUCTOS).delete(Number(id));
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

function comprimirFoto(archivo, maxLado = 512, calidad = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const escala = Math.min(1, maxLado / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * escala);
        canvas.height = Math.round(img.height * escala);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", calidad));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(archivo);
  });
}
