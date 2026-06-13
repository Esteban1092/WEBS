var AdminPanel = function() {
    this.isLoggedIn = false;
    this.products = [];
    this.orders = [];
    this.ideas = [];
    this.webRequests = [];
    this.donations = [];
    this.selectedClientId = null;
    this.chatPollingInterval = null;
    this.init();
};

AdminPanel.prototype.init = function() {
    var self = this;
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() {
            self.setupLogin();
            self.setupNavigation();
            self.setupProductForm();
            self.setupSettings();
            self.setupLiveChat();
        });
    } else {
        this.setupLogin();
        this.setupNavigation();
        this.setupProductForm();
        this.setupSettings();
        this.setupLiveChat();
    }
};

AdminPanel.prototype.setupLogin = function() {
    var self = this;
    var form = document.getElementById('loginForm');
    if (!form) return;
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        var user = document.getElementById('loginUser').value;
        var pass = document.getElementById('loginPass').value;
        if (user === CONFIG.ADMIN_USER && pass === CONFIG.ADMIN_PASS) {
            self.isLoggedIn = true;
            document.getElementById('adminLogin').style.display = 'none';
            document.getElementById('adminPanel').style.display = 'flex';
            self.loadDashboard();
            self.showToast('Bienvenido Admin!', 'success');
        } else {
            self.showToast('Credenciales incorrectas', 'error');
        }
    });
    var logoutBtn = document.getElementById('btnLogout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            self.isLoggedIn = false;
            document.getElementById('adminLogin').style.display = 'flex';
            document.getElementById('adminPanel').style.display = 'none';
            self.stopChatPolling();
            self.showToast('Sesion cerrada', 'info');
        });
    }
};

AdminPanel.prototype.setupNavigation = function() {
    var self = this;
    var links = document.querySelectorAll('.sidebar-link');
    links.forEach(function(link) {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            links.forEach(function(l) { l.classList.remove('active'); });
            link.classList.add('active');
            var tab = link.getAttribute('data-tab');
            var tabs = document.querySelectorAll('.tab-content');
            tabs.forEach(function(t) { t.classList.remove('active'); });
            var targetTab = document.getElementById('tab-' + tab);
            if (targetTab) targetTab.classList.add('active');
            var titleEl = document.getElementById('adminTitle');
            if (titleEl) titleEl.textContent = link.textContent.trim();
            self.stopChatPolling();
            self.loadTabData(tab);
        });
    });
};

AdminPanel.prototype.loadDashboard = function() {
    var self = this;
    this.loadData().then(function() {
        self.updateStats();
        self.renderActivity();
    });
};

AdminPanel.prototype.loadData = function() {
    var self = this;
    return new Promise(function(resolve) {
        if (typeof supabase !== 'undefined' && supabase && CONFIG.SUPABASE_URL !== 'TU_SUPABASE_URL') {
            Promise.all([
                supabase.from('products').select('*'),
                supabase.from('orders').select('*'),
                supabase.from('ideas').select('*'),
                supabase.from('web_requests').select('*'),
                supabase.from('donations').select('*')
            ]).then(function(results) {
                if (results[0].data) self.products = results[0].data;
                if (results[1].data) self.orders = results[1].data;
                if (results[2].data) self.ideas = results[2].data;
                if (results[3].data) self.webRequests = results[3].data;
                if (results[4].data) self.donations = results[4].data;
                resolve();
            }).catch(function() {
                self.loadFromLocalStorage();
                resolve();
            });
        } else {
            self.loadFromLocalStorage();
            resolve();
        }
    });
};

AdminPanel.prototype.loadFromLocalStorage = function() {
    this.products = DB.getAll('products');
    this.orders = DB.getAll('orders');
    this.ideas = DB.getAll('ideas');
    this.webRequests = DB.getAll('web_requests');
    this.donations = DB.getAll('donations');
    if (this.products.length === 0) {
        this.products = [
            { id: 1, name: 'Dragon Artistico', category: 'figuras', price: 350, emoji: '', active: true },
            { id: 2, name: 'Soporte Celular', category: 'funcional', price: 120, emoji: '', active: true },
            { id: 3, name: 'Macetero Geo', category: 'decoracion', price: 200, emoji: '', active: true },
        ];
    }
};

AdminPanel.prototype.updateStats = function() {
    var el1 = document.getElementById('statProducts');
    var el2 = document.getElementById('statOrders');
    var el3 = document.getElementById('statIdeas');
    var el4 = document.getElementById('statRevenue');
    if (el1) el1.textContent = this.products.length;
    if (el2) el2.textContent = this.orders.length;
    if (el3) el3.textContent = this.ideas.length;
    var revenue = this.orders.reduce(function(sum, o) { return sum + (o.price || 0); }, 0);
    if (el4) el4.textContent = '$' + revenue.toLocaleString();
};

