let datos = [];
let proyectoActual = null;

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

function render(filtro = "") {
  const box = document.getElementById("catalogo");
  if (!proyectoActual) {
    mostrarVacio("No hay ningun proyecto creado todavia.", true);
    return;
  }
  box.innerHTML = "";
  const q = filtro.trim().toLowerCase();
  const visibles = datos.filter((p) => !p.vendido && p.cantidad > 0 && p.nombre.toLowerCase().includes(q));
  if (visibles.length === 0) {
    mostrarVacio("No hay productos en este proyecto.", false);
    return;
  }
  visibles.forEach((p) => {
    const card = document.createElement("article");
    card.className = "tarjeta";
    const img = document.createElement("img");
    img.src = p.foto;
    img.alt = p.nombre;
    const fig = document.createElement("span");
    fig.className = "figura";
    fig.textContent = p.figura;
    const nom = document.createElement("strong");
    nom.textContent = p.nombre;
    const info = document.createElement("span");
    info.textContent = `${p.precio.toFixed(2)} | Disp: ${p.cantidad}`;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Tachar / Vendido";
    btn.addEventListener("click", async () => {
      if (p.cantidad - 1 > 0) {
        await guardarCambios({ ...p, cantidad: p.cantidad - 1 });
      } else {
        await guardarCambios({ ...p, cantidad: 0, vendido: true });
      }
      cargar();
    });
    card.append(img, fig, nom, info, btn);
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
