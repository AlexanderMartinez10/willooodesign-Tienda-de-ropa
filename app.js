// app.js

// Valores por defecto
const defaultProducts = [
    { id: '1', name: 'Hoodie Oversize "28:8"', price: 28800, category: 'Buzos', image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=600', isNew: true, stock: 10 },
    { id: '2', name: 'Jogger Cargo Black', price: 19900, category: 'Pantalones', image: 'https://images.unsplash.com/photo-1517409082987-9b8b093f1ab9?q=80&w=600', isNew: false, stock: 5 },
    { id: '3', name: 'Tee Graphic "Flow"', price: 12500, category: 'Remeras', image: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=600', isNew: false, stock: 0 }, // Ejemplo sin stock
    { id: '4', name: 'Cap Trucker Limited', price: 9900, category: 'Accesorios', image: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?q=80&w=600', isNew: true, oldPrice: 12000, stock: 10 },
    { id: '5', name: 'Jacket Puffer Tech', price: 42000, category: 'Buzos', image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=600', isNew: false, stock: 2 },
    { id: '6', name: 'Remera Basic Heavy', price: 10500, category: 'Remeras', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=600', isNew: false, stock: 10 },
    { id: '7', name: 'Pantalón Parachute', price: 22000, category: 'Pantalones', image: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=600', isNew: true, stock: 10 },
    { id: '8', name: 'Beanie "Void"', price: 6500, category: 'Accesorios', image: 'https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?q=80&w=600', isNew: false, stock: 10 }
];

// Migración para objetos viejos sin stock guardados antes
let productsDB = JSON.parse(localStorage.getItem('willooodesign_db')) || defaultProducts;
productsDB = productsDB.map(p => ({...p, stock: p.stock !== undefined ? p.stock : 10}));

// Guardar en local
function saveToDB() {
    localStorage.setItem('willooodesign_db', JSON.stringify(productsDB));
}

let cart = JSON.parse(localStorage.getItem('willooodesign_cart')) || [];

function saveCartToDB() {
    localStorage.setItem('willooodesign_cart', JSON.stringify(cart));
}

// Theme Management
function setupTheme() {
    const themeBtn = document.getElementById('theme-toggle');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    // Default to dark mode given the aesthetic
    let savedTheme = localStorage.getItem('theme') || 'dark';
    
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme, themeBtn);

    themeBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme, themeBtn);
    });
}

function updateThemeIcon(theme, btn) {
    if(theme === 'dark') {
        btn.innerHTML = '<i class="fa-solid fa-sun hover:text-brand-lime transition-colors"></i>';
    } else {
        btn.innerHTML = '<i class="fa-solid fa-moon hover:text-brand-magenta transition-colors"></i>';
    }
}

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    setupTheme();
    renderCategories();
    renderProducts(productsDB);
    updateCartUI(); // Cargar carrito en UI desde localDB al abrir página
    setupScrollEffects();
    setupSearch();
    simulateStock();
    setupAdminTrigger();
});

function formatMoney(amount) {
    return '$' + amount.toLocaleString('es-AR');
}

