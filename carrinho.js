
/* =====================================
   KAAH CAKES - CARRINHO DE COMPRAS
===================================== */

// COLOQUE AQUI O WHATSAPP DA CONFEITARIA
// Exemplo: 5579999999999
const WHATSAPP = "5579999378783";

const STORAGE_KEY = "kaah_cakes_carrinho";

let cart = [];

try {
    const savedCart = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
    );

    if (Array.isArray(savedCart)) {
        cart = savedCart.filter(item =>
            item &&
            typeof item.name === "string" &&
            Number.isFinite(item.price) &&
            Number.isInteger(item.quantity) &&
            item.price >= 0 &&
            item.quantity > 0
        );
    }
} catch (error) {
    cart = [];
}

// FORMATAÇÃO DE PREÇO
function formatPrice(value) {
    return Number(value).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// SALVAR CARRINHO
function saveCart() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(cart)
    );
}

// ABRIR SACOLA
function openCart() {
    document
        .getElementById("shopping-cart")
        .classList.add("active");

    document
        .getElementById("cart-overlay")
        .classList.add("active");

    document.body.style.overflow = "hidden";
}

// FECHAR SACOLA
function closeCart() {
    document
        .getElementById("shopping-cart")
        .classList.remove("active");

    document
        .getElementById("cart-overlay")
        .classList.remove("active");

    document.body.style.overflow = "";
}

// ADICIONAR PRODUTO
function addToCart(name, price, quantity = 1) {
    price = Number(price);
    quantity = Number(quantity);

    if (
        typeof name !== "string" ||
        !Number.isFinite(price) ||
        !Number.isInteger(quantity) ||
        price < 0 ||
        quantity < 1
    ) {
        return;
    }

    const product = cart.find(item => item.name === name);

    if (product) {
        product.quantity += quantity;
    } else {
        cart.push({
            name,
            price,
            quantity
        });
    }

    updateCart();
    openCart();
}

// AUMENTAR QUANTIDADE
function increaseQuantity(name) {
    const product = cart.find(item => item.name === name);

    if (product) {
        product.quantity++;
        updateCart();
    }
}

// DIMINUIR QUANTIDADE
function decreaseQuantity(name) {
    const product = cart.find(item => item.name === name);

    if (!product) return;

    product.quantity--;

    if (product.quantity <= 0) {
        removeFromCart(name);
        return;
    }

    updateCart();
}

// REMOVER PRODUTO
function removeFromCart(name) {
    cart = cart.filter(item => item.name !== name);
    updateCart();
}

// LIMPAR SACOLA
function clearCart() {
    if (cart.length === 0) return;

    const confirmClear = confirm(
        "Deseja realmente limpar sua sacola?"
    );

    if (confirmClear) {
        cart = [];
        updateCart();
    }
}

// ATUALIZAR INTERFACE
function updateCart() {
    const itemsContainer = document.getElementById("cart-items");
    const totalElement = document.getElementById("cart-total");
    const countElement = document.getElementById("cart-count");

    let total = 0;
    let count = 0;

    itemsContainer.innerHTML = "";

    if (cart.length === 0) {
        const empty = document.createElement("p");
        empty.className = "cart-empty";
        empty.textContent = "Sua sacola está vazia. ♡";

        itemsContainer.appendChild(empty);
    }

    cart.forEach(item => {
        const subtotal = item.price * item.quantity;

        total += subtotal;
        count += item.quantity;

        const article = document.createElement("article");
        article.className = "cart-item";

        const info = document.createElement("div");
        info.className = "cart-item-info";

        const name = document.createElement("strong");
        name.textContent = item.name;

        const price = document.createElement("p");
        price.className = "cart-item-price";
        price.textContent = formatPrice(subtotal);

        const actions = document.createElement("div");
        actions.className = "cart-item-actions";

        const minus = document.createElement("button");
        minus.className = "qty-btn";
        minus.textContent = "−";
        minus.setAttribute("aria-label", "Diminuir quantidade");
        minus.onclick = () => decreaseQuantity(item.name);

        const quantity = document.createElement("span");
        quantity.className = "qty-number";
        quantity.textContent = item.quantity;

        const plus = document.createElement("button");
        plus.className = "qty-btn";
        plus.textContent = "+";
        plus.setAttribute("aria-label", "Aumentar quantidade");
        plus.onclick = () => increaseQuantity(item.name);

        const remove = document.createElement("button");
        remove.className = "remove-item";
        remove.textContent = "Remover";
        remove.onclick = () => removeFromCart(item.name);

        actions.append(minus, quantity, plus, remove);

        info.append(name, price, actions);
        article.appendChild(info);

        itemsContainer.appendChild(article);
    });

    totalElement.textContent = formatPrice(total);
    countElement.textContent = count;

    saveCart();
}

// FINALIZAR PELO WHATSAPP
function finishOrder() {
    if (cart.length === 0) {
        alert("Sua sacola está vazia!");
        return;
    }

    if (!/^\d{12,13}$/.test(WHATSAPP)) {
        alert(
            "Configure o número de WhatsApp da Kaah Cakes no arquivo carrinho.js."
        );
        return;
    }

    let total = 0;

    let message = "*Olá! Quero fazer um pedido na Kaah Cakes! ♡*\n\n";

    message += "*MEU PEDIDO:*\n\n";

    cart.forEach((item, index) => {
        const subtotal = item.price * item.quantity;

        total += subtotal;

        message +=
            `${index + 1}. ${item.name}\n` +
            `Quantidade: ${item.quantity}\n` +
            `Valor: ${formatPrice(subtotal)}\n\n`;
    });

    message += "--------------------------\n";
    message += `*TOTAL: ${formatPrice(total)}*\n\n`;
    message += "Gostaria de confirmar meu pedido! 💗";

    const whatsappURL =
        "https://wa.me/" +
        WHATSAPP +
        "?text=" +
        encodeURIComponent(message);

    window.open(whatsappURL, "_blank");
}

// INICIALIZAR SACOLA
document.addEventListener("DOMContentLoaded", function() {
    updateCart();

    // Fechar com tecla ESC
    document.addEventListener("keydown", function(event) {
        if (event.key === "Escape") {
            closeCart();
        }
    });
});
