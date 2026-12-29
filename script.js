/* North Star Bakery | Touchstone 4 client-side interactions */
const bakeryProducts = [
  { id: "artisan-bread", name: "Artisan Breads", category: "breads", description: "Small-batch loaves with crisp crusts and soft centers." },
  { id: "signature-loaf", name: "Signature Loaf", category: "breads", description: "A hearty, hand-shaped bread baked in small batches." },
  { id: "morning-pastries", name: "Morning Pastries", category: "pastries", description: "Flaky pastries, cookies, and rotating seasonal treats." },
  { id: "celebration-cakes", name: "Celebration Cakes", category: "cakes", description: "Custom cakes for birthdays and community events." }
];

const productDetails = {
  "artisan-bread": { note: "Ask about today's small-batch bread selection." },
  "signature-loaf": { note: "Ask the team about reserving a loaf for pickup." },
  "morning-pastries": { note: "Seasonal pastry availability may vary each day." },
  "celebration-cakes": { note: "Use the pre-order form to discuss size and design." }
};

const FAVORITES_KEY = "northStarBakeryFavorites";
const CUSTOMER_KEY = "northStarBakeryCustomer";

function getSavedFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

function saveFavorites(favorites) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

function renderFavoriteState() {
  const favorites = getSavedFavorites();
  document.querySelectorAll("[data-favorite]").forEach((button) => {
    const isFavorite = favorites.includes(button.dataset.favorite);
    button.setAttribute("aria-pressed", String(isFavorite));
    button.textContent = isFavorite ? "♥ Saved to favorites" : "♡ Add to favorites";
    button.classList.toggle("is-favorite", isFavorite);
  });
  const count = document.querySelector("#favorite-count");
  if (count) count.textContent = `${favorites.length} saved favorite${favorites.length === 1 ? "" : "s"}`;
}

function toggleFavorite(productId) {
  const favorites = getSavedFavorites();
  const updated = favorites.includes(productId)
    ? favorites.filter((id) => id !== productId)
    : [...favorites, productId];
  saveFavorites(updated);
  renderFavoriteState();
}

function filterProducts(category) {
  const cards = document.querySelectorAll("[data-product-card]");
  cards.forEach((card) => {
    const show = category === "all" || card.dataset.category === category;
    card.hidden = !show;
  });
  const status = document.querySelector("#filter-status");
  if (status) status.textContent = category === "all" ? "Showing all bakery favorites." : `Showing ${category} items.`;
  localStorage.setItem("northStarBakeryCategory", category);
}

function initializeProducts() {
  const filter = document.querySelector("#product-filter");
  if (!filter) return;
  document.querySelectorAll("[data-favorite]").forEach((button) => {
    button.addEventListener("click", () => toggleFavorite(button.dataset.favorite));
  });
  filter.addEventListener("change", () => filterProducts(filter.value));
  const rememberedCategory = localStorage.getItem("northStarBakeryCategory") || "all";
  filter.value = rememberedCategory;
  filterProducts(rememberedCategory);
  renderFavoriteState();
}

function showFieldError(field, message) {
  const error = document.querySelector(`#${field.id}-error`);
  field.setAttribute("aria-invalid", "true");
  if (error) error.textContent = message;
}

function clearFieldError(field) {
  const error = document.querySelector(`#${field.id}-error`);
  field.removeAttribute("aria-invalid");
  if (error) error.textContent = "";
}

function validateContactForm(form) {
  const name = form.elements.customer_name;
  const email = form.elements.customer_email;
  const date = form.elements.pickup_date;
  const details = form.elements.item_details;
  let valid = true;
  [name, email, date, details].forEach(clearFieldError);

  if (name.value.trim().length < 2) {
    showFieldError(name, "Please enter your name using at least 2 characters.");
    valid = false;
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailPattern.test(email.value.trim())) {
    showFieldError(email, "Enter a valid email address, such as name@example.com.");
    valid = false;
  }
  if (!date.value) {
    showFieldError(date, "Choose a preferred pickup date.");
    valid = false;
  } else {
    const chosen = new Date(`${date.value}T00:00:00`);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    if (chosen < today) {
      showFieldError(date, "Pickup date cannot be in the past.");
      valid = false;
    }
  }
  if (details.value.trim().length < 5) {
    showFieldError(details, "Please provide at least 5 characters about your request.");
    valid = false;
  }
  const requestType = form.querySelector('input[name="request_type"]:checked');
  const requestError = document.querySelector("#request-type-error");
  if (!requestType) {
    requestError.textContent = "Choose pre-order or general question.";
    valid = false;
  } else {
    requestError.textContent = "";
  }
  return valid;
}

function saveCustomerDetails(form) {
  const customer = {
    name: form.elements.customer_name.value.trim(),
    email: form.elements.customer_email.value.trim()
  };
  localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer));
}

function restoreCustomerDetails(form) {
  try {
    const customer = JSON.parse(localStorage.getItem(CUSTOMER_KEY));
    if (!customer) return;
    form.elements.customer_name.value = customer.name || "";
    form.elements.customer_email.value = customer.email || "";
    const notice = document.querySelector("#saved-customer-notice");
    if (notice && (customer.name || customer.email)) notice.textContent = "Welcome back. Your name and email were restored from this browser.";
  } catch (error) {
    localStorage.removeItem(CUSTOMER_KEY);
  }
}

function initializeContactForm() {
  const form = document.querySelector("#contact-form");
  if (!form) return;
  restoreCustomerDetails(form);
  ["customer_name", "customer_email"].forEach((name) => {
    form.elements[name].addEventListener("change", () => saveCustomerDetails(form));
  });
  form.addEventListener("input", (event) => {
    if (event.target.matches("input, textarea")) clearFieldError(event.target);
  });
  form.addEventListener("change", (event) => {
    if (event.target.name === "request_type") document.querySelector("#request-type-error").textContent = "";
  });
  form.addEventListener("reset", () => {
    window.setTimeout(() => {
      const notice = document.querySelector("#saved-customer-notice");
      if (notice) notice.textContent = "Your saved name and email will be restored when you return.";
      form.querySelectorAll(".field-error").forEach((item) => item.textContent = "");
      form.querySelectorAll("[aria-invalid]").forEach((item) => item.removeAttribute("aria-invalid"));
    }, 0);
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validateContactForm(form)) {
      const firstInvalid = form.querySelector('[aria-invalid="true"]') || form.querySelector("#request-type-error");
      firstInvalid.focus?.();
      return;
    }
    saveCustomerDetails(form);
    const result = document.querySelector("#form-result");
    result.textContent = "Thank you. Your request passed the form checks. This demonstration website does not send orders to the bakery, so please contact the team directly to confirm your request.";
    result.classList.add("success-message");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initializeProducts();
  initializeContactForm();
});