AdminPanel.prototype.renderActivity = function() {
    var list = document.getElementById('activityList');
    if (!list) return;
    var self = this;
    var activities = [];
    this.orders.slice(-5).forEach(function(o) {
        activities.push({ icon: '', text: 'Nuevo pedido: ' + (o.product_name || 'Producto'), time: o.created_at });
    });
    this.ideas.slice(-5).forEach(function(i) {
        activities.push({ icon: '', text: 'Nueva idea de ' + i.name, time: i.created_at });
    });
    this.webRequests.slice(-5).forEach(function(w) {
        activities.push({ icon: '', text: 'Solicitud web: ' + w.service, time: w.created_at });
    });
    activities.sort(function(a, b) { return new Date(b.time) - new Date(a.time); });
    activities = activities.slice(0, 10);
    if (activities.length === 0) {
        list.innerHTML = '<div class="empty-state"><i class="fas fa-inbox"></i><p>Sin actividad reciente</p></div>';
        return;
    }
    list.innerHTML = activities.map(function(a) {
        return '<div class="activity-item"><div class="activity-icon">' + a.icon + '</div><div class="activity-info"><p>' + a.text + '</p><span>' + self.timeAgo(a.time) + '</span></div></div>';
    }).join('');
};

AdminPanel.prototype.loadTabData = function(tab) {
    var self = this;
    this.loadData().then(function() {
        switch (tab) {
            case 'products': self.renderProductsTable(); break;
            case 'orders': self.renderOrders(); break;
            case 'ideas': self.renderIdeas(); break;
            case 'web-requests': self.renderWebRequests(); break;
            case 'donations': self.renderDonations(); break;
            case 'dashboard': self.loadDashboard(); break;
            case 'live-chat':
                self.loadChatClients();
                self.startChatPolling();
                break;
        }
    });
};

AdminPanel.prototype.renderProductsTable = function() {
    var tbody = document.getElementById('productsTableBody');
    if (!tbody) return;
    var self = this;
    tbody.innerHTML = this.products.map(function(p) {
        return '<tr><td><div class="table-img">' + (p.emoji || '') + '</div></td><td>' + p.name + '</td><td>' + p.category + '</td><td>$' + p.price + ' MXN</td><td><span class="status-badge ' + (p.active ? 'active' : 'inactive') + '">' + (p.active ? 'Activo' : 'Inactivo') + '</span></td><td><div class="action-btns"><button class="action-btn edit" data-id="' + p.id + '"><i class="fas fa-edit"></i></button><button class="action-btn delete" data-id="' + p.id + '"><i class="fas fa-trash"></i></button></div></td></tr>';
    }).join('');
    tbody.querySelectorAll('.action-btn.edit').forEach(function(btn) {
        btn.addEventListener('click', function() { self.editProduct(parseInt(btn.getAttribute('data-id'))); });
    });
    tbody.querySelectorAll('.action-btn.delete').forEach(function(btn) {
        btn.addEventListener('click', function() { self.deleteProduct(parseInt(btn.getAttribute('data-id'))); });
    });
};

AdminPanel.prototype.setupProductForm = function() {
    var self = this;
    var btnAdd = document.getElementById('btnAddProduct');
    if (!btnAdd) return;
    btnAdd.addEventListener('click', function() {
        var overlay = document.getElementById('adminModalOverlay');
        var content = document.getElementById('adminModalContent');
        if (!overlay || !content) return;
        content.innerHTML = '<h2 style="font-family:var(--font-display);">Nuevo Producto</h2><form id="productForm"><div class="form-group"><label>Nombre</label><input type="text" id="prodName" required placeholder="Ej: Dragon Artistico"></div><div class="form-group"><label>Categoria</label><select id="prodCategory" required><option value="figuras">Figuras</option><option value="funcional">Funcional</option><option value="decoracion">Decoracion</option><option value="personalizado">Personalizado</option></select></div><div class="form-group"><label>Precio (MXN)</label><input type="number" id="prodPrice" required placeholder="350" min="0"></div><div class="form-group"><label>Emoji</label><input type="text" id="prodEmoji" placeholder="" maxlength="4"></div><div class="form-group"><label>Descripcion</label><textarea id="prodDesc" placeholder="Descripcion del producto..."></textarea></div><div class="form-group"><label>Imagen URL (opcional)</label><input type="url" id="prodImage" placeholder="https://..."></div><button type="submit" class="btn btn-primary btn-full"><i class="fas fa-plus"></i> Agregar Producto</button></form>';
        overlay.classList.add('active');
        document.getElementById('productForm').addEventListener('submit', function(e) {
            e.preventDefault();
            var product = {
                name: document.getElementById('prodName').value,
                category: document.getElementById('prodCategory').value,
                price: parseInt(document.getElementById('prodPrice').value),
                emoji: document.getElementById('prodEmoji').value || '',
                description: document.getElementById('prodDesc').value,
                image_url: document.getElementById('prodImage').value,
                active: true,
                created_at: new Date().toISOString()
            };
            if (typeof supabase !== 'undefined' && supabase && CONFIG.SUPABASE_URL !== 'TU_SUPABASE_URL') {
                supabase.from('products').insert([product]).then(function() {}).catch(function() {});
            }
            DB.save('products', product);
            self.products = DB.getAll('products');
            self.renderProductsTable();
            self.updateStats();
            overlay.classList.remove('active');
            self.showToast('Producto agregado', 'success');
        });
    });
    var modalClose = document.getElementById('adminModalClose');
    if (modalClose) {
        modalClose.addEventListener('click', function() {
            var overlay = document.getElementById('adminModalOverlay');
            if (overlay) overlay.classList.remove('active');
        });
    }
};

