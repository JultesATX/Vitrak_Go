let nuevoFondo = "";
let nuevoLogo = "";
let nuevoBanner = "";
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
  const nombre = document.getElementById("proy-nombre").value.trim() || "Nuevo proyecto";
  const desc = document.getElementById("proy-desc").value.trim() || "Descripcion o detalles del proyecto";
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

  const bannerEl = caja.querySelector(".minivista-banner");
  if (nuevoBanner) {
    bannerEl.style.backgroundImage = `url("${nuevoBanner}")`;
  } else {
    bannerEl.style.backgroundImage = "";
  }

  const avatarWrap = caja.querySelector(".minivista-avatar-wrap");
  avatarWrap.innerHTML = "";
  if (nuevoLogo) {
    const av = document.createElement("img");
    av.src = nuevoLogo;
    av.alt = nombre;
    avatarWrap.appendChild(av);
  }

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
  caja.className = "minivista-perfil";
  caja.dataset.tema = proy.tema || "neutro";
  if ((proy.tema || "neutro") === "rgb" && proy.rgb) {
    aplicarVariablesRgbEnElemento(caja, proy.rgb);
  }

  const bannerEl = document.createElement("div");
  bannerEl.className = "minivista-banner";
  if (proy.banner) {
    bannerEl.style.backgroundImage = `url("${proy.banner}")`;
  }

  const cuerpo = document.createElement("div");
  cuerpo.className = "minivista-cuerpo";

  const avatarWrap = document.createElement("div");
  avatarWrap.className = "minivista-avatar-wrap";
  if (proy.logo) {
    const av = document.createElement("img");
    av.src = proy.logo;
    av.alt = proy.nombre || "Logo";
    avatarWrap.appendChild(av);
  }

  const marca = document.createElement("div");
  marca.className = "minivista-marca";
  renderMarcaEnContenedor(marca, proy);

  const desc = document.createElement("p");
  desc.className = "minivista-desc";
  desc.textContent = proy.descripcion || "Sin descripcion";

  cuerpo.append(avatarWrap, marca, desc);
  caja.append(bannerEl, cuerpo);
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

document.getElementById("proy-color-picker").addEventListener("input", () => sincronizarRgbCrear("picker"));
["proy-r", "proy-g", "proy-b"].forEach((id) => {
  document.getElementById(id).addEventListener("input", () => sincronizarRgbCrear("rgb"));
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

document.getElementById("proy-banner").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  nuevoBanner = await comprimirFoto(file, 960, 0.76);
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
  const rgb = obtenerRgbCrear();
  const modoMarca = document.getElementById("proy-modo-marca").value;
  if (!nombre) return;
  const nuevoId = await guardarProyecto({
    nombre,
    descripcion,
    tema,
    rgb,
    logo: nuevoLogo,
    modoMarca,
    banner: nuevoBanner,
    fondo: nuevoFondo
  });
  await cambiarProyectoActivo(nuevoId);
  location.href = "index.html";
});

