let nuevoFondo = "";
let nuevoLogo = "";
let actual = null;
let proyectoAbiertoId = null;

function renderMarcaEnContenedor(contenedor, proy) {
  contenedor.innerHTML = "";
  const modo = proy.modoMarca || (proy.logo ? "solo-logo" : "solo-nombre");
  const tieneLogo = Boolean(proy.logo);

  if (tieneLogo && (modo === "solo-logo" || modo === "logo-y-nombre")) {
    const img = document.createElement("img");
    img.src = proy.logo;
    img.alt = proy.nombre || "Logo";
    contenedor.appendChild(img);
  }

  if (!tieneLogo || modo === "solo-nombre" || modo === "logo-y-nombre") {
    const span = document.createElement("span");
    span.textContent = proy.nombre || "Proyecto";
    contenedor.appendChild(span);
  }
}

function actualizarVistaPreviaCrear() {
  const caja = document.getElementById("preview-crear");
  const nombre = document.getElementById("proy-nombre").value.trim() || "Nuevo proyecto";
  const desc = document.getElementById("proy-desc").value.trim() || "Descripcion del proyecto";
  const tema = document.getElementById("proy-tema").value;
  const modoMarca = document.getElementById("proy-modo-marca").value;

  caja.dataset.tema = tema;
  let fondoDiv = caja.querySelector(".minivista-fondo");
  if (!fondoDiv) {
    fondoDiv = document.createElement("div");
    fondoDiv.className = "minivista-fondo";
    caja.prepend(fondoDiv);
  }
  fondoDiv.style.backgroundImage = nuevoFondo ? `url("${nuevoFondo}")` : "";

  const marcaEl = caja.querySelector(".minivista-marca");
  renderMarcaEnContenedor(marcaEl, { nombre, logo: nuevoLogo, modoMarca });
  caja.querySelector(".minivista-desc").textContent = desc;
}

function crearMiniVistaEdicion(proy) {
  const wrap = document.createElement("div");
  wrap.className = "minivista-wrap";

  const etq = document.createElement("span");
  etq.className = "minivista-etiqueta";
  etq.textContent = "Vista previa";

  const caja = document.createElement("div");
  caja.className = "minivista-caja";
  caja.dataset.tema = proy.tema || "neutro";

  if (proy.fondo) {
    const fondoDiv = document.createElement("div");
    fondoDiv.className = "minivista-fondo";
    fondoDiv.style.backgroundImage = `url("${proy.fondo}")`;
    caja.appendChild(fondoDiv);
  }

  const barra = document.createElement("div");
  barra.className = "minivista-barra";
  const marca = document.createElement("div");
  marca.className = "minivista-marca";
  renderMarcaEnContenedor(marca, proy);
  barra.appendChild(marca);

  const desc = document.createElement("p");
  desc.className = "minivista-desc";
  desc.textContent = proy.descripcion || "Sin descripcion";

  caja.append(barra, desc);
  wrap.append(etq, caja);
  return wrap;
}

document.getElementById("btn-toggle-crear").addEventListener("click", () => {
  const form = document.getElementById("form-proyecto");
  const visible = form.style.display !== "none";
  form.style.display = visible ? "none" : "flex";
  if (!visible) actualizarVistaPreviaCrear();
});

document.getElementById("btn-cancelar-crear").addEventListener("click", () => {
  document.getElementById("form-proyecto").style.display = "none";
});

["proy-nombre", "proy-desc", "proy-tema", "proy-modo-marca"].forEach((id) => {
  document.getElementById(id).addEventListener("input", actualizarVistaPreviaCrear);
  document.getElementById(id).addEventListener("change", actualizarVistaPreviaCrear);
});

document.getElementById("proy-logo").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  nuevoLogo = await comprimirFoto(file, 360, 0.85);
  document.getElementById("quitar-logo").style.display = "block";
  actualizarVistaPreviaCrear();
});

document.getElementById("quitar-logo").addEventListener("click", () => {
  nuevoLogo = "";
  document.getElementById("proy-logo").value = "";
  document.getElementById("quitar-logo").style.display = "none";
  actualizarVistaPreviaCrear();
});

document.getElementById("proy-fondo").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  nuevoFondo = await comprimirFoto(file, 900, 0.72);
  document.getElementById("quitar-fondo").style.display = "block";
  actualizarVistaPreviaCrear();
});

document.getElementById("quitar-fondo").addEventListener("click", () => {
  nuevoFondo = "";
  document.getElementById("proy-fondo").value = "";
  document.getElementById("quitar-fondo").style.display = "none";
  actualizarVistaPreviaCrear();
});

document.getElementById("form-proyecto").addEventListener("submit", async (e) => {
  e.preventDefault();
  const nombre = document.getElementById("proy-nombre").value.trim();
  const descripcion = document.getElementById("proy-desc").value.trim();
  const tema = document.getElementById("proy-tema").value;
  const modoMarca = document.getElementById("proy-modo-marca").value;
  if (!nombre) return;
  const nuevoId = await guardarProyecto({
    nombre,
    descripcion,
    tema,
    logo: nuevoLogo,
    modoMarca,
    fondo: nuevoFondo
  });
  await cambiarProyectoActivo(nuevoId);
  location.href = "index.html";
});

