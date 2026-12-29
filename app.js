
import { getProducts, getProductById } from "./api.js";

import {
    addToCart,
    removeFromCart,
    getCartItems,
    getCartCount
} from "./cart.js";

import { getRoute } from "./router.js";

const app = document.getElementById("app");

let products = [];

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function updateCartCount() {
    document.getElementById("cart-count").textContent =
        getCartCount();
}

// Home page
async function renderHome() {
    app.innerHTML = '<div class="loading">Loading products...</div>';

    try {
        products = await getProducts();

        const categories = [
            ...new Set(products.map(p => p.category))
        ];

        app.innerHTML = `
            <section class="hero">
                <h1>Welcome to ShopSmart</h1>
                <p>Discover amazing products at great prices!</p>
            </section>

            <section class="controls">
                <input
                    type="text"
                    id="search"
                    placeholder="Search products..."
                    aria-label="Search products"
                >

                <select id="category">
                    <option value="all">All Categories</option>
                    ${categories.map(category => `
                        <option value="${escapeHTML(category)}">
                            ${escapeHTML(category)}
                        </option>
                    `).join("")}
                </select>
            </section>

            <section class="products" id="productList"></section>
        `;

        renderProducts(products);

        document.getElementById("search")
            .addEventListener("input", filterProducts);

        document.getElementById("category")
            .addEventListener("change", filterProducts);

    } catch (error) {
        app.innerHTML = `
            <div class="error">
                <h2>Unable to load products</h2>
                <p>${escapeHTML(error.message)}</p>
                <button onclick="location.reload()">Try Again</button>
            </div>
        `;
    }
}

// Display products
function renderProducts(items) {
    const productList = document.getElementById("productList");

    if (!productList) return;

    if (items.length === 0) {
        productList.innerHTML =
            '<p class="empty">No products found.</p>';
        return;
    }

    productList.innerHTML = items.map(product => `
        <article class="product-card">
            <img
                src="${escapeHTML(product.image)}"
                alt="${escapeHTML(product.title)}"
                loading="lazy"
            >

            <h3>${escapeHTML(product.title)}</h3>

            <p class="price">
                $${Number(product.price).toFixed(2)}
            </p>

            <button data-action="view"
                    data-id="${product.id}">
                View Details
            </button>

            <button data-action="add"
                    data-id="${product.id}">
                Add to Cart
            </button>
        </article>
    `).join("");
}

// Search and category filtering
function filterProducts() {
    const search = document.getElementById("search")
        .value.toLowerCase();

    const category = document.getElementById("category").value;

    const filtered = products.filter(product => {
        const matchesSearch =
            product.title.toLowerCase().includes(search);

        const matchesCategory =
            category === "all" || product.category === category;

        return matchesSearch && matchesCategory;
    });

    renderProducts(filtered);
}

// Product details page
async function renderProduct(id) {
    app.innerHTML = '<div class="loading">Loading product...</div>';

    try {
        const product = await getProductById(id);

        app.innerHTML = `
            <section class="details">
                <img
                    src="${escapeHTML(product.image)}"
                    alt="${escapeHTML(product.title)}"
                >

                <div class="details-content">
                    <h2>${escapeHTML(product.title)}</h2>

                    <p>
                        Category: ${escapeHTML(product.category)}
                    </p>

                    <p>
                        ${escapeHTML(product.description)}
                    </p>

                    <h2 class="price">
                        $${Number(product.price).toFixed(2)}
                    </h2>

                    <p>
                        ⭐ ${Number(product.rating?.rate || 0)}
                    </p>

                    <button data-action="add"
                            data-id="${product.id}">
                        Add to Cart
                    </button>

                    <br><br>

                    <a href="#/">← Continue Shopping</a>
                </div>
            </section>
        `;

    } catch (error) {
        app.innerHTML = `
            <div class="error">
                <h2>Product not found</h2>
                <p>${escapeHTML(error.message)}</p>
                <a href="#/">Go Home</a>
            </div>
        `;
    }
}

// Shopping cart page
function renderCart() {
    const cart = getCartItems();

    if (cart.length === 0) {
        app.innerHTML = `
            <div class="empty">
                <h2>Your Cart is Empty 🛒</h2>
                <a href="#/">Start Shopping</a>
            </div>
        `;
        return;
    }

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    app.innerHTML = `
        <section class="cart-container">
            <h1>Shopping Cart</h1>

            ${cart.map(item => `
                <article class="cart-item">
                    <img
                        src="${escapeHTML(item.image)}"
                        alt="${escapeHTML(item.title)}"
                    >

                    <h3>${escapeHTML(item.title)}</h3>

                    <p>Quantity: ${item.quantity}</p>

                    <p>$${(item.price * item.quantity).toFixed(2)}</p>

                    <button data-action="remove"
                            data-id="${item.id}">
                        Remove
                    </button>
                </article>
            `).join("")}

            <div class="cart-total">
                Total: $${total.toFixed(2)}
            </div>

            <button id="checkoutBtn">Checkout</button>
        </section>
    `;
}

// Handle clicks using event delegation
app.addEventListener("click", async event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    if (action === "add") {
        const product = products.find(p => p.id === id)
            || await getProductById(id);

        addToCart(product);
        updateCartCount();

        button.textContent = "Added ✓";
        setTimeout(() => {
            if (button.isConnected) {
                button.textContent = "Add to Cart";
            }
        }, 1000);
    }

    if (action === "view") {
        location.hash = `#/product/${id}`;
    }

    if (action === "remove") {
        removeFromCart(id);
        updateCartCount();
        renderCart();
    }
});

// Demo checkout
app.addEventListener("click", event => {
    if (event.target.id === "checkoutBtn") {
        alert("Demo checkout! Payment gateway is not connected.");
    }
});

// Router
async function router() {
    const route = getRoute();

    updateCartCount();

    if (route.page === "home") {
        await renderHome();
    } else if (route.page === "product") {
        await renderProduct(route.id);
    } else if (route.page === "cart") {
        renderCart();
    } else {
        app.innerHTML = `
            <div class="empty">
                <h2>404 - Page Not Found</h2>
                <a href="#/">Go Home</a>
            </div>
        `;
    }
}

window.addEventListener("hashchange", router);

router();
