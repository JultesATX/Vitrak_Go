let datos = [];
let proyectoActual = null;
let editandoProd = null;
let editFotoActual = "";
let nuevoLogo = "";
let nuevoBanner = "";
let nuevoFondo = "";
let ajustesAbiertos = false;

function mostrarVacio(mensaje, mostrarCrear) {
  const box = document.getElementById("catalogo");
  box.innerHTML = "";
  const div = document.createElement("div");
  div.className = "vacio";
  const p = document.createElement("p");
  p.textContent = mensaje;
  div.appendChild(p);
  if (mostrarCrear) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn";
    btn.textContent = "+ Crear proyecto";
    btn.addEventListener("click", () => abrirPanelCrearProyecto(true));
    div.appendChild(btn);
  }
  box.appendChild(div);
}

function abrirPanelCrearProyecto(forzarAbrir = false) {
  const sec = document.getElementById("panel-crear-proy");
  const abrir = forzarAbrir ? true : sec.style.display === "none";
  sec.style.display = abrir ? "flex" : "none";
  if (abrir) actualizarVistaPreviaCrear();
}

function obtenerRgbCrear() {
  return {
    r: clampRgb(document.getElementById("proy-r").value),
    g: clampRgb(document.getElementById("proy-g").value),
    b: clampRgb(document.getElementById("proy-b").value)
  };
}

function sincronizarRgbCrear(origen) {
  const picker = document.getElementById("proy-color-picker");
  const inpR = document.getElementById("proy-r");
  const inpG = document.getElementById("proy-g");
  const inpB = document.getElementById("proy-b");
  if (origen === "picker") {
    const rgb = hexToRgb(picker.value);
    inpR.value = rgb.r;
    inpG.value = rgb.g;
    inpB.value = rgb.b;
  } else {
    const r = clampRgb(inpR.value);
    const g = clampRgb(inpG.value);
    const b = clampRgb(inpB.value);
    inpR.value = r;
    inpG.value = g;
    inpB.value = b;
    picker.value = rgbToHex(r, g, b);
  }
  actualizarVistaPreviaCrear();
}

function actualizarVistaPreviaCrear() {
  const caja = document.getElementById("preview-crear");
  if (!caja) return;
  const nombre = document.getElementById("proy-nombre").value.trim() || "Nuevo proyecto";
  const desc = document.getElementById("proy-desc").value.trim() || "Descripcion o detalles";
  const tema = document.getElementById("proy-tema").value;
  const modoMarca = document.getElementById("proy-modo-marca").value;
  const rgb = obtenerRgbCrear();

  document.getElementById("box-rgb-crear").style.display = tema === "rgb" ? "flex" : "none";
  caja.dataset.tema = tema;
  if (tema === "rgb") {
    aplicarVariablesRgbEnElemento(caja, rgb);
  } else {
    limpiarVariablesRgbEnElemento(caja);
  }

  caja.querySelector(".minivista-banner").style.backgroundImage = nuevoBanner ? `url("${nuevoBanner}")` : "";
  const avatarWrap = caja.querySelector(".minivista-avatar-wrap");
  avatarWrap.innerHTML = "";
  if (nuevoLogo) {
    const av = document.createElement("img");
    av.src = nuevoLogo;
    av.alt = nombre;
    avatarWrap.appendChild(av);
  }
  renderMarcaEnContenedor(caja.querySelector(".minivista-marca"), { nombre, logo: nuevoLogo, modoMarca });
  caja.querySelector(".minivista-desc").textContent = desc;
}