AdminPanel.prototype.editProduct = function(id) {
    var self = this;
    var product = this.products.find(function(p) { return p.id === id; });
    if (!product) return;
    var overlay = document.getElementById('adminModalOverlay');
    var content = document.getElementById('adminModalContent');
    if (!overlay || !content) return;
    content.innerHTML = '<h2 style="font-family:var(--font-display);">Editar Producto</h2><form id="editProductForm"><div class="form-group"><label>Nombre</label><input type="text" id="editProdName" value="' + product.name + '" required></div><div class="form-group"><label>Precio</label><input type="number" id="editProdPrice" value="' + product.price + '" required></div><div class="form-group"><label>Emoji</label><input type="text" id="editProdEmoji" value="' + (product.emoji || '') + '"></div><div class="form-group"><label>Estado</label><select id="editProdActive"><option value="true"' + (product.active ? ' selected' : '') + '>Activo</option><option value="false"' + (!product.active ? ' selected' : '') + '>Inactivo</option></select></div><button type="submit" class="btn btn-primary btn-full"><i class="fas fa-save"></i> Guardar</button></form>';
    overlay.classList.add('active');
    document.getElementById('editProductForm').addEventListener('submit', function(e) {
        e.preventDefault();
        var updates = {
            name: document.getElementById('editProdName').value,
            price: parseInt(document.getElementById('editProdPrice').value),
            emoji: document.getElementById('editProdEmoji').value,
            active: document.getElementById('editProdActive').value === 'true'
        };
        if (typeof supabase !== 'undefined' && supabase && CONFIG.SUPABASE_URL !== 'TU_SUPABASE_URL') {
            supabase.from('products').update(updates).eq('id', id).then(function() {}).catch(function() {});
        }
        DB.update('products', id, updates);
        self.products = DB.getAll('products');
        self.renderProductsTable();
        overlay.classList.remove('active');
        self.showToast('Producto actualizado', 'success');
    });
};

AdminPanel.prototype.deleteProduct = function(id) {
    var self = this;
    if (!confirm('Eliminar este producto?')) return;
    if (typeof supabase !== 'undefined' && supabase && CONFIG.SUPABASE_URL !== 'TU_SUPABASE_URL') {
        supabase.from('products').delete().eq('id', id).then(function() {}).catch(function() {});
    }
    DB.delete('products', id);
    this.products = DB.getAll('products');
    this.renderProductsTable();
    this.updateStats();
    this.showToast('Producto eliminado', 'warning');
};

