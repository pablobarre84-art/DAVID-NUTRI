// ===== ESTADO =====
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let users = JSON.parse(localStorage.getItem('users')) || [];

// ===== CARRITO (solo planes de dieta) =====
function addToCart(item) {
    const existing = cart.find(i => i.id === item.id);
    if (existing) {
        existing.qty++;
    } else {
        cart.push({ ...item, qty: 1 });
    }
    saveCart();
    renderCart();
}

function removeFromCart(id) {
    cart = cart.filter(i => i.id !== id);
    saveCart();
    renderCart();
}

function clearCart() {
    cart = [];
    saveCart();
    renderCart();
}

function updateQty(id, delta) {
    const item = cart.find(i => i.id === id);
    if (item) {
        item.qty += delta;
        if (item.qty <= 0) { removeFromCart(id); return; }
    }
    saveCart();
    renderCart();
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function renderCart() {
    const container = document.getElementById('cartItems');
    const totalEl = document.getElementById('cartTotal');

    if (cart.length === 0) {
        container.innerHTML = '<p class="cart-empty">Tu carrito está vacío</p>';
        totalEl.textContent = '0.00€';
        return;
    }

    let total = 0;
    container.innerHTML = cart.map(item => {
        total += item.price * item.qty;
        return `
            <div class="cart-item">
                <div class="cart-item-info">
                    <p class="cart-item-name">${item.name}</p>
                    <p class="cart-item-price">${item.price.toFixed(2)}€/mes</p>
                </div>
                <div class="cart-item-controls">
                    <button class="cart-qty-btn" onclick="updateQty('${item.id}', -1)">−</button>
                    <span class="cart-item-qty">${item.qty}</span>
                    <button class="cart-qty-btn" onclick="updateQty('${item.id}', 1)">+</button>
                    <button class="cart-item-remove" onclick="removeFromCart('${item.id}')" title="Eliminar">×</button>
                </div>
            </div>
        `;
    }).join('');

    totalEl.textContent = total.toFixed(2) + '€';
}

// ===== CHECKOUT =====
function proceedToCheckout() {
    if (cart.length === 0) {
        alert('Tu carrito está vacío');
        return;
    }
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const modal = document.getElementById('paymentModal');
    const amountEl = document.getElementById('paymentAmount');
    const conceptEl = document.getElementById('paymentConcept');

    amountEl.textContent = total.toFixed(2) + '€';
    conceptEl.textContent = `Plan dieta ${new Date().toLocaleDateString('es-ES')}`;
    modal.classList.remove('hidden');
}

document.getElementById('modalClose').addEventListener('click', () => {
    document.getElementById('paymentModal').classList.add('hidden');
});

document.getElementById('paymentForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = document.getElementById('paymentMsg');
    msg.textContent = '¡Pago registrado! Te enviaremos la confirmación por email.';
    msg.className = 'form-msg success';
    clearCart();
    setTimeout(() => {
        document.getElementById('paymentModal').classList.add('hidden');
        e.target.reset();
    }, 2000);
});

// ===== AUTH =====
document.getElementById('tabLogin').addEventListener('click', () => {
    document.getElementById('loginForm').classList.remove('hidden');
    document.getElementById('registerForm').classList.add('hidden');
    document.getElementById('tabLogin').classList.add('active');
    document.getElementById('tabRegister').classList.remove('active');
});

document.getElementById('tabRegister').addEventListener('click', () => {
    document.getElementById('registerForm').classList.remove('hidden');
    document.getElementById('loginForm').classList.add('hidden');
    document.getElementById('tabRegister').classList.add('active');
    document.getElementById('tabLogin').classList.remove('active');
});

document.getElementById('registerForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const phone = document.getElementById('regPhone').value;
    const msg = document.getElementById('regMsg');

    if (users.find(u => u.email === email)) {
        msg.textContent = 'Ya existe una cuenta con ese email';
        msg.className = 'auth-msg error';
        return;
    }

    users.push({ name, email, password, phone });
    localStorage.setItem('users', JSON.stringify(users));
    msg.textContent = 'Cuenta creada. Ya puedes iniciar sesión.';
    msg.className = 'auth-msg success';
    e.target.reset();
});

document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const msg = document.getElementById('loginMsg');
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
        msg.textContent = 'Email o contraseña incorrectos';
        msg.className = 'auth-msg error';
        return;
    }

    currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(user));
    showUserPanel();
});

document.getElementById('logoutBtn').addEventListener('click', () => {
    currentUser = null;
    localStorage.removeItem('currentUser');
    document.getElementById('userPanel').classList.add('hidden');
    document.getElementById('loginForm').classList.remove('hidden');
    document.getElementById('registerForm').classList.add('hidden');
});

