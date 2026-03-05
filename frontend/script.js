let selectedItem = {};
let selectedQuantity = 1;
let selectedToppingOptions = [];

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("menu-items")) loadMenu();
  if (document.getElementById("cart-items")) loadCart();
  if (document.getElementById("orderTable")) loadOrderStatus?.();
  if (document.getElementById("admin-orders")) loadAdminOrders?.();

  document.getElementById("register-form")?.addEventListener("submit", handleRegister);
  document.getElementById("login-form")?.addEventListener("submit", handleLogin);
  document.getElementById("quantityConfirmBtn")?.addEventListener("click", confirmQuantity);
  document.getElementById("confirmToppingsBtn")?.addEventListener("click", confirmToppings);

  if (document.getElementById("welcome-user")) showLoggedInUser();
  renderPayPalButton(calculateCartTotal?.() || 0);
  updateCartBadge();
});

// -------- General & Auth -----------
function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast align-items-center text-white bg-${type} border-0 show position-fixed bottom-0 end-0 m-3`;
  toast.setAttribute("role", "alert");
  toast.innerHTML = `
    <div class="d-flex">
      <div class="toast-body">${message}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
    </div>`;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

function handleRegister(e) {
  e.preventDefault();
  const data = {
    first_name: document.getElementById("firstName")?.value,
    last_name: document.getElementById("lastName")?.value,
    email: document.getElementById("register-email")?.value,
    phone: document.getElementById("phone")?.value,
    address: document.getElementById("address")?.value,
    username: document.getElementById("register-username")?.value,
    password: document.getElementById("register-password")?.value,
    role: "User"
  };

  for (let key in data) {
    if (!data[key]) return showToast("⚠️ Please fill in all fields", "danger");
  }

  fetch("http://localhost:5000/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  })
    .then(res => res.json())
    .then(result => {
      if (result.success) {
        showToast("✅ Registered successfully!");
        window.location.href = "login.html";
      } else {
        showToast("❌ " + (result.message || "Registration failed"), "danger");
      }
    })
    .catch(() => showToast("❌ Server error", "danger"));
}

function handleLogin(e) {
  e.preventDefault();
  const username = document.getElementById("login-username").value;
  const password = document.getElementById("login-password").value;

  fetch("http://localhost:5000/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        localStorage.setItem("user", JSON.stringify(data.user));
        showToast("✅ Logged in!");
        window.location.href = "index.html";
      } else {
        showToast("❌ Login failed", "danger");
      }
    });
}

function showLoggedInUser() {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) return;
  document.getElementById("welcome-user").textContent = ` ${user.username}`;
  document.getElementById("nav-user")?.classList.remove("d-none");
  document.getElementById("nav-logout")?.classList.remove("d-none");
  document.getElementById("nav-login")?.classList.add("d-none");
  document.getElementById("nav-register")?.classList.add("d-none");
  document.getElementById("nav-orders")?.classList.remove("d-none");
  if (user.role === "Admin") {
    document.getElementById("nav-admin")?.classList.remove("d-none");
  }
}

function logout() {
  localStorage.removeItem("user");
  showToast("Logged out");
  window.location.href = "login.html";
}

// -------- MENU & CART -----------
function loadMenu() {
  fetch("http://localhost:5000/menu")
    .then(res => res.json())
    .then(menu => {
      const container = document.getElementById("menu-items");
      container.innerHTML = "";
      menu.forEach(item => {
        container.innerHTML += `
          <div class="col">
            <div class="card h-100 shadow-sm">
              <img src="${item.image}" class="card-img-top" alt="${item.name}">
              <div class="card-body text-center">
                <h5 class="card-title">${item.name}</h5>
                <p class="text-muted">${item.description}</p>
                <p class="fw-bold text-success">£${item.price.toFixed(2)}</p>
                <button class="btn btn-primary" onclick="showQuantityModal(${item.id}, '${item.name}', ${item.price})">➕ Add to Cart</button>
              </div>
            </div>
          </div>`;
      });
    });
}

function showQuantityModal(id, name, price) {
  selectedItem = { id, name, price };
  selectedQuantity = 1;
  selectedToppingOptions = [];
  document.getElementById("quantityInput").value = 1;
  new bootstrap.Modal(document.getElementById("quantityModal")).show();
}

function confirmQuantity() {
  selectedQuantity = Math.max(1, parseInt(document.getElementById("quantityInput").value || "1"));
  bootstrap.Modal.getInstance(document.getElementById("quantityModal")).hide();
  fetchToppings(selectedItem.id, selectedItem.name);
}

function fetchToppings(menuId, pizzaName) {
  fetch(`http://localhost:5000/menu/${menuId}/toppings`)
    .then(res => res.json())
    .then(toppings => {
      const toppingsForm = document.getElementById("toppingsForm");
      toppingsForm.innerHTML = "";
      document.getElementById("toppingPizzaName").textContent = pizzaName;

      if (!Array.isArray(toppings) || toppings.length === 0) {
        addToCart(selectedItem.id, selectedItem.name, selectedItem.price, [], selectedQuantity);
        return;
      }

      toppings.forEach(topping => {
        toppingsForm.innerHTML += `
          <div class="form-check">
            <input class="form-check-input" type="checkbox" value="${topping.id}" data-name="${topping.name}" data-price="${topping.price}" id="topping${topping.id}">
            <label class="form-check-label" for="topping${topping.id}">
              ${topping.name} (+£${parseFloat(topping.price).toFixed(2)})
            </label>
          </div>`;
      });

      new bootstrap.Modal(document.getElementById("toppingModal")).show();
    })
    .catch(() => {
      addToCart(selectedItem.id, selectedItem.name, selectedItem.price, [], selectedQuantity);
    });
}

