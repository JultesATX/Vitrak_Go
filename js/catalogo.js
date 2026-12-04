let datos = [];
let proyectoActual = null;
let editandoProd = null;
let editFotoActual = "";

function mostrarVacio(mensaje, mostrarEnlace) {
  const box = document.getElementById("catalogo");
  box.innerHTML = "";
  const div = document.createElement("div");
  div.className = "vacio";
  const p = document.createElement("p");
  p.textContent = mensaje;
  div.appendChild(p);
  if (mostrarEnlace) {
    const a = document.createElement("a");
    a.href = "proyectos.html";
    a.textContent = "Ir a Proyectos";
    div.appendChild(a);
  }
  box.appendChild(div);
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

  if (!nombre || !Number.isInteger(cantidad) || cantidad < 0) {
    alert("Revisa el nombre y la cantidad.");
    return;
  }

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
        alert("Ingresa un numero entero valido entre 1 y la cantidad disponible.");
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
      if (!Number.isInteger(sumar) || sumar < 1) {
        alert("Ingresa un numero entero mayor a 0.");
        return;
      }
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
      const paso1 = confirm(`¿Borrar definitivamente "${p.nombre}" (${p.cantidad} disp)?`);
      if (!paso1) return;
      const paso2 = confirm(`Segunda confirmacion: se eliminara "${p.nombre}" por completo. ¿Continuar?`);
      if (!paso2) return;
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
  await aplicarTemaProyecto(proyectoActual);
  await poblarSelector();
  datos = proyectoActual ? await listarProductos(proyectoActual.id) : [];
  render(document.getElementById("buscar").value);
}

document.getElementById("selector-proyecto").addEventListener("change", async (e) => {
  if (!e.target.value) return;
  await cambiarProyectoActivo(e.target.value);
  await cargar();
});

document.getElementById("buscar").addEventListener("input", (e) => render(e.target.value));
cargar();
