let nuevoFondo = "";
let actual = null;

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
  if (!nombre) return;
  const nuevoId = await guardarProyecto({ nombre, tema, fondo: nuevoFondo });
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

(async () => {
  actual = await obtenerProyectoActivo();
  await aplicarTemaProyecto(actual);
  const secEditar = document.getElementById("seccion-editar");
  if (actual) {
    secEditar.style.display = "flex";
    document.getElementById("editar-tema").value = actual.tema || "neutro";
  }
})();
