// Número de WhatsApp receptor, en formato internacional sin + ni espacios.
const WHATSAPP_NUMBER = "525667968039";

const flavorFields = [
  ["Verde", "verde"],
  ["Mole", "mole"],
  ["Dulce", "dulce"],
  ["Rajas", "rajas"],
  ["Champiñones", "champinones"],
  ["Vaso de atole", "atole"]
];

const form = document.getElementById("orderForm");
const summaryItems = document.getElementById("summaryItems");
const totalElement = document.getElementById("total");
const errorElement = document.getElementById("error");

function quantityOf(id) {
  const input = document.getElementById(id);
  const value = Number(input.value);
  if (input.value.trim() === "" || !Number.isFinite(value) || value < 0 || !Number.isInteger(value)) {
    return null;
  }
  return value;
}

function getOrder() {
  const items = [];
  let total = 0;

  for (const [label, id] of flavorFields) {
    const quantity = quantityOf(id);
    if (quantity === null) return { error: `Revisa la cantidad de ${label}. Usa un número entero igual o mayor que 0.` };
    if (quantity > 0) {
      items.push({ label, quantity });
      total += quantity;
    }
  }

  const otherQuantity = quantityOf("otroCantidad");
  if (otherQuantity === null) return { error: "Revisa la cantidad de Otro. Usa un número entero igual o mayor que 0." };

  const otherFlavor = document.getElementById("otroSabor").value.trim();
  if (otherQuantity > 0 && !otherFlavor) {
    return { error: "Escribe cuál es el otro sabor." };
  }
  if (otherQuantity === 0 && otherFlavor) {
    // No se incluye un sabor sin cantidad.
  }
  if (otherQuantity > 0) {
    items.push({ label: otherFlavor, quantity: otherQuantity });
    total += otherQuantity;
  }

  return { items, total };
}

function renderSummary() {
  const order = getOrder();
  if (order.error) {
    summaryItems.innerHTML = '<p class="empty">Revisa las cantidades ingresadas.</p>';
    totalElement.textContent = "—";
    return;
  }
  summaryItems.replaceChildren();
  if (order.items.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "Aún no has agregado tamales.";
    summaryItems.appendChild(empty);
  } else {
    for (const item of order.items) {
      const row = document.createElement("p");
      const name = document.createElement("span");
      const qty = document.createElement("strong");
      name.textContent = item.label;
      qty.textContent = String(item.quantity);
      row.append(name, qty);
      summaryItems.appendChild(row);
    }
  }
  totalElement.textContent = String(order.total);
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
  if (order.total === 0) {
    errorElement.textContent = "Agrega al menos un tamal a tu pedido.";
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
  if (order.total === 0) {
    errorElement.textContent = "Agrega al menos un tamal a tu pedido.";
    return;
  }

  const lines = [
    "*PEDIDO DE TAMALES*",
    "",
    `Nombre: ${nombre}`,
    `Celular: ${celular}`,
    "",
    "*Mi pedido:*",
    ...order.items.map(item => `• ${item.label}: ${item.quantity}`),
    "",
    `*TOTAL: ${order.total} TAMALES*`
  ];
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
  window.open(url, "_blank", "noopener");
});

renderSummary();