// Renderizar grilla
function renderProducts(products) {
    const grid = document.getElementById('product-grid');
    grid.innerHTML = '';
    
    if(products.length === 0) {
        grid.innerHTML = '<p class="col-span-full text-center text-brand-textMuted py-10">No se encontraron productos.</p>';
        return;
    }

    productsDB.forEach(prod => {
        const outOfStock = prod.stock <= 0;
        const badge = outOfStock ? `<div class="absolute inset-0 bg-black/50 z-20 flex items-center justify-center backdrop-blur-sm"><span class="bg-brand-magenta text-white font-black px-4 py-2 text-xl transform -rotate-12 uppercase tracking-widest border-2 border-white">Agotado</span></div>` : 
                      (prod.isNew ? `<span class="absolute top-3 left-3 bg-brand-lime text-black text-[10px] font-bold px-2 py-1 z-10 uppercase tracking-widest shadow-md">Nuevo</span>` : '');
        const oldPrice = prod.oldPrice ? `<span class="text-brand-textMuted line-through text-sm">${formatMoney(prod.oldPrice)}</span>` : '';
        
        const card = `
            <div class="product-card group relative bg-brand-base flex flex-col ${outOfStock ? '' : 'cursor-pointer'}" ${outOfStock ? '' : `onclick="openModal('${prod.id}')"`}>
                <div class="relative overflow-hidden aspect-[4/5] bg-brand-surfaceHover">
                    ${badge}
                    <div class="img-container w-full h-full ${outOfStock ? 'grayscale opacity-50' : ''}">
                        <img src="${prod.image}" class="w-full h-full object-cover mix-blend-luminosity hover:mix-blend-normal transition-all duration-500" alt="${prod.name.replace(/"/g, '&quot;')}" loading="lazy">
                    </div>
                    ${!outOfStock ? `
                    <button onclick="event.stopPropagation(); addToCartFast('${prod.id}')" class="add-btn absolute bottom-0 left-0 w-full bg-brand-inverted text-brand-inverted-text font-bold uppercase text-xs tracking-wider py-3 hover:bg-brand-lime transition-colors z-30">
                        Agregar Rápido
                    </button>
                    ` : ''}
                </div>
                <div class="pt-4 pb-2 px-1">
                    <p class="text-xs text-brand-textMuted uppercase tracking-widest mb-1">${prod.category}</p>
                    <h3 class="font-display font-medium text-lg leading-tight mb-1 truncate ${outOfStock ? 'text-brand-textMuted' : 'group-hover:text-brand-lime text-brand-text'} transition-colors">${prod.name}</h3>
                    <div class="flex items-center gap-2">
                        <span class="font-bold ${outOfStock ? 'text-brand-textMuted' : 'text-brand-text'}">${formatMoney(prod.price)}</span>
                        ${oldPrice}
                    </div>
                </div>
            </div>
        `;
        grid.innerHTML += card;
    });
}

// Buscador y Filtros
function setupSearch() {
    document.getElementById('searchInput').addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = productsDB.filter(p => p.name.toLowerCase().includes(term) || p.category.toLowerCase().includes(term));
        renderProducts(filtered);
        
        // Reset category buttons visual state to "Ver Todo"
        const buttons = document.querySelectorAll('.filter-btn');
        if(buttons.length > 0) {
            buttons.forEach(btn => btn.className = "filter-btn text-brand-textMuted hover:text-brand-text text-sm whitespace-nowrap transition-colors");
            buttons[0].className = "filter-btn text-brand-lime font-bold text-sm whitespace-nowrap";
        }
    });
}

function renderCategories() {
    const cats = [...new Set(productsDB.map(p => p.category))].filter(Boolean);
    
    // Update Datalist (Admin)
    const datalist = document.getElementById('category-list');
    if(datalist) {
        datalist.innerHTML = cats.map(c => `<option value="${c}"></option>`).join('');
    }

    // Update Filter Toolbar (Frontend)
    const toolbar = document.getElementById('category-filters');
    if(toolbar) {
        let html = `<button onclick="filterByCategory('all', this)" class="filter-btn text-brand-lime font-bold text-sm whitespace-nowrap">Ver Todo</button>`;
        cats.forEach(c => {
            html += `<button onclick="filterByCategory('${c.replace(/'/g, "\\'")}', this)" class="filter-btn text-brand-textMuted hover:text-brand-text text-sm whitespace-nowrap transition-colors">${c}</button>`;
        });
        toolbar.innerHTML = html;
    }
}

window.filterByCategory = function(category, btnElem) {
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => {
        btn.className = "filter-btn text-brand-textMuted hover:text-brand-text text-sm whitespace-nowrap transition-colors";
    });
    btnElem.className = "filter-btn text-brand-lime font-bold text-sm whitespace-nowrap";
    
    // Clear search input
    const searchInput = document.getElementById('searchInput');
    if(searchInput) searchInput.value = '';
    
    if(category === 'all') {
        renderProducts(productsDB);
    } else {
        const filtered = productsDB.filter(p => p.category === category);
        renderProducts(filtered);
    }
}

