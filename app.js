// Servicios disponibles
const services = [
    // Mantenimientos originales
    { id: 'MB001', name: 'Mantenimiento Básico', desc: 'Cambio de aceite y filtros', price: 150 },
    { id: 'MI002', name: 'Mantenimiento Intermedio', desc: 'Servicio básico + revisión de bujías', price: 180 },
    { id: 'MC003', name: 'Mantenimiento Completo', desc: 'Servicio intermedio + limpieza de inyección', price: 200 },

    {
        id: 'SB004',
        name: 'Servicio Básico (3,000 - 5,000 km)',
        desc: `
            Aceite, cadena, frenos, llantas y apriete general.
        `,
        price: 300 
    },

    {
        id: 'SC005',
        name: 'Servicio Completo (10,000 - 15,000 km)',
        desc: `
            Incluye servicio básico + filtros, balatas, suspensión, apriete general
            y limpieza profunda.
        `,
        price: 850 
    }
];


// Vistas
const views = {
    login: document.getElementById('view-login'),
    servicios: document.getElementById('view-servicios'),
    confirmar: document.getElementById('view-confirmar'),
    tips: document.getElementById('view-tips'),
    inbox: document.getElementById('view-inbox'),
    profile: document.getElementById('view-profile')
};

// Función para mostrar vista
function showView(name) {
    Object.values(views).forEach(v => { if (v) { v.hidden = true; v.classList.remove('active'); } });
    const view = views[name];
    if (view) { view.hidden = false; view.classList.add('active'); }
    if (name === 'profile') loadProfile();
    if (name === 'inbox') renderInbox();
}

// Toast
function showToast(msg, t = 2800) {
    const container = document.getElementById('toast-container');
    const div = document.createElement('div'); div.className = 'toast'; div.textContent = msg;
    container.appendChild(div);
    requestAnimationFrame(() => div.classList.add('visible'));
    setTimeout(() => { div.classList.remove('visible'); setTimeout(() => container.removeChild(div), 250); }, t);
}

// LOGIN
document.getElementById('btn-login').addEventListener('click', () => {
    const user = document.getElementById('username').value.trim();
    const pass = document.getElementById('password').value.trim();
    if (!user || !pass) { showToast('Ingrese usuario y contraseña'); return; }
    if (user === 'admin' && pass === '12345') {
        localStorage.setItem('mse_token', 'demo-token');
        showToast('Inicio de sesión exitoso');
        renderServices();
        showView('servicios');
    } else showToast('Usuario o contraseña incorrectos');
});

// RENDER SERVICIOS
function renderServices() {
    const container = document.getElementById('services-list'); container.innerHTML = '';
    services.forEach(s => {
        const card = document.createElement('div'); card.className = 'service-card';
        card.innerHTML = `<h3>${s.name}</h3><p class="service-desc">${s.desc}</p><p class="price">$${s.price.toFixed(2)}</p>
        <button class="btn-primary btn-reservar" data-id="${s.id}">Reservar</button>`;
        container.appendChild(card);
    });
    container.querySelectorAll('.btn-reservar').forEach(btn => {
        btn.addEventListener('click', e => openConfirm(e.currentTarget.dataset.id));
    });
}

// RESERVA
let currentService = null;
function openConfirm(id) {
    currentService = services.find(s => s.id === id);
    document.getElementById('confirm-servicio-name').textContent = currentService.name;
    document.getElementById('pickup-address').value = '';
    document.getElementById('contact-phone').value = '';
    document.getElementById('modelo-moto').value = '';
    document.getElementById('reserva-datetime').value = '';
    document.getElementById('reserva-detalles').value = '';
    showView('confirmar');
}

