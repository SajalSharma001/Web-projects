const products = [
    { id: 1, name: "Wireless Headphones", category: "Electronics", price: 2499, desc: "Immersive sound and all-day comfort.", emoji: "🎧", tone: "#e8e8f5" },
    { id: 2, name: "Smart Watch", category: "Electronics", price: 3299, desc: "A simple companion for your day.", emoji: "⌚", tone: "#e7eee8" },
    { id: 3, name: "Portable Speaker", category: "Electronics", price: 1799, desc: "Take your favourite sound anywhere.", emoji: "🔊", tone: "#f5e9df" },
    { id: 4, name: "Classic T-Shirt", category: "Clothing", price: 699, desc: "An easy everyday wardrobe essential.", emoji: "👕", tone: "#e9eef4" },
    { id: 5, name: "Everyday Hoodie", category: "Clothing", price: 1499, desc: "A cosy layer for relaxed days.", emoji: "🧥", tone: "#eee8e1" },
    { id: 6, name: "Canvas Sneakers", category: "Clothing", price: 1899, desc: "Comfortable style for daily outings.", emoji: "👟", tone: "#f0e9d8" },
    { id: 7, name: "Minimal Backpack", category: "Accessories", price: 1299, desc: "Room for the things you carry daily.", emoji: "🎒", tone: "#e3ece6" },
    { id: 8, name: "Sunglasses", category: "Accessories", price: 899, desc: "A clean finishing touch to your look.", emoji: "🕶️", tone: "#f3e9e1" }
];
const money = n => "₹" + n.toLocaleString("en-IN");
let activeCategory = "All";
let cart = JSON.parse(localStorage.getItem("shopease-cart") || "[]");
function saveCart() { localStorage.setItem("shopease-cart", JSON.stringify(cart)); updateCart(); }
function updateCart() {
    document.querySelectorAll("#cart-count").forEach(el => el.textContent = cart.reduce((s, i) => s + i.qty, 0));
    const list = document.getElementById("cart-items"); if (!list) return;
    if (!cart.length) list.innerHTML = '<p class="empty-state">Your cart is empty. Add something you like!</p>';
    else list.innerHTML = cart.map(item => `<div class="cart-row"><div><b>${item.name}</b><br><small>${money(item.price)} × ${item.qty}</small></div><strong>${money(item.price * item.qty)}</strong><button data-remove="${item.id}">Remove</button></div>`).join("");
    const total = cart.reduce((s, i) => s + i.price * i.qty, 0); document.getElementById("cart-total").textContent = money(total);
    list.querySelectorAll("[data-remove]").forEach(btn => btn.addEventListener("click", () => { cart = cart.filter(i => i.id !== Number(btn.dataset.remove)); saveCart(); }));
}
function productCard(p) { return `<article class="product-card"><div class="product-visual" style="--tone:${p.tone}">${p.emoji}</div><div class="product-info"><span class="product-category">${p.category}</span><h3>${p.name}</h3><p class="product-desc">${p.desc}</p><div class="product-bottom"><span class="price">${money(p.price)}</span><div class="card-actions"><button class="small-btn" data-details="${p.id}">Details</button><button class="small-btn add" data-add="${p.id}">Add +</button></div></div></div></article>`; }
function renderProducts(target, items) { const el = document.getElementById(target); if (!el) return; el.innerHTML = items.map(productCard).join(""); el.querySelectorAll("[data-add]").forEach(b => b.addEventListener("click", () => addToCart(Number(b.dataset.add)))); el.querySelectorAll("[data-details]").forEach(b => b.addEventListener("click", () => showDetails(Number(b.dataset.details)))); }
function addToCart(id) { const p = products.find(x => x.id === id); const found = cart.find(x => x.id === id); if (found) found.qty++; else cart.push({ ...p, qty: 1 }); saveCart(); const button = document.querySelector(`[data-add="${id}"]`); if (button) { const old = button.textContent; button.textContent = "Added ✓"; setTimeout(() => button.textContent = old, 900); } }
function showDetails(id) { const p = products.find(x => x.id === id); const modal = document.getElementById("product-modal"); if (!modal) return; document.getElementById("modal-content").innerHTML = `<div class="modal-product-visual" style="background:${p.tone}">${p.emoji}</div><span class="product-category">${p.category}</span><h2>${p.name}</h2><p>${p.desc}</p><h3>${money(p.price)}</h3><button class="btn" id="modal-add">Add to cart →</button>`; modal.classList.add("open"); modal.setAttribute("aria-hidden", "false"); document.getElementById("modal-add").addEventListener("click", () => { addToCart(id); modal.classList.remove("open"); }); }
function initProductsPage() {
    const grid = document.getElementById("all-products"); if (!grid) return;
    const params = new URLSearchParams(location.search); if (params.has("category")) activeCategory = params.get("category");
    function filter() { const q = document.getElementById("product-search").value.toLowerCase(); const shown = products.filter(p => (activeCategory === "All" || p.category === activeCategory) && (p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q))); renderProducts("all-products", shown); document.getElementById("empty-state").hidden = shown.length > 0; }
    document.querySelectorAll(".filter-btn").forEach(b => { b.classList.toggle("active", b.dataset.category === activeCategory); b.addEventListener("click", () => { activeCategory = b.dataset.category; document.querySelectorAll(".filter-btn").forEach(x => x.classList.toggle("active", x === b)); filter(); }); });
    document.getElementById("product-search").addEventListener("input", filter); filter();
    document.getElementById("clear-cart").addEventListener("click", () => { cart = []; saveCart(); });
    document.querySelectorAll("[data-close-modal]").forEach(x => x.addEventListener("click", () => { const m = document.getElementById("product-modal"); m.classList.remove("open"); m.setAttribute("aria-hidden", "true"); }));
}
function initContact() { const form = document.getElementById("contact-form"); if (!form) return; form.addEventListener("submit", e => { e.preventDefault(); const msg = document.getElementById("form-message"); const data = new FormData(form); const email = String(data.get("email")).trim(); if ([...data.values()].some(v => !String(v).trim())) { msg.textContent = "Please fill in all fields."; msg.className = "form-message error"; return; } if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.textContent = "Please enter a valid email address."; msg.className = "form-message error"; return; } msg.textContent = "Thanks! Your demo enquiry has been submitted."; msg.className = "form-message success"; form.reset(); }); form.addEventListener("reset", () => { const msg = document.getElementById("form-message"); msg.textContent = ""; msg.className = "form-message"; }); }
function initTheme() { const saved = localStorage.getItem("shopease-theme"); if (saved === "dark") document.body.classList.add("dark"); document.querySelectorAll(".theme-toggle").forEach(b => { b.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙"; b.addEventListener("click", () => { document.body.classList.toggle("dark"); localStorage.setItem("shopease-theme", document.body.classList.contains("dark") ? "dark" : "light"); document.querySelectorAll(".theme-toggle").forEach(x => x.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙"); }); }); }
document.addEventListener("DOMContentLoaded", () => { renderProducts("featured-products", products.slice(0, 4)); initProductsPage(); initContact(); initTheme(); updateCart(); const menu = document.querySelector(".menu-toggle"); if (menu) menu.addEventListener("click", () => document.querySelector(".nav").classList.toggle("open")); });