// Modal Variables
let currentModalSize = 'S'; // Default selection

window.selectModalSize = function(size, btnElem) {
    currentModalSize = size;
    const container = document.getElementById('modal-sizes-container');
    if(!container) return;
    
    // Reset all buttons
    const buttons = container.querySelectorAll('button');
    buttons.forEach(btn => {
        btn.className = "size-btn w-10 h-10 border border-brand-border hover:border-brand-lime flex items-center justify-center font-bold text-sm transition-colors text-brand-text";
    });
    
    // Highlight selected
    if(btnElem) {
        btnElem.className = "size-btn w-10 h-10 border border-brand-lime bg-brand-lime/10 flex items-center justify-center font-bold text-sm transition-colors text-brand-lime";
    }
}

// Modal
function openModal(id) {
    const prod = productsDB.find(p => p.id === id);
    if(!prod || prod.stock <= 0) return;

    document.getElementById('modal-img').src = prod.image;
    document.getElementById('modal-title').textContent = prod.name;
    document.getElementById('modal-price').textContent = formatMoney(prod.price);
    document.getElementById('modal-desc').textContent = `Confeccionado con materiales premium, ideal para el día a día. Estilo streetwear garantizado. Categoría: ${prod.category}. Stock: ${prod.stock} un.`;
    
    const badge = document.getElementById('modal-badge');
    if(prod.isNew) {
        badge.classList.remove('hidden');
    } else {
        badge.classList.add('hidden');
    }

    // Reset size to S visually
    const defaultBtn = document.querySelector('#modal-sizes-container button:first-child');
    selectModalSize('S', defaultBtn);

    const addBtn = document.getElementById('modal-add-btn');
    addBtn.onclick = () => {
        addToCart({id: prod.id, name: prod.name, price: prod.price, image: prod.image, size: currentModalSize});
        closeModal();
    };

    const modal = document.getElementById('product-modal');
    modal.style.display = 'flex';
    void modal.offsetWidth;
    modal.classList.remove('opacity-0');
    modal.classList.add('opacity-100');
}

function closeModal() {
    const modal = document.getElementById('product-modal');
    modal.classList.remove('opacity-100');
    modal.classList.add('opacity-0');
    setTimeout(() => {
        modal.style.display = 'hidden';
        modal.style.display = 'none';
    }, 300);
}

// Carrito
window.toggleCart = function() {
    const sidebar = document.getElementById('cart-sidebar');
    const overlay = document.getElementById('cart-overlay');
    
    if(sidebar.classList.contains('translate-x-full')) {
        sidebar.classList.remove('translate-x-full');
        overlay.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    } else {
        sidebar.classList.add('translate-x-full');
        overlay.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }
}

window.addToCartFast = function(id) {
    const prod = productsDB.find(p => String(p.id) === String(id));
    if(prod) {
        addToCart({id: prod.id, name: prod.name, price: Number(prod.price) || 0, image: prod.image, size: 'M'});
    }
}

window.addToCart = function(product) {
    const dbProd = productsDB.find(p => String(p.id) === String(product.id));
    const existing = cart.find(item => String(item.id) === String(product.id) && String(item.size) === String(product.size));
    
    // Contar cuántos de este producto ya hay en TODA la orden
    const currentTotalInCart = cart.filter(item => String(item.id) === String(product.id)).reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
    const maxStock = dbProd && dbProd.stock !== undefined ? Number(dbProd.stock) : 10;
    
    if (dbProd && currentTotalInCart >= maxStock) {
        showToast("No hay más stock disponible de esta prenda");
        return;
    }

    if(existing) {
        existing.quantity = (Number(existing.quantity) || 0) + 1;
    } else {
        cart.push({...product, quantity: 1, price: Number(product.price) || 0});
    }
    saveCartToDB();
    updateCartUI();
    showToast(`Se agregó el producto al carrito`);
}

window.removeFromCart = function(id, size) {
    cart = cart.filter(item => !(String(item.id) === String(id) && String(item.size) === String(size)));
    saveCartToDB();
    updateCartUI();
}

