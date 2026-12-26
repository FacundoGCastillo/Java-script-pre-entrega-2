
// Selección de elementos del HTML mediante el DOM
const formulario = document.getElementById("formulario-productos");
const inputNombre = document.getElementById("nombre");
const inputPrecio = document.getElementById("precio");
const inputMarca = document.getElementById("marca");
const inputStock = document.getElementById("stock");
const contenedorProductos = document.getElementById("contenedor-productos");
const mensaje = document.getElementById("mensaje");
const buscador = document.getElementById("buscador");
const botonCancelar = document.getElementById("cancelar-edicion");
let idEdicion = null;

function mostrarZapatillas() {
  const textoBuscado = buscador.value.trim().toLowerCase();

  const lista = zapatillasDisponibles.filter(
    (zapatilla) =>
      zapatilla.nombre.toLowerCase().includes(textoBuscado) ||
      (zapatilla.marca ?? "").toLowerCase().includes(textoBuscado),
  );

  contenedorProductos.innerHTML = "";

  lista.forEach((zapatilla) => {
    const { id, nombre, marca, precio, stock } = zapatilla;

    const estado = stock > 0 ? "Disponible" : "Agotado";

    const articulo = document.createElement("div");
    articulo.className = "articulo";

    articulo.innerHTML = `
      <h3></h3>
      <p class="marca"></p>
      <p class="precio"></p>
      <p class="stock"></p>
      <p class="estado"></p>
      <button class="btn-editar" id="editar-${id}">Editar</button>
      <button class="btn-eliminar" id="eliminar-${id}">Eliminar</button>
      <button class="btn-carrito" id="comprar-${id}" ${stock === 0 ? "disabled" : ""}> Agregar al carrito</button>
    `;

    articulo.querySelector("h3").textContent = nombre;
    articulo.querySelector(".marca").textContent = `Marca: ${marca}`;
    articulo.querySelector(".precio").textContent = `Precio: $${precio}`;
    articulo.querySelector(".stock").textContent = `Stock: ${stock}`;
    articulo.querySelector(".estado").textContent = `Estado: ${estado}`;

    contenedorProductos.appendChild(articulo);

    const botonEliminar = document.getElementById(`eliminar-${id}`);

    botonEliminar.addEventListener("click", () => {
      eliminarZapatilla(id);
    });
    const botonEditar = document.getElementById(`editar-${id}`);

    botonEditar.addEventListener("click", () => {
      editarZapatilla(id);
    });
    const botonCarrito = document.getElementById(`comprar-${id}`);

    botonCarrito.addEventListener("click", () => {
      agregarAlCarrito(id);
    });
  });
}

// Carga inicial de las zapatillas
async function cargarZapatillas() {
  let cargaCorrecta = false;

  formulario.querySelector("button").disabled = true;
  buscador.disabled = true;

  try {
    mensaje.textContent = "Cargando zapatillas...";

    const productos = await obtenerZapatillas();

    zapatillasDisponibles =
      JSON.parse(localStorage.getItem("zapatillas")) ?? productos;

    zapatillasDisponibles.forEach((zapatilla) => {
      zapatilla.id = zapatilla.id ?? crypto.randomUUID();
    });

    guardarZapatillas();
    mostrarZapatillas();

    mensaje.textContent = "";
    mostrarNotificacion("¡Zapatillas cargadas correctamente!");
    cargaCorrecta = true;
  } catch (error) {
    mensaje.textContent = error.message;
    mostrarNotificacion(error.message, "error");
  } finally {
    formulario.querySelector("button").disabled = !cargaCorrecta;
    buscador.disabled = !cargaCorrecta;
  }
}

cargarZapatillas();

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const nombre = inputNombre.value.trim();
  const marca = inputMarca.value.trim();
  const precio = Number(inputPrecio.value);
  const stock = Number(inputStock.value);

  if (idEdicion === null) {
    const nuevaZapatilla = new Zapatilla(nombre, marca, precio, stock);

    zapatillasDisponibles.push(nuevaZapatilla);

    mostrarNotificacion("¡Zapatilla agregada correctamente!");
  } else {
    const zapatilla = zapatillasDisponibles.find(
      (zapatilla) => zapatilla.id === idEdicion,
    );

    if (zapatilla) {
      zapatilla.nombre = nombre;
      zapatilla.marca = marca;
      zapatilla.precio = precio;
      zapatilla.stock = stock;

      mostrarNotificacion("¡Zapatilla modificada correctamente!");
    } else {
      mostrarNotificacion("La zapatilla ya no existe", "error");
    }
  }

  guardarZapatillas();
  mostrarZapatillas();

  idEdicion = null;
  botonCancelar.hidden = true;
  formulario.reset();
  formulario.querySelector("button").textContent = "Agregar producto";
});

// Función para eliminar una zapatilla
async function eliminarZapatilla(id) {
  const indice = zapatillasDisponibles.findIndex(
    (zapatilla) => zapatilla.id === id,
  );

  const resultado = await Swal.fire({
    title: "¿Eliminar zapatilla?",
    text: "Esta acción no se puede deshacer",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#dc3545",
    cancelButtonColor: "#333333",
    confirmButtonText: "Sí, eliminar",
    cancelButtonText: "Cancelar",
  });

  if (!resultado.isConfirmed) {
    return;
  }

  if (indice !== -1) {
    zapatillasDisponibles.splice(indice, 1);

    if (idEdicion === id) {
      idEdicion = null;
      botonCancelar.hidden = true;
      formulario.reset();
      formulario.querySelector("button").textContent = "Agregar producto";
    }

    guardarZapatillas();
    mostrarZapatillas();

    mostrarNotificacion("¡Zapatilla eliminada correctamente!");
  }
}

// Función para editar una zapatilla
function editarZapatilla(id) {
  const zapatilla = zapatillasDisponibles.find(
    (zapatilla) => zapatilla.id === id,
  );

  if (zapatilla) {
    idEdicion = id;
    botonCancelar.hidden = false;

    inputNombre.value = zapatilla.nombre;
    inputMarca.value = zapatilla.marca;
    inputPrecio.value = zapatilla.precio;
    inputStock.value = zapatilla.stock;

    formulario.querySelector("button").textContent = "Guardar cambios";

    mensaje.textContent = "Editando zapatilla";

    inputNombre.focus();
  }
}

// Evento para cancelar la edición
botonCancelar.addEventListener("click", () => {
  idEdicion = null;
  botonCancelar.hidden = true;
  formulario.reset();

  formulario.querySelector("button").textContent = "Agregar producto";

  mensaje.textContent = "Edición cancelada";
});

// Evento para buscar zapatillas en tiempo real
buscador.addEventListener("input", () => {
  mostrarZapatillas();
});
