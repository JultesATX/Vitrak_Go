let archivoPendiente = null;
let proyectosDisponibles = [];

async function poblarSelectoresRespaldo() {
  proyectosDisponibles = await listarProyectos();

  const selExp = document.getElementById("sel-exportar-origen");
  selExp.innerHTML = "";
  const optTodos = document.createElement("option");
  optTodos.value = "todos";
  optTodos.textContent = "Todo (todos los proyectos)";
  selExp.appendChild(optTodos);

  proyectosDisponibles.forEach((p) => {
    const opt = document.createElement("option");
    opt.value = String(p.id);
    opt.textContent = `Proyecto: ${p.nombre}`;
    selExp.appendChild(opt);
  });

  const selImp = document.getElementById("sel-importar-destino");
  selImp.innerHTML = "";
  const optNuevo = document.createElement("option");
  optNuevo.value = "nuevo";
  optNuevo.textContent = "Crear proyecto nuevo (no vincular a uno existente)";
  selImp.appendChild(optNuevo);

  proyectosDisponibles.forEach((p) => {
    const opt = document.createElement("option");
    opt.value = String(p.id);
    opt.textContent = `Vincular a proyecto: ${p.nombre}`;
    selImp.appendChild(opt);
  });
}

document.getElementById("exportar").addEventListener("click", async () => {
  const origen = document.getElementById("sel-exportar-origen").value;
  const todosProy = await listarProyectos();
  const todosProd = await listarProductos(null);

  let payload;
  let nombreArchivo;

  if (origen === "todos") {
    payload = {
      tipo: "vitrina-completa",
      proyectos: todosProy,
      productos: todosProd
    };
    nombreArchivo = "vitrina-respaldo-completo.json";
  } else {
    const proyId = Number(origen);
    const proy = todosProy.find((p) => p.id === proyId);
    const prods = todosProd.filter((p) => p.proyectoId === proyId);
    payload = {
      tipo: "vitrina-proyecto",
      proyecto: proy || null,
      proyectos: proy ? [proy] : [],
      productos: prods
    };
    const slug = (proy && proy.nombre ? proy.nombre : "proyecto")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    nombreArchivo = `${slug || "proyecto"}-respaldo.json`;
  }

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombreArchivo;
  a.click();
  URL.revokeObjectURL(url);
  document.getElementById("estado").textContent = `Copia exportada: ${nombreArchivo}`;
});

async function procesarArchivoImportacion(file, destinoSeleccionado) {
  const estadoEl = document.getElementById("estado");
  try {
    const texto = await file.text();
    const data = JSON.parse(texto);
    const proyectosEnArchivo = Array.isArray(data.proyectos)
      ? data.proyectos
      : (data.proyecto ? [data.proyecto] : []);
    const productosEnArchivo = Array.isArray(data.productos) ? data.productos : [];

    if (proyectosEnArchivo.length === 0 && productosEnArchivo.length === 0) {
      estadoEl.textContent = "El archivo no contiene datos de proyecto ni productos.";
      return;
    }

    if (destinoSeleccionado === "nuevo") {
      const mapaIds = new Map();
      let creados = 0;

      for (const p of proyectosEnArchivo) {
        const viejoId = p.id;
        const copiaProy = { ...p };
        delete copiaProy.id;
        if (!copiaProy.nombre) copiaProy.nombre = "Proyecto importado";
        const nuevoId = await guardarProyecto(copiaProy);
        if (viejoId !== undefined) mapaIds.set(viejoId, nuevoId);
        creados += 1;
      }

      const primerNuevoId = mapaIds.values().next().value;
      let proyPorDefecto = primerNuevoId;
      if (!proyPorDefecto && productosEnArchivo.length > 0) {
        proyPorDefecto = await guardarProyecto({
          nombre: "Proyecto importado",
          descripcion: "",
          tema: "neutro",
          modoMarca: "solo-nombre",
          tipoFondo: "blanco"
        });
      }

      let prodAgregados = 0;
      for (const prod of productosEnArchivo) {
        const clonProd = { ...prod };
        delete clonProd.id;
        clonProd.proyectoId = mapaIds.get(prod.proyectoId) || proyPorDefecto;
        await agregarProducto(clonProd);
        prodAgregados += 1;
      }

      estadoEl.textContent = `Importado en proyecto(s) nuevo(s): ${creados} proyecto(s) y ${prodAgregados} producto(s).`;
    } else {
      const proyDestinoId = Number(destinoSeleccionado);
      const proyDestino = proyectosDisponibles.find((p) => p.id === proyDestinoId);
      if (!proyDestino) {
        estadoEl.textContent = "Selecciona un destino válido.";
        return;
      }

      const proyOrigen = proyectosEnArchivo[0];
      const preguntarDatos = proyOrigen && confirm(
        `¿Aplicar también el nombre, descripción, portada y perfil del archivo a "${proyDestino.nombre}"? (Cancelar = solo importar productos)`
      );

      if (preguntarDatos && proyOrigen) {
        await guardarProyecto({
          ...proyDestino,
          nombre: proyOrigen.nombre || proyDestino.nombre,
          descripcion: proyOrigen.descripcion !== undefined ? proyOrigen.descripcion : proyDestino.descripcion,
          ubicacion: proyOrigen.ubicacion !== undefined ? proyOrigen.ubicacion : proyDestino.ubicacion,
          logo: proyOrigen.logo || proyDestino.logo,
          banner: proyOrigen.banner || proyDestino.banner,
          fondo: proyOrigen.fondo || proyDestino.fondo,
          tema: proyOrigen.tema || proyDestino.tema,
          rgb: proyOrigen.rgb || proyDestino.rgb,
          tipoFondo: proyOrigen.tipoFondo || proyDestino.tipoFondo
        });
      }

      let prodAgregados = 0;
      for (const prod of productosEnArchivo) {
        const clonProd = { ...prod };
        delete clonProd.id;
        clonProd.proyectoId = proyDestinoId;
        await agregarProducto(clonProd);
        prodAgregados += 1;
      }

      estadoEl.textContent = `Vinculado e importado en "${proyDestino.nombre}": ${prodAgregados} producto(s).`;
    }

    await poblarSelectoresRespaldo();
  } catch (err) {
    estadoEl.textContent = "No se pudo leer el archivo JSON.";
  }
}

document.getElementById("importar").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  archivoPendiente = file;
  const destino = document.getElementById("sel-importar-destino").value;
  await procesarArchivoImportacion(file, destino);
  e.target.value = "";
});

document.getElementById("sel-importar-destino").addEventListener("change", async () => {
  if (archivoPendiente) {
    const destino = document.getElementById("sel-importar-destino").value;
    await procesarArchivoImportacion(archivoPendiente, destino);
    archivoPendiente = null;
  }
});

poblarSelectoresRespaldo();
