// js/cart.js

const PRODUCTS = [
  { id: "p1", title: "Camiseta Básica", desc: "Camiseta confortável 100% algodão.", price: 59.90, discount: 10 },
  { id: "p2", title: "Fone Bluetooth", desc: "Som estéreo, longa duração de bateria.", price: 199.00, discount: 15 },
  { id: "p3", title: "Mochila Urbana", desc: "Resistente à água com bolsos organizadores.", price: 249.90, discount: 20 },
  { id: "p4", title: "Relógio Smart", desc: "Monitor de atividades e notificações.", price: 349.90, discount: 12 },
  { id: "p5", title: "Caneca Geek", desc: "Cerâmica 300ml, ideal para presente.", price: 39.90, discount: 0 },
  { id: "p6", title: "Teclado Mecânico", desc: "Switches táteis, iluminação RGB.", price: 499.00, discount: 18 },
  { id: "p7", title: "Bolsa Transversal", desc: "Compacta e estilosa.", price: 129.90, discount: 5 },
  { id: "p8", title: "Suporte para Celular", desc: "Ajustável, ideal para mesa.", price: 49.90, discount: 0 }
];

const STORAGE_KEY = "fake_store_cart_v1";
let cart = loadCartFromStorage();

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const money = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// ✔ Função para pegar a imagem do card HTML
function getImageById(id) {
  const card = document.querySelector(`.card[data-id="${id}"] img`);
  return card ? card.src : "";
}

// Renderização da grade
function renderProducts(list) {
  list.forEach(p => {
    const card = document.querySelector(`.card[data-id="${p.id}"]`);
    if (!card) return;

    card.insertAdjacentHTML("beforeend", `
      <div>
        <h3>${p.title}</h3>
        <p>${p.desc}</p>
      </div>
      <div class="price-row">
        <div>
          <div class="price">${money(finalPrice(p))}</div>
          ${p.discount ? `<div class="old-price">${money(p.price)}</div>` : ""}
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px">
          ${p.discount ? `<div class="discount-badge">-${p.discount}%</div>` : ""}
          <button class="btn btn-primary add-btn" data-id="${p.id}">Adicionar</button>
        </div>
      </div>
    `);
  });

  $$(".add-btn").forEach(btn =>
    btn.addEventListener("click", () => addToCart(btn.dataset.id))
  );

  $("#resultsCount").textContent = list.length;
}

function finalPrice(p) {
  return p.discount ? +(p.price * (1 - p.discount / 100)).toFixed(2) : p.price;
}

function loadCartFromStorage() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; }
  catch { return {}; }
}

function saveCartToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCartToStorage();
  renderCart();
}

function updateQuantity(id, qty) {
  if (qty <= 0) delete cart[id];
  else cart[id] = qty;

  saveCartToStorage();
  renderCart();
}

function removeFromCart(id) {
  delete cart[id];
  saveCartToStorage();
  renderCart();
}

// Render carrinho
function renderCart() {
  const list = $("#cartList");
  list.innerHTML = "";

  Object.entries(cart).forEach(([id, qty]) => {
    const p = PRODUCTS.find(x => x.id === id);
    if (!p) return;

    const img = getImageById(id);

    list.innerHTML += `
      <li class="cart-item">
        <img src="${img}" alt="${p.title}">
        <div style="flex:1">
          <div style="display:flex;justify-content:space-between;">
            <strong>${p.title}</strong>
            <button class="remove-item" data-id="${id}">✕</button>
          </div>
          <div class="qty-control">
            <button class="dec" data-id="${id}">−</button>
            <input type="number" class="qty-input" min="1" value="${qty}" data-id="${id}">
            <button class="inc" data-id="${id}">+</button>
          </div>
        </div>
      </li>
    `;
  });

  $$(".remove-item").forEach(btn => btn.onclick = () => removeFromCart(btn.dataset.id));
  $$(".inc").forEach(btn => btn.onclick = () => updateQuantity(btn.dataset.id, cart[btn.dataset.id] + 1));
  $$(".dec").forEach(btn => btn.onclick = () => updateQuantity(btn.dataset.id, cart[btn.dataset.id] - 1));
  $$(".qty-input").forEach(inp => inp.onchange = () => updateQuantity(inp.dataset.id, +inp.value));

  $("#cartCount").textContent = Object.values(cart).reduce((s, q) => s + q, 0);
}

// Busca e ordenação
function setupSearchAndSort() {
  const input = $("#searchInput");
  const sort = $("#sortSelect");

  function apply() {
    const q = input.value.toLowerCase();
    let list = PRODUCTS.filter(p =>
      p.title.toLowerCase().includes(q) ||
      p.desc.toLowerCase().includes(q)
    );

    if (sort.value === "price-asc") list.sort((a,b) => finalPrice(a) - finalPrice(b));
    if (sort.value === "price-desc") list.sort((a,b) => finalPrice(b) - finalPrice(a));
    if (sort.value === "discount-desc") list.sort((a,b) => b.discount - a.discount);

    renderProducts(list);
  }

  input.oninput = () => apply();
  sort.onchange = () => apply();

  apply();
}

// UI carrinho
function setupCartUI() {
  const sidebar = $("#cartSidebar");
  const overlay = $("#overlay");

  $("#cartToggle").onclick = () => {
    renderCart();
    sidebar.classList.add("open");
    overlay.hidden = false;
  };

  $("#cartClose").onclick = overlay.onclick = () => {
    sidebar.classList.remove("open");
    overlay.hidden = true;
  };

  $("#checkoutBtn").onclick = () => {
    alert("Compra simulada!");
    cart = {};
    saveCartToStorage();
    renderCart();
  };
}

// Boot
document.addEventListener("DOMContentLoaded", () => {
  setupSearchAndSort();
  setupCartUI();
  renderCart();
});
