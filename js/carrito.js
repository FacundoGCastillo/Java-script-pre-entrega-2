// Array que almacena los productos seleccionados para comprar
let carrito = JSON.parse(localStorage.getItem("carrito")) ?? [];

// Selección de elementos del carrito mediante el DOM
const contenedorCarrito = document.getElementById("contenedor-carrito");
const totalCarrito = document.getElementById("total-carrito");
const botonVaciarCarrito = document.getElementById("vaciar-carrito");
const botonConfirmarCompra = document.getElementById("confirmar-compra");
const medioPago = document.getElementById("medio-pago");
const detallePago = document.getElementById("detalle-pago");

// Función para guardar el carrito en localStorage
function guardarCarrito() {
  localStorage.setItem("carrito", JSON.stringify(carrito));
}

// Función para agregar zapatillas al carrito
function agregarAlCarrito(id) {
  const zapatilla = zapatillasDisponibles.find(
    (zapatilla) => zapatilla.id === id,
  );

  if (!zapatilla) {
    mostrarNotificacion("El producto no existe", "error");
    return;
  }

  const productoEnCarrito = carrito.find((producto) => producto.id === id);

  const cantidadActual = productoEnCarrito ? productoEnCarrito.cantidad : 0;

  if (cantidadActual >= zapatilla.stock) {
    mostrarNotificacion("No hay más stock disponible", "error");
    return;
  }

  if (productoEnCarrito) {
    productoEnCarrito.cantidad++;
  } else {
    carrito.push({
      id: zapatilla.id,
      cantidad: 1,
    });
  }

  guardarCarrito();
  mostrarNotificacion("¡Producto agregado al carrito!");
}

// Función para calcular el total de la compra
function calcularTotal() {
  return carrito.reduce((total, producto) => {
    const zapatilla = zapatillasDisponibles.find(
      (zapatilla) => zapatilla.id === producto.id,
    );

    return zapatilla ? total + zapatilla.precio * producto.cantidad : total;
  }, 0);
}

// Función para calcular el importe según el medio de pago
function actualizarPago() {
  const total = calcularTotal();

  if (medioPago.value === "transferencia") {
    const descuento = total * 0.2;
    const totalFinal = total - descuento;

    detallePago.textContent = `Descuento: $${descuento.toFixed(2)} | Total a pagar: $${totalFinal.toFixed(2)}`;
  } else {
    const cuota = total / 3;

    detallePago.textContent = `3 cuotas de $${cuota.toFixed(2)} sin interés`;
  }
}

// Función para sincronizar el carrito con el inventario
function sincronizarCarrito() {
  carrito = carrito.filter((producto) => {
    const zapatilla = zapatillasDisponibles.find(
      (zapatilla) => zapatilla.id === producto.id,
    );

    if (!zapatilla || zapatilla.stock === 0) {
      return false;
    }

    if (producto.cantidad > zapatilla.stock) {
      producto.cantidad = zapatilla.stock;
    }

    return true;
  });

  guardarCarrito();
}

// Carga inicial del inventario en la página del carrito
async function iniciarCarrito() {
  try {
    const productos = await obtenerZapatillas();

    zapatillasDisponibles =
      JSON.parse(localStorage.getItem("zapatillas")) ?? productos;

    sincronizarCarrito();
    mostrarCarrito();
  } catch (error) {
    mostrarNotificacion(error.message, "error");
  }
}

// Función para aumentar la cantidad de un producto
function sumarCantidad(id) {
  const producto = carrito.find((producto) => producto.id === id);

  const zapatilla = zapatillasDisponibles.find(
    (zapatilla) => zapatilla.id === id,
  );

  if (!producto || !zapatilla) {
    return;
  }

  if (producto.cantidad >= zapatilla.stock) {
    mostrarNotificacion("No hay más stock disponible", "error");
    return;
  }

  producto.cantidad++;
  guardarCarrito();
  mostrarCarrito();
}

// Función para disminuir la cantidad de un producto
function restarCantidad(id) {
  const producto = carrito.find((producto) => producto.id === id);

  if (!producto) {
    return;
  }

  if (producto.cantidad > 1) {
    producto.cantidad--;
    guardarCarrito();
    mostrarCarrito();
  } else {
    mostrarNotificacion("La cantidad mínima es 1", "error");
  }
}

// Función para eliminar un producto del carrito
function eliminarDelCarrito(id) {
  carrito = carrito.filter((producto) => producto.id !== id);

  guardarCarrito();
  mostrarCarrito();
  mostrarNotificacion("¡Producto eliminado del carrito!");
}

// Función para vaciar todos los productos del carrito
async function vaciarCarrito() {
  if (carrito.length === 0) {
    mostrarNotificacion("El carrito ya está vacío", "error");
    return;
  }

  const resultado = await Swal.fire({
    title: "¿Vaciar carrito?",
    text: "Se eliminarán todos los productos seleccionados",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#dc3545",
    cancelButtonColor: "#333333",
    confirmButtonText: "Sí, vaciar",
    cancelButtonText: "Cancelar",
  });

  if (resultado.isConfirmed) {
    carrito = [];
    guardarCarrito();
    mostrarCarrito();
    mostrarNotificacion("¡Carrito vaciado correctamente!");
  }
}

