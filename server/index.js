import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = 'generous-mediwaves-secret-key-2024';

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || true,
  credentials: true
}));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Database setup with promise wrapper
const db = new sqlite3.Database(path.join(__dirname, 'mediwaves.db'));

// Promisify database methods
const dbRun = (sql, params = []) => new Promise((resolve, reject) => {
  db.run(sql, params, function(err) {
    if (err) reject(err);
    else resolve(this);
  });
});

const dbGet = (sql, params = []) => new Promise((resolve, reject) => {
  db.get(sql, params, (err, row) => {
    if (err) reject(err);
    else resolve(row);
  });
});

const dbAll = (sql, params = []) => new Promise((resolve, reject) => {
  db.all(sql, params, (err, rows) => {
    if (err) reject(err);
    else resolve(rows);
  });
});

const dbExec = (sql) => new Promise((resolve, reject) => {
  db.exec(sql, (err) => {
    if (err) reject(err);
    else resolve();
  });
});

// Initialize database
async function initDatabase() {
  console.log('Initializing database...');
  
  // Create tables
  await dbExec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT DEFAULT 'admin',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await dbExec(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT,
      image_url TEXT,
      is_active INTEGER DEFAULT 1,
      sort_order INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await dbExec(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT,
      short_description TEXT,
      price REAL NOT NULL,
      sale_price REAL,
      sku TEXT UNIQUE,
      category_id TEXT,
      images TEXT,
      thumbnail TEXT,
      stock INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      is_featured INTEGER DEFAULT 0,
      requires_prescription INTEGER DEFAULT 0,
      dosage TEXT,
      manufacturer TEXT,
      expiry_date DATE,
      meta_title TEXT,
      meta_description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    )
  `);

  await dbExec(`
    CREATE TABLE IF NOT EXISTS content_pages (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      content TEXT,
      meta_title TEXT,
      meta_description TEXT,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await dbExec(`
    CREATE TABLE IF NOT EXISTS site_settings (
      id TEXT PRIMARY KEY,
      key TEXT UNIQUE NOT NULL,
      value TEXT,
      type TEXT DEFAULT 'string',
      description TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await dbExec(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_email TEXT,
      user_name TEXT,
      user_phone TEXT,
      user_address TEXT,
      items TEXT,
      subtotal REAL,
      tax REAL,
      shipping REAL,
      total REAL,
      status TEXT DEFAULT 'pending',
      payment_status TEXT DEFAULT 'pending',
      payment_method TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create default admin user
  console.log('Checking for existing admin...');
  const existingAdmin = await dbGet('SELECT * FROM users WHERE email = ?', ['admin@generousmediwaves.com']);
  console.log('Existing admin:', existingAdmin);
  if (!existingAdmin) {
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    const adminId = uuidv4();
    console.log('Creating admin with id:', adminId);
    console.log('Params:', [adminId, 'admin@generousmediwaves.com', hashedPassword, 'Admin User', 'admin']);
    await dbRun(`
      INSERT INTO users (id, email, password, name, role)
      VALUES (?, ?, ?, ?, ?)
    `, [adminId, 'admin@generousmediwaves.com', hashedPassword, 'Admin User', 'admin']);
    console.log('Default admin created: admin@generousmediwaves.com / admin123');
  }

  // Create default categories
  const defaultCategories = [
    { name: 'Prescription Medicines', slug: 'prescription-medicines', description: 'Doctor prescribed medications', sort_order: 1 },
    { name: 'Over the Counter', slug: 'over-the-counter', description: 'No prescription required', sort_order: 2 },
    { name: 'Health & Wellness', slug: 'health-wellness', description: 'Vitamins, supplements, wellness products', sort_order: 3 },
    { name: 'Personal Care', slug: 'personal-care', description: 'Skincare, haircare, hygiene products', sort_order: 4 },
    { name: 'Medical Devices', slug: 'medical-devices', description: 'Equipment, monitors, aids', sort_order: 5 },
    { name: 'Baby & Mother Care', slug: 'baby-mother-care', description: 'Products for infants and mothers', sort_order: 6 }
  ];

  for (const cat of defaultCategories) {
    const exists = await dbGet('SELECT * FROM categories WHERE slug = ?', [cat.slug]);
    if (!exists) {
      await dbRun(`
        INSERT INTO categories (id, name, slug, description, sort_order)
        VALUES (?, ?, ?, ?, ?)
      `, [uuidv4(), cat.name, cat.slug, cat.description, cat.sort_order]);
    }
  }

  // Create default site settings
  const defaultSettings = [
    { key: 'site_name', value: 'Generous Mediwaves', type: 'string', description: 'Website name' },
    { key: 'site_tagline', value: 'Your Trusted Pharmacy Partner', type: 'string', description: 'Website tagline' },
    { key: 'site_logo', value: '/uploads/logo.webp', type: 'image', description: 'Site logo path' },
    { key: 'primary_color', value: '#006D77', type: 'string', description: 'Primary brand color' },
    { key: 'secondary_color', value: '#83C5BE', type: 'string', description: 'Secondary brand color' },
    { key: 'accent_color', value: '#E29578', type: 'string', description: 'Accent color' },
    { key: 'background_color', value: '#F4F4F4', type: 'string', description: 'Background color' },
    { key: 'text_color', value: '#2C2C2C', type: 'string', description: 'Primary text color' },
    { key: 'contact_phone', value: '+91 1800-123-4567', type: 'string', description: 'Contact phone' },
    { key: 'contact_email', value: 'support@generousmediwaves.com', type: 'string', description: 'Contact email' },
    { key: 'contact_address', value: '123 Medical Plaza, Health City, HC 12345', type: 'string', description: 'Contact address' },
    { key: 'free_shipping_threshold', value: '500', type: 'string', description: 'Free shipping minimum order' },
    { key: 'currency_symbol', value: '₹', type: 'string', description: 'Currency symbol' },
    { key: 'tax_rate', value: '18', type: 'number', description: 'Tax rate percentage' }
  ];

  for (const setting of defaultSettings) {
    const exists = await dbGet('SELECT * FROM site_settings WHERE key = ?', [setting.key]);
    if (!exists) {
      await dbRun(`
        INSERT INTO site_settings (id, key, value, type, description)
        VALUES (?, ?, ?, ?, ?)
      `, [uuidv4(), setting.key, setting.value, setting.type, setting.description]);
    }
  }

  // Create default content pages
  const defaultPages = [
    {
      slug: 'about-us',
      title: 'About Us',
      content: `<h2>Welcome to Generous Mediwaves</h2><p>We are your trusted online pharmacy, dedicated to providing quality medicines and healthcare products at affordable prices. Our mission is to make healthcare accessible to everyone.</p><h3>Our Values</h3><ul><li><strong>Quality:</strong> We source only from licensed manufacturers</li><li><strong>Affordability:</strong> Competitive prices with regular discounts</li><li><strong>Convenience:</strong> Order from home, delivered to your door</li><li><strong>Trust:</strong> Licensed pharmacy with certified pharmacists</li></ul>`,
      meta_title: 'About Generous Mediwaves - Your Trusted Online Pharmacy',
      meta_description: 'Learn about Generous Mediwaves, your trusted online pharmacy for quality medicines and healthcare products.'
    },
    {
      slug: 'contact-us',
      title: 'Contact Us',
      content: `<h2>Get in Touch</h2><p>We'd love to hear from you. Reach out to our team for any queries or assistance.</p><h3>Contact Information</h3><p><strong>Phone:</strong> +91 1800-123-4567<br><strong>Email:</strong> support@generousmediwaves.com<br><strong>Address:</strong> 123 Medical Plaza, Health City, HC 12345</p><h3>Business Hours</h3><p>Monday - Saturday: 9:00 AM - 9:00 PM<br>Sunday: 10:00 AM - 6:00 PM</p>`,
      meta_title: 'Contact Generous Mediwaves - Online Pharmacy Support',
      meta_description: 'Contact Generous Mediwaves customer support for orders, prescriptions, and general inquiries.'
    },
    {
      slug: 'privacy-policy',
      title: 'Privacy Policy',
      content: `<h2>Privacy Policy</h2><p>Last updated: January 2024</p><p>Generous Mediwaves respects your privacy. This policy explains how we collect, use, and protect your information.</p><h3>Information We Collect</h3><ul><li>Personal information (name, email, phone, address)</li><li>Order history and preferences</li><li>Prescription information (securely stored)</li></ul><h3>How We Use Your Information</h3><ul><li>Process and fulfill orders</li><li>Communicate about your orders</li><li>Improve our services</li><li>Comply with legal requirements</li></ul>`,
      meta_title: 'Privacy Policy - Generous Mediwaves',
      meta_description: 'Read Generous Mediwaves privacy policy to understand how we protect your personal information.'
    },
    {
      slug: 'terms-conditions',
      title: 'Terms & Conditions',
      content: `<h2>Terms & Conditions</h2><p>Last updated: January 2024</p><p>By using Generous Mediwaves, you agree to these terms and conditions.</p><h3>Ordering</h3><ul><li>Prescription medicines require valid prescription</li><li>Prices subject to change without notice</li><li>We reserve the right to limit quantities</li></ul><h3>Shipping & Delivery</h3><ul><li>Free shipping on orders above ₹500</li><li>Delivery within 2-5 business days</li><li>Tracking provided for all orders</li></ul><h3>Returns & Refunds</h3><ul><li>Medicines cannot be returned once dispatched</li><li>Damaged/incorrect items replaced within 48 hours</li><li>Refunds processed within 7-10 business days</li></ul>`,
      meta_title: 'Terms & Conditions - Generous Mediwaves',
      meta_description: 'Read the terms and conditions for using Generous Mediwaves online pharmacy services.'
    }
  ];

  for (const page of defaultPages) {
    const exists = await dbGet('SELECT * FROM content_pages WHERE slug = ?', [page.slug]);
    if (!exists) {
      await dbRun(`
        INSERT INTO content_pages (id, slug, title, content, meta_title, meta_description)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [uuidv4(), page.slug, page.title, page.content, page.meta_title, page.meta_description]);
    }
  }

  console.log('Database initialized successfully');
}

// Initialize database before starting server
initDatabase().then(() => {
  // Multer setup for file uploads
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, path.join(__dirname, 'uploads'));
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `${uuidv4()}${ext}`);
    }
  });

  const upload = multer({ 
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
    fileFilter: (req, file, cb) => {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
      if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('Invalid file type. Only JPEG, PNG, WebP, and GIF allowed.'));
      }
    }
  });

  // Auth middleware
  const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) return res.status(401).json({ error: 'Access token required' });
    
    jwt.verify(token, JWT_SECRET, (err, user) => {
      if (err) return res.status(403).json({ error: 'Invalid token' });
      req.user = user;
      next();
    });
  };

  // ==================== AUTH ROUTES ====================
  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await dbGet('SELECT * FROM users WHERE email = ?', [email]);
    
    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  });

  app.post('/api/auth/register', authenticateToken, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
    
    const { email, password, name } = req.body;
    const existing = await dbGet('SELECT * FROM users WHERE email = ?', [email]);
    if (existing) return res.status(400).json({ error: 'Email already exists' });
    
    const hashedPassword = bcrypt.hashSync(password, 10);
    const id = uuidv4();
    await dbRun('INSERT INTO users (id, email, password, name) VALUES (?, ?, ?, ?)', [id, email, hashedPassword, name]);
    
    res.json({ id, email, name });
  });

  app.get('/api/auth/me', authenticateToken, async (req, res) => {
    const user = await dbGet('SELECT id, email, name, role FROM users WHERE id = ?', [req.user.id]);
    res.json(user);
  });

  // ==================== CATEGORIES ROUTES ====================
  app.get('/api/categories', async (req, res) => {
    const categories = await dbAll('SELECT * FROM categories WHERE is_active = 1 ORDER BY sort_order, name');
    res.json(categories);
  });

  app.get('/api/admin/categories', authenticateToken, async (req, res) => {
    const categories = await dbAll('SELECT * FROM categories ORDER BY sort_order, name');
    res.json(categories);
  });

  app.post('/api/admin/categories', authenticateToken, upload.single('image'), async (req, res) => {
    const { name, slug, description, sort_order, is_active } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;
    
    const id = uuidv4();
    await dbRun(`
      INSERT INTO categories (id, name, slug, description, image_url, sort_order, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [id, name, slug, description, image_url, sort_order || 0, is_active ? 1 : 0]);
    
    res.json({ id, name, slug, description, image_url, sort_order: sort_order || 0, is_active: is_active ? 1 : 0 });
  });

  app.put('/api/admin/categories/:id', authenticateToken, upload.single('image'), async (req, res) => {
    const { name, slug, description, sort_order, is_active } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : req.body.current_image;
    
    await dbRun(`
      UPDATE categories SET name = ?, slug = ?, description = ?, image_url = ?, sort_order = ?, is_active = ?
      WHERE id = ?
    `, [name, slug, description, image_url, sort_order || 0, is_active ? 1 : 0, req.params.id]);
    
    res.json({ success: true });
  });

  app.delete('/api/admin/categories/:id', authenticateToken, async (req, res) => {
    await dbRun('DELETE FROM categories WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  });

  // ==================== PRODUCTS ROUTES ====================
  app.get('/api/products', async (req, res) => {
    const { category, featured, search, limit, offset, sort } = req.query;
    let query = 'SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.is_active = 1';
    const params = [];
    
    if (category) {
      query += ' AND c.slug = ?';
      params.push(category);
    }
    if (featured === 'true') {
      query += ' AND p.is_featured = 1';
    }
    if (search) {
      query += ' AND (p.name LIKE ? OR p.description LIKE ? OR p.short_description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    
    switch (sort) {
      case 'price_asc': query += ' ORDER BY p.price ASC'; break;
      case 'price_desc': query += ' ORDER BY p.price DESC'; break;
      case 'name_asc': query += ' ORDER BY p.name ASC'; break;
      case 'newest': query += ' ORDER BY p.created_at DESC'; break;
      default: query += ' ORDER BY p.is_featured DESC, p.created_at DESC';
    }
    
    if (limit) {
      query += ' LIMIT ?';
      params.push(parseInt(limit));
      if (offset) {
        query += ' OFFSET ?';
        params.push(parseInt(offset));
      }
    }
    
    const products = await dbAll(query, params);
    products.forEach(p => {
      p.images = p.images ? JSON.parse(p.images) : [];
    });
    res.json(products);
  });

  app.get('/api/products/:slug', async (req, res) => {
    const product = await dbGet(`
      SELECT p.*, c.name as category_name, c.slug as category_slug 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
      WHERE p.slug = ? AND p.is_active = 1
    `, [req.params.slug]);
    
    if (!product) return res.status(404).json({ error: 'Product not found' });
    
    product.images = product.images ? JSON.parse(product.images) : [];
    res.json(product);
  });

  app.get('/api/admin/products', authenticateToken, async (req, res) => {
    const { search, category, page = 1, limit = 20 } = req.query;
    let query = 'SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE 1=1';
    const params = [];
    
    if (search) {
      query += ' AND (p.name LIKE ? OR p.sku LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (category) {
      query += ' AND p.category_id = ?';
      params.push(category);
    }
    
    query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit));
    
    const products = await dbAll(query, params);
    const countQuery = 'SELECT COUNT(*) as count FROM products WHERE 1=1' + (search ? ' AND (name LIKE ? OR sku LIKE ?)' : '') + (category ? ' AND category_id = ?' : '');
    const countParams = params.slice(0, -2);
    const totalResult = await dbGet(countQuery, countParams);
    
    products.forEach(p => {
      p.images = p.images ? JSON.parse(p.images) : [];
    });
    
    res.json({ products, total: totalResult.count, page: parseInt(page), limit: parseInt(limit) });
  });

  app.post('/api/admin/products', authenticateToken, upload.array('images', 10), async (req, res) => {
    const { 
      name, slug, description, short_description, price, sale_price, sku, 
      category_id, stock, is_active, is_featured, requires_prescription,
      dosage, manufacturer, expiry_date, meta_title, meta_description
    } = req.body;
    
    const images = req.files ? req.files.map(f => `/uploads/${f.filename}`) : [];
    const thumbnail = images[0] || null;
    const id = uuidv4();
    
    await dbRun(`
      INSERT INTO products (
        id, name, slug, description, short_description, price, sale_price, sku,
        category_id, images, thumbnail, stock, is_active, is_featured,
        requires_prescription, dosage, manufacturer, expiry_date,
        meta_title, meta_description
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [id, name, slug, description, short_description, price, sale_price || null, sku,
      category_id || null, JSON.stringify(images), thumbnail, stock || 0,
      is_active ? 1 : 0, is_featured ? 1 : 0, requires_prescription ? 1 : 0,
      dosage, manufacturer, expiry_date || null, meta_title, meta_description
    ]);
    
    res.json({ id, ...req.body, images, thumbnail });
  });

  app.put('/api/admin/products/:id', authenticateToken, upload.array('images', 10), async (req, res) => {
    const { 
      name, slug, description, short_description, price, sale_price, sku, 
      category_id, stock, is_active, is_featured, requires_prescription,
      dosage, manufacturer, expiry_date, meta_title, meta_description,
      existing_images
    } = req.body;
    
    let images = existing_images ? JSON.parse(existing_images) : [];
    if (req.files && req.files.length > 0) {
      images = [...images, ...req.files.map(f => `/uploads/${f.filename}`)];
    }
    const thumbnail = images[0] || null;
    
    await dbRun(`
      UPDATE products SET
        name = ?, slug = ?, description = ?, short_description = ?, price = ?, sale_price = ?, sku = ?,
        category_id = ?, images = ?, thumbnail = ?, stock = ?, is_active = ?, is_featured = ?,
        requires_prescription = ?, dosage = ?, manufacturer = ?, expiry_date = ?,
        meta_title = ?, meta_description = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [name, slug, description, short_description, price, sale_price || null, sku,
      category_id || null, JSON.stringify(images), thumbnail, stock || 0,
      is_active ? 1 : 0, is_featured ? 1 : 0, requires_prescription ? 1 : 0,
      dosage, manufacturer, expiry_date || null, meta_title, meta_description, req.params.id
    ]);
    
    res.json({ success: true });
  });

  app.delete('/api/admin/products/:id', authenticateToken, async (req, res) => {
    await dbRun('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  });

  app.delete('/api/admin/products/:id/images', authenticateToken, async (req, res) => {
    const { imageUrl } = req.body;
    const product = await dbGet('SELECT images FROM products WHERE id = ?', [req.params.id]);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    
    let images = JSON.parse(product.images || '[]');
    images = images.filter(img => img !== imageUrl);
    const thumbnail = images[0] || null;
    
    await dbRun('UPDATE products SET images = ?, thumbnail = ? WHERE id = ?', [JSON.stringify(images), thumbnail, req.params.id]);
    res.json({ success: true });
  });

  // ==================== CONTENT PAGES ROUTES ====================
  app.get('/api/pages/:slug', async (req, res) => {
    const page = await dbGet('SELECT * FROM content_pages WHERE slug = ? AND is_active = 1', [req.params.slug]);
    if (!page) return res.status(404).json({ error: 'Page not found' });
    res.json(page);
  });

  app.get('/api/admin/pages', authenticateToken, async (req, res) => {
    const pages = await dbAll('SELECT * FROM content_pages ORDER BY created_at DESC');
    res.json(pages);
  });

  app.post('/api/admin/pages', authenticateToken, async (req, res) => {
    const { slug, title, content, meta_title, meta_description, is_active } = req.body;
    const id = uuidv4();
    
    await dbRun(`
      INSERT INTO content_pages (id, slug, title, content, meta_title, meta_description, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [id, slug, title, content, meta_title, meta_description, is_active ? 1 : 0]);
    
    res.json({ id, ...req.body });
  });

  app.put('/api/admin/pages/:id', authenticateToken, async (req, res) => {
    const { slug, title, content, meta_title, meta_description, is_active } = req.body;
    
    await dbRun(`
      UPDATE content_pages SET slug = ?, title = ?, content = ?, meta_title = ?, meta_description = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [slug, title, content, meta_title, meta_description, is_active ? 1 : 0, req.params.id]);
    
    res.json({ success: true });
  });

  app.delete('/api/admin/pages/:id', authenticateToken, async (req, res) => {
    await dbRun('DELETE FROM content_pages WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  });

  // ==================== SITE SETTINGS ROUTES ====================
  app.get('/api/settings', async (req, res) => {
    const settings = await dbAll('SELECT key, value, type FROM site_settings');
    const settingsObj = {};
    settings.forEach(s => {
      if (s.type === 'json') {
        settingsObj[s.key] = JSON.parse(s.value || '{}');
      } else {
        settingsObj[s.key] = s.value;
      }
    });
    res.json(settingsObj);
  });

  app.get('/api/admin/settings', authenticateToken, async (req, res) => {
    const settings = await dbAll('SELECT * FROM site_settings ORDER BY key');
    res.json(settings);
  });

  app.put('/api/admin/settings/:key', authenticateToken, upload.single('value'), async (req, res) => {
    const { value, type } = req.body;
    let finalValue = value;
    
    if (req.file) {
      finalValue = `/uploads/${req.file.filename}`;
    } else if (type === 'json') {
      finalValue = JSON.stringify(JSON.parse(value || '{}'));
    }
    
    await dbRun(`
      UPDATE site_settings SET value = ?, updated_at = CURRENT_TIMESTAMP WHERE key = ?
    `, [finalValue, req.params.key]);
    
    res.json({ success: true });
  });

  // ==================== ORDERS ROUTES ====================
  app.post('/api/orders', async (req, res) => {
    const { items, user_email, user_name, user_phone, user_address, payment_method, notes } = req.body;
    
    let subtotal = 0;
    const orderItems = [];
    
    for (const item of items) {
      const product = await dbGet('SELECT * FROM products WHERE id = ? AND is_active = 1', [item.product_id]);
      if (!product) continue;
      
      const price = product.sale_price || product.price;
      const itemTotal = price * item.quantity;
      subtotal += itemTotal;
      
      orderItems.push({
        product_id: product.id,
        name: product.name,
        price: price,
        quantity: item.quantity,
        total: itemTotal
      });
    }
    
    const tax = subtotal * 0.18;
    const shipping = subtotal >= 500 ? 0 : 50;
    const total = subtotal + tax + shipping;
    
    const id = uuidv4();
    await dbRun(`
      INSERT INTO orders (id, user_email, user_name, user_phone, user_address, items, subtotal, tax, shipping, total, payment_method, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [id, user_email, user_name, user_phone, user_address, JSON.stringify(orderItems), subtotal, tax, shipping, total, payment_method, notes]);
    
    res.json({ id, total, orderItems });
  });

  app.get('/api/admin/orders', authenticateToken, async (req, res) => {
    const { status, page = 1, limit = 20 } = req.query;
    let query = 'SELECT * FROM orders WHERE 1=1';
    const params = [];
    
    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }
    
    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit));
    
    const orders = await dbAll(query, params);
    const countQuery = 'SELECT COUNT(*) as count FROM orders WHERE 1=1' + (status ? ' AND status = ?' : '');
    const countParams = status ? [status] : [];
    const totalResult = await dbGet(countQuery, countParams);
    
    orders.forEach(o => {
      o.items = JSON.parse(o.items || '[]');
    });
    
    res.json({ orders, total: totalResult.count, page: parseInt(page), limit: parseInt(limit) });
  });

  app.put('/api/admin/orders/:id', authenticateToken, async (req, res) => {
    const { status, payment_status } = req.body;
    
    await dbRun(`
      UPDATE orders SET status = ?, payment_status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
    `, [status, payment_status, req.params.id]);
    
    res.json({ success: true });
  });

  // ==================== DASHBOARD STATS ====================
  app.get('/api/admin/dashboard', authenticateToken, async (req, res) => {
    const totalProducts = (await dbGet('SELECT COUNT(*) as count FROM products')).count;
    const totalCategories = (await dbGet('SELECT COUNT(*) as count FROM categories')).count;
    const totalOrders = (await dbGet('SELECT COUNT(*) as count FROM orders')).count;
    const pendingOrders = (await dbGet('SELECT COUNT(*) as count FROM orders WHERE status = "pending"')).count;
    const totalRevenue = (await dbGet('SELECT SUM(total) as total FROM orders WHERE payment_status = "paid"')).total || 0;
    const lowStockProducts = (await dbGet('SELECT COUNT(*) as count FROM products WHERE stock > 0 AND stock <= 10 AND is_active = 1')).count;
    const recentOrders = await dbAll('SELECT * FROM orders ORDER BY created_at DESC LIMIT 5');
    
    recentOrders.forEach(o => {
      o.items = JSON.parse(o.items || '[]');
    });
    
    res.json({
      totalProducts,
      totalCategories,
      totalOrders,
      pendingOrders,
      totalRevenue,
      lowStockProducts,
      recentOrders
    });
  });

  // ==================== UPLOAD LOGO ====================
  app.post('/api/admin/upload-logo', authenticateToken, upload.single('logo'), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    
    const logoPath = `/uploads/${req.file.filename}`;
    await dbRun('UPDATE site_settings SET value = ?, updated_at = CURRENT_TIMESTAMP WHERE key = "site_logo"', [logoPath]);
    
    res.json({ logoPath });
  });

  // Serve static files from client build in production (only when not running as separate services)
  if (process.env.NODE_ENV === 'production' && !process.env.RAILWAY_SERVICE_NAME) {
    app.use(express.static(path.join(__dirname, '../client/dist')));

    app.get('*', (req, res) => {
      if (!req.path.startsWith('/api') && !req.path.startsWith('/uploads')) {
        res.sendFile(path.join(__dirname, '../client/dist/index.html'));
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}).catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});