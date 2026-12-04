let nuevoFondo = "";
let nuevoLogo = "";
let actual = null;

function refrescarVistaActual() {
  const secEditar = document.getElementById("seccion-editar");
  if (!actual) {
    secEditar.style.display = "none";
    return;
  }
  secEditar.style.display = "flex";
  document.getElementById("nombre-actual-titulo").textContent = `Proyecto actual: ${actual.nombre}`;
  document.getElementById("editar-tema").value = actual.tema || "neutro";
  document.getElementById("editar-modo-marca").value = actual.modoMarca || (actual.logo ? "solo-logo" : "solo-nombre");
  const previaEditLogo = document.getElementById("editar-previa-logo");
  if (actual.logo) {
    previaEditLogo.src = actual.logo;
    previaEditLogo.classList.add("visible");
  } else {
    previaEditLogo.src = "";
    previaEditLogo.classList.remove("visible");
  }
}

document.getElementById("proy-logo").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  nuevoLogo = await comprimirFoto(file, 360, 0.85);
  const img = document.getElementById("previa-logo");
  img.src = nuevoLogo;
  img.classList.add("visible");
  document.getElementById("quitar-logo").style.display = "block";
});

document.getElementById("quitar-logo").addEventListener("click", () => {
  nuevoLogo = "";
  document.getElementById("proy-logo").value = "";
  const img = document.getElementById("previa-logo");
  img.src = "";
  img.classList.remove("visible");
  document.getElementById("quitar-logo").style.display = "none";
});

document.getElementById("proy-fondo").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  nuevoFondo = await comprimirFoto(file, 900, 0.72);
  const img = document.getElementById("previa-fondo");
  img.src = nuevoFondo;
  img.classList.add("visible");
});

document.getElementById("quitar-fondo").addEventListener("click", () => {
  nuevoFondo = "";
  document.getElementById("proy-fondo").value = "";
  const img = document.getElementById("previa-fondo");
  img.src = "";
  img.classList.remove("visible");
});

document.getElementById("form-proyecto").addEventListener("submit", async (e) => {
  e.preventDefault();
  const nombre = document.getElementById("proy-nombre").value.trim();
  const tema = document.getElementById("proy-tema").value;
  const modoMarca = document.getElementById("proy-modo-marca").value;
  if (!nombre) return;
  const nuevoId = await guardarProyecto({
    nombre,
    tema,
    logo: nuevoLogo,
    modoMarca,
    fondo: nuevoFondo
  });
  await cambiarProyectoActivo(nuevoId);
  location.href = "index.html";
});

document.getElementById("editar-tema").addEventListener("change", async (e) => {
  if (!actual) return;
  actual = { ...actual, tema: e.target.value };
  await guardarProyecto(actual);
  await aplicarTemaProyecto(actual);
  document.getElementById("estado-proy").textContent = "Color actualizado.";
});

document.getElementById("editar-logo").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file || !actual) return;
  const logo = await comprimirFoto(file, 360, 0.85);
  const modoMarca = actual.modoMarca === "solo-nombre" ? "solo-logo" : (actual.modoMarca || "solo-logo");
  actual = { ...actual, logo, modoMarca };
  await guardarProyecto(actual);
  await aplicarTemaProyecto(actual);
  refrescarVistaActual();
  document.getElementById("estado-proy").textContent = "Logo actualizado.";
});

document.getElementById("editar-modo-marca").addEventListener("change", async (e) => {
  if (!actual) return;
  actual = { ...actual, modoMarca: e.target.value };
  await guardarProyecto(actual);
  await aplicarTemaProyecto(actual);
  document.getElementById("estado-proy").textContent = "Visualizacion de marca actualizada.";
});

document.getElementById("quitar-logo-actual").addEventListener("click", async () => {
  if (!actual) return;
  actual = { ...actual, logo: "", modoMarca: "solo-nombre" };
  document.getElementById("editar-logo").value = "";
  await guardarProyecto(actual);
  await aplicarTemaProyecto(actual);
  refrescarVistaActual();
  document.getElementById("estado-proy").textContent = "Logo quitado.";
});

document.getElementById("editar-fondo").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file || !actual) return;
  const fondo = await comprimirFoto(file, 900, 0.72);
  actual = { ...actual, fondo };
  await guardarProyecto(actual);
  await aplicarTemaProyecto(actual);
  document.getElementById("estado-proy").textContent = "Fondo actualizado.";
});

document.getElementById("quitar-fondo-actual").addEventListener("click", async () => {
  if (!actual) return;
  actual = { ...actual, fondo: "" };
  await guardarProyecto(actual);
  await aplicarTemaProyecto(actual);
  document.getElementById("estado-proy").textContent = "Fondo quitado.";
});

document.getElementById("btn-duplicar").addEventListener("click", async () => {
  if (!actual) return;
  const copiaNombre = `${actual.nombre} (Copia)`;
  const nuevoId = await guardarProyecto({
    nombre: copiaNombre,
    tema: actual.tema || "neutro",
    logo: actual.logo || "",
    modoMarca: actual.modoMarca || (actual.logo ? "solo-logo" : "solo-nombre"),
    fondo: actual.fondo || ""
  });
  const productosOrig = await listarProductos(actual.id);
  for (const p of productosOrig) {
    const clon = { ...p };
    delete clon.id;
    clon.proyectoId = nuevoId;
    await agregarProducto(clon);
  }
  await cambiarProyectoActivo(nuevoId);
  actual = await obtenerProyectoActivo();
  await aplicarTemaProyecto(actual);
  refrescarVistaActual();
  document.getElementById("estado-proy").textContent = `Proyecto duplicado con ${productosOrig.length} productos.`;
});

document.getElementById("btn-exportar-proy").addEventListener("click", async () => {
  if (!actual) return;
  const productos = await listarProductos(actual.id);
  const { id, ...datosProyecto } = actual;
  const limpios = productos.map(({ id: _pid, proyectoId: _prid, ...resto }) => resto);
  const slug = actual.nombre.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "proyecto";
  const blob = new Blob(
    [JSON.stringify({ proyecto: datosProyecto, productos: limpios }, null, 2)],
    { type: "application/json" }
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `proyecto-${slug}-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  document.getElementById("estado-proy").textContent = `Exportado "${actual.nombre}" (${limpios.length} productos).`;
});

document.getElementById("btn-borrar-proy").addEventListener("click", async () => {
  if (!actual) return;
  const paso1 = confirm(`Vas a borrar el proyecto "${actual.nombre}" y todos sus productos. ¿Continuar?`);
  if (!paso1) return;
  const paso2 = confirm(`Segunda confirmacion: esta accion no se puede deshacer. ¿Borrar definitivamente "${actual.nombre}"?`);
  if (!paso2) return;

  await borrarProyectoYProductos(actual.id);
  const restantes = await listarProyectos();
  await cambiarProyectoActivo(restantes.length > 0 ? restantes[0].id : null);
  actual = await obtenerProyectoActivo();
  await aplicarTemaProyecto(actual);
  refrescarVistaActual();
  document.getElementById("estado-proy").textContent = actual
    ? `Proyecto borrado. Activo ahora: ${actual.nombre}.`
    : "Proyecto borrado. No quedan proyectos activos.";
});

(async () => {
  actual = await obtenerProyectoActivo();
  await aplicarTemaProyecto(actual);
  refrescarVistaActual();
})();
