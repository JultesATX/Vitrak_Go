async function cargarVendidos() {
  const proy = await obtenerProyectoActivo();
  await aplicarTemaProyecto(proy);
  const box = document.getElementById("vendidos");
  box.innerHTML = "";
  if (!proy) {
    const div = document.createElement("div");
    div.className = "vacio";
    div.textContent = "Crea o selecciona un proyecto para ver vendidos.";
    box.appendChild(div);
    return;
  }
  const lista = (await listarProductos(proy.id)).filter((p) => p.vendido);
  if (lista.length === 0) {
    const div = document.createElement("div");
    div.className = "vacio";
    div.textContent = "No hay productos vendidos en este proyecto.";
    box.appendChild(div);
    return;
  }
  lista.forEach((p) => {
    const card = document.createElement("article");
    card.className = "tarjeta vendida";
    const img = document.createElement("img");
    img.src = p.foto;
    img.alt = p.nombre;
    const nom = document.createElement("strong");
    nom.className = "tachado";
    nom.textContent = `${p.nombre} - VENDIDO`;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Devolver";
    btn.addEventListener("click", async () => {
      await guardarCambios({ ...p, vendido: false, cantidad: Math.max(1, p.cantidad) });
      cargarVendidos();
    });
    card.append(img, nom, btn);
    box.appendChild(card);
  });
}
cargarVendidos();