function renderPanelAjustesActivo() {
  const cont = document.getElementById("panel-ajustes-activo");
  if (!proyectoActual || !ajustesAbiertos) {
    cont.style.display = "none";
    cont.innerHTML = "";
    return;
  }

  cont.style.display = "flex";
  cont.innerHTML = "";

  const panel = document.createElement("div");
  panel.className = "panel";

  const h2 = document.createElement("h2");
  h2.textContent = `Ajustes de "${proyectoActual.nombre}"`;
  panel.appendChild(h2);

  let borradorLogo = proyectoActual.logo || "";
  let borradorBanner = proyectoActual.banner || "";
  let borradorFondo = proyectoActual.fondo || "";

  const lblNombre = document.createElement("label");
  lblNombre.textContent = "Nombre";
  const inpNombre = document.createElement("input");
  inpNombre.type = "text";
  inpNombre.value = proyectoActual.nombre || "";
  lblNombre.appendChild(inpNombre);

  const lblDesc = document.createElement("label");
  lblDesc.textContent = "Descripcion o detalles";
  const inpDesc = document.createElement("input");
  inpDesc.type = "text";
  inpDesc.value = proyectoActual.descripcion || "";
  lblDesc.appendChild(inpDesc);

  const lblTema = document.createElement("label");
  lblTema.textContent = "Color";
  const selTema = document.createElement("select");
  [
    ["neutro", "Neutro"],
    ["rosa", "Rosa"],
    ["azul", "Azul"],
    ["esmeralda", "Esmeralda"],
    ["ambar", "Ambar"],
    ["rgb", "Personalizado (RGB)"]
  ].forEach(([val, txt]) => {
    const opt = document.createElement("option");
    opt.value = val;
    opt.textContent = txt;
    if ((proyectoActual.tema || "neutro") === val) opt.selected = true;
    selTema.appendChild(opt);
  });
  lblTema.appendChild(selTema);

  const rgbInit = proyectoActual.rgb || { r: 219, g: 39, b: 119 };
  const rgbBox = document.createElement("div");
  rgbBox.className = "rgb-box";
  rgbBox.style.display = (proyectoActual.tema || "neutro") === "rgb" ? "flex" : "none";

  const lblPicker = document.createElement("label");
  lblPicker.textContent = "Selector de color RGB";
  const picker = document.createElement("input");
  picker.type = "color";
  picker.value = rgbToHex(rgbInit.r, rgbInit.g, rgbInit.b);
  lblPicker.appendChild(picker);

  const rgbInputs = document.createElement("div");
  rgbInputs.className = "rgb-inputs";
  const mkCanal = (etq, val) => {
    const l = document.createElement("label");
    l.textContent = etq;
    const i = document.createElement("input");
    i.type = "number";
    i.min = "0";
    i.max = "255";
    i.value = clampRgb(val);
    l.appendChild(i);
    return { l, i };
  };
  const cR = mkCanal("R", rgbInit.r);
  const cG = mkCanal("G", rgbInit.g);
  const cB = mkCanal("B", rgbInit.b);
  rgbInputs.append(cR.l, cG.l, cB.l);
  rgbBox.append(lblPicker, rgbInputs);

  const lblModo = document.createElement("label");
  lblModo.textContent = "Mostrar en encabezado";
  const selModo = document.createElement("select");
  [["solo-logo", "Solo logo / perfil"], ["logo-y-nombre", "Logo y nombre"], ["solo-nombre", "Solo nombre"]].forEach(([val, txt]) => {
    const opt = document.createElement("option");
    opt.value = val;
    opt.textContent = txt;
    const modAct = proyectoActual.modoMarca || (proyectoActual.logo ? "solo-logo" : "solo-nombre");
    if (modAct === val) opt.selected = true;
    selModo.appendChild(opt);
  });
  lblModo.appendChild(selModo);

  const lblLogo = document.createElement("label");
  lblLogo.className = "btn-foto";
  lblLogo.innerHTML = '<span>Cambiar o poner logo / perfil</span><input type="file" accept="image/*">';
  const inpLogo = lblLogo.querySelector("input");

  const btnQuitarLogo = document.createElement("button");
  btnQuitarLogo.type = "button";
  btnQuitarLogo.className = "btn-secundario";
  btnQuitarLogo.textContent = "Quitar logo / perfil";

  const lblBanner = document.createElement("label");
  lblBanner.className = "btn-foto";
  lblBanner.innerHTML = '<span>Cambiar o poner banner / portada</span><input type="file" accept="image/*">';
  const inpBanner = lblBanner.querySelector("input");

  const btnQuitarBanner = document.createElement("button");
  btnQuitarBanner.type = "button";
  btnQuitarBanner.className = "btn-secundario";
  btnQuitarBanner.textContent = "Quitar banner";

  const lblFondo = document.createElement("label");
  lblFondo.className = "btn-foto";
  lblFondo.innerHTML = '<span>Cambiar o poner fondo de pantalla</span><input type="file" accept="image/*">';
  const inpFondo = lblFondo.querySelector("input");

  const btnQuitarFondo = document.createElement("button");
  btnQuitarFondo.type = "button";
  btnQuitarFondo.className = "btn-secundario";
  btnQuitarFondo.textContent = "Quitar fondo";

  selTema.addEventListener("change", () => {
    rgbBox.style.display = selTema.value === "rgb" ? "flex" : "none";
  });
  picker.addEventListener("input", () => {
    const rgb = hexToRgb(picker.value);
    cR.i.value = rgb.r;
    cG.i.value = rgb.g;
    cB.i.value = rgb.b;
  });
  [cR.i, cG.i, cB.i].forEach((i) => {
    i.addEventListener("input", () => {
      const r = clampRgb(cR.i.value);
      const g = clampRgb(cG.i.value);
      const b = clampRgb(cB.i.value);
      cR.i.value = r;
      cG.i.value = g;
      cB.i.value = b;
      picker.value = rgbToHex(r, g, b);
    });
  });

  inpLogo.addEventListener("change", async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    borradorLogo = await comprimirFoto(f, 360, 0.85);
    if (selModo.value === "solo-nombre") selModo.value = "solo-logo";
  });
  btnQuitarLogo.addEventListener("click", () => {
    borradorLogo = "";
    inpLogo.value = "";
    selModo.value = "solo-nombre";
  });
  inpBanner.addEventListener("change", async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    borradorBanner = await comprimirFoto(f, 960, 0.76);
  });
  btnQuitarBanner.addEventListener("click", () => {
    borradorBanner = "";
    inpBanner.value = "";
  });
  inpFondo.addEventListener("change", async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    borradorFondo = await comprimirFoto(f, 900, 0.72);
  });
  btnQuitarFondo.addEventListener("click", () => {
    borradorFondo = "";
    inpFondo.value = "";
  });

  const btnGuardar = document.createElement("button");
  btnGuardar.type = "button";
  btnGuardar.className = "btn";
  btnGuardar.textContent = "Guardar cambios";
  btnGuardar.addEventListener("click", async () => {
    const actualizado = {
      ...proyectoActual,
      nombre: inpNombre.value.trim() || proyectoActual.nombre,
      descripcion: inpDesc.value.trim(),
      tema: selTema.value,
      rgb: { r: clampRgb(cR.i.value), g: clampRgb(cG.i.value), b: clampRgb(cB.i.value) },
      modoMarca: selModo.value,
      logo: borradorLogo,
      banner: borradorBanner,
      fondo: borradorFondo
    };
    await guardarProyecto(actualizado);
    ajustesAbiertos = false;
    await cargar();
  });

  const filaAcc = document.createElement("div");
  filaAcc.className = "acciones-fila";

  const btnDup = document.createElement("button");
  btnDup.type = "button";
  btnDup.className = "btn-secundario";
  btnDup.textContent = "Duplicar";
  btnDup.addEventListener("click", async () => {
    const nuevoId = await guardarProyecto({
      nombre: `${proyectoActual.nombre} (Copia)`,
      descripcion: proyectoActual.descripcion || "",
      tema: proyectoActual.tema || "neutro",
      rgb: proyectoActual.rgb || { r: 219, g: 39, b: 119 },
      logo: proyectoActual.logo || "",
      modoMarca: proyectoActual.modoMarca || (proyectoActual.logo ? "solo-logo" : "solo-nombre"),
      banner: proyectoActual.banner || "",
      fondo: proyectoActual.fondo || ""
    });
    const prods = await listarProductos(proyectoActual.id);
    for (const p of prods) {
      const clon = { ...p };
      delete clon.id;
      clon.proyectoId = nuevoId;
      await agregarProducto(clon);
    }
    await cambiarProyectoActivo(nuevoId);
    ajustesAbiertos = false;
    await cargar();
  });

  const btnExp = document.createElement("button");
  btnExp.type = "button";
  btnExp.className = "btn-secundario";
  btnExp.textContent = "Exportar";
  btnExp.addEventListener("click", async () => {
    const productos = await listarProductos(proyectoActual.id);
    const { id, ...datosProyecto } = proyectoActual;
    const limpios = productos.map(({ id: _pid, proyectoId: _prid, ...resto }) => resto);
    const slug = proyectoActual.nombre.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "proyecto";
    const blob = new Blob([JSON.stringify({ proyecto: datosProyecto, productos: limpios }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `proyecto-${slug}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  filaAcc.append(btnDup, btnExp);

  const btnBorrar = document.createElement("button");
  btnBorrar.type = "button";
  btnBorrar.className = "btn-peligro";
  btnBorrar.textContent = "Borrar proyecto";
  btnBorrar.addEventListener("click", async () => {
    if (!confirm(`¿Borrar el proyecto "${proyectoActual.nombre}" y todos sus productos?`)) return;
    if (!confirm(`Segunda confirmacion: ¿borrar definitivamente "${proyectoActual.nombre}"?`)) return;
    await borrarProyectoYProductos(proyectoActual.id);
    const restantes = await listarProyectos();
    await cambiarProyectoActivo(restantes.length > 0 ? restantes[0].id : null);
    ajustesAbiertos = false;
    await cargar();
  });

  panel.append(
    lblNombre,
    lblDesc,
    lblTema,
    rgbBox,
    lblModo,
    lblLogo,
    btnQuitarLogo,
    lblBanner,
    btnQuitarBanner,
    lblFondo,
    btnQuitarFondo,
    btnGuardar,
    filaAcc,
    btnBorrar
  );
  cont.appendChild(panel);
}

function crearElementoVisual(prod) {
  if (prod.foto) {
    const img = document.createElement("img");
    img.src = prod.foto;
    img.alt = prod.nombre;
    return img;
  }
  const box = document.createElement("div");
  box.className = "sin-foto-box";
  box.textContent = "Sin foto";
  return box;
}

function abrirModalEditar(prod) {
  editandoProd = prod;
  editFotoActual = prod.foto || "";
  document.getElementById("edit-nombre").value = prod.nombre;
  document.getElementById("edit-precio").value = prod.precio;
  document.getElementById("edit-cantidad").value = prod.cantidad;
  document.getElementById("edit-figura").value = prod.figura || "circulo";
  document.getElementById("edit-foto").value = "";
  const previa = document.getElementById("edit-previa");
  if (editFotoActual) {
    previa.src = editFotoActual;
    previa.classList.add("visible");
  } else {
    previa.src = "";
    previa.classList.remove("visible");
  }
  document.getElementById("modal-editar").style.display = "flex";
}

function cerrarModalEditar() {
  editandoProd = null;
  editFotoActual = "";
  document.getElementById("modal-editar").style.display = "none";
}

document.getElementById("edit-foto").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  editFotoActual = await comprimirFoto(file);
  const previa = document.getElementById("edit-previa");
  previa.src = editFotoActual;
  previa.classList.add("visible");
});

document.getElementById("edit-quitar-foto").addEventListener("click", () => {
  editFotoActual = "";
  document.getElementById("edit-foto").value = "";
  const previa = document.getElementById("edit-previa");
  previa.src = "";
  previa.classList.remove("visible");
});

document.getElementById("cancelar-editar").addEventListener("click", cerrarModalEditar);

document.getElementById("form-editar-prod").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!editandoProd) return;
  const nombre = document.getElementById("edit-nombre").value.trim();
  const precio = Number(document.getElementById("edit-precio").value);
  const cantidad = Number(document.getElementById("edit-cantidad").value);
  const figura = document.getElementById("edit-figura").value;
  if (!nombre || !Number.isInteger(cantidad) || cantidad < 0) return;

  await guardarCambios({
    ...editandoProd,
    nombre,
    precio,
    cantidad,
    figura,
    foto: editFotoActual,
    vendido: cantidad === 0 ? true : editandoProd.vendido
  });
  cerrarModalEditar();
  cargar();
});

function render(filtro = "") {
  const box = document.getElementById("catalogo");
  if (!proyectoActual) {
    mostrarVacio("No hay ningun proyecto creado todavia.", true);
    return;
  }
  box.innerHTML = "";
  const q = normalizarTexto(filtro);
  const visibles = datos.filter(
    (p) => !p.vendido && p.cantidad > 0 && normalizarTexto(p.nombre).includes(q)
  );
  if (visibles.length === 0) {
    mostrarVacio("No hay productos en este proyecto.", false);
    return;
  }

  visibles.forEach((p) => {
    const card = document.createElement("article");
    card.className = "tarjeta";

    const visual = crearElementoVisual(p);
    const fig = document.createElement("span");
    fig.className = "figura";
    fig.textContent = p.figura;

    const nom = document.createElement("strong");
    nom.textContent = p.nombre;

    const info = document.createElement("span");
    info.textContent = `${p.precio.toFixed(2)} | Disp: ${p.cantidad}`;

    const acciones = document.createElement("div");
    acciones.className = "tarjeta-acciones";

    const btnTacharCant = document.createElement("button");
    btnTacharCant.type = "button";
    btnTacharCant.className = "btn-principal";
    btnTacharCant.textContent = "Tachar unidades";
    btnTacharCant.addEventListener("click", async () => {
      const resp = prompt(`¿Cuantas unidades de "${p.nombre}" se vendieron? (Disponible: ${p.cantidad})`, "1");
      if (resp === null) return;
      const cant = Number(resp);
      if (!Number.isInteger(cant) || cant < 1 || cant > p.cantidad) {
        alert("Ingresa un numero entero valido.");
        return;
      }
      if (!confirm(`¿Confirmar tachar ${cant} unidad(es) de "${p.nombre}"?`)) return;
      if (p.cantidad - cant > 0) {
        await guardarCambios({ ...p, cantidad: p.cantidad - cant });
      } else {
        await guardarCambios({ ...p, cantidad: 0, vendido: true });
      }
      cargar();
    });

    const fila1 = document.createElement("div");
    fila1.className = "tarjeta-fila";

    const btnSumar = document.createElement("button");
    btnSumar.type = "button";
    btnSumar.className = "btn-suave";
    btnSumar.textContent = "+ Existencia";
    btnSumar.addEventListener("click", async () => {
      const resp = prompt(`¿Cuantas existencias agregar a "${p.nombre}"?`, "1");
      if (resp === null) return;
      const sumar = Number(resp);
      if (!Number.isInteger(sumar) || sumar < 1) return;
      await guardarCambios({ ...p, cantidad: p.cantidad + sumar, vendido: false });
      cargar();
    });

    const btnTacharTodo = document.createElement("button");
    btnTacharTodo.type = "button";
    btnTacharTodo.className = "btn-alerta";
    btnTacharTodo.textContent = "Tachar todo";
    btnTacharTodo.addEventListener("click", async () => {
      if (!confirm(`¿Tachar todo (${p.cantidad} unidad(es)) de "${p.nombre}" como vendido?`)) return;
      await guardarCambios({ ...p, cantidad: 0, vendido: true });
      cargar();
    });

    fila1.append(btnSumar, btnTacharTodo);

    const fila2 = document.createElement("div");
    fila2.className = "tarjeta-fila";

    const btnEditar = document.createElement("button");
    btnEditar.type = "button";
    btnEditar.className = "btn-suave";
    btnEditar.textContent = "Editar";
    btnEditar.addEventListener("click", () => abrirModalEditar(p));

    const btnBorrar = document.createElement("button");
    btnBorrar.type = "button";
    btnBorrar.className = "btn-alerta";
    btnBorrar.textContent = "Borrar";
    btnBorrar.addEventListener("click", async () => {
      if (!confirm(`¿Borrar definitivamente "${p.nombre}"?`)) return;
      if (!confirm(`Segunda confirmacion: ¿borrar "${p.nombre}"?`)) return;
      await borrarProductoDefinitivo(p.id);
      cargar();
    });

    fila2.append(btnEditar, btnBorrar);
    acciones.append(btnTacharCant, fila1, fila2);
    card.append(visual, fig, nom, info, acciones);
    box.appendChild(card);
  });
}

async function poblarSelector() {
  const proyectos = await listarProyectos();
  const sel = document.getElementById("selector-proyecto");
  sel.innerHTML = "";
  if (proyectos.length === 0) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "Sin proyectos";
    sel.appendChild(opt);
    sel.disabled = true;
    return;
  }
  sel.disabled = false;
  proyectos.forEach((pr) => {
    const opt = document.createElement("option");
    opt.value = pr.id;
    opt.textContent = pr.nombre;
    if (proyectoActual && pr.id === proyectoActual.id) opt.selected = true;
    sel.appendChild(opt);
  });
}

async function cargar() {
  proyectoActual = await obtenerProyectoActivo();
  await aplicarTemaProyecto(proyectoActual, proyectoActual ? () => {
    ajustesAbiertos = !ajustesAbiertos;
    renderPanelAjustesActivo();
  } : null);
  await poblarSelector();
  renderPanelAjustesActivo();
  datos = proyectoActual ? await listarProductos(proyectoActual.id) : [];
  render(document.getElementById("buscar").value);
}

document.getElementById("btn-nuevo-proy").addEventListener("click", () => abrirPanelCrearProyecto(false));
document.getElementById("btn-cancelar-proy").addEventListener("click", () => {
  document.getElementById("panel-crear-proy").style.display = "none";
});

["proy-nombre", "proy-desc", "proy-tema", "proy-modo-marca"].forEach((id) => {
  document.getElementById(id).addEventListener("input", actualizarVistaPreviaCrear);
  document.getElementById(id).addEventListener("change", actualizarVistaPreviaCrear);
});

document.getElementById("proy-color-picker").addEventListener("input", () => sincronizarRgbCrear("picker"));
["proy-r", "proy-g", "proy-b"].forEach((id) => {
  document.getElementById(id).addEventListener("input", () => sincronizarRgbCrear("rgb"));
});

document.getElementById("proy-logo").addEventListener("change", async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  nuevoLogo = await comprimirFoto(f, 360, 0.85);
  document.getElementById("quitar-logo").style.display = "block";
  actualizarVistaPreviaCrear();
});
document.getElementById("quitar-logo").addEventListener("click", () => {
  nuevoLogo = "";
  document.getElementById("proy-logo").value = "";
  document.getElementById("quitar-logo").style.display = "none";
  actualizarVistaPreviaCrear();
});

document.getElementById("proy-banner").addEventListener("change", async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  nuevoBanner = await comprimirFoto(f, 960, 0.76);
  document.getElementById("quitar-banner").style.display = "block";
  actualizarVistaPreviaCrear();
});
document.getElementById("quitar-banner").addEventListener("click", () => {
  nuevoBanner = "";
  document.getElementById("proy-banner").value = "";
  document.getElementById("quitar-banner").style.display = "none";
  actualizarVistaPreviaCrear();
});

document.getElementById("proy-fondo").addEventListener("change", async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  nuevoFondo = await comprimirFoto(f, 900, 0.72);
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
  if (!nombre) return;
  const nuevoId = await guardarProyecto({
    nombre,
    descripcion: document.getElementById("proy-desc").value.trim(),
    tema: document.getElementById("proy-tema").value,
    rgb: obtenerRgbCrear(),
    logo: nuevoLogo,
    modoMarca: document.getElementById("proy-modo-marca").value,
    banner: nuevoBanner,
    fondo: nuevoFondo
  });
  await cambiarProyectoActivo(nuevoId);
  document.getElementById("panel-crear-proy").style.display = "none";
  document.getElementById("form-proyecto").reset();
  nuevoLogo = "";
  nuevoBanner = "";
  nuevoFondo = "";
  ajustesAbiertos = false;
  await cargar();
});

document.getElementById("selector-proyecto").addEventListener("change", async (e) => {
  if (!e.target.value) return;
  await cambiarProyectoActivo(e.target.value);
  ajustesAbiertos = false;
  await cargar();
});

document.getElementById("buscar").addEventListener("input", (e) => render(e.target.value));
cargar();
