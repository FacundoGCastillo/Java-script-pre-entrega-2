// representa las zapatillas de la tienda y permite gestionar su stock
class Zapatilla {
    constructor(nombre, marca, precio, stock) {
        this.nombre = nombre
        this.marca = marca
        this.precio = precio
        this.stock = stock
    }

    vender() {
        if (this.stock > 0) {
            this.stock--
            console.log("Venta realizada: " + this.nombre)
        } else {
            console.log("No hay stock de " + this.nombre)
        }
    }
}

// Creación de los productos de la tienda
const nike = new Zapatilla("Nike Air Force", "Nike", 120000, 5)

const adidas = new Zapatilla("Adidas Campus", "Adidas", 150000, 8)

const jordan = new Zapatilla("Jordan Retro 4", "Jordan", 250000, 3)



const nombre = prompt("¿Cuál es tu nombre?")
console.log("Bienvenido " + nombre)

let total = 0

// Arrays que almacenan los productos disponibles y las compras del usuario
const carrito = []
const zapatillasDisponibles = [nike, adidas, jordan]


// Búsqueda de zapatillas según el nombre ingresado por el usuario
const zapatillaBuscada = prompt("¿Qué zapas buscás?") || ""
const zapatillaEncontrada = zapatillaBuscada.trim()
    ? zapatillasDisponibles.find(
        zapatilla => zapatilla.nombre.toLowerCase().includes(zapatillaBuscada.trim().toLowerCase())
    )
    : undefined
if (zapatillaEncontrada) {

const posicion = zapatillasDisponibles.indexOf(zapatillaEncontrada)

    console.log ("la zapatilla " + zapatillaBuscada + " esta disponible")
    console.log ("se encuentra en el indice: " + posicion)
}

else {
    console.log ("la zapatilla " + zapatillaBuscada + " no esta disponible")
}


// Funciones para mostrar productos, procesar compras y calcular el total
function mostrarZapatillas (lista) {
    console.log ("zapatillas disponibles")

    for (const zapatilla of lista) {
    console.log("producto: " + zapatilla.nombre + " - $" + zapatilla.precio)
    }
    console.log ("total de productos: " + lista.length)
}

mostrarZapatillas(zapatillasDisponibles)

const calcularTotal = (total, precio) => total + precio



function comprarZapatilla(zapatilla) {
    if (zapatilla.stock > 0) {
        zapatilla.vender()
        carrito.push(zapatilla)
        total = calcularTotal(total, zapatilla.precio)
        console.log(zapatilla.nombre + " agregado al carrito")
    } else {
        console.log("No hay stock disponible")
    }
}

function finalizarCompra() {
    console.log("Productos comprados:")

    for (const zapatilla of carrito) {
        console.log(zapatilla.nombre + " - $" + zapatilla.precio)
    }

    console.log("El total de tu compra es: $" + total)

    for (const zapatilla of zapatillasDisponibles) {
        console.log("Stock final de " + zapatilla.nombre + ": " + zapatilla.stock)
    }

    console.log("Gracias por tu compra " + nombre)
}

function mostrarMenu() {
    return prompt(
        "Elegí una zapatilla:\n" +
        "1 - Nike Air Force\n" +
        "2 - Adidas Campus\n" +
        "3 - Jordan Retro 4"
    )
}

// Menú principal que permite comprar zapatillas y continuar o finalizar
let continuar = "si"
while (continuar === "si") {

const opcion = mostrarMenu()

if (opcion === null) {
    finalizarCompra()
    break
}

switch (opcion) {
    case "1":
        comprarZapatilla(nike)
        break

    case "2":
        comprarZapatilla(adidas)
        break

    case "3":
        comprarZapatilla(jordan)
        break

    default:
    console.log("Producto no disponible")
    continue
}


continuar = (prompt("¿Desea continuar comprando? si/no") || "no").trim().toLowerCase()

if (continuar === "si") {
    console.log("Continuemos comprando")
} else {
    finalizarCompra()
}
}