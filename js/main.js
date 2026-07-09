/* ============================================
   TANKEY PHARMACY — shared logic
   - product catalogue
   - cart (localStorage) shared across pages
   - order/refill submission (localStorage + mailto fallback)
   - nav toggle + active link + cart badge
   ============================================ */

/* ---------- Config: edit these for the real pharmacy ---------- */
const TANKEY_CONFIG = {
  pharmacyEmail: "tankeyspharmacy@gmail.com",
  whatsapp: "2348063927767", // WhatsApp number, no + or spaces
  phone: "0806 392 7767",
  phoneHref: "+2348063927767",
  address: "Okpanam Road, Asaba, Delta State",
  open247: true,
};

/* ---------- Product catalogue ---------- */
const TANKEY_PRODUCTS = [
  { id: "p01", name: "Panadol Extra", cat: "Pain Relief", price: 1200, desc: "Fast-acting paracetamol + caffeine tablets, 20s pack.", rx: false },
  { id: "p02", name: "Emzor Paracetamol Syrup", cat: "Pain Relief", price: 900, desc: "Children's fever & pain relief syrup, 60ml.", rx: false },
  { id: "p03", name: "Coartem 20/120", cat: "Malaria & Fever", price: 2500, desc: "Artemether-lumefantrine antimalarial, full course.", rx: false },
  { id: "p04", name: "Fansidar", cat: "Malaria & Fever", price: 1500, desc: "Sulfadoxine-pyrimethamine tablets for malaria prevention.", rx: true },
  { id: "p05", name: "Vitamin C 1000mg", cat: "Vitamins & Supplements", price: 2800, desc: "Effervescent immune-support tablets, 20s tube.", rx: false },
  { id: "p06", name: "Folivit Folic Acid", cat: "Vitamins & Supplements", price: 1100, desc: "Folic acid supplement, commonly used in pregnancy.", rx: false },
  { id: "p07", name: "Amoxicillin 500mg", cat: "Prescription Only", price: 1800, desc: "Broad-spectrum antibiotic capsules, 21s.", rx: true },
  { id: "p08", name: "Flagyl (Metronidazole)", cat: "Prescription Only", price: 1400, desc: "Antibacterial / antiprotozoal tablets, 21s.", rx: true },
  { id: "p09", name: "NAN Optipro 1 Formula", cat: "Baby & Mom", price: 9500, desc: "Infant milk formula, stage 1, 400g tin.", rx: false },
  { id: "p10", name: "Oral Rehydration Salts", cat: "Baby & Mom", price: 350, desc: "WHO-formula ORS sachet for dehydration.", rx: false },
  { id: "p11", name: "Nivea Soft Cream", cat: "Skincare", price: 3200, desc: "Light moisturiser for face, hands & body, 100ml.", rx: false },
  { id: "p12", name: "Benylin Cough Syrup", cat: "Cold & Flu", price: 1600, desc: "Soothing relief for dry, tickly coughs, 100ml.", rx: false },
  { id: "p13", name: "Ciprofloxacin 500mg", cat: "Prescription Only", price: 1900, desc: "Antibiotic tablets for bacterial infections, 10s.", rx: true },
  { id: "p14", name: "Lisinopril 10mg", cat: "Prescription Only", price: 2100, desc: "Blood pressure management tablets, 30s.", rx: true },
  { id: "p15", name: "Metformin 500mg", cat: "Prescription Only", price: 1700, desc: "Blood sugar control tablets for type 2 diabetes, 30s.", rx: true },
  { id: "p16", name: "Vitamin B-Complex", cat: "Vitamins & Supplements", price: 1500, desc: "Daily energy & nerve-support supplement, 30 caps.", rx: false },
  { id: "p17", name: "Zinc + Vitamin C Tablets", cat: "Vitamins & Supplements", price: 1900, desc: "Immune support combo tablets, 20s.", rx: false },
  { id: "p18", name: "Multivite Syrup for Kids", cat: "Baby & Mom", price: 2200, desc: "Daily multivitamin syrup for children, 100ml.", rx: false },
  { id: "p19", name: "Pampers Baby Dry (Size 2)", cat: "Baby & Mom", price: 6500, desc: "Soft, absorbent nappies, pack of 34.", rx: false },
  { id: "p20", name: "Hydrating Baby Lotion", cat: "Skincare", price: 2600, desc: "Gentle daily lotion for delicate baby skin, 200ml.", rx: false },
  { id: "p21", name: "Sunscreen SPF 50", cat: "Skincare", price: 4200, desc: "Broad-spectrum daily sun protection, 75ml.", rx: false },
  { id: "p22", name: "Antiseptic Wound Dressing Kit", cat: "Pain Relief", price: 2400, desc: "Cleaning solution, gauze and plasters for minor wounds.", rx: false },
  { id: "p23", name: "Strepsils Lozenges", cat: "Cold & Flu", price: 800, desc: "Soothing throat lozenges, pack of 24.", rx: false },
  { id: "p24", name: "Artesunate Injection", cat: "Malaria & Fever", price: 3200, desc: "Injectable antimalarial for severe cases, per vial.", rx: true },
];

