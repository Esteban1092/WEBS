const DEMO_PRODUCTS = [
    { id: 1, name: 'Dragón Artístico', category: 'figuras', price: 350, emoji: '🐉', desc: 'Figura decorativa de dragón con detalles intricados' },
    { id: 2, name: 'Soporte para Celular', category: 'funcional', price: 120, emoji: '📱', desc: 'Soporte ergonómico ajustable para cualquier celular' },
    { id: 3, name: 'Macetero Geométrico', category: 'decoracion', price: 200, emoji: '🪴', desc: 'Macetero moderno con diseño geométrico' },
    { id: 4, name: 'Gear Fidget', category: 'funcional', price: 80, emoji: '⚙️', desc: 'Engranaje giratorio antiestrés' },
    { id: 5, name: 'Groot Mini', category: 'figuras', price: 250, emoji: '🌳', desc: 'Figura coleccionable de Groot' },
    { id: 6, name: 'Lámpara Luna', category: 'decoracion', price: 450, emoji: '🌙', desc: 'Lámpara decorativa con forma de luna' },
    { id: 7, name: 'Organizador USB', category: 'funcional', price: 150, emoji: '🔌', desc: 'Organizador de cables y USBs' },
    { id: 8, name: 'Tu Idea Custom', category: 'personalizado', price: 0, emoji: '💡', desc: 'Envíanos tu diseño y lo hacemos realidad' },
];

class App {
    constructor() {
        this.products = [...DEMO_PRODUCTS];
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.hideLoader();
        this.setupNavbar();
        this.setupSearch();
        this.setupFilters();
        this.renderProducts();
        this.setupModals();
        this.setupAdminChat();
        this.setupScrollAnimations();
        this.animateCounters();
        this.loadFromSupabase();
    }

