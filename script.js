
// 1. Product data
const products = [
    {
        id: 1,
        name: "Wireless Headphones",
        price: 1299,
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500"
    },
    {
        id: 2,
        name: "Smart Watch",
        price: 1999,
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500"
    },
    {
        id: 3,
        name: "Running Shoes",
        price: 1499,
        category: "Fashion",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500"
    },
    {
        id: 4,
        name: "Backpack",
        price: 899,
        category: "Accessories",
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500"
    },
    {
        id: 5,
        name: "Sunglasses",
        price: 699,
        category: "Fashion",
        image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500"
    },
    {
        id: 6,
        name: "Camera",
        price: 4999,
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500"
    },
    {
        id: 7,
        name: "Water Bottle",
        price: 399,
        category: "Lifestyle",
        image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500"
    },
    {
        id: 8,
        name: "Desk Lamp",
        price: 650,
        category: "Home",
        image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500"
    }
];

// 2. Currency formatter
const formatMoney = (amount) => {
    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR"
    });
};

// 3. Load cart from LocalStorage
let cart = {};

try {
    cart = JSON.parse(localStorage.getItem("cart") || "{}");

    if (
        !cart ||
        typeof cart !== "object" ||
        Array.isArray(cart)
    ) {
        cart = {};
    }
} catch (error) {
    cart = {};
}

// 4. Save cart
function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
    renderCart();
}

// 5. Display products dynamically
function renderProducts() {
    const productList = document.getElementById("product-list");

    productList.innerHTML = products.map(product => `
        <div class="product-card">
            <img
                src="${product.image}"
                alt="${product.name}"
                loading="lazy"
            >

            <div class="product-info">
                <span class="category">${product.category}</span>
                <h3>${product.name}</h3>
                <p class="price">${formatMoney(product.price)}</p>

                <button
                    class="add-btn"
                    data-id="${product.id}"
                >
                    Add to Cart
                </button>
            </div>
        </div>
    `).join("");
}

// 6. Add product to cart
function addToCart(id) {
    const product = products.find(item => item.id === id);

    if (!product) return;

    cart[id] = (cart[id] || 0) + 1;

    saveCart();
}

// 7. Change product quantity
function changeQuantity(id, delta) {
    if (!cart[id]) return;

    cart[id] += delta;

    if (cart[id] <= 0) {
        delete cart[id];
    }

    saveCart();
}

// 8. Remove product
function removeItem(id) {
    delete cart[id];
    saveCart();
}

// 9. Calculate totals using reduce
function calculateTotals() {
    const subtotal = Object.keys(cart).reduce((sum, id) => {
        const product = products.find(
            item => item.id === Number(id)
        );

        if (!product) return sum;

        return sum + product.price * cart[id];
    }, 0);

    const delivery = subtotal > 0 && subtotal < 500 ? 40 : 0;

    return {
        subtotal,
        delivery,
        total: subtotal + delivery
    };
}

// 10. Render shopping cart
function renderCart() {
    const cartItems = document.getElementById("cart-items");
    const cartCount = document.getElementById("cart-count");
    const checkoutBtn = document.getElementById("checkout-btn");

    const validItems = Object.keys(cart).filter(id =>
        products.some(product => product.id === Number(id)) &&
        Number.isInteger(cart[id]) &&
        cart[id] > 0
    );

    const itemCount = validItems.reduce(
        (sum, id) => sum + cart[id], 0
    );

    cartCount.textContent = itemCount;
    checkoutBtn.disabled = itemCount === 0;

    if (validItems.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <h3>Your cart is empty!</h3>
                <p>Add some products to start shopping.</p>
            </div>
        `;
    } else {
        cartItems.innerHTML = `
            <table class="cart-table">
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Price</th>
                        <th>Quantity</th>
                        <th>Total</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody>
                    ${validItems.map(id => {
                        const product = products.find(
                            item => item.id === Number(id)
                        );

                        const quantity = cart[id];

                        return `
                            <tr>
                                <td>${product.name}</td>
                                <td>${formatMoney(product.price)}</td>

                                <td>
                                    <button
                                        class="quantity-btn"
                                        data-action="decrease"
                                        data-id="${id}"
                                    >-</button>

                                    ${quantity}

                                    <button
                                        class="quantity-btn"
                                        data-action="increase"
                                        data-id="${id}"
                                    >+</button>
                                </td>

                                <td>
                                    ${formatMoney(product.price * quantity)}
                                </td>

                                <td>
                                    <button
                                        class="remove-btn"
                                        data-id="${id}"
                                    >
                                        Remove
                                    </button>
                                </td>
                            </tr>
                        `;
                    }).join("")}
                </tbody>
            </table>
        `;
    }

    const totals = calculateTotals();

    document.getElementById("subtotal").textContent =
        formatMoney(totals.subtotal);

    document.getElementById("delivery").textContent =
        formatMoney(totals.delivery);

    document.getElementById("total").textContent =
        formatMoney(totals.total);
}

// 11. Event handling for product buttons
document.getElementById("product-list").addEventListener("click", event => {
    const button = event.target.closest(".add-btn");

    if (!button) return;

    addToCart(Number(button.dataset.id));
});

// 12. Event handling for cart buttons
document.getElementById("cart-items").addEventListener("click", event => {
    const button = event.target.closest("button");

    if (!button) return;

    const id = Number(button.dataset.id);

    if (button.dataset.action === "increase") {
        changeQuantity(id, 1);
    }

    if (button.dataset.action === "decrease") {
        changeQuantity(id, -1);
    }

    if (button.classList.contains("remove-btn")) {
        removeItem(id);
    }
});

// 13. Checkout preview
const modal = document.getElementById("checkout-modal");

document.getElementById("checkout-btn").addEventListener("click", () => {
    const validItems = Object.keys(cart).filter(id =>
        products.some(product => product.id === Number(id)) &&
        Number.isInteger(cart[id]) &&
        cart[id] > 0
    );

    if (validItems.length === 0) return;

    const details = document.getElementById("order-details");

    details.innerHTML = validItems.map(id => {
        const product = products.find(
            item => item.id === Number(id)
        );

        return `
            <div class="order-line">
                <span>${product.name} × ${cart[id]}</span>
                <span>${formatMoney(product.price * cart[id])}</span>
            </div>
        `;
    }).join("");

    const totals = calculateTotals();

    details.innerHTML += `
        <div class="order-line">
            <span>Subtotal</span>
            <span>${formatMoney(totals.subtotal)}</span>
        </div>
        <div class="order-line">
            <span>Delivery</span>
            <span>${formatMoney(totals.delivery)}</span>
        </div>
    `;

    document.getElementById("modal-total").textContent =
        formatMoney(totals.total);

    modal.showModal();
});

// 14. Close checkout modal
document.getElementById("close-modal").addEventListener("click", () => {
    modal.close();
});

// 15. Finish demo
document.getElementById("confirm-btn").addEventListener("click", () => {
    alert("Thank you! This was a demo checkout. No payment was taken.");

    cart = {};
    saveCart();
    modal.close();
});

// 16. Initial rendering
renderProducts();
renderCart();
