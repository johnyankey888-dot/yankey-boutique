const $ = id => document.getElementById(id);
const supabaseSetup = window.YB_SUPABASE;
const client = supabaseSetup?.client;
let products = [];
let selectedPhoto = null;
let photoPreviewUrl = "";

function safe(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[character]));
}

function gh(value) {
  return "GH₵ " + Number(value).toFixed(2);
}

function setFormMessage(message, isError) {
  $("formMessage").textContent = message;
  $("formMessage").className = isError ? "error" : "success";
}

function setLoginMessage(message) {
  $("loginError").textContent = message;
}

async function showDashboard() {
  const { data: isAdmin, error } = await client.rpc("is_store_admin");
  if (error || !isAdmin) {
    const { error: signOutError } = await client.auth.signOut();
    if (signOutError) console.error("Could not sign out an unauthorized Supabase user:", signOutError);
    $("loginPanel").hidden = false;
    $("dashboard").hidden = true;
    setLoginMessage(error
      ? "Could not verify admin access. Check the Supabase setup."
      : "This account is not authorized to manage the store.");
    if (error) console.error("Could not verify Supabase admin access:", error);
    return;
  }

  $("loginPanel").hidden = true;
  $("dashboard").hidden = false;
  await loadInventory();
}

async function loadInventory() {
  try {
    const { data, error } = await client
      .from("products")
      .select("id, name, price, category, description, image_url, image_path, available, created_at")
      .order("created_at", { ascending: false });
    if (error) throw error;

    products = data;
    renderInventory();
  } catch (error) {
    products = [];
    renderInventory();
    $("inventoryList").textContent = "Could not load products from Supabase.";
    console.error("Could not load Supabase products:", error);
  }
}

function renderInventory() {
  $("productCount").textContent = products.length;
  $("availableCount").textContent = products.filter(product => product.available).length;
  const query = $("adminSearch").value.trim().toLowerCase();
  const filtered = products.filter(product =>
    (product.name + " " + product.category).toLowerCase().includes(query)
  );

  $("inventoryList").innerHTML = filtered.length
    ? filtered.map(product => `
      <div class="inventory-item">
        <img class="inventory-thumb" src="${safe(product.image_url || 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2260%22 height=%2260%22%3E%3Crect width=%22100%25%22 height=%22100%25%22 fill=%22%23edf1f6%22/%3E%3Ctext x=%2250%25%22 y=%2255%25%22 text-anchor=%22middle%22 fill=%22%23123f78%22 font-size=%2218%22%3EYB%3C/text%3E%3C/svg%3E')}" alt="">
        <div class="inventory-detail">
          <strong>${safe(product.name)}</strong>
          <small>${safe(product.category)} · ${gh(product.price)} · <span class="status ${product.available ? "" : "off"}">${product.available ? "Available" : "Sold out/hidden"}</span></small>
        </div>
        <div class="inventory-actions">
          <button class="mini" type="button" data-action="edit" data-id="${safe(product.id)}">Edit</button>
          <button class="mini delete" type="button" data-action="delete" data-id="${safe(product.id)}">Delete</button>
        </div>
      </div>`).join("")
    : '<p class="empty">No products found. Add your first product using the form.</p>';
}

function clearForm() {
  $("productForm").reset();
  $("productId").value = "";
  selectedPhoto = null;
  if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
  photoPreviewUrl = "";
  $("photoPreview").textContent = "Photo preview";
  $("formTitle").textContent = "Add a product";
  $("available").checked = true;
  setFormMessage("", false);
}

function editProduct(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;

  $("productId").value = product.id;
  $("name").value = product.name;
  $("price").value = product.price;
  $("cat").value = product.category;
  $("description").value = product.description || "";
  $("available").checked = product.available;
  selectedPhoto = null;
  if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
  photoPreviewUrl = "";
  $("photoPreview").innerHTML = product.image_url
    ? `<img src="${safe(product.image_url)}" alt="Current product photo">`
    : "Photo preview";
  $("formTitle").textContent = "Edit product";
  setFormMessage("", false);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function makeImagePath(file) {
  const extension = file.name.split(".").pop().toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 8) || "img";
  return `${crypto.randomUUID()}.${extension}`;
}

async function uploadPhoto(file) {
  const path = makeImagePath(file);
  const { error } = await client.storage
    .from("product-images")
    .upload(path, file, { cacheControl: "3600", contentType: file.type, upsert: false });
  if (error) throw error;

  const { data } = client.storage.from("product-images").getPublicUrl(path);
  return { path, url: data.publicUrl };
}

