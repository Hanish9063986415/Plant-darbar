-- Plant Darbar Database Schema for Supabase
-- This schema replicates the JSON structure in a relational database

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Categories table
CREATE TABLE categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    type TEXT NOT NULL CHECK (type IN ('product', 'service')),
    color TEXT,
    icon TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Products table
CREATE TABLE products (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    price TEXT NOT NULL,
    category TEXT REFERENCES categories(id),
    requirements TEXT,
    image TEXT,
    tags TEXT,
    product_details JSONB,
    expected_date TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Services table
CREATE TABLE services (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    price TEXT NOT NULL,
    image TEXT,
    tags TEXT,
    status TEXT DEFAULT 'active',
    icon TEXT,
    features JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- News articles table
CREATE TABLE news (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT,
    image TEXT,
    date TEXT,
    tags TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- New arrivals table
CREATE TABLE arrivals (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    price TEXT NOT NULL,
    description TEXT,
    date TEXT,
    badges TEXT,
    image TEXT,
    tags TEXT,
    product_id TEXT REFERENCES products(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sections table (for dynamic content)
CREATE TABLE sections (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    type TEXT NOT NULL,
    content JSONB NOT NULL,
    status TEXT DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Reviews table
CREATE TABLE reviews (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    location TEXT,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Repurposed items table
CREATE TABLE repurposed (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    type TEXT,
    before_description TEXT,
    after_description TEXT,
    before_image TEXT,
    after_image TEXT,
    process_steps JSONB,
    environmental_impact TEXT,
    status TEXT DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Email subscriptions table
CREATE TABLE email_subscriptions (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    name TEXT,
    status TEXT DEFAULT 'active',
    subscribed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    unsubscribe_token TEXT UNIQUE
);

-- Admins table
CREATE TABLE admins (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sessions table
CREATE TABLE sessions (
    token TEXT PRIMARY KEY,
    username TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Contact form submissions
CREATE TABLE contacts (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_tags ON products USING GIN(to_tsvector('english', tags));
CREATE INDEX idx_services_status ON services(status);
CREATE INDEX idx_news_date ON news(date);
CREATE INDEX idx_arrivals_date ON arrivals(date);
CREATE INDEX idx_reviews_status ON reviews(status);
CREATE INDEX idx_reviews_rating ON reviews(rating);
CREATE INDEX idx_sections_type ON sections(type);
CREATE INDEX idx_sections_status ON sections(status);
CREATE INDEX idx_email_subscriptions_email ON email_subscriptions(email);
CREATE INDEX idx_sessions_username ON sessions(username);
CREATE INDEX idx_contacts_created_at ON contacts(created_at);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add updated_at triggers
CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_services_updated_at BEFORE UPDATE ON services FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_news_updated_at BEFORE UPDATE ON news FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_arrivals_updated_at BEFORE UPDATE ON arrivals FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_sections_updated_at BEFORE UPDATE ON sections FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON reviews FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_repurposed_updated_at BEFORE UPDATE ON repurposed FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_email_subscriptions_updated_at BEFORE UPDATE ON email_subscriptions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_admins_updated_at BEFORE UPDATE ON admins FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default data
INSERT INTO categories (id, name, description, type, color, icon, created_at) VALUES
('indoor___balcony_plants', 'Indoor & Balcony Plants', '', 'product', '#249431', '', NOW()),
('succulents', 'Succulents', '', 'product', '#45a71b', '', NOW()),
('saplings', 'Saplings', '', 'product', '#22891a', '', NOW()),
('hand_crafted_bottles', 'Handcrafted Bottles', 'completely hand made', 'product', '#57813b', '', NOW()),
('gardening', 'Gardening', 'Outdoor gardening and landscape services', 'service', '#2d5a27', 'fas fa-seedling', NOW()),
('plant_care', 'Plant Care', 'Indoor and outdoor plant care services', 'service', '#4a7c59', 'fas fa-spa', NOW());

-- Insert default admin (password: admin123)
INSERT INTO admins (id, username, password_hash) VALUES
('admin-1', 'admin', '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9');

-- Enable Row Level Security (RLS)
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE news ENABLE ROW LEVEL SECURITY;
ALTER TABLE arrivals ENABLE ROW LEVEL SECURITY;
ALTER TABLE sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE repurposed ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access
CREATE POLICY "Public read access for categories" ON categories FOR SELECT USING (true);
CREATE POLICY "Public read access for products" ON products FOR SELECT USING (true);
CREATE POLICY "Public read access for services" ON services FOR SELECT USING (true);
CREATE POLICY "Public read access for news" ON news FOR SELECT USING (true);
CREATE POLICY "Public read access for arrivals" ON arrivals FOR SELECT USING (true);
CREATE POLICY "Public read access for sections" ON sections FOR SELECT USING (true);
CREATE POLICY "Public read access for reviews" ON reviews FOR SELECT USING (status = 'approved');
CREATE POLICY "Public read access for repurposed" ON repurposed FOR SELECT USING (true);

-- Create policies for public write access (for forms)
CREATE POLICY "Public insert access for reviews" ON reviews FOR INSERT WITH CHECK (true);
CREATE POLICY "Public insert access for contacts" ON contacts FOR INSERT WITH CHECK (true);
CREATE POLICY "Public insert access for email subscriptions" ON email_subscriptions FOR INSERT WITH CHECK (true);

-- Create policies for admin access (requires authentication)
CREATE POLICY "Admin full access for categories" ON categories FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access for products" ON products FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access for services" ON services FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access for news" ON news FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access for arrivals" ON arrivals FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access for sections" ON sections FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access for reviews" ON reviews FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access for repurposed" ON repurposed FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access for email subscriptions" ON email_subscriptions FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access for contacts" ON contacts FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access for admins" ON admins FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access for sessions" ON sessions FOR ALL USING (auth.role() = 'authenticated');