function confirmToppings() {
  const checkboxes = document.querySelectorAll("#toppingsForm input:checked");
  selectedToppingOptions = Array.from(checkboxes).map(cb => ({
    id: parseInt(cb.value),
    name: cb.dataset.name,
    price: parseFloat(cb.dataset.price)
  }));
  bootstrap.Modal.getInstance(document.getElementById("toppingModal")).hide();
  addToCart(selectedItem.id, selectedItem.name, selectedItem.price, selectedToppingOptions, selectedQuantity);
}

function addToCart(id, name, basePrice, toppings = [], quantity = 1) {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const toppingTotal = toppings.reduce((sum, t) => sum + t.price, 0);
  const itemTotal = basePrice + toppingTotal;
  cart.push({ id, name, basePrice, price: itemTotal, quantity, toppings });
  localStorage.setItem("cart", JSON.stringify(cart));
  showToast(`✅ ${name} added to cart`);
  updateCartBadge();
  loadCart();
}

function loadCart() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const table = document.getElementById("cart-items");
  const totalBox = document.getElementById("total-price");
  if (!table) return;
  table.innerHTML = "";
  let total = 0;

  if (cart.length === 0) {
    table.innerHTML = "<tr><td colspan='4' class='text-muted'>🛒 Your cart is empty.</td></tr>";
    totalBox.innerHTML = "";
    return;
  }

  cart.forEach((item, i) => {
    total += item.price * item.quantity;
    const toppingsHTML = item.toppings?.map(t => `<span class="badge bg-info me-1">${t.name} (+£${t.price.toFixed(2)})</span>`).join("") || "";
    table.innerHTML += `
      <tr>
        <td>${item.name}<div>${toppingsHTML}</div></td>
        <td>
          <button class="btn btn-sm btn-outline-secondary" onclick="changeQuantity(${i}, -1)">−</button>
          <span class="mx-2">${item.quantity}</span>
          <button class="btn btn-sm btn-outline-secondary" onclick="changeQuantity(${i}, 1)">+</button>
        </td>
        <td>£${(item.price * item.quantity).toFixed(2)}</td>
        <td><button class="btn btn-danger btn-sm" onclick="removeItem(${i})">❌</button></td>
      </tr>`;
  });

  totalBox.innerHTML = `Total: £${total.toFixed(2)}`;
  renderPayPalButton(total);
}

function changeQuantity(index, delta) {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  if (!cart[index]) return;
  cart[index].quantity += delta;
  if (cart[index].quantity < 1) cart[index].quantity = 1;
  localStorage.setItem("cart", JSON.stringify(cart));
  loadCart();
}

function removeItem(index) {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart.splice(index, 1);
  localStorage.setItem("cart", JSON.stringify(cart));
  loadCart();
}

function updateCartBadge() {
  const count = (JSON.parse(localStorage.getItem("cart")) || []).length;
  const badge = document.getElementById("cart-count");
  if (badge) badge.textContent = count;
}

function calculateCartTotal() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function renderPayPalButton(total) {
  const container = document.getElementById("paypal-button-container");
  if (!container) return;
  container.innerHTML = "";
  if (total <= 0) {
    container.innerHTML = "<p class='text-danger'>Add items before checkout.</p>";
    return;
  }

  paypal.Buttons({
    createOrder: (data, actions) => actions.order.create({
      purchase_units: [{ amount: { currency_code: "GBP", value: total.toFixed(2) } }]
    }),
    onApprove: (data, actions) => actions.order.capture().then(() => {
      showToast("✅ Payment successful!");
      placeOrder();
    }),
    onCancel: () => showToast("⚠️ Payment cancelled", "warning"),
    onError: err => {
      console.error("PayPal error:", err);
      showToast("❌ Payment error", "danger");
    }
  }).render("#paypal-button-container");
}

async function placeOrder() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  if (!cart.length) return showToast("Cart is empty!", "danger");

  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) return showToast("Please log in to place an order.", "danger");

  const orderItems = cart.map(item => ({
    menuId: item.id,
    quantity: item.quantity,
    options: item.toppings?.map(t => t.id) || []
  }));

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  try {
    const response = await fetch("http://localhost:5000/place-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user.id, order: orderItems, total })
    });

    if (!response.ok) throw new Error("Order failed");

    const result = await response.json();
    localStorage.removeItem("cart");
    localStorage.setItem("lastOrderId", result.orderId);
    showToast("Order placed successfully!", "success");
    window.location.href = "order-status.html";
  } catch (err) {
    console.error(err);
    showToast("❌ Failed to place order", "danger");
  }
}

// ------------ ADMIN FUNCTIONALITY (QUANTITY EDIT) --------------
window.changeOrderItemQuantity = function(orderItemId, orderId, currentQty, delta) {
  const newQty = currentQty + delta;
  if (newQty < 1) return showToast("Quantity must be at least 1", "danger");
  fetch(`http://localhost:5000/admin/order-item/${orderItemId}/quantity`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ quantity: newQty })
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        showToast("✅ Quantity updated!");
        // Refresh modal and admin table
        if (typeof showOrderToppingsModal === "function") showOrderToppingsModal(orderId);
        if (typeof loadAdminOrders === "function") loadAdminOrders();
      } else {
        showToast("❌ Failed to update quantity", "danger");
      }
    })
    .catch(() => showToast("❌ Server error", "danger"));
};
