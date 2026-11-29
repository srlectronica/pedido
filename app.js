// Número receptor en formato internacional, sin + ni espacios.
const WHATSAPP_NUMBER = "525667968039";

const tamaleFields = [
  ["Verde", "verde"],
  ["Mole", "mole"],
  ["Dulce", "dulce"],
  ["Rajas", "rajas"],
  ["Champiñones", "champinones"]
];

const form = document.getElementById("orderForm");
const summaryItems = document.getElementById("summaryItems");
const totalElement = document.getElementById("total");
const errorElement = document.getElementById("error");

function quantityOf(id) {
  const input = document.getElementById(id);
  if (!input) return 0;
  const raw = input.value.trim();
  if (raw === "") return null;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0 || !Number.isInteger(value)) return null;
  return value;
}

function getOrder() {
  const tamales = [];
  let totalTamales = 0;

  for (const [label, id] of tamaleFields) {
    const quantity = quantityOf(id);
    if (quantity === null) {
      return { error: `Revisa la cantidad de ${label}. Escribe un número entero igual o mayor que 0.` };
    }
    if (quantity > 0) {
      tamales.push({ label, quantity });
      totalTamales += quantity;
    }
  }

  const otherQuantity = quantityOf("otroCantidad");
  if (otherQuantity === null) {
    return { error: "Revisa la cantidad de Otro sabor. Escribe un número entero igual o mayor que 0." };
  }

  const otherFlavor = document.getElementById("otroSabor").value.trim();
  if (otherQuantity > 0 && !otherFlavor) {
    return { error: "Escribe el nombre del otro sabor." };
  }
  if (otherQuantity > 0) {
    tamales.push({ label: otherFlavor, quantity: otherQuantity });
    totalTamales += otherQuantity;
  }

  // El atole se captura y se agrega por separado para asegurar que viaje en WhatsApp.
  const atoleQuantity = quantityOf("atole");
  if (atoleQuantity === null) {
    return { error: "Revisa la cantidad de vasos de atole. Escribe un número entero igual o mayor que 0." };
  }

  return { tamales, atoleQuantity, totalTamales };
}

function renderSummary() {
  const order = getOrder();

  if (order.error) {
    summaryItems.innerHTML = '<p class="empty">Revisa las cantidades ingresadas.</p>';
    totalElement.textContent = "—";
    return;
  }

  summaryItems.replaceChildren();

  const items = [...order.tamales];
  if (order.atoleQuantity > 0) {
    items.push({ label: "Vaso de atole", quantity: order.atoleQuantity });
  }

  if (items.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "Aún no has agregado productos.";
    summaryItems.appendChild(empty);
  } else {
    for (const item of items) {
      const row = document.createElement("p");
      const name = document.createElement("span");
      const qty = document.createElement("strong");
      name.textContent = item.label;
      qty.textContent = String(item.quantity);
      row.append(name, qty);
      summaryItems.appendChild(row);
    }
  }

  const totalProducts = order.totalTamales + order.atoleQuantity;
  totalElement.textContent = `${totalProducts} (${order.totalTamales} tamales${order.atoleQuantity ? ` y ${order.atoleQuantity} vasos de atole` : ""})`;
}

document.querySelectorAll('input[type="number"]').forEach(input => {
  input.addEventListener("input", () => {
    errorElement.textContent = "";
    renderSummary();
  });
});
document.getElementById("otroSabor").addEventListener("input", renderSummary);

document.getElementById("reviewButton").addEventListener("click", () => {
  const order = getOrder();
  if (order.error) {
    errorElement.textContent = order.error;
    return;
  }
  if (order.totalTamales === 0 && order.atoleQuantity === 0) {
    errorElement.textContent = "Agrega al menos un producto a tu pedido.";
    return;
  }
  errorElement.textContent = "Revisa el resumen que aparece arriba antes de enviar.";
  document.querySelector(".summary").scrollIntoView({ behavior: "smooth", block: "center" });
});

form.addEventListener("submit", event => {
  event.preventDefault();
  errorElement.textContent = "";

  const nombre = document.getElementById("nombre").value.trim();
  const celular = document.getElementById("celular").value.trim();
  const order = getOrder();

  if (!nombre) {
    errorElement.textContent = "Escribe tu nombre.";
    document.getElementById("nombre").focus();
    return;
  }
  if (!celular || celular.replace(/\D/g, "").length < 10) {
    errorElement.textContent = "Escribe un número de celular válido (mínimo 10 dígitos).";
    document.getElementById("celular").focus();
    return;
  }
  if (order.error) {
    errorElement.textContent = order.error;
    return;
  }
  if (order.totalTamales === 0 && order.atoleQuantity === 0) {
    errorElement.textContent = "Agrega al menos un producto a tu pedido.";
    return;
  }

  const lines = [
    "*PEDIDO DE TAMALES*",
    "",
    `Nombre: ${nombre}`,
    `Celular: ${celular}`,
    "",
    "*Mi pedido:*",
    ...order.tamales.map(item => `• ${item.label}: ${item.quantity}`),
    ...(order.atoleQuantity > 0 ? [`• Vaso de atole: ${order.atoleQuantity}`] : []),
    "",
    `*TOTAL DE TAMALES: ${order.totalTamales}*`,
    ...(order.atoleQuantity > 0 ? [`*VASOS DE ATOLE: ${order.atoleQuantity}*`] : [])
  ];

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
  window.location.href = url;
});

renderSummary();
