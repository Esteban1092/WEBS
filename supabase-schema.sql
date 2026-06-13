-- =============================================
-- 3D Studio - Supabase Database Schema
-- Ejecuta este SQL en el SQL Editor de Supabase
-- =============================================

CREATE TABLE IF NOT EXISTS products (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'figuras',
    price INTEGER NOT NULL DEFAULT 0,
    emoji TEXT DEFAULT '📦',
    description TEXT,
    image_url TEXT,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
    id BIGSERIAL PRIMARY KEY,
    product_id BIGINT REFERENCES products(id),
    product_name TEXT,
    price INTEGER DEFAULT 0,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    location TEXT,
    details TEXT,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ideas (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    type TEXT DEFAULT 'figura',
    description TEXT,
    status TEXT DEFAULT 'new',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS web_requests (
    id BIGSERIAL PRIMARY KEY,
    service TEXT NOT NULL,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    description TEXT,
    budget TEXT,
    status TEXT DEFAULT 'new',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS donations (
    id BIGSERIAL PRIMARY KEY,
    amount INTEGER NOT NULL,
    donor_name TEXT,
    donor_email TEXT,
    stripe_session_id TEXT,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS settings (
    id BIGSERIAL PRIMARY KEY,
    key TEXT UNIQUE NOT NULL,
    value TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO settings (key, value) VALUES
    ('business_name', '3D Studio'),
    ('whatsapp', '525527729551'),
    ('instagram', 'esteban__20108'),
    ('email', 'estebanjesusgonzalezflores@gmail.com'),
    ('location', 'Chalco, Estado de México')
ON CONFLICT (key) DO NOTHING;

INSERT INTO products (name, category, price, emoji, description) VALUES
    ('Dragón Artístico', 'figuras', 350, '🐉', 'Figura decorativa de dragón con detalles intricados'),
    ('Soporte para Celular', 'funcional', 120, '📱', 'Soporte ergonómico ajustable para cualquier celular'),
    ('Macetero Geométrico', 'decoracion', 200, '🪴', 'Macetero moderno con diseño geométrico'),
    ('Gear Fidget', 'funcional', 80, '⚙️', 'Engranaje giratorio antiestrés'),
    ('Groot Mini', 'figuras', 250, '🌳', 'Figura coleccionable de Groot'),
    ('Lámpara Luna', 'decoracion', 450, '🌙', 'Lámpara decorativa con forma de luna'),
    ('Organizador USB', 'funcional', 150, '🔌', 'Organizador de cables y USBs'),
    ('Tu Idea Custom', 'personalizado', 0, '💡', 'Envíanos tu diseño y lo hacemos realidad');

ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE web_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Products are viewable by everyone" ON products FOR SELECT USING (true);
CREATE POLICY "Orders are viewable by everyone" ON orders FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Ideas are viewable by everyone" ON ideas FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Web requests are viewable by everyone" ON web_requests FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Donations are viewable by everyone" ON donations FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Settings are viewable by everyone" ON settings FOR ALL USING (true) WITH CHECK (true);