function crearPanelAjustes(proy) {
  const panel = document.createElement("div");
  panel.className = "panel-ajustes-proy";

  let borradorLogo = proy.logo || "";
  let borradorBanner = proy.banner || "";
  let borradorFondo = proy.fondo || "";

  const lblNombre = document.createElement("label");
  lblNombre.textContent = "Nombre";
  const inpNombre = document.createElement("input");
  inpNombre.type = "text";
  inpNombre.value = proy.nombre || "";
  lblNombre.appendChild(inpNombre);

  const lblDesc = document.createElement("label");
  lblDesc.textContent = "Descripcion o detalles";
  const inpDesc = document.createElement("input");
  inpDesc.type = "text";
  inpDesc.value = proy.descripcion || "";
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
    if ((proy.tema || "neutro") === val) opt.selected = true;
    selTema.appendChild(opt);
  });
  lblTema.appendChild(selTema);

  const rgbInicial = proy.rgb || { r: 219, g: 39, b: 119 };
  const rgbBox = document.createElement("div");
  rgbBox.className = "rgb-box";
  rgbBox.style.display = (proy.tema || "neutro") === "rgb" ? "flex" : "none";

  const lblPicker = document.createElement("label");
  lblPicker.textContent = "Selector de color RGB";
  const picker = document.createElement("input");
  picker.type = "color";
  picker.value = rgbToHex(rgbInicial.r, rgbInicial.g, rgbInicial.b);
  lblPicker.appendChild(picker);

  const rgbInputs = document.createElement("div");
  rgbInputs.className = "rgb-inputs";

  const crearCanal = (etiqueta, valor) => {
    const l = document.createElement("label");
    l.textContent = etiqueta;
    const inp = document.createElement("input");
    inp.type = "number";
    inp.min = "0";
    inp.max = "255";
    inp.value = clampRgb(valor);
    l.appendChild(inp);
    return { l, inp };
  };

  const cR = crearCanal("R", rgbInicial.r);
  const cG = crearCanal("G", rgbInicial.g);
  const cB = crearCanal("B", rgbInicial.b);
  rgbInputs.append(cR.l, cG.l, cB.l);
  rgbBox.append(lblPicker, rgbInputs);

  const lblModo = document.createElement("label");
  lblModo.textContent = "Mostrar en encabezado";
  const selModo = document.createElement("select");
  [["solo-logo", "Solo logo / perfil"], ["logo-y-nombre", "Logo y nombre"], ["solo-nombre", "Solo nombre"]].forEach(([val, txt]) => {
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
  spanLogo.textContent = "Cambiar o poner logo / perfil";
  const inpLogo = document.createElement("input");
  inpLogo.type = "file";
  inpLogo.accept = "image/*";
  lblLogo.append(spanLogo, inpLogo);

  const btnQuitarLogo = document.createElement("button");
  btnQuitarLogo.type = "button";
  btnQuitarLogo.className = "btn-secundario";
  btnQuitarLogo.textContent = "Quitar logo / perfil";

  const lblBanner = document.createElement("label");
  lblBanner.className = "btn-foto";
  const spanBanner = document.createElement("span");
  spanBanner.textContent = "Cambiar o poner banner / portada";
  const inpBanner = document.createElement("input");
  inpBanner.type = "file";
  inpBanner.accept = "image/*";
  lblBanner.append(spanBanner, inpBanner);

  const btnQuitarBanner = document.createElement("button");
  btnQuitarBanner.type = "button";
  btnQuitarBanner.className = "btn-secundario";
  btnQuitarBanner.textContent = "Quitar banner";

  const lblFondo = document.createElement("label");
  lblFondo.className = "btn-foto";
  const spanFondo = document.createElement("span");
  spanFondo.textContent = "Cambiar o poner fondo de pantalla";
  const inpFondo = document.createElement("input");
  inpFondo.type = "file";
  inpFondo.accept = "image/*";
  lblFondo.append(spanFondo, inpFondo);

  const btnQuitarFondo = document.createElement("button");
  btnQuitarFondo.type = "button";
  btnQuitarFondo.className = "btn-secundario";
  btnQuitarFondo.textContent = "Quitar fondo";

  let mini = crearMiniVistaEdicion({
    ...proy,
    rgb: rgbInicial,
    logo: borradorLogo,
    banner: borradorBanner,
    fondo: borradorFondo
  });

  const refrescarMini = () => {
    const estadoTemp = {
      ...proy,
      nombre: inpNombre.value.trim() || proy.nombre,
      descripcion: inpDesc.value.trim(),
      tema: selTema.value,
      rgb: { r: clampRgb(cR.inp.value), g: clampRgb(cG.inp.value), b: clampRgb(cB.inp.value) },
      modoMarca: selModo.value,
      logo: borradorLogo,
      banner: borradorBanner,
      fondo: borradorFondo
    };
    const nuevaMini = crearMiniVistaEdicion(estadoTemp);
    mini.replaceWith(nuevaMini);
    mini = nuevaMini;
  };

  selTema.addEventListener("change", () => {
    rgbBox.style.display = selTema.value === "rgb" ? "flex" : "none";
    refrescarMini();
  });

  picker.addEventListener("input", () => {
    const rgb = hexToRgb(picker.value);
    cR.inp.value = rgb.r;
    cG.inp.value = rgb.g;
    cB.inp.value = rgb.b;
    refrescarMini();
  });

  [cR.inp, cG.inp, cB.inp].forEach((inp) => {
    inp.addEventListener("input", () => {
      const r = clampRgb(cR.inp.value);
      const g = clampRgb(cG.inp.value);
      const b = clampRgb(cB.inp.value);
      cR.inp.value = r;
      cG.inp.value = g;
      cB.inp.value = b;
      picker.value = rgbToHex(r, g, b);
      refrescarMini();
    });
  });

  [inpNombre, inpDesc, selModo].forEach((el) => el.addEventListener("input", refrescarMini));
  selModo.addEventListener("change", refrescarMini);

  inpLogo.addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    borradorLogo = await comprimirFoto(file, 360, 0.85);
    if (selModo.value === "solo-nombre") selModo.value = "solo-logo";
    refrescarMini();
  });

  btnQuitarLogo.addEventListener("click", () => {
    borradorLogo = "";
    inpLogo.value = "";
    selModo.value = "solo-nombre";
    refrescarMini();
  });

  inpBanner.addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    borradorBanner = await comprimirFoto(file, 960, 0.76);
    refrescarMini();
  });

  btnQuitarBanner.addEventListener("click", () => {
    borradorBanner = "";
    inpBanner.value = "";
    refrescarMini();
  });

  inpFondo.addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    borradorFondo = await comprimirFoto(file, 900, 0.72);
    refrescarMini();
  });

  btnQuitarFondo.addEventListener("click", () => {
    borradorFondo = "";
    inpFondo.value = "";
    refrescarMini();
  });

  const btnGuardar = document.createElement("button");
  btnGuardar.type = "button";
  btnGuardar.className = "btn";
  btnGuardar.textContent = "Guardar cambios";
  btnGuardar.addEventListener("click", async () => {
    const actualizado = {
      ...proy,
      nombre: inpNombre.value.trim() || proy.nombre,
      descripcion: inpDesc.value.trim(),
      tema: selTema.value,
      rgb: { r: clampRgb(cR.inp.value), g: clampRgb(cG.inp.value), b: clampRgb(cB.inp.value) },
      modoMarca: selModo.value,
      logo: borradorLogo,
      banner: borradorBanner,
      fondo: borradorFondo
    };
    await guardarProyecto(actualizado);
    actual = await obtenerProyectoActivo();
    if (actual && actual.id === actualizado.id) {
      actual = actualizado;
      await aplicarTemaProyecto(actual);
    }
    document.getElementById("estado-proy").textContent = `Cambios guardados en "${actualizado.nombre}".`;
    await renderListaProyectos();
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
      rgb: proy.rgb || { r: 219, g: 39, b: 119 },
      logo: proy.logo || "",
      modoMarca: proy.modoMarca || (proy.logo ? "solo-logo" : "solo-nombre"),
      banner: proy.banner || "",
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
    mini,
    btnGuardar,
    filaAcc,
    btnBorrar
  );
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

    if (proy.banner) {
      const portada = document.createElement("img");
      portada.src = proy.banner;
      portada.alt = `Portada de ${proy.nombre}`;
      portada.className = "bloque-proy-portada";
      bloque.appendChild(portada);
    }

    const cuerpo = document.createElement("div");
    cuerpo.className = "bloque-proy-cuerpo";

    const cabecera = document.createElement("div");
    cabecera.className = "bloque-proy-cabecera";

    const identidad = document.createElement("div");
    identidad.className = "bloque-proy-identidad";

    if (proy.logo) {
      const avatar = document.createElement("img");
      avatar.src = proy.logo;
      avatar.alt = proy.nombre;
      avatar.className = "bloque-proy-avatar";
      identidad.appendChild(avatar);
    }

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

    identidad.appendChild(info);

    const controles = document.createElement("div");
    controles.className = "bloque-proy-controles";

    const esActivo = actual && actual.id === proy.id;
    const btnUsar = document.createElement("button");
    btnUsar.type = "button";
    btnUsar.className = esActivo ? "btn-secundario" : "btn";
    btnUsar.textContent = esActivo ? "Activo" : "Usar proyecto";
    btnUsar.addEventListener("click", async () => {
      await cambiarProyectoActivo(proy.id);
      location.href = "index.html";
    });

    const btnTuerca = document.createElement("button");
    btnTuerca.type = "button";
    btnTuerca.className = "btn-tuerca";
    btnTuerca.setAttribute("aria-label", `Ajustes de ${proy.nombre}`);
    btnTuerca.textContent = "⚙";
    btnTuerca.addEventListener("click", () => {
      proyectoAbiertoId = proyectoAbiertoId === proy.id ? null : proy.id;
      renderListaProyectos();
    });

    controles.append(btnUsar, btnTuerca);
    cabecera.append(identidad, controles);
    cuerpo.appendChild(cabecera);

    if (proyectoAbiertoId === proy.id) {
      cuerpo.appendChild(crearPanelAjustes(proy));
    }

    bloque.appendChild(cuerpo);
    box.appendChild(bloque);
  });
}

(async () => {
  actual = await obtenerProyectoActivo();
  await aplicarTemaProyecto(actual);
  actualizarVistaPreviaCrear();
  await renderListaProyectos();
})();