const CATEGORIES = ["All", "Pain Relief", "Malaria & Fever", "Vitamins & Supplements", "Prescription Only", "Baby & Mom", "Skincare", "Cold & Flu"];

/* ---------- Storage keys ---------- */
const CART_KEY = "tankey_cart";
const ORDERS_KEY = "tankey_orders";

function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch (e) { return []; }
}
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}
function cartCount(cart) {
  return (cart || getCart()).reduce((n, i) => n + i.qty, 0);
}
function addToCart(id) {
  const product = TANKEY_PRODUCTS.find((p) => p.id === id);
  if (!product) return;
  const cart = getCart();
  const existing = cart.find((i) => i.id === id);
  if (existing) existing.qty += 1;
  else cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
  saveCart(cart);
  return cart;
}
function updateQty(id, delta) {
  const cart = getCart();
  const item = cart.find((i) => i.id === id);
  if (!item) return cart;
  item.qty += delta;
  const next = item.qty <= 0 ? cart.filter((i) => i.id !== id) : cart;
  saveCart(next);
  return next;
}
function removeFromCart(id) {
  const cart = getCart().filter((i) => i.id !== id);
  saveCart(cart);
  return cart;
}
function cartTotal(cart) {
  return (cart || getCart()).reduce((sum, i) => sum + i.price * i.qty, 0);
}
function formatNaira(n) {
  return "₦" + n.toLocaleString("en-NG");
}
function makeRefCode() {
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  const date = new Date();
  const stamp = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
  return `TKY-${stamp}-${rand}`;
}
function saveOrder(order) {
  const orders = JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
  orders.unshift(order);
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

/* Builds a plain-text order summary shared by WhatsApp + email delivery */
function buildOrderMessage(order) {
  const lines = [];
  lines.push(`Tankey Pharmacy order ${order.ref}`);
  lines.push(`Name: ${order.name}`);
  lines.push(`Phone: ${order.phone}`);
  if (order.deliveryMethod) lines.push(`Method: ${order.deliveryMethod}`);
  if (order.deliveryAddress) lines.push(`Address: ${order.deliveryAddress}`);
  if (order.items && order.items.length) {
    lines.push("");
    lines.push("Items:");
    order.items.forEach((i) => lines.push(`- ${i.name} x${i.qty} (${formatNaira(i.price * i.qty)})`));
    lines.push(`Total: ${formatNaira(order.total)}`);
  }
  if (order.refillDrug) {
    lines.push("");
    lines.push(`Refill request: ${order.refillDrug}`);
    if (order.refillNotes) lines.push(`Notes: ${order.refillNotes}`);
  }
  if (order.notes) lines.push(`Notes: ${order.notes}`);
  return lines.join("\n");
}

/* Opens a prefilled WhatsApp chat so the order reaches the pharmacy's phone directly */
function sendOrderViaWhatsApp(order) {
  const text = encodeURIComponent(buildOrderMessage(order));
  const url = `https://wa.me/${TANKEY_CONFIG.whatsapp}?text=${text}`;
  window.open(url, "_blank");
}

/* Builds a mailto: link as a fallback delivery route (no backend needed) */
function orderMailtoLink(order) {
  const subject = encodeURIComponent(`Tankey Pharmacy order ${order.ref}`);
  const body = encodeURIComponent(buildOrderMessage(order));
  return `mailto:${TANKEY_CONFIG.pharmacyEmail}?subject=${subject}&body=${body}`;
}

/* ---------- Nav: badge, toggle, active link ---------- */
function updateCartBadge() {
  document.querySelectorAll("[data-cart-badge]").forEach((el) => {
    const n = cartCount();
    el.textContent = n;
    el.style.display = n > 0 ? "flex" : "none";
  });
}

function initNav() {
  const toggle = document.querySelector("[data-nav-toggle]");
  const links = document.querySelector("[data-nav-links]");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => links.classList.remove("open"))
    );
  }
  const current = document.body.getAttribute("data-page");
  document.querySelectorAll("[data-nav-links] a").forEach((a) => {
    if (a.getAttribute("data-page-link") === current) a.classList.add("active");
  });
  updateCartBadge();
}

document.addEventListener("DOMContentLoaded", initNav);