AdminPanel.prototype.renderOrders = function() {
    var list = document.getElementById('ordersList');
    if (!list) return;
    var self = this;
    if (this.orders.length === 0) {
        list.innerHTML = '<div class="empty-state"><i class="fas fa-shopping-cart"></i><p>No hay pedidos aun</p></div><button class="btn btn-primary" id="btnClearOrders" style="margin-top:16px;"><i class="fas fa-trash"></i> Borrar Todos los Pedidos</button>';
        var clearBtn = document.getElementById('btnClearOrders');
        if (clearBtn) clearBtn.addEventListener('click', function() { self.clearAllOrders(); });
        return;
    }
    var html = '<div style="margin-bottom:16px;"><button class="btn btn-primary" id="btnClearOrders" style="padding:8px 16px; font-size:0.85rem;"><i class="fas fa-trash"></i> Borrar Todos los Pedidos</button></div>';
    html += this.orders.map(function(o) {
        var detailsHtml = o.details ? '<p style="margin-top:12px; color: var(--text-secondary); font-size:0.85rem;"><strong>Detalles:</strong> ' + o.details + '</p>' : '';
        return '<div class="order-card"><div class="order-header"><h4>' + (o.product_name || 'Pedido') + '</h4><span class="status-badge ' + (o.status === 'completed' ? 'active' : 'pending') + '">' + (o.status || 'pending') + '</span></div><div class="order-details"><div class="detail-item"><label>Cliente</label><span>' + (o.name || 'N/A') + '</span></div><div class="detail-item"><label>Telefono</label><span>' + (o.phone || 'N/A') + '</span></div><div class="detail-item"><label>Ubicacion</label><span>' + (o.location || 'N/A') + '</span></div><div class="detail-item"><label>Precio</label><span>$' + (o.price || 0) + ' MXN</span></div></div>' + detailsHtml + '<div style="margin-top:12px; display:flex; gap:8px;"><button class="btn btn-primary btn-complete" data-id="' + o.id + '" style="padding:6px 12px; font-size:0.8rem;">Completar</button><button class="btn btn-secondary btn-cancel" data-id="' + o.id + '" style="padding:6px 12px; font-size:0.8rem;">Cancelar</button><button class="btn btn-delete-order" data-id="' + o.id + '" style="padding:6px 12px; font-size:0.8rem; background:rgba(244,67,54,0.2); border:1px solid rgba(244,67,54,0.3); color:#f44336; border-radius:8px; cursor:pointer;"><i class="fas fa-trash"></i></button></div></div>';
    }).join('');
    list.innerHTML = html;
    list.querySelectorAll('.btn-complete').forEach(function(btn) {
        btn.addEventListener('click', function() { self.updateOrderStatus(parseInt(btn.getAttribute('data-id')), 'completed'); });
    });
    list.querySelectorAll('.btn-cancel').forEach(function(btn) {
        btn.addEventListener('click', function() { self.updateOrderStatus(parseInt(btn.getAttribute('data-id')), 'cancelled'); });
    });
    list.querySelectorAll('.btn-delete-order').forEach(function(btn) {
        btn.addEventListener('click', function() { self.deleteOrder(parseInt(btn.getAttribute('data-id'))); });
    });
    var clearBtn = document.getElementById('btnClearOrders');
    if (clearBtn) clearBtn.addEventListener('click', function() { self.clearAllOrders(); });
};

AdminPanel.prototype.deleteOrder = function(id) {
    if (!confirm('Eliminar este pedido?')) return;
    if (typeof supabase !== 'undefined' && supabase && CONFIG.SUPABASE_URL !== 'TU_SUPABASE_URL') {
        supabase.from('orders').delete().eq('id', id).then(function() {}).catch(function() {});
    }
    DB.delete('orders', id);
    this.orders = DB.getAll('orders');
    this.renderOrders();
    this.updateStats();
    this.showToast('Pedido eliminado', 'warning');
};

AdminPanel.prototype.clearAllOrders = function() {
    if (!confirm('Borrar TODOS los pedidos? Esta accion no se puede deshacer.')) return;
    if (typeof supabase !== 'undefined' && supabase && CONFIG.SUPABASE_URL !== 'TU_SUPABASE_URL') {
        supabase.from('orders').delete().neq('id', 0).then(function() {}).catch(function() {});
    }
    DB.clear('orders');
    this.orders = [];
    this.renderOrders();
    this.updateStats();
    this.showToast('Todos los pedidos borrados', 'warning');
};

AdminPanel.prototype.updateOrderStatus = function(id, status) {
    var self = this;
    if (typeof supabase !== 'undefined' && supabase && CONFIG.SUPABASE_URL !== 'TU_SUPABASE_URL') {
        supabase.from('orders').update({ status: status }).eq('id', id).then(function() {}).catch(function() {});
    }
    DB.update('orders', id, { status: status });
    this.orders = DB.getAll('orders');
    this.renderOrders();
    this.showToast('Pedido ' + (status === 'completed' ? 'completado' : 'cancelado'), status === 'completed' ? 'success' : 'warning');
};