window.changeQuantity = function(id, size, delta) {
    const item = cart.find(i => String(i.id) === String(id) && String(i.size) === String(size));
    if(item) {
        if(delta > 0) {
            const dbProd = productsDB.find(p => String(p.id) === String(id));
            const currentTotalInCart = cart.filter(i => String(i.id) === String(id)).reduce((sum, i) => sum + (Number(i.quantity) || 0), 0);
            const maxStock = dbProd && dbProd.stock !== undefined ? Number(dbProd.stock) : 10;
            if(dbProd && currentTotalInCart >= maxStock) {
                showToast("No hay más stock disponible de esta prenda");
                return;
            }
        }
        
        item.quantity = (Number(item.quantity) || 0) + delta;
        if(item.quantity <= 0) {
            removeFromCart(id, size);
        } else {
            saveCartToDB();
            updateCartUI();
        }
    }
}

function updateCartUI() {
    const container = document.getElementById('cart-items');
    const countStr = document.getElementById('cart-count');
    const subtotalEl = document.getElementById('cart-subtotal');
    const totalEl = document.getElementById('cart-total');

    let totalItems = 0;
    let totalPrice = 0;

    container.innerHTML = '';

    if(!cart || !Array.isArray(cart)) cart = [];

    if(cart.length === 0) {
        const emptyMsg = document.createElement('p');
        emptyMsg.id = 'empty-cart-msg';
        emptyMsg.className = 'text-center text-brand-textMuted py-10';
        emptyMsg.textContent = 'El carrito está vacío';
        container.appendChild(emptyMsg);
    } else {
        
        cart.forEach(item => {
            const qty = Number(item.quantity) || 1;
            const price = Number(item.price) || 0;
            totalItems += qty;
            totalPrice += price * qty;

            const el = document.createElement('div');
            el.className = 'flex gap-4 bg-brand-surface p-3 border border-brand-border';
            el.innerHTML = `
                <img src="${item.image}" class="w-20 h-24 object-cover" alt="Prenda">
                <div class="flex-1 flex flex-col justify-between">
                    <div>
                        <div class="flex justify-between items-start">
                            <h4 class="font-display font-bold text-sm leading-tight pr-4 text-brand-text truncate">${item.name}</h4>
                            <button onclick="removeFromCart('${item.id}', '${item.size}')" class="text-brand-textMuted hover:text-brand-magenta flex-shrink-0"><i class="fa-solid fa-trash"></i></button>
                        </div>
                        <p class="text-xs text-brand-lime mt-1">Talle: ${item.size}</p>
                    </div>
                    <div class="flex justify-between items-end mt-2">
                        <div class="flex items-center border border-brand-border">
                            <button onclick="changeQuantity('${item.id}', '${item.size}', -1)" class="px-2 py-1 text-brand-textMuted hover:text-brand-text transition-colors">-</button>
                            <span class="px-2 text-sm font-bold text-brand-text">${qty}</span>
                            <button onclick="changeQuantity('${item.id}', '${item.size}', 1)" class="px-2 py-1 text-brand-textMuted hover:text-brand-text transition-colors">+</button>
                        </div>
                        <span class="font-bold text-sm text-brand-text">${formatMoney(price * qty)}</span>
                    </div>
                </div>
            `;
            container.appendChild(el);
        });
    }

    countStr.textContent = totalItems;
    subtotalEl.textContent = formatMoney(totalPrice);
    totalEl.textContent = formatMoney(totalPrice);
}

