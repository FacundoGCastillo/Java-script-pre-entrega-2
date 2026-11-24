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

// Arrays que almacenan los productos disponibles y las compras del usuario
const zapatillasDisponibles = [nike, adidas, jordan];

// Selección de elementos del HTML mediante el DOM
const formulario = document.getElementById("formulario-productos");
const inputNombre = document.getElementById("nombre");
const inputPrecio = document.getElementById("precio");
const contenedorProductos = document.getElementById("contenedor-productos");
const mensaje = document.getElementById("mensaje");
const buscador = document.getElementById("buscador");



function mostrarZapatillas() {
  const textoBuscado = buscador.value.trim().toLowerCase();

  const lista = zapatillasDisponibles.filter((zapatilla) =>
    zapatilla.nombre.toLowerCase().includes(textoBuscado)
  );

  contenedorProductos.innerHTML = "";

  lista.forEach((zapatilla) => {
  const indice = zapatillasDisponibles.indexOf(zapatilla);
    contenedorProductos.innerHTML += `
      <div class="articulo">
        <h3>${zapatilla.nombre}</h3>
        <p>Marca: ${zapatilla.marca}</p>
        <p>Precio: $${zapatilla.precio}</p>
        <p>Stock: ${zapatilla.stock}</p>
        <button class="btn-eliminar" data-indice="${indice}">Eliminar</button>
      </div>
    `;
  });
}


mostrarZapatillas();

formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();

  const nombre = inputNombre.value.trim();
  const precio = Number(inputPrecio.value);
  const nuevaZapatilla = new Zapatilla(nombre, "Sin especificar", precio, 1);

  zapatillasDisponibles.push(nuevaZapatilla);
  mostrarZapatillas();


formulario.reset();
mensaje.textContent = "¡Zapatilla agregada correctamente!";

});

contenedorProductos.addEventListener("click", function (evento) {
const botonEliminar = evento.target.closest(".btn-eliminar");
if (botonEliminar) {
  const indice = Number(botonEliminar.dataset.indice);

    zapatillasDisponibles.splice(indice, 1);

    mostrarZapatillas();

    mensaje.textContent = "¡Zapatilla eliminada correctamente!";
  }
});


buscador.addEventListener("input", function () {
  mostrarZapatillas();
});