function showUserPanel() {
    document.getElementById('loginForm').classList.add('hidden');
    document.getElementById('registerForm').classList.add('hidden');
    document.getElementById('userPanel').classList.remove('hidden');
    document.getElementById('userName').textContent = currentUser.name;
}

// ===== HAMBURGUESA =====
document.getElementById('hamburgerBtn').addEventListener('click', () => {
    document.getElementById('hamburgerBtn').classList.toggle('active');
    document.getElementById('mobileNav').classList.toggle('active');
});

document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        document.getElementById('hamburgerBtn').classList.remove('active');
        document.getElementById('mobileNav').classList.remove('active');
    });
});

// ===== BUSCADOR =====
const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');
const searchBtn = document.getElementById('searchBtn');

function performSearch() {
    const query = searchInput.value.toLowerCase().trim();
    if (!query) { searchResults.classList.add('hidden'); return; }

    const productCards = document.querySelectorAll('.product-card');
    const foundProducts = [];
    productCards.forEach(card => {
        const text = (card.dataset.search + ' ' + card.textContent).toLowerCase();
        if (text.includes(query)) foundProducts.push(card);
    });

    const dietCards = document.querySelectorAll('.diet-card');
    const foundDiets = [];
    dietCards.forEach(card => {
        const text = (card.dataset.search + ' ' + card.textContent).toLowerCase();
        if (text.includes(query)) foundDiets.push(card);
    });

    const sections = [
        { id: 'sobre-mi', label: 'Sobre mí', keywords: 'sobre mí bio biografía david' },
        { id: 'productos', label: 'Productos', keywords: 'productos tienda comprar fuxion' },
        { id: 'dietas', label: 'Dietas', keywords: 'dietas planes nutrición' },
        { id: 'inscripcion', label: 'Inscripción', keywords: 'inscripción formulario registro' },
        { id: 'contacto', label: 'Contacto', keywords: 'contacto email teléfono' },
    ];

    const foundSections = sections.filter(s =>
        s.label.toLowerCase().includes(query) || s.keywords.includes(query)
    );

    let html = '';

    if (foundProducts.length > 0) {
        html += '<p class="search-group-label">Productos:</p>';
        foundProducts.forEach(card => {
            const name = card.querySelector('.product-name').textContent;
            const price = card.querySelector('.product-price').textContent;
            html += `<div class="search-result-item" onclick="window.open('${card.href}','_blank')">${name} - ${price}</div>`;
        });
    }

    if (foundDiets.length > 0) {
        html += '<p class="search-group-label">Dietas:</p>';
        foundDiets.forEach(card => {
            const title = card.querySelector('h3').textContent;
            html += `<div class="search-result-item" onclick="document.getElementById('dietas').scrollIntoView({behavior:'smooth'})">${title}</div>`;
        });
    }

    if (foundSections.length > 0) {
        html += '<p class="search-group-label">Secciones:</p>';
        foundSections.forEach(s => {
            html += `<div class="search-result-item" onclick="document.getElementById('${s.id}').scrollIntoView({behavior:'smooth'})">${s.label}</div>`;
        });
    }

    if (!html) html = '<div class="search-result-item">No se encontraron resultados</div>';

    searchResults.innerHTML = html;
    searchResults.classList.remove('hidden');
}

searchInput.addEventListener('input', performSearch);
searchBtn.addEventListener('click', performSearch);

document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-container')) {
        searchResults.classList.add('hidden');
    }
});

// ===== FORMULARIO DE DIETA =====
document.getElementById('dietForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = document.getElementById('dietFormMsg');
    const inscripcion = {
        name: document.getElementById('dietName').value,
        email: document.getElementById('dietEmail').value,
        phone: document.getElementById('dietPhone').value,
        plan: document.getElementById('dietPlan').value,
        weight: document.getElementById('dietWeight').value,
        height: document.getElementById('dietHeight').value,
        age: document.getElementById('dietAge').value,
        goal: document.getElementById('dietGoal').value,
        date: new Date().toISOString()
    };
    const inscripciones = JSON.parse(localStorage.getItem('inscripciones')) || [];
    inscripciones.push(inscripcion);
    localStorage.setItem('inscripciones', JSON.stringify(inscripciones));
    msg.textContent = '¡Inscripción enviada! Te contactaremos en 24-48h.';
    msg.className = 'form-msg success';
    e.target.reset();
});

// ===== FORMULARIO DE CONTACTO =====
document.getElementById('contactForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = document.getElementById('contactMsg');
    msg.textContent = 'Mensaje enviado. Te responderemos pronto.';
    msg.className = 'form-msg success';
    e.target.reset();
});

// ===== INIT (el script está al final del <body>, el DOM ya está listo) =====
renderCart();
if (currentUser) showUserPanel();   