window.checkoutWhatsApp = function() {
    if(cart.length === 0) {
        showToast("El carrito está vacío");
        return;
    }
    
    let text = "Hola! Quiero realizar la siguiente compra:\n\n";
    let total = 0;
    
    // Disminuir Stock Localmente
    cart.forEach(item => {
        text += `- ${item.name} (Talle ${item.size}) x${item.quantity} - $${(item.price * item.quantity).toLocaleString('es-AR')}\n`;
        total += item.price * item.quantity;
        
        // Find and decrement local stock
        const dbProd = productsDB.find(p => p.id === item.id);
        if(dbProd) {
            dbProd.stock = Math.max(0, dbProd.stock - item.quantity);
        }
    });
    
    // Guardar cambios y actualizar frontend
    saveToDB();
    renderProducts(productsDB);
    if(document.getElementById('admin-dashboard') && !document.getElementById('admin-dashboard').classList.contains('hidden')) {
        renderAdminTable();
    }
    
    // Generar link WhatsApp (Reemplazar espacios a URL friendly)
    text += `\n*TOTAL: $${total.toLocaleString('es-AR')}*`;
    const wappUrl = `https://wa.me/5491112345678?text=${encodeURIComponent(text)}`;
    window.location.href = wappUrl; // Redirigir en misma pestaña evita el bloqueo de Popup
    
    // Vaciar Carrito
    cart = [];
    saveCartToDB();
    updateCartUI();
    toggleCart(); // Cerrar sidebar
}

// Sistema de Toasts
function showToast(message) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'bg-brand-lime text-black px-6 py-3 font-bold text-sm shadow-lg flex items-center gap-3 toast-enter border border-black z-50';
    toast.innerHTML = `<i class="fa-solid fa-check"></i> <span>${message}</span>`;
    
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.remove('toast-enter');
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(100%)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Efectos Scroll
function setupScrollEffects() {
    const navbar = document.getElementById('navbar');
    const scrollUpBtn = document.getElementById('scroll-up');
    
    window.addEventListener('scroll', () => {
        if(window.scrollY > 50) {
            navbar.classList.add('shadow-lg');
            navbar.style.transform = 'translateY(-32px)'; // Hide marquee
        } else {
            navbar.classList.remove('shadow-lg');
            navbar.style.transform = 'translateY(0)';
        }

        if(window.scrollY > 500) {
            scrollUpBtn.classList.remove('opacity-0', 'pointer-events-none');
            scrollUpBtn.classList.add('opacity-100');
        } else {
            scrollUpBtn.classList.add('opacity-0', 'pointer-events-none');
            scrollUpBtn.classList.remove('opacity-100');
        }
    });
}

// Fake stock ticker
function simulateStock() {
    const el = document.getElementById('fake-stock');
    if(!el) return;
    let stock = parseInt(el.textContent);
    setInterval(() => {
        if(Math.random() > 0.7 && stock > 5) {
            stock--;
            el.textContent = stock;
            el.classList.add('text-brand-orange');
            setTimeout(() => el.classList.remove('text-brand-orange'), 300);
        }
    }, 5000);
}

// ==========================================
// ADMIN PANEL LOGIC
// ==========================================

let adminClickCount = 0;
let adminClickTimer;

function setupAdminTrigger() {
    const logo = document.getElementById('logo-trigger');
    if(!logo) return;
    
    logo.addEventListener('click', (e) => {
        e.preventDefault(); // Prevent jump to top
        adminClickCount++;
        
        clearTimeout(adminClickTimer);
        adminClickTimer = setTimeout(() => {
            adminClickCount = 0;
        }, 2000); // 2 seconds window

        if(adminClickCount >= 3) {
            adminClickCount = 0;
            openAdminLogin();
        }
    });

    // Setup file input listener for Base64 conversion
    const fileInput = document.getElementById('edit-image-file');
    if(fileInput) {
        fileInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if(!file) return;

            if(file.size > 2 * 1024 * 1024) { // 2MB limit
                showToast("Advertencia: La imagen pesa más de 2MB. Podría llenar tu navegador.");
            }

            const reader = new FileReader();
            reader.onload = function(event) {
                const base64Str = event.target.result;
                document.getElementById('edit-image-url').value = ''; // Clear URL field
                const preview = document.getElementById('edit-image-preview');
                preview.src = base64Str;
                document.getElementById('edit-image-preview-container').classList.remove('hidden');
            };
            reader.readAsDataURL(file);
        });
    }

    // URL input listener to show preview immediately
    const urlInput = document.getElementById('edit-image-url');
    if(urlInput) {
        urlInput.addEventListener('input', function(e) {
            const val = e.target.value;
            if(val) {
                const preview = document.getElementById('edit-image-preview');
                preview.src = val;
                document.getElementById('edit-image-preview-container').classList.remove('hidden');
                document.getElementById('edit-image-file').value = ''; // clear file
            }
        });
    }
}

