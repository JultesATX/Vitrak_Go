let datos = [];

function render(filtro = "") {
  const box = document.getElementById("catalogo");
  box.innerHTML = "";
  const q = filtro.trim().toLowerCase();
  datos
    .filter((p) => !p.vendido && p.cantidad > 0 && p.nombre.toLowerCase().includes(q))
    .forEach((p) => {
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

async function cargar() {
  datos = await listarProductos();
  render(document.getElementById("buscar").value);
}

document.getElementById("buscar").addEventListener("input", (e) => render(e.target.value));
cargar();