AdminPanel.prototype.renderIdeas = function() {
    var list = document.getElementById('ideasList');
    if (!list) return;
    var self = this;
    if (this.ideas.length === 0) {
        list.innerHTML = '<div class="empty-state"><i class="fas fa-lightbulb"></i><p>No hay ideas de clientes aun</p></div><button class="btn btn-primary" id="btnClearIdeas" style="margin-top:16px;"><i class="fas fa-trash"></i> Borrar Todas las Ideas</button>';
        var clearBtn = document.getElementById('btnClearIdeas');
        if (clearBtn) clearBtn.addEventListener('click', function() { self.clearAllIdeas(); });
        return;
    }
    var html = '<div style="margin-bottom:16px;"><button class="btn btn-primary" id="btnClearIdeas" style="padding:8px 16px; font-size:0.85rem;"><i class="fas fa-trash"></i> Borrar Todas las Ideas</button></div>';
    html += this.ideas.map(function(i) {
        return '<div class="idea-card"><div class="idea-header"><h4>' + (i.name || 'Cliente') + '</h4><span class="status-badge ' + (i.status === 'processed' ? 'active' : 'pending') + '">' + (i.status || 'nueva') + '</span></div><div class="idea-details"><div class="detail-item"><label>Telefono</label><span>' + (i.phone || 'N/A') + '</span></div><div class="detail-item"><label>Tipo</label><span>' + (i.type || 'N/A') + '</span></div><div class="detail-item"><label>Fecha</label><span>' + self.formatDate(i.created_at) + '</span></div></div><p style="margin-top:12px; color: var(--text-secondary);">' + (i.description || 'Sin descripcion') + '</p><div style="margin-top:12px; display:flex; gap:8px;"><a href="https://wa.me/' + (i.phone || CONFIG.WHATSAPP) + '?text=Hola ' + (i.name || '') + '! Vimos tu idea y nos encanta. Te queremos cotizar..." target="_blank" class="btn btn-primary" style="padding:6px 12px; font-size:0.8rem;"><i class="fab fa-whatsapp"></i> Responder</a><button class="btn btn-secondary btn-process" data-id="' + i.id + '" style="padding:6px 12px; font-size:0.8rem;">Procesada</button><button class="btn btn-delete-idea" data-id="' + i.id + '" style="padding:6px 12px; font-size:0.8rem; background:rgba(244,67,54,0.2); border:1px solid rgba(244,67,54,0.3); color:#f44336; border-radius:8px; cursor:pointer;"><i class="fas fa-trash"></i></button></div></div>';
    }).join('');
    list.innerHTML = html;
    list.querySelectorAll('.btn-process').forEach(function(btn) {
        btn.addEventListener('click', function() { self.markIdeaProcessed(parseInt(btn.getAttribute('data-id'))); });
    });
    list.querySelectorAll('.btn-delete-idea').forEach(function(btn) {
        btn.addEventListener('click', function() { self.deleteIdea(parseInt(btn.getAttribute('data-id'))); });
    });
    var clearBtn = document.getElementById('btnClearIdeas');
    if (clearBtn) clearBtn.addEventListener('click', function() { self.clearAllIdeas(); });
};

AdminPanel.prototype.deleteIdea = function(id) {
    if (!confirm('Eliminar esta idea?')) return;
    if (typeof supabase !== 'undefined' && supabase && CONFIG.SUPABASE_URL !== 'TU_SUPABASE_URL') {
        supabase.from('ideas').delete().eq('id', id).then(function() {}).catch(function() {});
    }
    DB.delete('ideas', id);
    this.ideas = DB.getAll('ideas');
    this.renderIdeas();
    this.showToast('Idea eliminada', 'warning');
};

AdminPanel.prototype.clearAllIdeas = function() {
    if (!confirm('Borrar TODAS las ideas? Esta accion no se puede deshacer.')) return;
    if (typeof supabase !== 'undefined' && supabase && CONFIG.SUPABASE_URL !== 'TU_SUPABASE_URL') {
        supabase.from('ideas').delete().neq('id', 0).then(function() {}).catch(function() {});
    }
    DB.clear('ideas');
    this.ideas = [];
    this.renderIdeas();
    this.showToast('Todas las ideas borradas', 'warning');
};

AdminPanel.prototype.markIdeaProcessed = function(id) {
    var self = this;
    if (typeof supabase !== 'undefined' && supabase && CONFIG.SUPABASE_URL !== 'TU_SUPABASE_URL') {
        supabase.from('ideas').update({ status: 'processed' }).eq('id', id).then(function() {}).catch(function() {});
    }
    DB.update('ideas', id, { status: 'processed' });
    this.ideas = DB.getAll('ideas');
    this.renderIdeas();
    this.showToast('Idea marcada como procesada', 'success');
};

