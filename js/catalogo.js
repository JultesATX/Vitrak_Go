let datos = [];
let todosProyectos = [];
let proyectoActual = null;
let dentroDeProyecto = false;
let editandoProd = null;
let editFotoActual = "";
let nuevoProdFoto = "";
let nuevoLogo = "";
let nuevoBanner = "";
let nuevoFondo = "";
let ajustesAbiertos = false;
let agregarProdAbierto = false;
let vendidosAbierto = false;

const TEMAS_VISUALES = [
  ["neutro", "#334155", ""],
  ["rosa", "#db2777", ""],
  ["azul", "#2563eb", ""],
  ["esmeralda", "#059669", ""],
  ["ambar", "#d97706", ""],
  ["rgb", "linear-gradient(135deg,#ef4444,#22c55e,#3b82f6)", "RGB"]
];

const MODOS_VISUALES = [
  ["solo-logo", "🖼 Logo"],
  ["logo-y-nombre", "🖼 + Aa"],
  ["solo-nombre", "Aa Nombre"]
];

const FONDOS_VISUALES = [
  ["blanco", "⬜ Blanco"],
  ["color", "🎨 Color"],
  ["imagen", "🌄 Papel tapiz"]
];

function actualizarThumb(boxId, src, simboloVacio) {
  const box = document.getElementById(boxId);
  if (!box) return;
  box.innerHTML = "";
  if (src) {
    const img = document.createElement("img");
    img.src = src;
    img.alt = "";
    box.appendChild(img);
  } else {
    const span = document.createElement("span");
    span.className = "medio-vacio";
    span.textContent = simboloVacio;
    box.appendChild(span);
  }
}

function montarSwatches(contId, selectEl, onCambio) {
  const cont = document.getElementById(contId);
  cont.innerHTML = "";
  TEMAS_VISUALES.forEach(([val, bg, etq]) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "swatch-btn";
    btn.style.background = bg;
    btn.textContent = etq;
    if (selectEl.value === val) btn.classList.add("activa");
    btn.addEventListener("click", () => {
      selectEl.value = val;
      cont.querySelectorAll(".swatch-btn").forEach((b) => b.classList.remove("activa"));
      btn.classList.add("activa");
      onCambio();
    });
    cont.appendChild(btn);
  });
}

function montarPills(contId, lista, selectEl, attrData, onCambio) {
  const cont = document.getElementById(contId);
  cont.innerHTML = "";
  lista.forEach(([val, etq]) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pill-btn";
    btn.dataset[attrData] = val;
    btn.textContent = etq;
    if (selectEl.value === val) btn.classList.add("activa");
    btn.addEventListener("click", () => {
      selectEl.value = val;
      cont.querySelectorAll(".pill-btn").forEach((b) => b.classList.remove("activa"));
      btn.classList.add("activa");
      onCambio();
    });
    cont.appendChild(btn);
  });
}

function abrirPanelCrearProyecto(forzarAbrir = false) {
  const sec = document.getElementById("panel-crear-proy");
  const abrir = forzarAbrir ? true : sec.style.display === "none";
  sec.style.display = abrir ? "flex" : "none";
  if (abrir) {
    montarSwatches("crear-swatches", document.getElementById("proy-tema"), actualizarVistaPreviaCrear);
    montarPills("crear-modos", MODOS_VISUALES, document.getElementById("proy-modo-marca"), "modo", actualizarVistaPreviaCrear);
    montarPills("crear-fondo-modos", FONDOS_VISUALES, document.getElementById("proy-tipo-fondo"), "fmodo", actualizarVistaPreviaCrear);
    actualizarVistaPreviaCrear();
  }
}