// INBOX
function getInbox() { return JSON.parse(localStorage.getItem('mse_inbox') || '[]'); }
function saveInbox(arr) { localStorage.setItem('mse_inbox', JSON.stringify(arr)); }
function renderInbox() {
    const list = document.getElementById('inbox-list'); list.innerHTML = '';
    const items = getInbox();
    if (items.length === 0) { list.innerHTML = '<li>No hay reservas aún.</li>'; return; }
    items.forEach(it => {
        const li = document.createElement('li'); li.className = 'inbox-item';
        li.innerHTML = `<div>
            <strong>${it.service}</strong><br>
            Lugar: ${it.address}<br>Telefono: ${it.phone}<br>Modelo: ${it.model || '-'}<br>Fecha y Hora: ${it.datetime || '-'}<br>Mas: ${it.details || '-'}
        </div>
        <div class="inbox-actions">
            <button onclick="editInbox('${it.id}')">Editar</button>
            <button onclick="deleteInbox('${it.id}')">Eliminar</button>
        </div>`;
        list.appendChild(li);
    });
}
function deleteInbox(id) {
    let arr = getInbox(); arr = arr.filter(i => i.id !== id); saveInbox(arr); renderInbox(); showToast('Reserva eliminada');
}
function editInbox(id) {
    const arr = getInbox(); const r = arr.find(i => i.id === id);
    if (r) {
        openConfirm(services.find(s => s.name === r.service).id);
        document.getElementById('pickup-address').value = r.address;
        document.getElementById('contact-phone').value = r.phone;
        document.getElementById('modelo-moto').value = r.model;
        document.getElementById('reserva-datetime').value = r.datetime;
        document.getElementById('reserva-detalles').value = r.details
        deleteInbox(r.id);
    }
}

// CONFIRMAR RESERVA
document.getElementById('btn-confirm-reserva').addEventListener('click', () => {
    const address = document.getElementById('pickup-address').value.trim();
    const phone = document.getElementById('contact-phone').value.trim();
    const model = document.getElementById('modelo-moto').value.trim();
    const datetime = document.getElementById('reserva-datetime').value;
    const details = document.getElementById('reserva-detalles').value.trim();
    if (!address || !phone) { showToast('Dirección y teléfono son requeridos'); return; }
    const entry = { id: 'R' + Date.now(), service: currentService.name, address, phone, model, datetime, details };
    const arr = getInbox(); arr.push(entry); saveInbox(arr); showToast('Reserva registrada'); showView('servicios');
});

// PERFIL
function loadProfile() {
    const profile = JSON.parse(localStorage.getItem('mse_profile') || '{}');
    document.getElementById('profile-username').value = 'admin';
    document.getElementById('profile-password').value = profile.password || '12345';
    document.getElementById('profile-fullname').value = profile.fullname || '';
    document.getElementById('profile-email').value = profile.email || '';
    document.getElementById('profile-phone').value = profile.phone || '';
    document.getElementById('profile-address').value = profile.address || '';
}
document.getElementById('btn-save-profile').addEventListener('click', () => {
    const profile = {
        password: document.getElementById('profile-password').value,
        fullname: document.getElementById('profile-fullname').value,
        email: document.getElementById('profile-email').value,
        phone: document.getElementById('profile-phone').value,
        address: document.getElementById('profile-address').value
    };
    localStorage.setItem('mse_profile', JSON.stringify(profile));
    showToast('Perfil actualizado');
});

// NAVIGATION
document.getElementById('btn-tips').addEventListener('click', () => showView('tips'));
document.getElementById('btn-back-from-tips').addEventListener('click', () => showView('servicios'));
document.getElementById('btn-back-from-confirm').addEventListener('click', () => showView('servicios'));
document.getElementById('btn-inbox').addEventListener('click', () => showView('inbox'));
document.getElementById('btn-back-from-inbox').addEventListener('click', () => showView('servicios'));
document.getElementById('btn-profile').addEventListener('click', () => showView('profile'));
document.getElementById('btn-back-from-profile').addEventListener('click', () => showView('servicios'));

// Auto login
window.addEventListener('DOMContentLoaded', () => {
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
});

// Registrar Service Worker
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js')
        .then(() => console.log('Service Worker registrado'))
        .catch(err => console.error('SW error:', err));
}
