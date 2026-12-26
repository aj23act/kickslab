// ===== Cart Drawer & State =====
const cartBtn = document.getElementById("cart-btn");
const cartClose = document.getElementById("cart-close");
const cartOverlay = document.getElementById("cart-overlay");
const cartDrawer = document.getElementById("cart-drawer");
const cartItemsEl = document.getElementById("cart-items");
const cartCountEl = document.getElementById("cart-count");
const cartTotalEl = document.getElementById("cart-total");

let cart = JSON.parse(localStorage.getItem("kickslab_cart")) || [];

function saveCart() {
  localStorage.setItem("kickslab_cart", JSON.stringify(cart));
}

function openCart() {
  cartDrawer.classList.add("open");
  cartOverlay.classList.add("open");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("open");
}

function addToCart(title, price, img) {
  const existing = cart.find((item) => item.title === title);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ title, price, img, qty: 1 });
  }
  saveCart();
  renderCart();
  openCart();
}

function renderCart() {
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartCountEl.textContent = totalCount;
  cartTotalEl.textContent = `$${totalPrice}`;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `<p class="cart-empty">Your cart is empty.</p>`;
    return;
  }

  cartItemsEl.innerHTML = cart
    .map(
      (item, index) => `
      <div class="cart-item">
        <img src="${item.img}" alt="${item.title}" />
        <div class="cart-item-info">
          <div class="cart-item-title">${item.title}</div>
          <div class="cart-item-price">$${item.price}</div>
          <div class="cart-qty">
            <button class="qty-btn" data-action="dec" data-index="${index}">-</button>
            <span>${item.qty}</span>
            <button class="qty-btn" data-action="inc" data-index="${index}">+</button>
          </div>
        </div>
        <button class="remove-btn" data-action="remove" data-index="${index}">Remove</button>
      </div>
    `
    )
    .join("");
}

document.querySelectorAll(".add-to-cart").forEach((btn) => {
  btn.addEventListener("click", () => {
    const card = btn.closest(".product-card");
    const title = card.querySelector(".product-title").textContent.trim();
    const priceText = (
      card.querySelector(".price-sale") || card.querySelector(".price-current")
    ).textContent;
    const price = Number(priceText.replace("$", "").trim());
    const img = card.querySelector(".product-img").getAttribute("src");

    addToCart(title, price, img);
  });
});

cartItemsEl.addEventListener("click", (e) => {
  const { action, index } = e.target.dataset;
  if (!action) return;

  const idx = Number(index);
  if (action === "inc") cart[idx].qty += 1;
  if (action === "dec") {
    cart[idx].qty -= 1;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
  }
  if (action === "remove") cart.splice(idx, 1);

  saveCart();
  renderCart();
});

cartBtn.addEventListener("click", openCart);
cartClose.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

renderCart();

// ===== Wishlist Toggle =====
document.querySelectorAll(".wishlist-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    btn.classList.toggle("active");
  });
});

// ===== Category Filter =====
const filterBtns = document.querySelectorAll(".filter-btn");
const productCards = document.querySelectorAll(".products .product-card");

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const filter = btn.dataset.filter;

    productCards.forEach((card) => {
      const categories = (card.dataset.category || "").split(" ");
      if (filter === "all" || categories.includes(filter)) {
        card.classList.remove("hidden");
      } else {
        card.classList.add("hidden");
      }
    });
  });
});

// ===== Product Modal with Size Picker =====
const modalOverlay = document.getElementById("modal-overlay");
const productModal = document.getElementById("product-modal");
const modalClose = document.getElementById("modal-close");
const modalImg = document.getElementById("modal-img");
const modalTitle = document.getElementById("modal-title");
const modalPrice = document.getElementById("modal-price");
const modalAddBtn = document.getElementById("modal-add-btn");
const sizeBtns = document.querySelectorAll(".size-btn");

let currentProduct = null;
let selectedSize = "41";

function openModal(card) {
  const title = card.querySelector(".product-title").textContent.trim();
  const priceText = (
    card.querySelector(".price-sale") || card.querySelector(".price-current")
  ).textContent;
  const price = Number(priceText.replace("$", "").trim());
  const img = card.querySelector(".product-img").getAttribute("src");

  currentProduct = { title, price, img };

  modalImg.src = img;
  modalImg.alt = title;
  modalTitle.textContent = title;
  modalPrice.textContent = `$${price}`;

  modalOverlay.classList.add("open");
  productModal.classList.add("open");
}

function closeModal() {
  modalOverlay.classList.remove("open");
  productModal.classList.remove("open");
}

document.querySelectorAll(".product-img, .product-title").forEach((el) => {
  el.addEventListener("click", () => {
    openModal(el.closest(".product-card"));
  });
});

sizeBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    sizeBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    selectedSize = btn.dataset.size;
  });
});

modalAddBtn.addEventListener("click", () => {
  if (!currentProduct) return;
  addToCart(
    `${currentProduct.title} (EU ${selectedSize})`,
    currentProduct.price,
    currentProduct.img
  );
  closeModal();
});

modalClose.addEventListener("click", closeModal);
modalOverlay.addEventListener("click", closeModal);