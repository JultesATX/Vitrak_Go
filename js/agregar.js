let fotoLista = "";
let proyectoActual = null;

document.getElementById("foto").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  fotoLista = await comprimirFoto(file);
  const img = document.getElementById("previa");
  img.src = fotoLista;
  img.classList.add("visible");
});

document.getElementById("form-prod").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!fotoLista || !proyectoActual) return;
  await agregarProducto({
    proyectoId: proyectoActual.id,
    nombre: document.getElementById("nombre").value.trim(),
    precio: Number(document.getElementById("precio").value),
    cantidad: Number(document.getElementById("cantidad").value),
    figura: document.getElementById("figura").value,
    foto: fotoLista,
    vendido: false
  });
  location.href = "index.html";
});

(async () => {
  proyectoActual = await obtenerProyectoActivo();
  await aplicarTemaProyecto(proyectoActual);
  const form = document.getElementById("form-prod");
  const aviso = document.getElementById("aviso-sin-proyecto");
  if (!proyectoActual) {
    form.style.display = "none";
    aviso.style.display = "block";
  }
})();
