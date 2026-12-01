// representa las zapatillas de la tienda y permite gestionar su stock
class Zapatilla {
  constructor(nombre, marca, precio, stock) {
    this.nombre = nombre;
    this.marca = marca;
    this.precio = precio;
    this.stock = stock;
  }
}
// Creación de los productos de la tienda
const nike = new Zapatilla("Nike Air Force", "Nike", 120000, 5);

const adidas = new Zapatilla("Adidas Campus", "Adidas", 150000, 8);

const jordan = new Zapatilla("Jordan Retro 4", "Jordan", 250000, 3);

// Array que almacena las zapatillas disponibles
let zapatillasDisponibles = [nike, adidas, jordan];

const guardarZapatillas = () => {
  localStorage.setItem("zapatillas", JSON.stringify(zapatillasDisponibles));
};

// Selección de elementos del HTML mediante el DOM
const formulario = document.getElementById("formulario-productos");
const inputNombre = document.getElementById("nombre");
const inputPrecio = document.getElementById("precio");
const contenedorProductos = document.getElementById("contenedor-productos");
const mensaje = document.getElementById("mensaje");
const buscador = document.getElementById("buscador");

// Elementos para las operaciones asíncronas
const avisoPromocion = document.getElementById("aviso-promocion");
const estadoCarga = document.getElementById("estado-carga");

// Aviso promocional después de 5 segundos
setTimeout(() => {
  avisoPromocion.textContent = "¡20% OFF pagando por transferencia bancaria!";
}, 5000);

// Simulación de carga de productos
const obtenerZapatillas = () => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const servidorDisponible = true;

      servidorDisponible
        ? resolve(zapatillasDisponibles)
        : reject(new Error("No se pudieron cargar las zapatillas"));
    }, 2000);
  });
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

    zapatillasDisponibles = JSON.parse(localStorage.getItem("zapatillas")) ?? [
      nike,
      adidas,
      jordan,
    ];

    const productos = await obtenerZapatillas();

    mostrarZapatillas();

    estadoCarga.textContent = `¡${productos.length} zapatillas cargadas correctamente!`;
  } catch (error) {
    estadoCarga.textContent = error.message;
  } finally {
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
  mensaje.textContent = "¡Zapatilla agregada correctamente!";
});

contenedorProductos.addEventListener("click", (evento) => {
  const botonEliminar = evento.target.closest(".btn-eliminar");

  if (botonEliminar) {
    const indice = Number(botonEliminar.dataset.indice);

    zapatillasDisponibles.splice(indice, 1);
    guardarZapatillas();
    mostrarZapatillas();

    mensaje.textContent = "¡Zapatilla eliminada correctamente!";
  }
});

// Evento para buscar zapatillas
buscador.addEventListener("input", () => {
  mostrarZapatillas();
});