function sincronizarPanelesProyecto() {
  const secProd = document.getElementById("panel-agregar-prod");
  if (secProd) {
    secProd.style.display = proyectoActual && agregarProdAbierto ? "flex" : "none";
  }
  const secVendidos = document.getElementById("panel-vendidos-proyecto");
  if (secVendidos) {
    secVendidos.style.display = proyectoActual && vendidosAbierto ? "block" : "none";
    if (proyectoActual && vendidosAbierto) {
      renderVendidosProyecto();
    }
  }
  const btnVend = document.getElementById("btn-vendidos-vista");
  if (btnVend) {
    btnVend.className = vendidosAbierto ? "btn" : "btn-secundario";
  }
  renderPanelAjustesActivo();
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
  const nombre = document.getElementById("proy-nombre").value.trim() || "Proyecto";
  const desc = document.getElementById("proy-desc").value.trim() || "Descripcion";
  const tema = document.getElementById("proy-tema").value;
  const modoMarca = document.getElementById("proy-modo-marca").value;
  const tipoFondo = document.getElementById("proy-tipo-fondo").value;
  const rgb = obtenerRgbCrear();

  document.getElementById("box-rgb-crear").style.display = tema === "rgb" ? "block" : "none";
  caja.dataset.tema = tema;
  if (tipoFondo === "blanco") {
    limpiarVariablesRgbEnElemento(caja);
    caja.style.background = "#ffffff";
  } else if (tema === "rgb") {
    aplicarVariablesRgbEnElemento(caja, rgb);
    caja.style.background = "";
  } else {
    limpiarVariablesRgbEnElemento(caja);
    caja.style.background = "";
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
  actualizarThumb("crear-thumb-logo", nuevoLogo, "🖼?");
  actualizarThumb("crear-thumb-banner", nuevoBanner, "🏞?");
  actualizarThumb("crear-thumb-fondo", nuevoFondo, "🌄?");
}

function renderEncabezadoMarcaActiva(proy) {
  const cont = document.getElementById("encabezado-marca-activa");
  if (!cont || !proy) return;
  renderMarcaEnContenedor(cont, proy);
}

function renderBannerPaginaProyecto(proy) {
  const wrap = document.getElementById("banner-proyecto");
  wrap.innerHTML = "";
  if (!proy) return;

  const caja = document.createElement("div");
  caja.className = "banner-proyecto-caja";

  const portadaBox = document.createElement("div");
  portadaBox.className = "banner-portada-box";
  if (proy.banner) {
    const portada = document.createElement("img");
    portada.src = proy.banner;
    portada.alt = proy.nombre;
    portada.className = "banner-portada";
    portadaBox.appendChild(portada);
  } else {
    const vacio = document.createElement("span");
    vacio.className = "banner-portada-vacia";
    vacio.textContent = "🏞";
    portadaBox.appendChild(vacio);
  }
  caja.appendChild(portadaBox);

  const repisa = document.createElement("div");
  repisa.className = "banner-repisa";

  const avBox = document.createElement("div");
  avBox.className = "banner-avatar-box";
  if (proy.logo) {
    const av = document.createElement("img");
    av.src = proy.logo;
    av.alt = proy.nombre;
    av.className = "banner-avatar";
    avBox.appendChild(av);
  } else {
    const avVacio = document.createElement("span");
    avVacio.className = "banner-avatar-vacio";
    avVacio.textContent = "🖼?";
    avBox.appendChild(avVacio);
  }
  repisa.appendChild(avBox);

  const detalles = document.createElement("div");
  detalles.className = "banner-detalles";
  const nom = document.createElement("strong");
  nom.className = "banner-nombre";
  nom.textContent = proy.nombre;
  detalles.appendChild(nom);

  if (proy.descripcion) {
    const desc = document.createElement("p");
    desc.className = "banner-desc";
    desc.textContent = proy.descripcion;
    detalles.appendChild(desc);
  }

  repisa.appendChild(detalles);
  caja.appendChild(repisa);
  wrap.appendChild(caja);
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
  h2.textContent = `⚙ ${proyectoActual.nombre}`;
  panel.appendChild(h2);

  let borradorLogo = proyectoActual.logo || "";
  let borradorBanner = proyectoActual.banner || "";
  let borradorFondo = proyectoActual.fondo || "";

  const grupoDatos = document.createElement("div");
  grupoDatos.className = "bloque-visual-grupo";
  const etqDatos = document.createElement("span");
  etqDatos.className = "etiqueta-mini";
  etqDatos.textContent = "Datos";

  const inpNombre = document.createElement("input");
  inpNombre.type = "text";
  inpNombre.placeholder = "Nombre";
  inpNombre.value = proyectoActual.nombre || "";

  const inpDesc = document.createElement("input");
  inpDesc.type = "text";
  inpDesc.placeholder = "Descripcion corta";
  inpDesc.value = proyectoActual.descripcion || "";
  grupoDatos.append(etqDatos, inpNombre, inpDesc);

  const selTema = document.createElement("select");
  selTema.className = "oculto-select";
  TEMAS_VISUALES.forEach(([val]) => {
    const opt = document.createElement("option");
    opt.value = val;
    if ((proyectoActual.tema || "neutro") === val) opt.selected = true;
    selTema.appendChild(opt);
  });

  const grupoColor = document.createElement("div");
  grupoColor.className = "bloque-visual-grupo";
  const etqColor = document.createElement("span");
  etqColor.className = "etiqueta-mini";
  etqColor.textContent = "🎨 Color";
  const swatchesEdit = document.createElement("div");
  swatchesEdit.className = "swatches-fila";
  grupoColor.append(etqColor, swatchesEdit, selTema);

  const rgbInit = proyectoActual.rgb || { r: 219, g: 39, b: 119 };
  const rgbBox = document.createElement("div");
  rgbBox.className = "rgb-box";
  rgbBox.style.display = (proyectoActual.tema || "neutro") === "rgb" ? "block" : "none";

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
  const lPick = document.createElement("label");
  lPick.textContent = "🎨";
  const picker = document.createElement("input");
  picker.type = "color";
  picker.value = rgbToHex(rgbInit.r, rgbInit.g, rgbInit.b);
  lPick.appendChild(picker);
  rgbInputs.append(cR.l, cG.l, cB.l, lPick);
  rgbBox.appendChild(rgbInputs);

  const selModo = document.createElement("select");
  selModo.className = "oculto-select";
  MODOS_VISUALES.forEach(([val]) => {
    const opt = document.createElement("option");
    opt.value = val;
    const modAct = proyectoActual.modoMarca || (proyectoActual.logo ? "solo-logo" : "solo-nombre");
    if (modAct === val) opt.selected = true;
    selModo.appendChild(opt);
  });

  const grupoModo = document.createElement("div");
  grupoModo.className = "bloque-visual-grupo";
  const etqModo = document.createElement("span");
  etqModo.className = "etiqueta-mini";
  etqModo.textContent = "🏷 Encabezado";
  const pillsEdit = document.createElement("div");
  pillsEdit.className = "modo-pills";
  grupoModo.append(etqModo, pillsEdit, selModo);

  const selFondo = document.createElement("select");
  selFondo.className = "oculto-select";
  FONDOS_VISUALES.forEach(([val]) => {
    const opt = document.createElement("option");
    opt.value = val;
    const fAct = proyectoActual.tipoFondo || (proyectoActual.fondo ? "imagen" : "blanco");
    if (fAct === val) opt.selected = true;
    selFondo.appendChild(opt);
  });

  const grupoFondo = document.createElement("div");
  grupoFondo.className = "bloque-visual-grupo";
  const etqFondo = document.createElement("span");
  etqFondo.className = "etiqueta-mini";
  etqFondo.textContent = "⬜ Fondo";
  const pillsFondo = document.createElement("div");
  pillsFondo.className = "modo-pills";
  grupoFondo.append(etqFondo, pillsFondo, selFondo);

  const grupoMedios = document.createElement("div");
  grupoMedios.className = "bloque-visual-grupo";
  const etqMedios = document.createElement("span");
  etqMedios.className = "etiqueta-mini";
  etqMedios.textContent = "Multimedia";

  const mediosGrid = document.createElement("div");
  mediosGrid.className = "medios-grid";

  const crearTarjetaMedio = (titulo, simboloVacio, srcInicial, onSubir, onQuitar) => {
    const card = document.createElement("div");
    card.className = "medio-card";
    const t = document.createElement("span");
    t.className = "medio-titulo";
    t.textContent = titulo;
    const thumb = document.createElement("div");
    thumb.className = "medio-thumb-box";
    const pintarThumb = (src) => {
      thumb.innerHTML = "";
      if (src) {
        const img = document.createElement("img");
        img.src = src;
        img.alt = "";
        thumb.appendChild(img);
      } else {
        const s = document.createElement("span");
        s.className = "medio-vacio";
        s.textContent = simboloVacio;
        thumb.appendChild(s);
      }
    };
    pintarThumb(srcInicial);

    const btns = document.createElement("div");
    btns.className = "medio-btns";
    const lblSub = document.createElement("label");
    lblSub.className = "btn-mini-subir";
    lblSub.textContent = "↑";
    const inpSub = document.createElement("input");
    inpSub.type = "file";
    inpSub.accept = "image/*";
    inpSub.addEventListener("change", async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const nueva = await onSubir(f);
      pintarThumb(nueva);
    });
    lblSub.appendChild(inpSub);

    const btnQuit = document.createElement("button");
    btnQuit.type = "button";
    btnQuit.className = "btn-mini-quitar";
    btnQuit.textContent = "✕";
    btnQuit.addEventListener("click", () => {
      inpSub.value = "";
      onQuitar();
      pintarThumb("");
    });

    btns.append(lblSub, btnQuit);
    card.append(t, thumb, btns);
    return card;
  };

  mediosGrid.append(
    crearTarjetaMedio("🖼 Perfil 1:1", "🖼?", borradorLogo, async (f) => {
      borradorLogo = await recortarPerfilCuadrado(f, 512, 0.86);
      if (selModo.value === "solo-nombre") {
        selModo.value = "solo-logo";
        pillsEdit.querySelectorAll(".pill-btn").forEach((b, i) => b.classList.toggle("activa", i === 0));
      }
      return borradorLogo;
    }, () => {
      borradorLogo = "";
      selModo.value = "solo-nombre";
      pillsEdit.querySelectorAll(".pill-btn").forEach((b, i) => b.classList.toggle("activa", i === 2));
    }),
    crearTarjetaMedio("🏞 Portada", "🏞?", borradorBanner, async (f) => {
      borradorBanner = await comprimirFoto(f, 1280, 0.8);
      return borradorBanner;
    }, () => {
      borradorBanner = "";
    }),
    crearTarjetaMedio("🌄 Papel tapiz", "🌄?", borradorFondo, async (f) => {
      borradorFondo = await comprimirFoto(f, 900, 0.72);
      selFondo.value = "imagen";
      pillsFondo.querySelectorAll(".pill-btn").forEach((b, i) => b.classList.toggle("activa", i === 2));
      return borradorFondo;
    }, () => {
      borradorFondo = "";
      selFondo.value = "blanco";
      pillsFondo.querySelectorAll(".pill-btn").forEach((b, i) => b.classList.toggle("activa", i === 0));
    })
  );
  grupoMedios.append(etqMedios, mediosGrid);

  TEMAS_VISUALES.forEach(([val, bg, etq]) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "swatch-btn";
    btn.style.background = bg;
    btn.textContent = etq;
    if (selTema.value === val) btn.classList.add("activa");
    btn.addEventListener("click", () => {
      selTema.value = val;
      rgbBox.style.display = val === "rgb" ? "block" : "none";
      swatchesEdit.querySelectorAll(".swatch-btn").forEach((b) => b.classList.remove("activa"));
      btn.classList.add("activa");
    });
    swatchesEdit.appendChild(btn);
  });

  MODOS_VISUALES.forEach(([val, etq]) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pill-btn";
    btn.textContent = etq;
    if (selModo.value === val) btn.classList.add("activa");
    btn.addEventListener("click", () => {
      selModo.value = val;
      pillsEdit.querySelectorAll(".pill-btn").forEach((b) => b.classList.remove("activa"));
      btn.classList.add("activa");
    });
    pillsEdit.appendChild(btn);
  });

  FONDOS_VISUALES.forEach(([val, etq]) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pill-btn";
    btn.textContent = etq;
    if (selFondo.value === val) btn.classList.add("activa");
    btn.addEventListener("click", () => {
      selFondo.value = val;
      pillsFondo.querySelectorAll(".pill-btn").forEach((b) => b.classList.remove("activa"));
      btn.classList.add("activa");
    });
    pillsFondo.appendChild(btn);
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

  const btnGuardar = document.createElement("button");
  btnGuardar.type = "button";
  btnGuardar.className = "btn";
  btnGuardar.textContent = "💾 Guardar";
  btnGuardar.addEventListener("click", async () => {
    const actualizado = {
      ...proyectoActual,
      nombre: inpNombre.value.trim() || proyectoActual.nombre,
      descripcion: inpDesc.value.trim(),
      tema: selTema.value,
      rgb: { r: clampRgb(cR.i.value), g: clampRgb(cG.i.value), b: clampRgb(cB.i.value) },
      modoMarca: selModo.value,
      tipoFondo: selFondo.value,
      logo: borradorLogo,
      banner: borradorBanner,
      fondo: borradorFondo
    };
    await guardarProyecto(actualizado);
    ajustesAbiertos = false;
    await cargar();
  });

  const grupoProyecto = document.createElement("div");
  grupoProyecto.className = "bloque-visual-grupo";
  const etqProy = document.createElement("span");
  etqProy.className = "etiqueta-mini";
  etqProy.textContent = "Proyecto";

  const btnDup = document.createElement("button");
  btnDup.type = "button";
  btnDup.className = "btn-secundario";
  btnDup.textContent = "⧉ Duplicar proyecto";
  btnDup.addEventListener("click", async () => {
    const nuevoId = await guardarProyecto({
      nombre: `${proyectoActual.nombre} (Copia)`,
      descripcion: proyectoActual.descripcion || "",
      tema: proyectoActual.tema || "neutro",
      rgb: proyectoActual.rgb || { r: 219, g: 39, b: 119 },
      logo: proyectoActual.logo || "",
      modoMarca: proyectoActual.modoMarca || (proyectoActual.logo ? "solo-logo" : "solo-nombre"),
      tipoFondo: proyectoActual.tipoFondo || (proyectoActual.fondo ? "imagen" : "blanco"),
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

  const btnBorrar = document.createElement("button");
  btnBorrar.type = "button";
  btnBorrar.className = "btn-peligro";
  btnBorrar.textContent = "🗑 Borrar proyecto";
  btnBorrar.addEventListener("click", async () => {
    if (!confirm(`¿Borrar "${proyectoActual.nombre}"?`)) return;
    if (!confirm(`¿Confirmar borrar "${proyectoActual.nombre}"?`)) return;
    await borrarProyectoYProductos(proyectoActual.id);
    const restantes = await listarProyectos();
    await cambiarProyectoActivo(restantes.length > 0 ? restantes[0].id : null);
    dentroDeProyecto = false;
    ajustesAbiertos = false;
    agregarProdAbierto = false;
    vendidosAbierto = false;
    await cargar();
  });

  grupoProyecto.append(etqProy, btnDup, btnBorrar);
  panel.append(grupoDatos, grupoColor, rgbBox, grupoModo, grupoFondo, grupoMedios, btnGuardar, grupoProyecto);
  cont.appendChild(panel);
}

function renderAlbumes(filtro = "") {
  const grid = document.getElementById("grid-albumes");
  grid.innerHTML = "";
  const q = normalizarTexto(filtro);
  const filtrados = todosProyectos.filter((p) => normalizarTexto(p.nombre).includes(q));

  filtrados.forEach((proy) => {
    const card = document.createElement("article");
    card.className = "album-card";
    card.addEventListener("click", async () => {
      await cambiarProyectoActivo(proy.id);
      proyectoActual = proy;
      dentroDeProyecto = true;
      ajustesAbiertos = false;
      agregarProdAbierto = false;
      vendidosAbierto = false;
      await cargar();
    });

    const cuadroWrap = document.createElement("div");
    cuadroWrap.className = "album-cuadro-wrap";
    if (proy.logo) {
      const img = document.createElement("img");
      img.src = proy.logo;
      img.alt = proy.nombre;
      img.className = "album-cuadro-img";
      cuadroWrap.appendChild(img);
    } else {
      const vacio = document.createElement("div");
      vacio.className = "album-cuadro-vacio";
      vacio.innerHTML = "<span>🖼</span><small>?</small>";
      cuadroWrap.appendChild(vacio);
    }
    card.appendChild(cuadroWrap);

    const repisa = document.createElement("div");
    repisa.className = "album-repisa";

    const titulo = document.createElement("h3");
    titulo.className = "album-titulo";
    titulo.textContent = proy.nombre;
    repisa.appendChild(titulo);

    if (proy.descripcion) {
      const desc = document.createElement("p");
      desc.className = "album-desc";
      desc.textContent = proy.descripcion;
      repisa.appendChild(desc);
    }

    card.appendChild(repisa);
    grid.appendChild(card);
  });

  const crearCard = document.createElement("article");
  crearCard.className = "album-card album-crear-card";
  crearCard.innerHTML = '<span class="album-crear-signo">＋</span><span>Nuevo</span>';
  crearCard.addEventListener("click", () => abrirPanelCrearProyecto(true));
  grid.appendChild(crearCard);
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
  box.textContent = "🖼?";
  return box;
}

function resetearFormNuevoProducto() {
  nuevoProdFoto = "";
  document.getElementById("form-agregar-prod-vista").reset();
  document.getElementById("nuevo-prod-cantidad").value = "1";
  const previa = document.getElementById("nuevo-prod-previa");
  previa.src = "";
  previa.classList.remove("visible");
  document.getElementById("nuevo-prod-quitar-foto").style.display = "none";
}

document.getElementById("nuevo-prod-foto").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  nuevoProdFoto = await comprimirFoto(file);
  const previa = document.getElementById("nuevo-prod-previa");
  previa.src = nuevoProdFoto;
  previa.classList.add("visible");
  document.getElementById("nuevo-prod-quitar-foto").style.display = "block";
});

document.getElementById("nuevo-prod-quitar-foto").addEventListener("click", () => {
  nuevoProdFoto = "";
  document.getElementById("nuevo-prod-foto").value = "";
  const previa = document.getElementById("nuevo-prod-previa");
  previa.src = "";
  previa.classList.remove("visible");
  document.getElementById("nuevo-prod-quitar-foto").style.display = "none";
});

document.getElementById("btn-agregar-prod-vista").addEventListener("click", () => {
  if (!proyectoActual) return;
  agregarProdAbierto = !agregarProdAbierto;
  if (agregarProdAbierto) {
    ajustesAbiertos = false;
    vendidosAbierto = false;
  }
  sincronizarPanelesProyecto();
});

document.getElementById("btn-vendidos-vista").addEventListener("click", () => {
  if (!proyectoActual) return;
  vendidosAbierto = !vendidosAbierto;
  if (vendidosAbierto) {
    ajustesAbiertos = false;
    agregarProdAbierto = false;
  }
  sincronizarPanelesProyecto();
});

document.getElementById("btn-cancelar-nuevo-prod").addEventListener("click", () => {
  agregarProdAbierto = false;
  resetearFormNuevoProducto();
  sincronizarPanelesProyecto();
});

document.getElementById("form-agregar-prod-vista").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!proyectoActual) return;
  const nombre = document.getElementById("nuevo-prod-nombre").value.trim();
  const precio = Number(document.getElementById("nuevo-prod-precio").value);
  const cantidad = Number(document.getElementById("nuevo-prod-cantidad").value);
  const figura = document.getElementById("nuevo-prod-figura").value;
  if (!nombre || !Number.isInteger(cantidad) || cantidad < 1) return;

  const existentes = await listarProductos(proyectoActual.id);
  const similar = buscarProductoSimilar(existentes, nombre);
  if (similar) {
    const resp = prompt(
      `Ya existe "${similar.nombre}" (${similar.cantidad}). ¿Sumar?`,
      String(cantidad)
    );
    if (resp === null) return;
    const sumar = Number(resp);
    if (Number.isInteger(sumar) && sumar >= 1) {
      await guardarCambios({
        ...similar,
        cantidad: similar.cantidad + sumar,
        vendido: false
      });
      resetearFormNuevoProducto();
      agregarProdAbierto = false;
      await cargar();
      return;
    }
  }

  await agregarProducto({
    proyectoId: proyectoActual.id,
    nombre,
    precio,
    cantidad,
    figura,
    foto: nuevoProdFoto,
    vendido: false
  });
  resetearFormNuevoProducto();
  agregarProdAbierto = false;
  await cargar();
});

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

