const DB_NAME = "VitrinaVisualDB";
const DB_VERSION = 2;
const STORE_PRODUCTOS = "productos";
const STORE_PROYECTOS = "proyectos";
const STORE_AJUSTES = "ajustes";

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
  let proyectos = await listarProyectos();
  if (proyectos.length === 0) {
    const idInicial = await guardarProyecto({
      nombre: "Salon Principal",
      tema: "rosa",
      fondo: ""
    });
    await escribirAjuste("proyectoActivoId", idInicial);
    proyectos = await listarProyectos();
  }
  let activoId = await leerAjuste("proyectoActivoId");
  let actual = proyectos.find((p) => p.id === activoId) || proyectos[0];
  if (actual.id !== activoId) {
    await escribirAjuste("proyectoActivoId", actual.id);
  }
  return actual;
}

async function cambiarProyectoActivo(id) {
  await escribirAjuste("proyectoActivoId", Number(id));
}

async function aplicarTemaProyecto(proy) {
  document.body.dataset.tema = proy.tema || "rosa";
  const titulos = document.querySelectorAll("#titulo-proyecto");
  titulos.forEach((el) => {
    if (el.dataset.fijo !== "1") {
      el.textContent = proy.nombre;
    }
  });
  const capa = document.getElementById("capa-fondo");
  if (capa) {
    if (proy.fondo) {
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
