import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, getDocs } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBkCmjY9pCUXLia-fsw9Od4AybFxRzCAjg",
  authDomain: "vapezrt-56f20.firebaseapp.com",
  projectId: "vapezrt-56f20",
  storageBucket: "vapezrt-56f20.appspot.com",
  messagingSenderId: "1000261974016",
  appId: "1:1000261974016:web:281161e24522eb2bee00e5",
  measurementId: "G-B84Z2N19NE"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const lista = document.getElementById("lista-productos");
const buscador = document.getElementById("buscador");
const ficha = document.getElementById("ficha");
const detalle = document.getElementById("detalle");
const preview = document.getElementById("preview");
const estado = document.getElementById("catalog-status");
const layout = document.querySelector(".catalog-layout");
const plantilla = document.getElementById("fila-producto");
const movil = window.matchMedia("(max-width: 760px)");
let filas = [];
let seleccion = null;
let eleccionManual = false;

function enlaceWhatsApp(producto) {
  const sabor = producto.sabor ? ` (${producto.sabor})` : "";
  return "https://wa.me/5493487652952?text=" + encodeURIComponent(`Hola! Estoy interesado en ${producto.nombre}${sabor}`);
}

function mostrarFoto(img, url, alt) {
  img.hidden = true;
  img.alt = alt;
  if (!url) {
    img.removeAttribute("src");
    return;
  }
  img.onload = () => { img.hidden = false; };
  img.onerror = () => { img.hidden = true; };
  img.src = url;
  if (img.complete && img.naturalWidth) img.hidden = false;
}

function seleccionar(fila) {
  if (seleccion === fila) return;
  seleccion?.boton.setAttribute("aria-pressed", "false");
  seleccion = fila;
  fila.boton.setAttribute("aria-pressed", "true");
  const { producto } = fila;
  mostrarFoto(document.getElementById("detail-image"), producto.imagen, producto.nombre);
  document.getElementById("detail-name").textContent = producto.nombre;
  document.getElementById("detail-flavor").textContent = producto.sabor || "";
  const descripcion = document.getElementById("detail-description");
  descripcion.textContent = producto.descripcion || "";
  descripcion.hidden = !descripcion.textContent;
  document.getElementById("detail-whatsapp").href = fila.enlace.href;
  const etiqueta = document.getElementById("detail-badge");
  etiqueta.textContent = producto.badge || producto.etiqueta || "";
  etiqueta.hidden = !etiqueta.textContent;
  const precio = document.getElementById("detail-price");
  precio.textContent = producto.precio ?? "";
  precio.hidden = !precio.textContent;
}

function abrirFicha() {
  eleccionManual = true;
  ficha.append(detalle);
  ficha.showModal();
}

ficha.addEventListener("close", () => preview.append(detalle));
ficha.addEventListener("click", event => {
  if (event.target === ficha) {
    const box = ficha.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) ficha.close();
  }
});
movil.addEventListener("change", () => { if (ficha.open) ficha.close(); });
document.querySelector(".expand-detail").addEventListener("click", abrirFicha);

function crearFila(producto) {
  const element = plantilla.content.firstElementChild.cloneNode(true);
  const boton = element.querySelector("button");
  const enlace = element.querySelector("a");
  const nombre = producto.nombre || "Producto";
  const sabor = producto.sabor || "";
  const etiqueta = producto.badge || producto.etiqueta || "";
  const extra = [etiqueta, producto.precio].filter(valor => valor != null && valor !== "").join(" · ");
  element.querySelector("strong").textContent = nombre;
  element.querySelector(".row-flavor").textContent = sabor;
  const datos = element.querySelector(".row-extra");
  datos.textContent = extra;
  datos.hidden = !extra;
  mostrarFoto(element.querySelector("img"), producto.imagen, "");
  enlace.href = enlaceWhatsApp(producto);
  enlace.setAttribute("aria-label", `Consultar por WhatsApp por ${nombre} ${sabor}`.trim());
  enlace.title = "Consultar por WhatsApp";
  boton.setAttribute("aria-label", `Ver detalles de ${nombre} ${sabor}`.trim());
  const fila = { producto, element, boton, enlace, texto: `${nombre} ${sabor} ${extra}`.toLowerCase() };
  boton.addEventListener("click", () => {
    eleccionManual = true;
    seleccionar(fila);
    if (movil.matches) abrirFicha();
  });
  lista.append(element);
  return fila;
}

function filtrar() {
  const consulta = buscador.value.trim().toLowerCase();
  const visibles = filas.filter(fila => {
    fila.element.hidden = !fila.texto.includes(consulta);
    return !fila.element.hidden;
  });
  const total = visibles.length;
  document.getElementById("result-count").textContent = `${total} ${total === 1 ? "resultado" : "resultados"}`;
  layout.hidden = total === 0;
  estado.hidden = total > 0;
  if (total) {
    if (!seleccion || seleccion.element.hidden) seleccionar(visibles[0]);
  } else {
    estado.textContent = consulta ? "No encontramos productos para esa búsqueda." : "Todavía no hay productos en el catálogo.";
  }
}

buscador.form.addEventListener("submit", event => {
  event.preventDefault();
  document.getElementById("catalog-title").focus({ preventScroll: true });
  document.getElementById("productos").scrollIntoView();
});

// Al entrar, mostrar una foto disponible si falla la del primer producto.
function elegirPortada() {
  if (!seleccion || eleccionManual || buscador.value) return;
  const actual = seleccion.element.querySelector("img");
  if (actual.complete && !actual.naturalWidth) {
    const conFoto = filas.find(fila => fila.element.querySelector("img").naturalWidth > 0);
    if (conFoto) seleccionar(conFoto);
  }
}
lista.addEventListener("load", elegirPortada, true);
lista.addEventListener("error", elegirPortada, true);

try {
  const snapshot = await getDocs(collection(db, "productos"));
  filas = snapshot.docs.map(doc => crearFila(doc.data()));
  buscador.addEventListener("input", filtrar);
  filtrar();
  elegirPortada();
} catch (error) {
  console.error("Error al cargar productos:", error);
  estado.textContent = "No se pudieron cargar los productos.";
}