function crearPanelAjustes(proy) {
  const panel = document.createElement("div");
  panel.className = "panel-ajustes-proy";

  const lblNombre = document.createElement("label");
  lblNombre.textContent = "Nombre";
  const inpNombre = document.createElement("input");
  inpNombre.type = "text";
  inpNombre.value = proy.nombre || "";
  lblNombre.appendChild(inpNombre);

  const lblDesc = document.createElement("label");
  lblDesc.textContent = "Descripcion corta";
  const inpDesc = document.createElement("input");
  inpDesc.type = "text";
  inpDesc.value = proy.descripcion || "";
  lblDesc.appendChild(inpDesc);

  const lblTema = document.createElement("label");
  lblTema.textContent = "Color";
  const selTema = document.createElement("select");
  [["neutro", "Neutro"], ["rosa", "Rosa"], ["azul", "Azul"], ["esmeralda", "Esmeralda"], ["ambar", "Ambar"]].forEach(([val, txt]) => {
    const opt = document.createElement("option");
    opt.value = val;
    opt.textContent = txt;
    if ((proy.tema || "neutro") === val) opt.selected = true;
    selTema.appendChild(opt);
  });
  lblTema.appendChild(selTema);

  const lblModo = document.createElement("label");
  lblModo.textContent = "Mostrar en encabezado";
  const selModo = document.createElement("select");
  [["solo-logo", "Solo logo"], ["logo-y-nombre", "Logo y nombre"], ["solo-nombre", "Solo nombre"]].forEach(([val, txt]) => {
    const opt = document.createElement("option");
    opt.value = val;
    opt.textContent = txt;
    const actualModo = proy.modoMarca || (proy.logo ? "solo-logo" : "solo-nombre");
    if (actualModo === val) opt.selected = true;
    selModo.appendChild(opt);
  });
  lblModo.appendChild(selModo);

  const lblLogo = document.createElement("label");
  lblLogo.className = "btn-foto";
  const spanLogo = document.createElement("span");
  spanLogo.textContent = "Cambiar o poner logo";
  const inpLogo = document.createElement("input");
  inpLogo.type = "file";
  inpLogo.accept = "image/*";
  lblLogo.append(spanLogo, inpLogo);

  const btnQuitarLogo = document.createElement("button");
  btnQuitarLogo.type = "button";
  btnQuitarLogo.className = "btn-secundario";
  btnQuitarLogo.textContent = "Quitar logo";

  const lblFondo = document.createElement("label");
  lblFondo.className = "btn-foto";
  const spanFondo = document.createElement("span");
  spanFondo.textContent = "Cambiar o poner fondo";
  const inpFondo = document.createElement("input");
  inpFondo.type = "file";
  inpFondo.accept = "image/*";
  lblFondo.append(spanFondo, inpFondo);

  const btnQuitarFondo = document.createElement("button");
  btnQuitarFondo.type = "button";
  btnQuitarFondo.className = "btn-secundario";
  btnQuitarFondo.textContent = "Quitar fondo";

  const mini = crearMiniVistaEdicion(proy);

  const guardarEstado = async (nuevoEstado) => {
    actual = {
      ...nuevoEstado,
      nombre: inpNombre.value.trim() || nuevoEstado.nombre,
      descripcion: inpDesc.value.trim(),
      tema: selTema.value,
      modoMarca: selModo.value
    };
    await guardarProyecto(actual);
    if (actual && actual.id === proyectoAbiertoId) {
      await cambiarProyectoActivo(actual.id);
      await aplicarTemaProyecto(actual);
    }
    await renderListaProyectos();
  };

  [inpNombre, inpDesc, selTema, selModo].forEach((el) => {
    el.addEventListener("change", () => guardarEstado(proy));
  });

  inpLogo.addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const logo = await comprimirFoto(file, 360, 0.85);
    const modoMarca = selModo.value === "solo-nombre" ? "solo-logo" : selModo.value;
    await guardarEstado({ ...proy, logo, modoMarca });
  });

  btnQuitarLogo.addEventListener("click", async () => {
    await guardarEstado({ ...proy, logo: "", modoMarca: "solo-nombre" });
  });

  inpFondo.addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fondo = await comprimirFoto(file, 900, 0.72);
    await guardarEstado({ ...proy, fondo });
  });

  btnQuitarFondo.addEventListener("click", async () => {
    await guardarEstado({ ...proy, fondo: "" });
  });

  const filaAcc = document.createElement("div");
  filaAcc.className = "acciones-fila";

  const btnDup = document.createElement("button");
  btnDup.type = "button";
  btnDup.className = "btn-secundario";
  btnDup.textContent = "Duplicar";
  btnDup.addEventListener("click", async () => {
    const nuevoId = await guardarProyecto({
      nombre: `${proy.nombre} (Copia)`,
      descripcion: proy.descripcion || "",
      tema: proy.tema || "neutro",
      logo: proy.logo || "",
      modoMarca: proy.modoMarca || (proy.logo ? "solo-logo" : "solo-nombre"),
      fondo: proy.fondo || ""
    });
    const prods = await listarProductos(proy.id);
    for (const p of prods) {
      const clon = { ...p };
      delete clon.id;
      clon.proyectoId = nuevoId;
      await agregarProducto(clon);
    }
    document.getElementById("estado-proy").textContent = `Duplicado "${proy.nombre}".`;
    await renderListaProyectos();
  });

  const btnExp = document.createElement("button");
  btnExp.type = "button";
  btnExp.className = "btn-secundario";
  btnExp.textContent = "Exportar";
  btnExp.addEventListener("click", async () => {
    const productos = await listarProductos(proy.id);
    const { id, ...datosProyecto } = proy;
    const limpios = productos.map(({ id: _pid, proyectoId: _prid, ...resto }) => resto);
    const slug = proy.nombre.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "proyecto";
    const blob = new Blob([JSON.stringify({ proyecto: datosProyecto, productos: limpios }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `proyecto-${slug}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    document.getElementById("estado-proy").textContent = `Exportado "${proy.nombre}".`;
  });

  filaAcc.append(btnDup, btnExp);

  const btnBorrar = document.createElement("button");
  btnBorrar.type = "button";
  btnBorrar.className = "btn-peligro";
  btnBorrar.textContent = "Borrar proyecto";
  btnBorrar.addEventListener("click", async () => {
    if (!confirm(`¿Borrar el proyecto "${proy.nombre}" y todos sus productos?`)) return;
    if (!confirm(`Segunda confirmacion: ¿borrar definitivamente "${proy.nombre}"?`)) return;
    await borrarProyectoYProductos(proy.id);
    if (proyectoAbiertoId === proy.id) proyectoAbiertoId = null;
    const restantes = await listarProyectos();
    await cambiarProyectoActivo(restantes.length > 0 ? restantes[0].id : null);
    actual = await obtenerProyectoActivo();
    await aplicarTemaProyecto(actual);
    document.getElementById("estado-proy").textContent = `Proyecto "${proy.nombre}" borrado.`;
    await renderListaProyectos();
  });

  panel.append(lblNombre, lblDesc, lblTema, lblModo, lblLogo, btnQuitarLogo, lblFondo, btnQuitarFondo, mini, filaAcc, btnBorrar);
  return panel;
}

async function renderListaProyectos() {
  const box = document.getElementById("lista-proyectos");
  box.innerHTML = "";
  const proyectos = await listarProyectos();

  if (proyectos.length === 0) {
    const div = document.createElement("div");
    div.className = "vacio";
    div.textContent = "Aun no hay proyectos. Presiona '+ Crear proyecto' para empezar.";
    box.appendChild(div);
    return;
  }

  proyectos.forEach((proy) => {
    const bloque = document.createElement("article");
    bloque.className = "bloque-proy";

    const cabecera = document.createElement("div");
    cabecera.className = "bloque-proy-cabecera";

    const info = document.createElement("div");
    info.className = "bloque-proy-info";

    const titulo = document.createElement("div");
    titulo.className = "bloque-proy-titulo minivista-marca";
    renderMarcaEnContenedor(titulo, proy);

    info.appendChild(titulo);

    if (proy.descripcion) {
      const desc = document.createElement("p");
      desc.className = "bloque-proy-desc";
      desc.textContent = proy.descripcion;
      info.appendChild(desc);
    }

    const controles = document.createElement("div");
    controles.className = "bloque-proy-controles";

    const btnEntrar = document.createElement("button");
    btnEntrar.type = "button";
    btnEntrar.className = "btn";
    btnEntrar.textContent = "Entrar";
    btnEntrar.addEventListener("click", async () => {
      await cambiarProyectoActivo(proy.id);
      location.href = "index.html";
    });

    const btnTuerca = document.createElement("button");
    btnTuerca.type = "button";
    btnTuerca.className = "btn-tuerca";
    btnTuerca.setAttribute("aria-label", `Ajustar ${proy.nombre}`);
    btnTuerca.textContent = "⚙";
    btnTuerca.addEventListener("click", () => {
      proyectoAbiertoId = proyectoAbiertoId === proy.id ? null : proy.id;
      renderListaProyectos();
    });

    controles.append(btnEntrar, btnTuerca);
    cabecera.append(info, controles);
    bloque.appendChild(cabecera);

    if (proyectoAbiertoId === proy.id) {
      bloque.appendChild(crearPanelAjustes(proy));
    }

    box.appendChild(bloque);
  });
}

(async () => {
  actual = await obtenerProyectoActivo();
  await aplicarTemaProyecto(actual);
  actualizarVistaPreviaCrear();
  await renderListaProyectos();
})();