// Comprueba si el inventario o el carrito fueron modificados
function validarDatosActuales() {
  const inventarioActual =
    JSON.parse(localStorage.getItem("zapatillas")) ?? zapatillasDisponibles;

  const carritoActual =
    JSON.parse(localStorage.getItem("carrito")) ?? [];

  if (
    JSON.stringify(inventarioActual) !== JSON.stringify(zapatillasDisponibles) ||
    JSON.stringify(carritoActual) !== JSON.stringify(carrito)
  ) {
    zapatillasDisponibles = inventarioActual;
    carrito = carritoActual;

    sincronizarCarrito();
    mostrarCarrito();

    mostrarNotificacion(
      "Los datos cambiaron. Revisá tu carrito antes de confirmar",
      "error"
    );

    return false;
  }

  return true;
}

// Función para confirmar la compra
async function confirmarCompra() {
    if (!validarDatosActuales()) {
  return;
}
  if (carrito.length === 0) {
    mostrarNotificacion("El carrito está vacío", "error");
    return;
  }

  const stockDisponible = carrito.every((producto) => {
    const zapatilla = zapatillasDisponibles.find(
      (zapatilla) => zapatilla.id === producto.id,
    );

    return zapatilla && zapatilla.stock >= producto.cantidad;
  });

  if (!stockDisponible) {
    mostrarNotificacion("Hay productos sin stock suficiente", "error");
    return;
  }

  const total = calcularTotal();

  const totalFinal = medioPago.value === "transferencia" ? total * 0.8 : total;

  const resultado = await Swal.fire({
    title: "¿Confirmar compra?",
    text: `El importe final es de $${totalFinal.toFixed(2)}`,
    icon: "question",
    showCancelButton: true,
    confirmButtonColor: "#198754",
    cancelButtonColor: "#333333",
    confirmButtonText: "Confirmar",
    cancelButtonText: "Cancelar",
  });

  if (!resultado.isConfirmed) {
    return;
  }
  if (!validarDatosActuales()) {
  return;
}

  carrito.forEach((producto) => {
    const zapatilla = zapatillasDisponibles.find(
      (zapatilla) => zapatilla.id === producto.id,
    );

    zapatilla.stock -= producto.cantidad;
  });

  guardarZapatillas();

  carrito = [];
  guardarCarrito();
  mostrarCarrito();

  Swal.fire({
    title: "¡Compra realizada!",
    text: "Gracias por elegir Nueve Mundos",
    icon: "success",
    confirmButtonColor: "#198754",
  });
}

// Función para mostrar los productos del carrito
function mostrarCarrito() {
  contenedorCarrito.innerHTML = "";

  if (carrito.length === 0) {
    contenedorCarrito.textContent = "Tu carrito está vacío";
  }

  carrito.forEach((producto) => {
    const zapatilla = zapatillasDisponibles.find(
      (zapatilla) => zapatilla.id === producto.id,
    );

    if (!zapatilla) {
      return;
    }

    const articulo = document.createElement("div");
    articulo.className = "articulo-carrito";

    articulo.innerHTML = `
  <h3></h3>
  <p class="precio"></p>

  <div class="controles-cantidad">
    <button id="restar-${producto.id}" class="btn-cantidad">-</button>
    <p class="cantidad"></p>
    <button id="sumar-${producto.id}" class="btn-cantidad">+</button>
  </div>

  <p class="subtotal"></p>

  <button id="quitar-${producto.id}" class="btn-quitar">
    Eliminar
  </button>
`;

    articulo.querySelector("h3").textContent = zapatilla.nombre;
    articulo.querySelector(".precio").textContent =
      `Precio: $${zapatilla.precio}`;
    articulo.querySelector(".cantidad").textContent =
      `Cantidad: ${producto.cantidad}`;
    articulo.querySelector(".subtotal").textContent =
      `Subtotal: $${zapatilla.precio * producto.cantidad}`;

    contenedorCarrito.appendChild(articulo);

    const botonSumar = document.getElementById(`sumar-${producto.id}`);

    botonSumar.addEventListener("click", () => {
      sumarCantidad(producto.id);
    });

    const botonRestar = document.getElementById(`restar-${producto.id}`);

    botonRestar.addEventListener("click", () => {
      restarCantidad(producto.id);
    });

    const botonQuitar = document.getElementById(`quitar-${producto.id}`);

    botonQuitar.addEventListener("click", () => {
      eliminarDelCarrito(producto.id);
    });
  });

  totalCarrito.textContent = `Total: $${calcularTotal()}`;
  actualizarPago();
}

if (contenedorCarrito) {
  iniciarCarrito();

  botonVaciarCarrito.addEventListener("click", vaciarCarrito);

  medioPago.addEventListener("change", actualizarPago);

  botonConfirmarCompra.addEventListener("click", confirmarCompra);
}