AdminPanel.prototype.renderWebRequests = function() {
    var list = document.getElementById('webRequestsList');
    if (!list) return;
    var self = this;
    if (this.webRequests.length === 0) {
        list.innerHTML = '<div class="empty-state"><i class="fas fa-globe"></i><p>No hay solicitudes web aun</p></div><button class="btn btn-primary" id="btnClearWeb" style="margin-top:16px;"><i class="fas fa-trash"></i> Borrar Todas las Solicitudes</button>';
        var clearBtn = document.getElementById('btnClearWeb');
        if (clearBtn) clearBtn.addEventListener('click', function() { self.clearAllWebRequests(); });
        return;
    }
    var html = '<div style="margin-bottom:16px;"><button class="btn btn-primary" id="btnClearWeb" style="padding:8px 16px; font-size:0.85rem;"><i class="fas fa-trash"></i> Borrar Todas las Solicitudes</button></div>';
    html += this.webRequests.map(function(w) {
        return '<div class="web-request-card"><div class="web-request-header"><h4>' + (w.service || 'Solicitud Web') + '</h4><span class="status-badge ' + (w.status === 'processed' ? 'active' : 'pending') + '">' + (w.status || 'nueva') + '</span></div><div class="order-details"><div class="detail-item"><label>Cliente</label><span>' + (w.name || 'N/A') + '</span></div><div class="detail-item"><label>Telefono</label><span>' + (w.phone || 'N/A') + '</span></div><div class="detail-item"><label>Email</label><span>' + (w.email || 'N/A') + '</span></div><div class="detail-item"><label>Presupuesto</label><span>' + (w.budget || 'N/A') + '</span></div></div><p style="margin-top:12px; color: var(--text-secondary);">' + (w.description || 'Sin descripcion') + '</p><div style="margin-top:12px; display:flex; gap:8px;"><a href="https://wa.me/' + (w.phone || CONFIG.WHATSAPP) + '?text=Hola ' + (w.name || '') + '! Vimos tu solicitud de ' + (w.service || '') + '..." target="_blank" class="btn btn-primary" style="padding:6px 12px; font-size:0.8rem;"><i class="fab fa-whatsapp"></i> Contactar</a><button class="btn btn-delete-web" data-id="' + w.id + '" style="padding:6px 12px; font-size:0.8rem; background:rgba(244,67,54,0.2); border:1px solid rgba(244,67,54,0.3); color:#f44336; border-radius:8px; cursor:pointer;"><i class="fas fa-trash"></i></button></div></div>';
    }).join('');
    list.innerHTML = html;
    list.querySelectorAll('.btn-delete-web').forEach(function(btn) {
        btn.addEventListener('click', function() { self.deleteWebRequest(parseInt(btn.getAttribute('data-id'))); });
    });
    var clearBtn = document.getElementById('btnClearWeb');
    if (clearBtn) clearBtn.addEventListener('click', function() { self.clearAllWebRequests(); });
};

AdminPanel.prototype.deleteWebRequest = function(id) {
    if (!confirm('Eliminar esta solicitud?')) return;
    if (typeof supabase !== 'undefined' && supabase && CONFIG.SUPABASE_URL !== 'TU_SUPABASE_URL') {
        supabase.from('web_requests').delete().eq('id', id).then(function() {}).catch(function() {});
    }
    DB.delete('web_requests', id);
    this.webRequests = DB.getAll('web_requests');
    this.renderWebRequests();
    this.showToast('Solicitud eliminada', 'warning');
};

AdminPanel.prototype.clearAllWebRequests = function() {
    if (!confirm('Borrar TODAS las solicitudes web? Esta accion no se puede deshacer.')) return;
    if (typeof supabase !== 'undefined' && supabase && CONFIG.SUPABASE_URL !== 'TU_SUPABASE_URL') {
        supabase.from('web_requests').delete().neq('id', 0).then(function() {}).catch(function() {});
    }
    DB.clear('web_requests');
    this.webRequests = [];
    this.renderWebRequests();
    this.showToast('Todas las solicitudes borradas', 'warning');
};

AdminPanel.prototype.renderDonations = function() {
    var list = document.getElementById('donationsList');
    if (!list) return;
    var self = this;
    if (this.donations.length === 0) {
        list.innerHTML = '<div class="empty-state"><i class="fas fa-heart"></i><p>No hay donaciones registradas</p></div><button class="btn btn-primary" id="btnClearDonations" style="margin-top:16px;"><i class="fas fa-trash"></i> Borrar Todas las Donaciones</button>';
        var clearBtn = document.getElementById('btnClearDonations');
        if (clearBtn) clearBtn.addEventListener('click', function() { self.clearAllDonations(); });
        return;
    }
    var html = '<div style="margin-bottom:16px;"><button class="btn btn-primary" id="btnClearDonations" style="padding:8px 16px; font-size:0.85rem;"><i class="fas fa-trash"></i> Borrar Todas las Donaciones</button></div>';
    html += this.donations.map(function(d) {
        return '<div class="donation-item"><div class="order-header"><h4>Donacion</h4><span style="color: var(--gold); font-weight:700;">$' + (d.amount || 0) + ' MXN</span></div><div class="detail-item"><label>Fecha</label><span>' + self.formatDate(d.created_at) + '</span></div><button class="btn btn-delete-donation" data-id="' + d.id + '" style="padding:4px 10px; font-size:0.75rem; background:rgba(244,67,54,0.2); border:1px solid rgba(244,67,54,0.3); color:#f44336; border-radius:8px; cursor:pointer; margin-top:8px;"><i class="fas fa-trash"></i></button></div>';
    }).join('');
    list.innerHTML = html;
    list.querySelectorAll('.btn-delete-donation').forEach(function(btn) {
        btn.addEventListener('click', function() { self.deleteDonation(parseInt(btn.getAttribute('data-id'))); });
    });
    var clearBtn = document.getElementById('btnClearDonations');
    if (clearBtn) clearBtn.addEventListener('click', function() { self.clearAllDonations(); });
};

