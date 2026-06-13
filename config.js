const CONFIG = {
    SUPABASE_URL: 'https://wbjphgrtbervyqgxtzkw.supabase.co',
    SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndianBoZ3J0YmVydnlxZ3h0emt3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEzNzI4MjcsImV4cCI6MjA5Njk0ODgyN30.Wyrhxk9dxOLGU0Ep_3-yQVRuvGhGzf4Dxm1-TAwrLsE',
    STRIPE_PUBLISHABLE_KEY: 'pk_live_51TSJFbRsMQje2ZkMG6tpwzSwf8HsmPkQmP45tH2wXb6CVEsa3sSJMPrFyDyPu4vVQH4OBOVDeMYYqitKLy3DJhfU00Fqd0xLIC',
    ADMIN_USER: 'admin',
    ADMIN_PASS: 'admin3d2026',
    WHATSAPP: '525527729551',
    INSTAGRAM: 'esteban__20108',
    EMAIL: 'estebanjesusgonzalezflores@gmail.com',
    LOCATION: 'Chalco, Estado de Mexico',
    BUSINESS_NAME: '3D Studio',
    ADMIN_HOURS: '3:00 PM - 9:00 PM'
};

var supabase = null;
var stripe = null;

var DB = {
    save: function(key, data) {
        var items = DB.getAll(key);
        data.id = data.id || Date.now();
        data.created_at = data.created_at || new Date().toISOString();
        items.push(data);
        localStorage.setItem('3dstudio_' + key, JSON.stringify(items));
        return data;
    },
    getAll: function(key) {
        try {
            return JSON.parse(localStorage.getItem('3dstudio_' + key)) || [];
        } catch(e) { return []; }
    },
    update: function(key, id, updates) {
        var items = DB.getAll(key);
        var idx = items.findIndex(function(i) { return i.id === id; });
        if (idx !== -1) {
            items[idx] = Object.assign({}, items[idx], updates);
            localStorage.setItem('3dstudio_' + key, JSON.stringify(items));
        }
    },
    delete: function(key, id) {
        var items = DB.getAll(key).filter(function(i) { return i.id !== id; });
        localStorage.setItem('3dstudio_' + key, JSON.stringify(items));
    },
    clear: function(key) {
        localStorage.removeItem('3dstudio_' + key);
    }
};

function sendWhatsAppNotification(message) {
    var encoded = encodeURIComponent(message);
    var url = 'https://wa.me/' + CONFIG.WHATSAPP + '?text=' + encoded;
    var link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    setTimeout(function() { document.body.removeChild(link); }, 1000);
}

function initSupabase() {
    try {
        if (typeof window.supabase !== 'undefined' && CONFIG.SUPABASE_URL !== 'TU_SUPABASE_URL') {
            supabase = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
            console.log('Supabase conectado');
            return true;
        } else {
            console.log('Supabase NO configurado - usando localStorage + WhatsApp');
            return false;
        }
    } catch (e) {
        console.log('Error Supabase:', e);
        return false;
    }
}

function initStripe() {
    try {
        if (typeof Stripe !== 'undefined') {
            stripe = Stripe(CONFIG.STRIPE_PUBLISHABLE_KEY);
            console.log('Stripe conectado');
        }
    } catch (e) {
        console.warn('Stripe no disponible');
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() { initSupabase(); initStripe(); });
} else {
    initSupabase();
    initStripe();
}
