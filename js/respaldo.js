(async () => {
  const proy = await obtenerProyectoActivo();
  await aplicarTemaProyecto(proy);
})();

document.getElementById("exportar").addEventListener("click", async () => {
  const proyectos = await listarProyectos();
  const productos = await listarProductos(null);
  const blob = new Blob([JSON.stringify({ proyectos, productos }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `respaldo-proyectos-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  document.getElementById("estado").textContent = "Copia exportada.";
});

document.getElementById("importar").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const data = JSON.parse(await file.text());
  const proys = Array.isArray(data.proyectos) ? data.proyectos : [];
  const prods = Array.isArray(data.productos) ? data.productos : [];
  const mapaId = new Map();

  for (const pr of proys) {
    const viejoId = pr.id;
    const copia = { ...pr };
    delete copia.id;
    const nuevoId = await guardarProyecto(copia);
    if (viejoId !== undefined) mapaId.set(viejoId, nuevoId);
  }

  let activo = await obtenerProyectoActivo();
  if (!activo && proys.length > 0) {
    const todos = await listarProyectos();
    if (todos.length > 0) {
      await cambiarProyectoActivo(todos[0].id);
      activo = todos[0];
    }
  }

  for (const item of prods) {
    const copia = { ...item };
    delete copia.id;
    copia.proyectoId = mapaId.get(item.proyectoId) || (activo ? activo.id : null);
    await agregarProducto(copia);
  }
  document.getElementById("estado").textContent = `Restaurados: ${prods.length} productos.`;
});