// --- Login Modal ---
function openAdminLogin() {
    document.getElementById('admin-user').value = '';
    document.getElementById('admin-pass').value = '';
    document.getElementById('admin-error').classList.add('hidden');
    
    const modal = document.getElementById('admin-login-modal');
    modal.classList.remove('hidden');
    void modal.offsetWidth;
    modal.classList.remove('opacity-0');
    modal.classList.add('opacity-100');
    
    // Auto focus
    setTimeout(() => document.getElementById('admin-user').focus(), 100);
}

window.closeAdminLogin = function() {
    const modal = document.getElementById('admin-login-modal');
    modal.classList.remove('opacity-100');
    modal.classList.add('opacity-0');
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
}

window.loginAdmin = function() {
    const user = document.getElementById('admin-user').value;
    const pass = document.getElementById('admin-pass').value;
    
    if(user === 'admin' && pass === 'admin123') {
        closeAdminLogin();
        openAdminDashboard();
    } else {
        document.getElementById('admin-error').classList.remove('hidden');
    }
}

// --- Dashboard Modal ---
function openAdminDashboard() {
    const modal = document.getElementById('admin-dashboard');
    modal.classList.remove('hidden');
    void modal.offsetWidth;
    modal.classList.remove('opacity-0');
    modal.classList.add('opacity-100');
    document.body.style.overflow = 'hidden';
    
    renderAdminTable();
}

window.closeAdminDashboard = function() {
    const modal = document.getElementById('admin-dashboard');
    modal.classList.remove('opacity-100');
    modal.classList.add('opacity-0');
    document.body.style.overflow = 'auto';
    closeProductForm(); // Ensure form slides out
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
}