function renderVendidosProyecto() {
  const box = document.getElementById("grid-vendidos-proyecto");
  if (!box) return;
  box.innerHTML = "";
  const vendidos = datos.filter((p) => p.vendido || p.cantidad <= 0);
  if (vendidos.length === 0) {
    const div = document.createElement("div");
    div.className = "vacio";
    div.textContent = "Sin vendidos en este proyecto.";
    box.appendChild(div);
    return;
  }

  vendidos.forEach((p) => {
    const card = document.createElement("article");
    card.className = "tarjeta vendida";

    const visual = crearElementoVisual(p);
    const fig = document.createElement("span");
    fig.className = "figura";
    fig.textContent = p.figura;

    const nom = document.createElement("strong");
    nom.className = "tachado";
    nom.textContent = p.nombre;

    const info = document.createElement("span");
    info.textContent = `${Number(p.precio || 0).toFixed(2)} · Vendido`;

    const btnRestaurar = document.createElement("button");
    btnRestaurar.type = "button";
    btnRestaurar.className = "btn-suave";
    btnRestaurar.textContent = "↺ Restaurar";
    btnRestaurar.addEventListener("click", async () => {
      const resp = prompt("¿Cantidad a restaurar?", "1");
      if (resp === null) return;
      const cant = Number(resp);
      if (!Number.isInteger(cant) || cant < 1) return;
      await guardarCambios({ ...p, cantidad: cant, vendido: false });
      await cargar();
    });

    const btnBorrar = document.createElement("button");
    btnBorrar.type = "button";
    btnBorrar.className = "btn-alerta";
    btnBorrar.textContent = "🗑";
    btnBorrar.addEventListener("click", async () => {
      if (!confirm(`¿Borrar "${p.nombre}"?`)) return;
      if (!confirm(`¿Confirmar borrar?`)) return;
      await borrarProductoDefinitivo(p.id);
      await cargar();
    });

    card.append(visual, fig, nom, info, btnRestaurar, btnBorrar);
    box.appendChild(card);
  });
}