async function saveProduct(event) {
  event.preventDefault();
  setFormMessage("", false);

  const name = $("name").value.trim();
  const category = $("cat").value.trim();
  const price = Number($("price").value);
  if (!name || !category || !Number.isFinite(price) || price < 0) {
    setFormMessage("Please check the product details.", true);
    return;
  }

  const id = $("productId").value;
  const existing = products.find(product => product.id === id);
  const submitButton = $("productForm").querySelector('[type="submit"]');
  let uploadedPath = "";
  submitButton.disabled = true;

  try {
    const uploaded = selectedPhoto ? await uploadPhoto(selectedPhoto) : null;
    if (uploaded) uploadedPath = uploaded.path;

    const record = {
      name,
      price,
      category,
      description: $("description").value.trim(),
      image_url: uploaded?.url || existing?.image_url || "",
      image_path: uploaded?.path || existing?.image_path || null,
      available: $("available").checked,
      updated_at: new Date().toISOString()
    };

    const result = id
      ? await client.from("products").update(record).eq("id", id).select().single()
      : await client.from("products").insert(record).select().single();
    if (result.error) throw result.error;
    uploadedPath = "";

    let message = "Product saved.";
    let messageIsError = false;
    if (uploaded && existing?.image_path) {
      const { error } = await client.storage.from("product-images").remove([existing.image_path]);
      if (error) {
        console.error("Product saved, but the previous photo could not be removed:", error);
        message = "Product saved, but the previous photo could not be removed.";
        messageIsError = true;
      }
    }

    await loadInventory();
    clearForm();
    setFormMessage(message, messageIsError);
  } catch (error) {
    if (uploadedPath) {
      const { error: cleanupError } = await client.storage.from("product-images").remove([uploadedPath]);
      if (cleanupError) console.error("Could not clean up an unused uploaded photo:", cleanupError);
    }
    console.error("Could not save product to Supabase:", error);
    setFormMessage("Could not save the product. Check the Supabase connection and try again.", true);
  } finally {
    submitButton.disabled = false;
  }
}

async function deleteProduct(id) {
  const product = products.find(item => item.id === id);
  if (!product || !confirm("Delete this product?")) return;

  try {
    const { error } = await client.from("products").delete().eq("id", id);
    if (error) throw error;

    let message = "";
    if (product.image_path) {
      const { error: imageError } = await client.storage.from("product-images").remove([product.image_path]);
      if (imageError) {
        console.error("Product was deleted, but its photo could not be removed:", imageError);
        message = "Product deleted, but its photo could not be removed.";
      }
    }

    await loadInventory();
    if (message) setFormMessage(message, true);
  } catch (error) {
    console.error("Could not delete Supabase product:", error);
    setFormMessage("Could not delete the product. Check the Supabase connection and try again.", true);
  }
}

async function logout() {
  try {
    const { error } = await client.auth.signOut();
    if (error) throw error;
    $("dashboard").hidden = true;
    $("loginPanel").hidden = false;
    $("password").value = "";
  } catch (error) {
    console.error("Could not sign out from Supabase:", error);
    setLoginMessage("Could not sign out. Please try again.");
  }
}

$("loginForm").addEventListener("submit", async event => {
  event.preventDefault();
  if (!client) {
    setLoginMessage("Supabase is not configured. Follow the setup steps in README.txt.");
    return;
  }

  const button = $("loginForm").querySelector('[type="submit"]');
  button.disabled = true;
  setLoginMessage("");
  try {
    const { error } = await client.auth.signInWithPassword({
      email: $("email").value.trim(),
      password: $("password").value
    });
    if (error) {
      setLoginMessage("Sign-in failed. Check your email and password.");
      return;
    }

    $("password").value = "";
    await showDashboard();
  } catch (error) {
    console.error("Supabase sign-in failed:", error);
    setLoginMessage("Could not connect to Supabase. Check the project URL and try again.");
  } finally {
    button.disabled = false;
  }
});

$("productForm").addEventListener("submit", saveProduct);
$("logout").addEventListener("click", logout);
$("resetForm").addEventListener("click", clearForm);
$("adminSearch").addEventListener("input", renderInventory);
$("inventoryList").addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  if (button.dataset.action === "edit") editProduct(button.dataset.id);
  if (button.dataset.action === "delete") deleteProduct(button.dataset.id);
});

$("photo").addEventListener("change", event => {
  const file = event.target.files[0];
  if (!file) return;
  if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
    setFormMessage("Use a JPEG, PNG, WebP, or GIF image.", true);
    event.target.value = "";
    return;
  }
  if (file.size > 1500000) {
    setFormMessage("Please choose an image smaller than 1.5 MB.", true);
    event.target.value = "";
    return;
  }

  selectedPhoto = file;
  if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
  photoPreviewUrl = URL.createObjectURL(file);
  $("photoPreview").innerHTML = `<img src="${photoPreviewUrl}" alt="Photo preview">`;
  setFormMessage("", false);
});

async function initializeAdmin() {
  if (!supabaseSetup?.configured) {
    setLoginMessage("Supabase is not configured yet. Follow the setup steps in README.txt.");
    return;
  }
  if (!client) {
    setLoginMessage("The Supabase client library did not load. Check your internet connection.");
    return;
  }

  const { data, error } = await client.auth.getSession();
  if (error) {
    console.error("Could not restore Supabase session:", error);
    setLoginMessage("Could not connect to Supabase. Check the project URL and try again.");
    return;
  }
  if (data.session) await showDashboard();
}

initializeAdmin().catch(error => {
  console.error("Could not initialize the Supabase admin page:", error);
  setLoginMessage("Could not connect to Supabase. Check the project URL and try again.");
});