    setupAdminChat() {
        const toggle = document.getElementById('adminChatToggle');
        const chat = document.getElementById('adminChat');
        const closeBtn = document.getElementById('adminChatClose');
        const sendBtn = document.getElementById('adminChatSend');
        const input = document.getElementById('adminChatInput');
        const messagesContainer = document.getElementById('adminChatMessages');

        if (!toggle || !chat) return;

        const clientId = 'client_' + (localStorage.getItem('3dstudio_client_id') || Date.now().toString(36));
        localStorage.setItem('3dstudio_client_id', clientId.replace('client_', ''));

        toggle.addEventListener('click', () => {
            chat.classList.toggle('active');
            if (chat.classList.contains('active')) {
                this.loadAdminChatMessages();
                this.startChatPolling();
            } else {
                this.stopChatPolling();
            }
        });

        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                chat.classList.remove('active');
                this.stopChatPolling();
            });
        }

        const sendMessage = () => {
            const text = input.value.trim();
            if (!text) return;

            const msg = {
                id: Date.now(),
                clientId: clientId.replace('client_', ''),
                text: text,
                sender: 'client',
                timestamp: new Date().toISOString(),
                read: false
            };

            DB.save('live_chat', msg);
            input.value = '';
            this.addAdminChatMessage(msg);
            this.checkAdminAvailability();

            var waMsg = 'MENSAJE DE CLIENTE (Chat Web)!\nCliente ID: ' + msg.clientId + '\nMensaje: ' + text;
            var notif = document.createElement('div');
            notif.className = 'toast glass info';
            notif.innerHTML = '<span>💬</span><span>Mensaje enviado. <a href="https://wa.me/' + CONFIG.WHATSAPP + '?text=' + encodeURIComponent(waMsg) + '" target="_blank" style="color:#D4AF37;">Notificar admin por WhatsApp</a></span>';
            document.getElementById('toastContainer').appendChild(notif);
            setTimeout(function() { notif.style.opacity = '0'; setTimeout(function() { notif.remove(); }, 300); }, 8000);
        };

        if (sendBtn) sendBtn.addEventListener('click', sendMessage);
        if (input) input.addEventListener('keypress', (e) => { if (e.key === 'Enter') sendMessage(); });

        this.chatClientId = clientId.replace('client_', '');
        this.chatPollingInterval = null;
    }

    loadAdminChatMessages() {
        const messagesContainer = document.getElementById('adminChatMessages');
        if (!messagesContainer) return;

        const allMessages = DB.getAll('live_chat');
        const myMessages = allMessages.filter(m => m.clientId === this.chatClientId);

        messagesContainer.innerHTML = '';

        if (myMessages.length === 0) {
            messagesContainer.innerHTML = '<div class="message bot-message"><div class="message-avatar"></div><div class="message-content glass"><p>Hola! Soy Esteban, el admin de 3D Studio. En que te puedo ayudar?</p><p style="font-size:0.8rem; color: var(--text-muted); margin-top:8px;">Horario: 3:00 PM - 9:00 PM</p></div></div>';
            return;
        }

        myMessages.forEach(msg => this.addAdminChatMessage(msg));
    }

    addAdminChatMessage(msg) {
        const messagesContainer = document.getElementById('adminChatMessages');
        if (!messagesContainer) return;

        const isClient = msg.sender === 'client';
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isClient ? 'user-message' : 'bot-message'}`;

        const avatar = isClient ? '👤' : '';
        const time = new Date(msg.timestamp).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });

        messageDiv.innerHTML = `
            <div class="message-avatar">${avatar}</div>
            <div class="message-content glass">
                <p>${msg.text}</p>
                <span style="font-size:0.7rem; color: var(--text-muted); display:block; margin-top:4px;">${time}</span>
            </div>
        `;

        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    startChatPolling() {
        this.stopChatPolling();
        this.chatPollingInterval = setInterval(() => {
            this.checkNewAdminMessages();
        }, 2000);
    }

    stopChatPolling() {
        if (this.chatPollingInterval) {
            clearInterval(this.chatPollingInterval);
            this.chatPollingInterval = null;
        }
    }

    checkNewAdminMessages() {
        const allMessages = DB.getAll('live_chat');
        const myMessages = allMessages.filter(m => m.clientId === this.chatClientId);
        const adminReplies = myMessages.filter(m => m.sender === 'admin');

        const messagesContainer = document.getElementById('adminChatMessages');
        if (!messagesContainer) return;

        const existingCount = messagesContainer.querySelectorAll('.bot-message').length;
        const newReplies = adminReplies.slice(existingCount - 1);

        newReplies.forEach(msg => {
            if (!messagesContainer.querySelector(`[data-msg-id="${msg.id}"]`)) {
                const messageDiv = document.createElement('div');
                messageDiv.className = 'message bot-message';
                messageDiv.setAttribute('data-msg-id', msg.id);
                const time = new Date(msg.timestamp).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
                messageDiv.innerHTML = `
                    <div class="message-avatar"></div>
                    <div class="message-content glass">
                        <p>${msg.text}</p>
                        <span style="font-size:0.7rem; color: var(--text-muted); display:block; margin-top:4px;">${time}</span>
                    </div>
                `;
                messagesContainer.appendChild(messageDiv);
                messagesContainer.scrollTop = messagesContainer.scrollHeight;
            }
        });
    }

    checkAdminAvailability() {
        const now = new Date();
        const hour = now.getHours();
        const statusEl = document.getElementById('adminOnlineStatus');

        if (statusEl) {
            if (hour >= 15 && hour < 21) {
                statusEl.textContent = 'En linea - 3PM a 9PM';
                statusEl.parentElement.style.color = 'var(--success)';
            } else {
                statusEl.textContent = 'Fuera de horario - Te respondo maniana';
                statusEl.parentElement.style.color = 'var(--warning)';
            }
        }
    }

    hideLoader() {
        setTimeout(() => {
            document.getElementById('loader').classList.add('hidden');
        }, 1500);
    }

    setupNavbar() {
        const navbar = document.getElementById('navbar');
        const navToggle = document.getElementById('navToggle');
        const navLinks = document.getElementById('navLinks');

        window.addEventListener('scroll', () => {
            navbar.classList.toggle('scrolled', window.scrollY > 50);
        });

        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('active');
            navLinks.classList.toggle('active');
        });

        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
                link.classList.add('active');
                navToggle.classList.remove('active');
                navLinks.classList.remove('active');
            });
        });

        document.getElementById('noticeClose').addEventListener('click', () => {
            document.getElementById('shippingNotice').style.display = 'none';
        });
    }

    setupSearch() {
        const searchInput = document.getElementById('searchInput');
        const searchResults = document.getElementById('searchResults');

        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            if (query.length < 2) {
                searchResults.classList.remove('active');
                return;
            }

            const results = this.products.filter(p =>
                p.name.toLowerCase().includes(query) ||
                p.desc.toLowerCase().includes(query) ||
                p.category.toLowerCase().includes(query)
            );

            const webResults = [
                { name: 'Landing Page', desc: 'Desarrollo de página de aterrizaje', emoji: '📄', type: 'web' },
                { name: 'Tienda Online', desc: 'E-commerce completo', emoji: '🏪', type: 'web' },
                { name: 'Web App', desc: 'Aplicación web interactiva', emoji: '📱', type: 'web' },
            ].filter(w => w.name.toLowerCase().includes(query) || w.desc.toLowerCase().includes(query));

            const allResults = [
                ...results.map(r => ({ ...r, type: 'product' })),
                ...webResults
            ];

            if (allResults.length > 0) {
                searchResults.innerHTML = allResults.map(r => `
                    <div class="search-result-item" data-type="${r.type}" data-id="${r.id || ''}">
                        <span>${r.emoji || '🌐'}</span>
                        <div>
                            <strong>${r.name}</strong>
                            <br><small style="color: var(--text-muted)">${r.desc}</small>
                        </div>
                    </div>
                `).join('');
                searchResults.classList.add('active');

                searchResults.querySelectorAll('.search-result-item').forEach(item => {
                    item.addEventListener('click', () => {
                        const type = item.dataset.type;
                        if (type === 'product') {
                            document.getElementById('impresiones').scrollIntoView({ behavior: 'smooth' });
                        } else {
                            document.getElementById('webs').scrollIntoView({ behavior: 'smooth' });
                        }
                        searchResults.classList.remove('active');
                        searchInput.value = '';
                    });
                });
            } else {
                searchResults.innerHTML = '<div class="search-result-item"><span>😕</span><div><strong>Sin resultados</strong></div></div>';
                searchResults.classList.add('active');
            }
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-container')) {
                searchResults.classList.remove('active');
            }
        });
    }

    setupFilters() {
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentFilter = btn.dataset.filter;
                this.renderProducts();
            });
        });
    }

    renderProducts() {
        const grid = document.getElementById('productsGrid');
        const filtered = this.currentFilter === 'all'
            ? this.products
            : this.products.filter(p => p.category === this.currentFilter);

        grid.innerHTML = filtered.map(p => `
            <div class="product-card glass reveal" data-category="${p.category}">
                <div class="product-image">${p.emoji}</div>
                <div class="product-info">
                    <h3 class="product-name">${p.name}</h3>
                    <p class="product-desc">${p.desc}</p>
                    <div class="product-footer">
                        <span class="product-price">${p.price > 0 ? '$' + p.price + ' MXN' : 'Cotizar'}</span>
                        <button class="product-btn" data-product-id="${p.id}">
                            ${p.price > 0 ? 'Comprar' : 'Cotizar'}
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        grid.querySelectorAll('.product-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const product = this.products.find(p => p.id === parseInt(btn.dataset.productId));
                if (product) this.openProductModal(product);
            });
        });

        grid.querySelectorAll('.product-card').forEach(card => {
            card.addEventListener('click', () => {
                const id = parseInt(card.querySelector('.product-btn').dataset.productId);
                const product = this.products.find(p => p.id === id);
                if (product) this.openProductModal(product);
            });
        });

        this.setupScrollAnimations();
    }

    openProductModal(product) {
        const modal = document.getElementById('modalOverlay');
        const content = document.getElementById('modalContent');

        content.innerHTML = `
            <div style="text-align:center; margin-bottom:20px;">
                <span style="font-size:4rem;">${product.emoji}</span>
            </div>
            <h2 style="text-align:center; font-family: var(--font-display);">${product.name}</h2>
            <p style="text-align:center; color: var(--text-secondary); margin-bottom:20px;">${product.desc}</p>
            <div style="text-align:center; margin-bottom:24px;">
                <span style="font-family: var(--font-heading); font-size:2rem; font-weight:700; color: var(--gold);">
                    ${product.price > 0 ? '$' + product.price + ' MXN' : 'A cotizar'}
                </span>
            </div>
            <form id="orderForm">
                <div class="form-group">
                    <label>Tu Nombre</label>
                    <input type="text" id="orderName" required placeholder="Tu nombre completo">
                </div>
                <div class="form-group">
                    <label>WhatsApp</label>
                    <input type="tel" id="orderPhone" required placeholder="55 1234 5678">
                </div>
                <div class="form-group">
                    <label>Ubicación</label>
                    <select id="orderLocation" required>
                        <option value="">Selecciona tu zona</option>
                        <option value="chalco">Chalco (Envío gratis)</option>
                        <option value="cdmx">CDMX (Costo extra)</option>
                        <option value="edomex">EdoMex (Costo extra)</option>
                        <option value="retiro">Retiro en punto de encuentro</option>
                    </select>
                </div>
                ${product.price === 0 ? `
                <div class="form-group">
                    <label>Describe tu idea</label>
                    <textarea id="orderDetails" required placeholder="Describe lo que quieres..."></textarea>
                </div>` : ''}
                <div style="background: rgba(255,152,0,0.1); border:1px solid rgba(255,152,0,0.3); padding:12px; border-radius:8px; margin-bottom:16px; font-size:0.85rem; color: var(--warning);">
                    ⚠️ No se hacen devoluciones en impresiones 3D
                </div>
                <div style="background: rgba(33,150,243,0.1); border:1px solid rgba(33,150,243,0.3); padding:12px; border-radius:8px; margin-bottom:16px; font-size:0.85rem; color: var(--info);">
                    📸 Si pagas por transferencia, envía CAPTURA DE PANTALLA del comprobante por WhatsApp al 55 2772 9551 para confirmar tu pedido.
                </div>
                <button type="submit" class="btn btn-primary btn-full">
                    <i class="fas fa-credit-card"></i> ${product.price > 0 ? 'Pagar con Stripe' : 'Solicitar Cotizacion'}
                </button>
            </form>
        `;

        modal.classList.add('active');

        document.getElementById('orderForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const orderData = {
                product_id: product.id,
                product_name: product.name,
                price: product.price,
                name: document.getElementById('orderName').value,
                phone: document.getElementById('orderPhone').value,
                location: document.getElementById('orderLocation').value,
                details: document.getElementById('orderDetails')?.value || '',
                status: 'pending',
                created_at: new Date().toISOString()
            };

            await this.saveOrder(orderData);

            if (product.price > 0 && window.payments) {
                modal.classList.remove('active');
                window.payments.processProductPayment(product);
            } else {
                this.showToast('Pedido enviado! Te contactaremos pronto.', 'success');
                modal.classList.remove('active');
            }
        });
    }

    async saveOrder(orderData) {
        if (supabase) {
            try {
                await supabase.from('orders').insert([orderData]);
            } catch (e) {
                console.warn('Error guardando en Supabase:', e);
            }
        }
        DB.save('orders', orderData);

        var waMsg = 'NUEVO PEDIDO!\nProducto: ' + orderData.product_name + '\nCliente: ' + orderData.name + '\nTel: ' + orderData.phone + '\nUbicacion: ' + orderData.location + '\nPrecio: $' + orderData.price + ' MXN';
        if (orderData.details) waMsg += '\nDetalles: ' + orderData.details;

        var notif = document.createElement('div');
        notif.className = 'toast glass warning';
        notif.innerHTML = '<span>📦</span><span>Pedido guardado. <a href="https://wa.me/' + CONFIG.WHATSAPP + '?text=' + encodeURIComponent(waMsg) + '" target="_blank" style="color:#D4AF37;">Enviar por WhatsApp</a></span>';
        document.getElementById('toastContainer').appendChild(notif);
        setTimeout(function() { notif.style.opacity = '0'; setTimeout(function() { notif.remove(); }, 300); }, 6000);

        console.log('Nuevo pedido guardado:', orderData);
    }

    setupModals() {
        const overlay = document.getElementById('modalOverlay');
        const closeBtn = document.getElementById('modalClose');

        closeBtn.addEventListener('click', () => overlay.classList.remove('active'));
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) overlay.classList.remove('active');
        });

        document.getElementById('btnCustomOrder').addEventListener('click', () => {
            const content = document.getElementById('modalContent');
            content.innerHTML = `
                <h2 style="font-family: var(--font-display); text-align:center;">💡 Envía tu Idea</h2>
                <p style="text-align:center; color: var(--text-secondary); margin-bottom:24px;">
                    Cuéntanos qué tienes en mente y te hacemos una cotización
                </p>
                <form id="ideaForm">
                    <div class="form-group">
                        <label>Tu Nombre</label>
                        <input type="text" id="ideaName" required placeholder="Tu nombre">
                    </div>
                    <div class="form-group">
                        <label>WhatsApp</label>
                        <input type="tel" id="ideaPhone" required placeholder="55 1234 5678">
                    </div>
                    <div class="form-group">
                        <label>¿Qué tipo de pieza?</label>
                        <select id="ideaType">
                            <option value="figura">Figura decorativa</option>
                            <option value="funcional">Pieza funcional</option>
                            <option value="prototipo">Prototipo</option>
                            <option value="otro">Otro</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Describe tu idea</label>
                        <textarea id="ideaDescription" required placeholder="Describe con detalle lo que necesitas, medidas, colores, cantidad..."></textarea>
                    </div>
                    <button type="submit" class="btn btn-primary btn-full">
                        <i class="fas fa-paper-plane"></i> Enviar Idea
                    </button>
                </form>
            `;
            overlay.classList.add('active');

            document.getElementById('ideaForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                const ideaData = {
                    name: document.getElementById('ideaName').value,
                    phone: document.getElementById('ideaPhone').value,
                    type: document.getElementById('ideaType').value,
                    description: document.getElementById('ideaDescription').value,
                    status: 'new',
                    created_at: new Date().toISOString()
                };

                if (supabase) {
                    try {
                        await supabase.from('ideas').insert([ideaData]);
                    } catch (e) {
                        console.warn('Error:', e);
                    }
                }
                DB.save('ideas', ideaData);

                var waMsg = 'NUEVA IDEA DE CLIENTE!\nNombre: ' + ideaData.name + '\nTel: ' + ideaData.phone + '\nTipo: ' + ideaData.type + '\nDescripcion: ' + ideaData.description;

                var notif = document.createElement('div');
                notif.className = 'toast glass warning';
                notif.innerHTML = '<span>💡</span><span>Idea guardada. <a href="https://wa.me/' + CONFIG.WHATSAPP + '?text=' + encodeURIComponent(waMsg) + '" target="_blank" style="color:#D4AF37;">Enviar por WhatsApp</a></span>';
                document.getElementById('toastContainer').appendChild(notif);
                setTimeout(function() { notif.style.opacity = '0'; setTimeout(function() { notif.remove(); }, 300); }, 6000);

                console.log('Nueva idea guardada:', ideaData);
                this.showToast('Idea enviada! Te cotizamos pronto.', 'success');
                overlay.classList.remove('active');
            });
        });

        document.querySelectorAll('.btn-service').forEach(btn => {
            btn.addEventListener('click', () => {
                const service = btn.dataset.service;
                const serviceNames = {
                    basica: 'Web Básica',
                    profesional: 'Web Profesional',
                    premium: 'Web Premium'
                };
                const servicePrices = { basica: 3000, profesional: 8000, premium: 15000 };
                const serviceWeeks = { basica: 1, profesional: 3, premium: 6 };
                const price = servicePrices[service];
                const weeks = serviceWeeks[service];
                const weeklyPayment = Math.ceil(price / weeks);
                
                const content = document.getElementById('modalContent');
                content.innerHTML = `
                    <h2 style="font-family: var(--font-display); text-align:center;">🌐 Solicitar ${serviceNames[service]}</h2>
                    <p style="text-align:center; color: var(--text-secondary); margin-bottom:24px;">
                        Cuéntanos sobre tu proyecto web
                    </p>
                    <form id="webForm">
                        <div class="form-group">
                            <label>Tu Nombre</label>
                            <input type="text" id="webName" required placeholder="Tu nombre o empresa">
                        </div>
                        <div class="form-group">
                            <label>WhatsApp</label>
                            <input type="tel" id="webPhone" required placeholder="55 1234 5678">
                        </div>
                        <div class="form-group">
                            <label>Correo electrónico</label>
                            <input type="email" id="webEmail" required placeholder="tu@correo.com">
                        </div>
                        <div class="form-group">
                            <label>Cuéntanos sobre tu proyecto</label>
                            <textarea id="webDescription" required placeholder="Describe tu proyecto web: qué necesitas, referencias, funcionalidades deseadas..."></textarea>
                        </div>
                        
                        <div style="background: rgba(212,175,55,0.1); border:1px solid rgba(212,175,55,0.3); padding:16px; border-radius:8px; margin-bottom:16px;">
                            <h4 style="color: var(--gold); margin-bottom:12px; text-align:center;">💰 Opciones de Pago</h4>
                            <p style="font-size:0.85rem; color: var(--text-secondary); text-align:center; margin-bottom:16px;">
                                Precio total: <strong style="color: var(--gold);">$${price.toLocaleString()} MXN</strong>
                            </p>
                            
                            <div class="form-group" style="margin-bottom:12px;">
                                <label style="display:flex; align-items:center; gap:8px; cursor:pointer; padding:10px; border:1px solid rgba(255,255,255,0.2); border-radius:6px; transition:all 0.3s;">
                                    <input type="radio" name="paymentOption" value="full" checked style="accent-color: var(--gold);">
                                    <div style="flex:1;">
                                        <strong>De Golpe</strong>
                                        <div style="font-size:0.8rem; color: var(--text-muted);">Pago único: $${price.toLocaleString()} MXN</div>
                                    </div>
                                </label>
                            </div>
                            
                            <div class="form-group" style="margin-bottom:12px;">
                                <label style="display:flex; align-items:center; gap:8px; cursor:pointer; padding:10px; border:1px solid rgba(255,255,255,0.2); border-radius:6px; transition:all 0.3s;">
                                    <input type="radio" name="paymentOption" value="weekly" style="accent-color: var(--gold);">
                                    <div style="flex:1;">
                                        <strong>Semanal (${weeks} semanas)</strong>
                                        <div style="font-size:0.8rem; color: var(--text-muted);">${weeks} pagos de $${weeklyPayment.toLocaleString()} MXN</div>
                                    </div>
                                </label>
                            </div>
                            
                            <div class="form-group" style="margin-bottom:0;">
                                <label style="display:flex; align-items:center; gap:8px; cursor:pointer; padding:10px; border:1px solid rgba(255,255,255,0.2); border-radius:6px; transition:all 0.3s;">
                                    <input type="radio" name="paymentOption" value="advance" style="accent-color: var(--gold);">
                                    <div style="flex:1;">
                                        <strong>Adelanto + Resto al Entregar</strong>
                                        <div style="font-size:0.8rem; color: var(--text-muted);">50% ahora ($${Math.ceil(price/2).toLocaleString()}) + 50% al finalizar</div>
                                    </div>
                                </label>
                            </div>
                        </div>
                        
                        <div style="background: rgba(76,175,80,0.1); border:1px solid rgba(76,175,80,0.3); padding:12px; border-radius:8px; margin-bottom:16px; font-size:0.85rem; text-align:center;">
                            ⏰ <strong>Tiempo de entrega:</strong> ${weeks === 1 ? '7 días hábiles' : weeks === 3 ? '15 días hábiles' : '30 días hábiles'}
                        </div>
                        
                        <div style="background: rgba(33,150,243,0.1); border:1px solid rgba(33,150,243,0.3); padding:12px; border-radius:8px; margin-bottom:16px; font-size:0.85rem; color: var(--info);">
                            🔒 Pago seguro con tarjeta via Stripe. Se cobra el primer pago al solicitar.
                        </div>
                        
                        <button type="submit" class="btn btn-primary btn-full" id="submitWebBtn">
                            <i class="fas fa-credit-card"></i> <span id="payButtonText">Pagar $${price.toLocaleString()} MXN y Empezar</span>
                        </button>
                    </form>
                `;
                overlay.classList.add('active');

                const paymentRadios = document.querySelectorAll('input[name="paymentOption"]');
                const payButtonText = document.getElementById('payButtonText');
                
                paymentRadios.forEach(radio => {
                    radio.addEventListener('change', (e) => {
                        const value = e.target.value;
                        if (value === 'full') {
                            payButtonText.textContent = `Pagar $${price.toLocaleString()} MXN y Empezar`;
                        } else if (value === 'weekly') {
                            payButtonText.textContent = `Pagar $${weeklyPayment.toLocaleString()} MXN (Semana 1 de ${weeks})`;
                        } else if (value === 'advance') {
                            payButtonText.textContent = `Pagar $${Math.ceil(price/2).toLocaleString()} MXN (Adelanto 50%)`;
                        }
                    });
                });

                document.getElementById('webForm').addEventListener('submit', async (e) => {
                    e.preventDefault();
                    const paymentOption = document.querySelector('input[name="paymentOption"]:checked').value;
                    
                    let paymentAmount = price;
                    let paymentDescription = `${serviceNames[service]} - Pago completo`;
                    
                    if (paymentOption === 'weekly') {
                        paymentAmount = weeklyPayment;
                        paymentDescription = `${serviceNames[service]} - Semana 1 de ${weeks}`;
                    } else if (paymentOption === 'advance') {
                        paymentAmount = Math.ceil(price / 2);
                        paymentDescription = `${serviceNames[service]} - Adelanto 50%`;
                    }
                    
                    const webData = {
                        service: service,
                        name: document.getElementById('webName').value,
                        phone: document.getElementById('webPhone').value,
                        email: document.getElementById('webEmail').value,
                        description: document.getElementById('webDescription').value,
                        total_price: price,
                        payment_option: paymentOption,
                        first_payment: paymentAmount,
                        status: 'new',
                        created_at: new Date().toISOString()
                    };

                    if (supabase) {
                        try {
                            await supabase.from('web_requests').insert([webData]);
                        } catch (e) {
                            console.warn('Error:', e);
                        }
                    }
                    DB.save('web_requests', webData);

                    console.log('Nueva solicitud web guardada:', webData);

                    overlay.classList.remove('active');

                    if (window.payments) {
                        setTimeout(() => {
                            window.payments.processServicePayment(paymentDescription, paymentAmount);
                        }, 500);
                    } else {
                        this.showToast('Solicitud guardada! Contactanos por WhatsApp.', 'success');
                    }
                });
            });
        });
    }

    setupScrollAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.1 });

        document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    }

    animateCounters() {
        const counters = document.querySelectorAll('.stat-number');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const target = parseInt(entry.target.dataset.count);
                    let current = 0;
                    const increment = target / 60;
                    const timer = setInterval(() => {
                        current += increment;
                        if (current >= target) {
                            entry.target.textContent = target + '+';
                            clearInterval(timer);
                        } else {
                            entry.target.textContent = Math.floor(current);
                        }
                    }, 30);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        counters.forEach(c => observer.observe(c));
    }

    async loadFromSupabase() {
        if (!supabase) return;
        try {
            const { data: products } = await supabase.from('products').select('*').eq('active', true);
            if (products && products.length > 0) {
                this.products = products.map(p => ({
                    id: p.id,
                    name: p.name,
                    category: p.category,
                    price: p.price,
                    emoji: p.emoji || '📦',
                    desc: p.description || ''
                }));
                this.renderProducts();
            }
        } catch (e) {
            console.warn('Usando datos demo');
        }
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast glass ${type}`;
        const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
        toast.innerHTML = `<span>${icons[type]}</span><span>${message}</span>`;
        container.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(50px)';
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});