AdminPanel.prototype.deleteDonation = function(id) {
    if (!confirm('Eliminar esta donacion?')) return;
    if (typeof supabase !== 'undefined' && supabase && CONFIG.SUPABASE_URL !== 'TU_SUPABASE_URL') {
        supabase.from('donations').delete().eq('id', id).then(function() {}).catch(function() {});
    }
    DB.delete('donations', id);
    this.donations = DB.getAll('donations');
    this.renderDonations();
    this.showToast('Donacion eliminada', 'warning');
};

AdminPanel.prototype.clearAllDonations = function() {
    if (!confirm('Borrar TODAS las donaciones? Esta accion no se puede deshacer.')) return;
    if (typeof supabase !== 'undefined' && supabase && CONFIG.SUPABASE_URL !== 'TU_SUPABASE_URL') {
        supabase.from('donations').delete().neq('id', 0).then(function() {}).catch(function() {});
    }
    DB.clear('donations');
    this.donations = [];
    this.renderDonations();
    this.showToast('Todas las donaciones borradas', 'warning');
};

AdminPanel.prototype.setupSettings = function() {
    var self = this;
    var form = document.getElementById('settingsForm');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            self.showToast('Configuracion guardada', 'success');
        });
    }
};

AdminPanel.prototype.setupLiveChat = function() {
    var self = this;
    var replyBtn = document.getElementById('adminChatReplyBtn');
    var replyInput = document.getElementById('adminChatReplyInput');
    var clearBtn = document.getElementById('clearChatBtn');
    if (replyBtn) replyBtn.addEventListener('click', function() { self.sendAdminReply(); });
    if (replyInput) replyInput.addEventListener('keypress', function(e) { if (e.key === 'Enter') self.sendAdminReply(); });
    if (clearBtn) clearBtn.addEventListener('click', function() {
        if (self.selectedClientId && confirm('Limpiar este chat?')) {
            var messages = DB.getAll('live_chat').filter(function(m) { return m.clientId !== self.selectedClientId; });
            localStorage.setItem('3dstudio_live_chat', JSON.stringify(messages));
            self.loadChatClients();
            self.showToast('Chat limpiado', 'info');
        }
    });
};

AdminPanel.prototype.loadChatClients = function() {
    var messages = DB.getAll('live_chat');
    var clients = {};
    messages.forEach(function(m) {
        if (!clients[m.clientId]) {
            clients[m.clientId] = { id: m.clientId, lastMessage: m, unread: 0, messageCount: 0 };
        }
        clients[m.clientId].messageCount++;
        if (m.sender === 'client' && !m.read) clients[m.clientId].unread++;
        if (new Date(m.timestamp) > new Date(clients[m.clientId].lastMessage.timestamp)) {
            clients[m.clientId].lastMessage = m;
        }
    });
    var clientsList = document.getElementById('clientsList');
    if (!clientsList) return;
    var clientArray = Object.values(clients).sort(function(a, b) { return new Date(b.lastMessage.timestamp) - new Date(a.lastMessage.timestamp); });
    var self = this;
    if (clientArray.length === 0) {
        clientsList.innerHTML = '<p style="color: var(--text-muted); font-size:0.9rem;">Sin mensajes de clientes aun</p>';
        return;
    }
    clientsList.innerHTML = clientArray.map(function(c) {
        var time = new Date(c.lastMessage.timestamp).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
        var isSelected = self.selectedClientId === c.id ? 'style="border-color: var(--gold); background: rgba(212,175,55,0.1);"' : '';
        return '<div class="chat-client-item" data-client-id="' + c.id + '" ' + isSelected + ' style="padding:12px; border:1px solid rgba(255,255,255,0.1); border-radius:8px; margin-bottom:8px; cursor:pointer; display:flex; justify-content:space-between; align-items:center; transition: all 0.3s;"><div><strong>Cliente ' + c.id.substring(0, 8) + '</strong><br><span style="font-size:0.8rem; color: var(--text-muted);">' + time + ' - ' + c.messageCount + ' mensajes</span></div>' + (c.unread > 0 ? '<span style="background: var(--danger); color:white; padding:2px 8px; border-radius:50px; font-size:0.75rem; font-weight:700;">' + c.unread + ' nuevo</span>' : '') + '</div>';
    }).join('');
    clientsList.querySelectorAll('.chat-client-item').forEach(function(item) {
        item.addEventListener('click', function() {
            self.selectedClientId = item.getAttribute('data-client-id');
            self.loadChatConversation();
            self.loadChatClients();
        });
    });
};

