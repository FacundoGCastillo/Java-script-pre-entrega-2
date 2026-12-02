// Representa las zapatillas de la tienda y permite gestionar su stock
class Zapatilla {
  constructor(nombre, marca, precio, stock) {
    this.nombre = nombre;
    this.marca = marca;
    this.precio = precio;
    this.stock = stock;
  }
}

// Array que almacena las zapatillas disponibles
let zapatillasDisponibles = [];

const guardarZapatillas = () => {
  localStorage.setItem("zapatillas", JSON.stringify(zapatillasDisponibles));
};

// Notificaciones mediante Toastify
const mostrarNotificacion = (texto, tipo = "success") => {
  Toastify({
    text: texto,
    duration: 3000,
    gravity: "top",
    position: "right",
    close: true,
    style: {
      background: tipo === "success" ? "#198754" : "#dc3545",
    },
  }).showToast();
};

// Selección de elementos del HTML mediante el DOM
const formulario = document.getElementById("formulario-productos");
const inputNombre = document.getElementById("nombre");
const inputPrecio = document.getElementById("precio");
const contenedorProductos = document.getElementById("contenedor-productos");
const buscador = document.getElementById("buscador");

// Elementos para las operaciones asíncronas
const avisoPromocion = document.getElementById("aviso-promocion");
const estadoCarga = document.getElementById("estado-carga");

// Aviso promocional después de 5 segundos
setTimeout(() => {
  avisoPromocion.textContent = "¡20% OFF pagando por transferencia bancaria!";
}, 5000);

// Petición de productos desde el archivo JSON
const obtenerZapatillas = async () => {
  const respuesta = await fetch("./data.json");

  if (!respuesta.ok) {
    throw new Error("No se pudieron cargar las zapatillas");
  }

  const productos = await respuesta.json();

  return productos;
};

const mostrarZapatillas = () => {
  const textoBuscado = buscador.value.trim().toLowerCase();

  const lista = zapatillasDisponibles.filter((zapatilla) =>
    zapatilla.nombre.toLowerCase().includes(textoBuscado),
  );

  contenedorProductos.innerHTML = "";

  lista.forEach((zapatilla) => {
    const { nombre, marca, precio, stock } = zapatilla;

    const indice = zapatillasDisponibles.indexOf(zapatilla);
    const estado = stock > 0 ? "Disponible" : "Agotado";

    contenedorProductos.innerHTML += `
      <div class="articulo">
        <h3>${nombre}</h3>
        <p>Marca: ${marca}</p>
        <p>Precio: $${precio}</p>
        <p>Stock: ${stock}</p>
        <p>Estado: ${estado}</p>
        <button class="btn-eliminar" data-indice="${indice}">Eliminar</button>
      </div>
    `;
  });
};

// Carga asíncrona de zapatillas
const cargarZapatillas = async () => {
  try {
    estadoCarga.textContent = "Cargando zapatillas...";

    const productos = await obtenerZapatillas();

    zapatillasDisponibles =
      JSON.parse(localStorage.getItem("zapatillas")) ?? productos;

    mostrarZapatillas();

    mostrarNotificacion(
      `¡${zapatillasDisponibles.length} zapatillas cargadas correctamente!`,
    );
  } catch (error) {
    mostrarNotificacion(error.message, "error");
  } finally {
    estadoCarga.textContent = "";
    formulario.querySelector("button").disabled = false;
    buscador.disabled = false;
  }
};

formulario.querySelector("button").disabled = true;
buscador.disabled = true;

cargarZapatillas();

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const nombre = inputNombre.value.trim();
  const precio = Number(inputPrecio.value);
  const nuevaZapatilla = new Zapatilla(nombre, "Sin especificar", precio, 1);

  zapatillasDisponibles.push(nuevaZapatilla);
  guardarZapatillas();
  mostrarZapatillas();

  formulario.reset();
  mostrarNotificacion("¡Zapatilla agregada correctamente!");
});

// Evento para eliminar zapatillas
contenedorProductos.addEventListener("click", async (evento) => {
  const botonEliminar = evento.target.closest(".btn-eliminar");

  if (botonEliminar) {
    const indice = Number(botonEliminar.dataset.indice);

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

    if (resultado.isConfirmed) {
      zapatillasDisponibles.splice(indice, 1);
      guardarZapatillas();
      mostrarZapatillas();

      mostrarNotificacion("¡Zapatilla eliminada correctamente!");
    }
  }
});

// Evento para buscar zapatillas
buscador.addEventListener("input", () => {
  mostrarZapatillas();
});