// --- Render Table ---
function renderAdminTable() {
    const container = document.getElementById('admin-product-list');
    let html = `
        <div class="overflow-x-auto">
            <table class="w-full text-left text-sm text-brand-text">
                <thead class="text-xs uppercase bg-brand-base border-b border-brand-border text-brand-textMuted">
                    <tr>
                        <th class="px-4 py-3 w-16">Imagen</th>
                        <th class="px-4 py-3">Nombre</th>
                        <th class="px-4 py-3">Categoría</th>
                        <th class="px-4 py-3">Stock</th>
                        <th class="px-4 py-3">Precio</th>
                        <th class="px-4 py-3 text-right">Acciones</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    productsDB.forEach(prod => {
        html += `
            <tr class="border-b border-brand-border bg-brand-surface hover:bg-brand-surfaceHover transition-colors ${prod.stock <= 0 ? 'opacity-50' : ''}">
                <td class="px-4 py-3">
                    <img src="${prod.image}" class="w-10 h-10 object-cover rounded-sm border border-brand-border" alt="${prod.name}">
                </td>
                <td class="px-4 py-3 font-medium">${prod.name} ${prod.isNew ? '<span class="text-[10px] bg-brand-lime text-black px-1 ml-2 uppercase font-bold rounded-sm">NUEVO</span>' : ''}</td>
                <td class="px-4 py-3 text-brand-textMuted">${prod.category}</td>
                <td class="px-4 py-3 font-bold ${prod.stock <= 0 ? 'text-brand-magenta' : 'text-brand-text'}">${prod.stock} un.</td>
                <td class="px-4 py-3 font-bold text-brand-lime">${formatMoney(prod.price)}</td>
                <td class="px-4 py-3 text-right">
                    <button onclick="editProduct('${prod.id}')" class="text-blue-400 hover:text-white px-2 transition-colors" title="Editar"><i class="fa-solid fa-pen-to-square"></i></button>
                    <button onclick="promptDeleteProduct('${prod.id}')" class="text-brand-magenta hover:text-white px-2 transition-colors" title="Eliminar"><i class="fa-solid fa-trash"></i></button>
                </td>
            </tr>
        `;
    });
    
    html += `</tbody></table></div>`;
    container.innerHTML = html;
}

// --- CRUD Operations ---
window.openProductForm = function() {
    document.getElementById('admin-form-title').textContent = "Nuevo Producto";
    document.getElementById('edit-id').value = "";
    document.getElementById('edit-name').value = "";
    document.getElementById('edit-price').value = "";
    document.getElementById('edit-oldprice').value = "";
    document.getElementById('edit-category').value = "";
    document.getElementById('edit-stock').value = "10";
    document.getElementById('edit-isnew').checked = false;
    document.getElementById('edit-image-url').value = "";
    document.getElementById('edit-image-file').value = "";
    document.getElementById('edit-image-preview-container').classList.add('hidden');
    document.getElementById('edit-image-preview').src = "";
    
    // Slide in
    const panel = document.getElementById('admin-form-panel');
    panel.classList.remove('translate-x-full');
}

window.closeProductForm = function() {
    const panel = document.getElementById('admin-form-panel');
    panel.classList.add('translate-x-full');
}

window.editProduct = function(id) {
    const prod = productsDB.find(p => p.id === id);
    if(!prod) return;
    
    document.getElementById('admin-form-title').textContent = "Editar Producto";
    document.getElementById('edit-id').value = prod.id;
    document.getElementById('edit-name').value = prod.name;
    document.getElementById('edit-price').value = prod.price;
    document.getElementById('edit-oldprice').value = prod.oldPrice || "";
    document.getElementById('edit-stock').value = prod.stock !== undefined ? prod.stock : 10;
    document.getElementById('edit-category').value = prod.category;
    document.getElementById('edit-isnew').checked = prod.isNew || false;
    
    document.getElementById('edit-image-url').value = prod.image.startsWith('http') ? prod.image : ''; // If base64, don't fill URL field
    document.getElementById('edit-image-file').value = "";
    document.getElementById('edit-image-preview').src = prod.image;
    document.getElementById('edit-image-preview-container').classList.remove('hidden');
    
    const panel = document.getElementById('admin-form-panel');
    panel.classList.remove('translate-x-full');
}

window.saveProduct = function() {
    const id = document.getElementById('edit-id').value;
    const name = document.getElementById('edit-name').value.trim();
    const priceStr = document.getElementById('edit-price').value;
    const oldPriceStr = document.getElementById('edit-oldprice').value;
    const stockStr = document.getElementById('edit-stock').value;
    const category = document.getElementById('edit-category').value.trim();
    const isNew = document.getElementById('edit-isnew').checked;
    
    const previewSrc = document.getElementById('edit-image-preview').src;
    const image = previewSrc && previewSrc !== location.href ? previewSrc : 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=600'; // Default placeholder si no hay

    if(!name || !priceStr || !category) {
        showToast("Por favor completa nombre, precio y categoría.");
        return;
    }
    
    const productData = {
        id: id ? id : 'prod_' + Date.now().toString(),
        name,
        price: parseInt(priceStr, 10),
        category,
        image,
        isNew,
        stock: parseInt(stockStr, 10) || 0
    };

    if(oldPriceStr) {
        productData.oldPrice = parseInt(oldPriceStr, 10);
    }
    
    if(id) {
        // Edit
        const index = productsDB.findIndex(p => p.id === id);
        if(index !== -1) productsDB[index] = productData;
    } else {
        // Add new
        productsDB.unshift(productData); // Poner al inicio
    }
    
    saveToDB();
    renderCategories(); // Update dynamic categories
    renderProducts(productsDB); // Update frontend
    renderAdminTable(); // Update admin view
    closeProductForm();
    showToast("Producto guardado correctamente");
}

window.promptDeleteProduct = function(id) {
    if(confirm("¿Estás seguro de que deseas eliminar este producto?")) {
        productsDB = productsDB.filter(p => p.id !== id);
        saveToDB();
        renderCategories(); // Update dynamic categories
        renderProducts(productsDB);
        renderAdminTable();
        showToast("Producto eliminado");
    }
}
