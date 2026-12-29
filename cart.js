
function getCart() {
    return JSON.parse(localStorage.getItem("shopCart")) || [];
}

function saveCart(cart) {
    localStorage.setItem("shopCart", JSON.stringify(cart));
}

export function addToCart(product) {
    const cart = getCart();

    const existing = cart.find(item => item.id === product.id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }

    saveCart(cart);
}

export function removeFromCart(id) {
    const cart = getCart().filter(item => item.id !== id);
    saveCart(cart);
}

export function getCartItems() {
    return getCart();
}

export function getCartCount() {
    return getCart().reduce(
        (total, item) => total + item.quantity, 0
    );
}