function renderCatalogo(filtro = "") {
  const box = document.getElementById("catalogo");
  box.innerHTML = "";
  const q = normalizarTexto(filtro);
  const visibles = datos.filter(
    (p) => !p.vendido && p.cantidad > 0 && normalizarTexto(p.nombre).includes(q)
  );
  if (visibles.length === 0) {
    const div = document.createElement("div");
    div.className = "vacio";
    div.textContent = "Sin productos.";
    box.appendChild(div);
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
    info.textContent = `${p.precio.toFixed(2)} · ×${p.cantidad}`;

    const acciones = document.createElement("div");
    acciones.className = "tarjeta-acciones";

    const btnTacharCant = document.createElement("button");
    btnTacharCant.type = "button";
    btnTacharCant.className = "btn-principal";
    btnTacharCant.textContent = "✓ Tachar";
    btnTacharCant.addEventListener("click", async () => {
      const resp = prompt(`¿Cuantas unidades? (Disp: ${p.cantidad})`, "1");
      if (resp === null) return;
      const cant = Number(resp);
      if (!Number.isInteger(cant) || cant < 1 || cant > p.cantidad) return;
      if (!confirm(`¿Tachar ${cant}?`)) return;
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
    btnSumar.textContent = "+ Stock";
    btnSumar.addEventListener("click", async () => {
      const resp = prompt(`¿Cuantas agregar?`, "1");
      if (resp === null) return;
      const sumar = Number(resp);
      if (!Number.isInteger(sumar) || sumar < 1) return;
      await guardarCambios({ ...p, cantidad: p.cantidad + sumar, vendido: false });
      cargar();
    });

    const btnTacharTodo = document.createElement("button");
    btnTacharTodo.type = "button";
    btnTacharTodo.className = "btn-alerta";
    btnTacharTodo.textContent = "✕ Todo";
    btnTacharTodo.addEventListener("click", async () => {
      if (!confirm(`¿Tachar todo (${p.cantidad})?`)) return;
      await guardarCambios({ ...p, cantidad: 0, vendido: true });
      cargar();
    });

    fila1.append(btnSumar, btnTacharTodo);

    const fila2 = document.createElement("div");
    fila2.className = "tarjeta-fila";

    const btnEditar = document.createElement("button");
    btnEditar.type = "button";
    btnEditar.className = "btn-suave";
    btnEditar.textContent = "✎";
    btnEditar.addEventListener("click", () => abrirModalEditar(p));

    const btnBorrar = document.createElement("button");
    btnBorrar.type = "button";
    btnBorrar.className = "btn-alerta";
    btnBorrar.textContent = "🗑";
    btnBorrar.addEventListener("click", async () => {
      if (!confirm(`¿Borrar "${p.nombre}"?`)) return;
      if (!confirm(`¿Confirmar borrar?`)) return;
      await borrarProductoDefinitivo(p.id);
      cargar();
    });

    fila2.append(btnEditar, btnBorrar);
    acciones.append(btnTacharCant, fila1, fila2);
    card.append(visual, fig, nom, info, acciones);
    box.appendChild(card);
  });
}

async function cargar() {
  todosProyectos = await listarProyectos();
  const guardada = await leerAjuste("proyectoActivoId");
  proyectoActual = todosProyectos.find((p) => p.id === guardada) || null;

  const barraAlbumes = document.getElementById("barra-albumes");
  const barraProyecto = document.getElementById("barra-proyecto");
  const gridAlbumes = document.getElementById("grid-albumes");
  const vistaProyecto = document.getElementById("vista-proyecto");

  if (!dentroDeProyecto || !proyectoActual) {
    aplicarEstiloProyectoEnDocumento(null);
    barraAlbumes.style.display = "flex";
    barraProyecto.style.display = "none";
    gridAlbumes.style.display = "grid";
    vistaProyecto.style.display = "none";
    renderAlbumes(document.getElementById("buscar-proy").value);
    return;
  }

  barraAlbumes.style.display = "none";
  barraProyecto.style.display = "flex";
  gridAlbumes.style.display = "none";
  vistaProyecto.style.display = "block";

  aplicarEstiloProyectoEnDocumento(proyectoActual);
  renderEncabezadoMarcaActiva(proyectoActual);
  renderBannerPaginaProyecto(proyectoActual);
  datos = await listarProductos(proyectoActual.id);
  sincronizarPanelesProyecto();
  renderCatalogo(document.getElementById("buscar").value);
}

document.getElementById("btn-nuevo-proy").addEventListener("click", () => abrirPanelCrearProyecto(false));
document.getElementById("btn-cancelar-proy").addEventListener("click", () => {
  document.getElementById("panel-crear-proy").style.display = "none";
});

document.getElementById("btn-volver-albumes").addEventListener("click", () => {
  dentroDeProyecto = false;
  ajustesAbiertos = false;
  agregarProdAbierto = false;
  vendidosAbierto = false;
  cargar();
});

document.getElementById("btn-tuerca-activa").addEventListener("click", () => {
  ajustesAbiertos = !ajustesAbiertos;
  if (ajustesAbiertos) {
    agregarProdAbierto = false;
    vendidosAbierto = false;
  }
  sincronizarPanelesProyecto();
});

["proy-nombre", "proy-desc", "proy-tema", "proy-modo-marca", "proy-tipo-fondo"].forEach((id) => {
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
  nuevoLogo = await recortarPerfilCuadrado(f, 512, 0.86);
  actualizarVistaPreviaCrear();
});
document.getElementById("quitar-logo").addEventListener("click", () => {
  nuevoLogo = "";
  document.getElementById("proy-logo").value = "";
  actualizarVistaPreviaCrear();
});

document.getElementById("proy-banner").addEventListener("change", async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  nuevoBanner = await comprimirFoto(f, 1280, 0.8);
  actualizarVistaPreviaCrear();
});
document.getElementById("quitar-banner").addEventListener("click", () => {
  nuevoBanner = "";
  document.getElementById("proy-banner").value = "";
  actualizarVistaPreviaCrear();
});