AdminPanel.prototype.loadChatConversation = function() {
    if (!this.selectedClientId) return;
    var conversation = document.getElementById('chatConversation');
    var noChat = document.getElementById('noChatSelected');
    var messagesContainer = document.getElementById('chatMessages');
    var clientName = document.getElementById('chatClientName');
    if (conversation) conversation.style.display = 'block';
    if (noChat) noChat.style.display = 'none';
    if (clientName) clientName.textContent = 'Cliente ' + this.selectedClientId.substring(0, 8);
    var messages = DB.getAll('live_chat').filter(function(m) { return m.clientId === this.selectedClientId; }.bind(this));
    if (!messagesContainer) return;
    messagesContainer.innerHTML = '';
    var self = this;
    messages.forEach(function(m) {
        var isClient = m.sender === 'client';
        var time = new Date(m.timestamp).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
        var msgDiv = document.createElement('div');
        msgDiv.style.cssText = 'margin-bottom:12px; display:flex; ' + (isClient ? '' : 'justify-content:flex-end;');
        msgDiv.innerHTML = '<div style="max-width:70%; padding:10px 14px; border-radius:12px; ' + (isClient ? 'background: rgba(255,255,255,0.1);' : 'background: linear-gradient(135deg, #B8960C, #D4AF37); color:#000;') + '"><p style="margin:0; font-size:0.9rem;">' + m.text + '</p><span style="font-size:0.7rem; opacity:0.7; display:block; margin-top:4px;">' + time + '</span></div>';
        messagesContainer.appendChild(msgDiv);
    });
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    var unreadMessages = messages.filter(function(m) { return m.sender === 'client' && !m.read; });
    unreadMessages.forEach(function(m) { DB.update('live_chat', m.id, { read: true }); });
};

AdminPanel.prototype.sendAdminReply = function() {
    var input = document.getElementById('adminChatReplyInput');
    if (!input || !this.selectedClientId) return;
    var text = input.value.trim();
    if (!text) return;
    var msg = {
        id: Date.now(),
        clientId: this.selectedClientId,
        text: text,
        sender: 'admin',
        timestamp: new Date().toISOString(),
        read: true
    };
    DB.save('live_chat', msg);
    input.value = '';
    this.loadChatConversation();
    this.showToast('Respuesta enviada', 'success');
};

AdminPanel.prototype.startChatPolling = function() {
    var self = this;
    this.stopChatPolling();
    this.chatPollingInterval = setInterval(function() {
        if (self.selectedClientId) self.loadChatConversation();
        self.loadChatClients();
    }, 2000);
};

AdminPanel.prototype.stopChatPolling = function() {
    if (this.chatPollingInterval) {
        clearInterval(this.chatPollingInterval);
        this.chatPollingInterval = null;
    }
};

AdminPanel.prototype.timeAgo = function(date) {
    if (!date) return '';
    var now = new Date();
    var then = new Date(date);
    var diff = Math.floor((now - then) / 1000);
    if (diff < 60) return 'Hace un momento';
    if (diff < 3600) return 'Hace ' + Math.floor(diff / 60) + ' min';
    if (diff < 86400) return 'Hace ' + Math.floor(diff / 3600) + ' hrs';
    return 'Hace ' + Math.floor(diff / 86400) + ' dias';
};

AdminPanel.prototype.formatDate = function(date) {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('es-MX', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
};

AdminPanel.prototype.showToast = function(message, type) {
    type = type || 'info';
    var container = document.getElementById('adminToastContainer');
    if (!container) return;
    var toast = document.createElement('div');
    toast.className = 'toast glass ' + type;
    var icons = { success: '', error: '', warning: '', info: '' };
    toast.innerHTML = '<span>' + (icons[type] || '') + '</span><span>' + message + '</span>';
    container.appendChild(toast);
    setTimeout(function() {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(50px)';
        setTimeout(function() { toast.remove(); }, 300);
    }, 4000);
};

document.addEventListener('DOMContentLoaded', function() {
    window.admin = new AdminPanel();
});
