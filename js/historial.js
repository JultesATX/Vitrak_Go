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

    let visual;
    if (p.foto) {
      visual = document.createElement("img");
      visual.src = p.foto;
      visual.alt = p.nombre;
    } else {
      visual = document.createElement("div");
      visual.className = "sin-foto-box";
      visual.textContent = "Sin foto";
    }

    const nom = document.createElement("strong");
    nom.className = "tachado";
    nom.textContent = `${p.nombre} - VENDIDO`;

    const fila = document.createElement("div");
    fila.className = "tarjeta-fila";

    const btnDevolver = document.createElement("button");
    btnDevolver.type = "button";
    btnDevolver.className = "btn-principal";
    btnDevolver.textContent = "Devolver";
    btnDevolver.addEventListener("click", async () => {
      await guardarCambios({ ...p, vendido: false, cantidad: Math.max(1, p.cantidad) });
      cargarVendidos();
    });

    const btnBorrar = document.createElement("button");
    btnBorrar.type = "button";
    btnBorrar.className = "btn-alerta";
    btnBorrar.textContent = "Borrar";
    btnBorrar.addEventListener("click", async () => {
      if (!confirm(`¿Borrar "${p.nombre}" del historial de vendidos?`)) return;
      if (!confirm(`Segunda confirmacion: ¿borrar definitivamente "${p.nombre}"?`)) return;
      await borrarProductoDefinitivo(p.id);
      cargarVendidos();
    });

    fila.append(btnDevolver, btnBorrar);
    card.append(visual, nom, fila);
    box.appendChild(card);
  });
}
cargarVendidos();