document.getElementById("proy-fondo").addEventListener("change", async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  nuevoFondo = await comprimirFoto(f, 900, 0.72);
  document.getElementById("proy-tipo-fondo").value = "imagen";
  document.querySelectorAll("#crear-fondo-modos .pill-btn").forEach((b, i) => b.classList.toggle("activa", i === 2));
  actualizarVistaPreviaCrear();
});
document.getElementById("quitar-fondo").addEventListener("click", () => {
  nuevoFondo = "";
  document.getElementById("proy-fondo").value = "";
  document.getElementById("proy-tipo-fondo").value = "blanco";
  document.querySelectorAll("#crear-fondo-modos .pill-btn").forEach((b, i) => b.classList.toggle("activa", i === 0));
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
    tipoFondo: document.getElementById("proy-tipo-fondo").value,
    banner: nuevoBanner,
    fondo: nuevoFondo
  });
  await cambiarProyectoActivo(nuevoId);
  document.getElementById("panel-crear-proy").style.display = "none";
  document.getElementById("form-proyecto").reset();
  nuevoLogo = "";
  nuevoBanner = "";
  nuevoFondo = "";
  dentroDeProyecto = true;
  ajustesAbiertos = false;
  agregarProdAbierto = false;
  vendidosAbierto = false;
  await cargar();
});

document.getElementById("buscar-proy").addEventListener("input", (e) => renderAlbumes(e.target.value));
document.getElementById("buscar").addEventListener("input", (e) => renderCatalogo(e.target.value));
cargar();
