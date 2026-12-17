const KEY = "yb_products_v2";
const defaultProducts = [
  { id: "sample1", name: "Classic Streetwear Tee", price: 180, category: "T-shirts", description: "A clean everyday style.", image: "", available: true },
  { id: "sample2", name: "Premium Denim Jeans", price: 320, category: "Jeans", description: "A versatile denim look.", image: "", available: true },
  { id: "sample3", name: "Everyday Sneakers", price: 450, category: "Sneakers", description: "Comfort meets street style.", image: "", available: true },
  { id: "sample4", name: "Urban Shorts", price: 220, category: "Shorts", description: "Easy style for every day.", image: "", available: true }
];
const supabaseSetup = window.YB_SUPABASE;
const supabaseClient = supabaseSetup?.client;
let products = [];

function getLocalProducts() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved : defaultProducts;
  } catch {
    return defaultProducts;
  }
}

function money(value) {
  return "GH₵ " + Number(value).toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[character]));
}

function renderProducts() {
  const availableProducts = products.filter(product => product.available);
  const query = (document.getElementById("search")?.value || "").trim().toLowerCase();
  const category = document.getElementById("category")?.value || "all";
  const filtered = availableProducts.filter(product =>
    (product.name + " " + product.description + " " + product.category).toLowerCase().includes(query) &&
    (category === "all" || product.category === category)
  );
  const grid = document.getElementById("products");
  if (!grid) return;

  grid.innerHTML = filtered.map(product => `
    <article class="product-card">
      <div class="product-image">${product.image ? `<img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">` : '<span class="no-photo">YB.</span>'}</div>
      <div class="product-info">
        <small>${escapeHtml(product.category)}</small>
        <h3>${escapeHtml(product.name)}</h3>
        <p class="price">${money(product.price)}</p>
        <button class="btn blue" data-order-id="${escapeHtml(product.id)}">Order on WhatsApp</button>
      </div>
    </article>`).join("");

  grid.querySelectorAll("[data-order-id]").forEach(button => {
    button.addEventListener("click", () => orderProduct(button.dataset.orderId));
  });
  observeProductCards();
  document.getElementById("empty").hidden = filtered.length > 0;

  const select = document.getElementById("category");
  const previousCategory = select.value;
  const categories = [...new Set(availableProducts.map(product => product.category))].sort();
  select.innerHTML = '<option value="all">All categories</option>' +
    categories.map(value => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join("");
  select.value = categories.includes(previousCategory) ? previousCategory : "all";
}

async function loadProducts() {
  if (!supabaseSetup?.configured) {
    products = getLocalProducts();
    renderProducts();
    return;
  }
  if (!supabaseClient) {
    showProductLoadError("Supabase could not be initialized. Check the client library and configuration.");
    return;
  }

  try {
    const { data, error } = await supabaseClient
      .from("products")
      .select("id, name, price, category, description, image_url, available")
      .order("created_at", { ascending: false });

    if (error) throw error;
    products = data.map(product => ({
      ...product,
      image: product.image_url || ""
    }));
    renderProducts();
  } catch (error) {
    console.error("Could not load Supabase products:", error);
    showProductLoadError("Products could not be loaded. Please try again later.");
  }
}

function showProductLoadError(message) {
  const grid = document.getElementById("products");
  const empty = document.getElementById("empty");
  if (grid) grid.innerHTML = "";
  if (empty) {
    empty.textContent = message;
    empty.hidden = false;
  }
}

let revealObserver;
function observeRevealElements() {
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll(".reveal,.product-card").forEach(element => element.classList.add("is-visible"));
    return;
  }
  revealObserver = revealObserver || new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: .12, rootMargin: "0px 0px -40px" });
  document.querySelectorAll(".reveal,.product-card").forEach(element => revealObserver.observe(element));
}

function observeProductCards() {
  document.querySelectorAll(".product-card").forEach((card, index) => {
    card.style.transitionDelay = `${Math.min(index % 4, 3) * 90}ms`;
  });
  observeRevealElements();
}

function setupCinematicMotion() {
  document.querySelectorAll(".section-heading,.about,.contact,footer").forEach(element => element.classList.add("reveal"));
  const topbar = document.querySelector(".topbar");
  window.addEventListener("scroll", () => topbar?.classList.toggle("is-scrolled", window.scrollY > 20), { passive: true });
  observeRevealElements();
}

function orderProduct(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;
  const message = encodeURIComponent(`Hello Yankey Boutique, I'm interested in:\n${product.name}\nPrice: ${money(product.price)}\nPlease let me know if it is available.`);
  const firstLine = confirm("Choose OK for WhatsApp line 1 (024 331 9797), or Cancel for line 2 (020 459 8383).");
  window.open(`https://wa.me/${firstLine ? "233243319797" : "233204598383"}?text=${message}`, "_blank", "noopener");
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("year").textContent = new Date().getFullYear();
  setupCinematicMotion();
  document.getElementById("search").addEventListener("input", renderProducts);
  document.getElementById("category").addEventListener("change", renderProducts);
  window.addEventListener("storage", () => {
    if (!supabaseSetup?.configured) {
      products = getLocalProducts();
      renderProducts();
    }
  });
  loadProducts();
});
