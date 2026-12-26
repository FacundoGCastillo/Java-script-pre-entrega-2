// Representa las zapatillas de la tienda y permite gestionar su stock
class Zapatilla {
  constructor(nombre, marca, precio, stock) {
    this.id = crypto.randomUUID();
    this.nombre = nombre;
    this.marca = marca;
    this.precio = precio;
    this.stock = stock;
  }
}

// Array que almacena las zapatillas disponibles
let zapatillasDisponibles = [];

// Función para guardar los productos
function guardarZapatillas() {
  localStorage.setItem("zapatillas", JSON.stringify(zapatillasDisponibles));
}

// Función para mostrar notificaciones
function mostrarNotificacion(texto, tipo = "success") {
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
}

// Ruta del archivo JSON
const rutaJSON = new URL("../data/productos.json", document.currentScript.src);

// Petición de productos desde el archivo JSON
async function obtenerZapatillas() {
  const respuesta = await fetch(rutaJSON);

  if (!respuesta.ok) {
    throw new Error("No se pudieron cargar las zapatillas");
  }

  const productos = await respuesta.json();

  return productos;
}