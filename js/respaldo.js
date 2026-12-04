document.getElementById("exportar").addEventListener("click", async () => {
  const productos = await listarProductos();
  const blob = new Blob([JSON.stringify({ productos }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `respaldo-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  document.getElementById("estado").textContent = "Copia exportada.";
});

document.getElementById("importar").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const data = JSON.parse(await file.text());
  const items = Array.isArray(data.productos) ? data.productos : [];
  for (const item of items) {
    const copia = { ...item };
    delete copia.id;
    await agregarProducto(copia);
  }
  document.getElementById("estado").textContent = `Restaurados: ${items.length}`;
});
