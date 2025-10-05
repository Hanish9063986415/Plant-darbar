// Simple Express backend for Plant Darbar Admin Panel
require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const cookieParser = require('cookie-parser');
const app = express();
const multer = require('multer');

const PORT = process.env.PORT || 3005;
const DATA_DIR = path.join(__dirname, 'data');
const PUBLIC_DIR = __dirname;
const UPLOADS_DIR = path.join(PUBLIC_DIR, 'uploads');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR);

const defaultDb = {
  products: [],
  services: [
    {
      id: 'garden-design',
      title: 'Garden Design & Planning',
      description: 'Custom garden layouts tailored to your space, climate, and preferences. We create beautiful, functional outdoor spaces that thrive year-round.',
      price: 'Starting from ₹2,999',
      image: '',
      tags: 'Design,Planning,Outdoor',
      status: 'active',
      icon: 'fas fa-seedling',
      features: 'Site analysis and soil testing\nPlant selection and placement\nIrrigation system design\n3D garden visualization',
      createdAt: Date.now(),
      updatedAt: Date.now()
    },
    {
      id: 'landscape-installation',
      title: 'Landscape Installation',
      description: 'Professional installation of plants, hardscaping, and garden features. We handle everything from soil preparation to final planting.',
      price: 'Starting from ₹3,999',
      image: '',
      tags: 'Installation,Professional,Outdoor',
      status: 'active',
      icon: 'fas fa-tools',
      features: 'Soil preparation and amendment\nPlant installation and spacing\nMulching and ground cover\nGarden bed construction',
      createdAt: Date.now(),
      updatedAt: Date.now()
    },
    {
      id: 'indoor-plant-care',
      title: 'Indoor Plant Care',
      description: 'Specialized care for houseplants, including watering schedules, light optimization, and pest management for healthy indoor gardens.',
      price: 'Starting from ₹999',
      image: '',
      tags: 'Indoor,Maintenance,Houseplants',
      status: 'active',
      icon: 'fas fa-home',
      features: 'Custom watering schedules\nLight condition assessment\nFertilization programs\nPest and disease control',
      createdAt: Date.now(),
      updatedAt: Date.now()
    },
    {
      id: 'plant-health-diagnosis',
      title: 'Plant Health Diagnosis',
      description: 'Expert diagnosis of plant problems including diseases, pests, nutrient deficiencies, and environmental stress.',
      price: 'Starting from ₹1,499',
      image: '',
      tags: 'Diagnosis,Expert,Health',
      status: 'active',
      icon: 'fas fa-stethoscope',
      features: 'Visual health assessment\nSoil testing and analysis\nDisease identification\nTreatment recommendations',
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
  ],
  news: [],
  arrivals: [],
  repurposed: [],
  categories: [
    { id: 'bottles', name: 'Bottles', description: 'Products in bottle containers', color: '#2d5a27', icon: 'fas fa-wine-bottle', type: 'product', createdAt: Date.now() },
    { id: 'jars', name: 'Jars', description: 'Products in jar containers', color: '#4a7c59', icon: 'fas fa-jar', type: 'product', createdAt: Date.now() },
    { id: 'gardening', name: 'Gardening', description: 'Outdoor gardening and landscape services', color: '#2d5a27', icon: 'fas fa-seedling', type: 'service', createdAt: Date.now() },
    { id: 'plant-care', name: 'Plant Care', description: 'Indoor and outdoor plant care services', color: '#4a7c59', icon: 'fas fa-spa', type: 'service', createdAt: Date.now() },
  ],
  sections: [
    {
      id: 'about-plant-darbar',
      title: 'About Plant Darbar',
      type: 'about',
      content: {
        heading: 'About Plant Darbar',
        description: 'We believe in the power of green living and sustainable practices. At Plant Darbar, we specialize in creating beautiful plant arrangements using upcycled bottles and handcrafted jars, turning everyday waste into stunning decorative pieces.',
        mission: 'Our mission is to make gardening accessible, sustainable, and beautiful. Every product we offer reflects our commitment to environmental responsibility while bringing nature closer to your home.',
        features: [
          { icon: 'fas fa-recycle', text: '100% Upcycled Materials' },
          { icon: 'fas fa-heart', text: 'Handcrafted with Love' },
          { icon: 'fas fa-leaf', text: 'Eco-Friendly Approach' }
        ],
        image: '',
        imageAlt: 'Beautiful Plants in Upcycled Containers'
      },
      status: 'active',
      createdAt: Date.now(),
      updatedAt: Date.now()
    },
    {
      id: 'hero-section',
      title: 'Hero Section',
      type: 'hero',
      content: {
        title: 'Sustainability Meets Nature',
        subtitle: 'Turning Waste into Green Living',
        description: 'Transform your space with beautiful indoor and balcony plants in uniquely upcycled bottles and handcrafted jars. Every plant tells a story of sustainability.',
        primaryButton: { text: 'Shop Now', link: 'products.html' },
        secondaryButton: { text: 'Explore Services', link: 'services.html' }
      },
      status: 'active',
      createdAt: Date.now(),
      updatedAt: Date.now()
    },
    {
      id: 'sustainability-story',
      title: 'Sustainability Story',
      type: 'story',
      content: {
        heading: 'Our Sustainability Mission',
        description: 'At Plant Darbar, we believe that every piece of waste has potential for a second life. Our upcycling process not only creates beautiful plant containers but also contributes to a healthier planet.',
        missionPoints: [
          {
            icon: 'fas fa-globe',
            title: 'Reduce Environmental Impact',
            description: 'By repurposing containers, we prevent waste from entering landfills and oceans.'
          },
          {
            icon: 'fas fa-recycle',
            title: 'Creative Reuse Solutions',
            description: 'We find innovative ways to transform everyday waste into functional art pieces.'
          },
          {
            icon: 'fas fa-heart',
            title: 'Community Engagement',
            description: 'We educate and inspire others to adopt sustainable practices in their daily lives.'
          }
        ],
        button: { text: 'Join Our Mission', link: 'contact.html' },
        image: '',
        imageAlt: 'Sustainability in Action'
      },
      status: 'active',
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
  ],
  reviews: [
    {
      id: 'review-001',
      name: 'Priya Sharma',
      location: 'Bangalore',
      rating: 5,
      review: 'The care tips service has been a game-changer! My plants have never looked healthier. The personalized guidance is invaluable.',
      createdAt: Date.now() - 86400000, // 1 day ago
      updatedAt: Date.now() - 86400000,
      status: 'approved'
    },
    {
      id: 'review-002',
      name: 'Rajesh Kumar',
      location: 'Mumbai',
      rating: 5,
      review: 'The organic nutrients made such a difference! My balcony garden is now thriving with beautiful, healthy plants.',
      createdAt: Date.now() - 172800000, // 2 days ago
      updatedAt: Date.now() - 172800000,
      status: 'approved'
    },
    {
      id: 'review-003',
      name: 'Anita Desai',
      location: 'Delhi',
      rating: 5,
      review: 'Professional gardening service saved my dying plants. The team is knowledgeable and truly cares about plant health.',
      createdAt: Date.now() - 259200000, // 3 days ago
      updatedAt: Date.now() - 259200000,
      status: 'approved'
    }
  ],
  admins: [
    {
      username: process.env.ADMIN_USER || 'admin',
      // password: admin123 (override with ADMIN_PASS env)
      passwordHash: hashPassword(process.env.ADMIN_PASS || 'admin123'),
    },
  ],
  sessions: {},
};

function dbPath() {
  return path.join(DATA_DIR, 'db.json');
}

function readDb() {
  if (!fs.existsSync(dbPath())) {
    fs.writeFileSync(dbPath(), JSON.stringify(defaultDb, null, 2));
  }
  const raw = fs.readFileSync(dbPath(), 'utf-8');
  return JSON.parse(raw);
}

function writeDb(db) {
  fs.writeFileSync(dbPath(), JSON.stringify(db, null, 2));
}

function hashPassword(pw) {
  return crypto.createHash('sha256').update(pw).digest('hex');
}

function generateToken() {
  return crypto.randomBytes(24).toString('hex');
}





app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// CORS for local development
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

// Static files
app.use(express.static(PUBLIC_DIR));

// File upload storage and validation
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOADS_DIR);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    const base = crypto.randomBytes(8).toString('hex');
    cb(null, `${base}${ext}`);
  }
});

const allowedMime = ['image/jpeg','image/png','image/webp'];
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (!allowedMime.includes(file.mimetype)) {
      return cb(new Error('Only JPG, PNG, or WEBP images are allowed'));
    }
    cb(null, true);
  }
});

// Auth endpoints
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'Missing credentials' });

  const db = readDb();
  const admin = db.admins.find(a => a.username === username);
  if (!admin || admin.passwordHash !== hashPassword(password)) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }
  const token = generateToken();
  db.sessions[token] = { username, createdAt: Date.now() };
  writeDb(db);
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie('pd_admin', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    maxAge: 1000 * 60 * 60 * 8,
    path: '/',
  });
  res.json({ token });
});

app.post('/api/auth/logout', (req, res) => {
  const token = (req.headers.authorization || '').replace('Bearer ', '') || req.cookies.pd_admin;
  const db = readDb();
  delete db.sessions[token];
  writeDb(db);
  res.clearCookie('pd_admin', { path: '/' });
  res.json({ ok: true });
});

function requireAuth(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '') || req.cookies.pd_admin;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  const db = readDb();
  if (!db.sessions[token]) return res.status(401).json({ error: 'Unauthorized' });
  req.admin = db.sessions[token];
  next();
}

// Generic CRUD factory
function createCrudRoutes(entity) {
  const router = express.Router();

  // Public GET list/detail
  router.get('/', (req, res) => {
    const db = readDb();
    if (!db[entity]) {
      db[entity] = [];
      writeDb(db);
    }
    res.json(db[entity]);
  });
  router.get('/:id', (req, res) => {
    const db = readDb();
    if (!db[entity]) {
      return res.status(404).json({ error: 'Not found' });
    }
    const item = db[entity].find(i => i.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json(item);
  });

  // Protected create/update/delete
  router.post('/', requireAuth, async (req, res) => {
    try {
      const db = readDb();
      if (!db[entity]) {
        db[entity] = [];
      }
      
      // Validation for products category
      if (entity === 'products') {
        const category = (req.body.category || '').trim();
        if (!category) return res.status(400).json({ error: 'Category is required' });
        
        // Get valid product categories from database
        const validCategories = db.categories.filter(cat => cat.type === 'product').map(cat => cat.name);
        if (!validCategories.includes(category)) {
          return res.status(400).json({ error: 'Invalid category. Please select a valid product category.' });
        }
      }
      
      // Services no longer require categories
      
      // Validation for categories
      if (entity === 'categories') {
        const name = (req.body.name || '').trim();
        const type = (req.body.type || '').trim();
        if (!name) return res.status(400).json({ error: 'Category name is required' });
        if (!type) return res.status(400).json({ error: 'Category type is required' });
        if (!['product', 'service'].includes(type)) {
          return res.status(400).json({ error: 'Category type must be either "product" or "service"' });
        }
        
        // Check for duplicate category names within the same type
        const existingCategory = db.categories.find(cat => 
          cat.name.toLowerCase() === name.toLowerCase() && cat.type === type
        );
        if (existingCategory) {
          return res.status(400).json({ error: `Category with this name already exists in ${type} categories` });
        }
      }
      
      // Generate ID based on entity type
      let itemId;
      if (entity === 'categories') {
        // For categories, use a URL-friendly ID based on name
        itemId = req.body.id || req.body.name?.toLowerCase().replace(/[^a-z0-9]/g, '_') || crypto.randomUUID();
      } else {
        itemId = req.body.id || crypto.randomUUID();
      }
      
      const item = { ...req.body, id: itemId, createdAt: Date.now() };
      db[entity].push(item);
      
      // Auto-sync products with new_arrival tag to arrivals
      if (entity === 'products' && req.body.tags) {
        const tags = req.body.tags.split(',').map(tag => tag.trim().toLowerCase());
        if (tags.includes('new_arrival')) {
          // Create corresponding arrival entry
          const arrivalItem = {
            id: itemId + '_arrival', // Unique ID for arrival
            title: req.body.title,
            price: req.body.price,
            description: req.body.requirements || '',
            date: new Date().toISOString().split('T')[0], // Today's date
            badges: 'New',
            image: req.body.image || '',
            tags: req.body.tags,
            productId: itemId, // Reference to original product
            createdAt: Date.now(),
            updatedAt: Date.now()
          };
          db.arrivals.push(arrivalItem);
        }
      }
      
      writeDb(db);
      
      
      res.status(201).json(item);
    } catch (error) {
      console.error(`Error creating ${entity}:`, error);
      res.status(500).json({ error: `Failed to create ${entity}: ${error.message}` });
    }
  });

  router.put('/:id', requireAuth, (req, res) => {
    try {
      const db = readDb();
      if (!db[entity]) {
        return res.status(404).json({ error: 'Not found' });
      }
      const idx = db[entity].findIndex(i => i.id === req.params.id);
      if (idx === -1) return res.status(404).json({ error: 'Not found' });
      
      if (entity === 'products' && 'category' in req.body) {
        const category = (req.body.category || '').trim();
        if (!category) return res.status(400).json({ error: 'Category is required' });
        
        // Get valid product categories from database
        const validCategories = db.categories.filter(cat => cat.type === 'product').map(cat => cat.name);
        if (!validCategories.includes(category)) {
          return res.status(400).json({ error: 'Invalid category. Please select a valid product category.' });
        }
      }
      
      // Services no longer require categories
      
      if (entity === 'categories' && 'name' in req.body) {
        const name = (req.body.name || '').trim();
        const type = (req.body.type || '').trim();
        if (!name) return res.status(400).json({ error: 'Category name is required' });
        if (type && !['product', 'service'].includes(type)) {
          return res.status(400).json({ error: 'Category type must be either "product" or "service"' });
        }
        
        // Check for duplicate category names within the same type (excluding current item)
        const categoryType = type || db.categories.find(cat => cat.name === req.params.id)?.type;
        const existingCategory = db.categories.find(cat => 
          cat.name.toLowerCase() === name.toLowerCase() && 
          cat.type === categoryType && 
          cat.name !== req.params.id
        );
        if (existingCategory) {
          return res.status(400).json({ error: `Category with this name already exists in ${categoryType} categories` });
        }
      }
      
      const updated = { ...db[entity][idx], ...req.body, id: req.params.id, updatedAt: Date.now() };
      db[entity][idx] = updated;
      
      // Auto-sync products with new_arrival tag to arrivals
      if (entity === 'products' && req.body.tags) {
        const tags = req.body.tags.split(',').map(tag => tag.trim().toLowerCase());
        const hasNewArrivalTag = tags.includes('new_arrival');
        
        // Check if there's already an arrival entry for this product
        const existingArrivalIdx = db.arrivals.findIndex(arrival => arrival.productId === req.params.id);
        
        if (hasNewArrivalTag) {
          // Create or update arrival entry
          const arrivalItem = {
            id: req.params.id + '_arrival',
            title: req.body.title || db[entity][idx].title,
            price: req.body.price || db[entity][idx].price,
            description: req.body.requirements || db[entity][idx].requirements || '',
            date: new Date().toISOString().split('T')[0],
            badges: 'New',
            image: req.body.image || db[entity][idx].image || '',
            tags: req.body.tags || db[entity][idx].tags,
            productId: req.params.id,
            createdAt: existingArrivalIdx >= 0 ? db.arrivals[existingArrivalIdx].createdAt : Date.now(),
            updatedAt: Date.now()
          };
          
          if (existingArrivalIdx >= 0) {
            // Update existing arrival
            db.arrivals[existingArrivalIdx] = arrivalItem;
          } else {
            // Create new arrival
            db.arrivals.push(arrivalItem);
          }
        } else if (existingArrivalIdx >= 0) {
          // Remove arrival entry if new_arrival tag is removed
          db.arrivals.splice(existingArrivalIdx, 1);
        }
      }
      
      writeDb(db);
      res.json(updated);
    } catch (error) {
      console.error(`Error updating ${entity}:`, error);
      res.status(500).json({ error: `Failed to update ${entity}: ${error.message}` });
    }
  });

  router.delete('/:id', requireAuth, (req, res) => {
    try {
      const db = readDb();
      if (!db[entity]) {
        return res.status(404).json({ error: 'Not found' });
      }
      const before = db[entity].length;
      
      // Check if category is being used by products before deletion
      if (entity === 'categories') {
        const productsUsingCategory = db.products.filter(product => product.category === req.params.id);
        
        if (productsUsingCategory.length > 0) {
          return res.status(400).json({ 
            error: `Cannot delete category. It is being used by ${productsUsingCategory.length} product(s). Please reassign or delete those items first.` 
          });
        }
      }
      
      // If deleting a product, also remove corresponding arrival entry
      if (entity === 'products') {
        db.arrivals = db.arrivals.filter(arrival => arrival.productId !== req.params.id);
      }
      
      db[entity] = db[entity].filter(i => i.id !== req.params.id);
      writeDb(db);
      res.json({ ok: true, deleted: before - db[entity].length });
    } catch (error) {
      console.error(`Error deleting ${entity}:`, error);
      res.status(500).json({ error: `Failed to delete ${entity}: ${error.message}` });
    }
  });

  return router;
}

// Additional category endpoints for filtering by type (must be before generic routes)
app.get('/api/categories/product', (req, res) => {
  const db = readDb();
  const productCategories = db.categories.filter(cat => cat.type === 'product');
  res.json(productCategories);
});

app.get('/api/categories/service', (req, res) => {
  const db = readDb();
  const serviceCategories = db.categories.filter(cat => cat.type === 'service');
  res.json(serviceCategories);
});

// Special endpoints must be defined before generic routes
app.get('/api/reviews/top', (req, res) => {
  const db = readDb();
  if (!db.reviews) {
    return res.json([]);
  }
  const approvedReviews = db.reviews
    .filter(review => review.status === 'approved')
    .sort((a, b) => b.rating - a.rating) // Sort by rating descending
    .slice(0, 3); // Get top 3
  res.json(approvedReviews);
});



// Public review submission endpoint (no auth required)
app.post('/api/reviews/submit', (req, res) => {
  try {
    const { name, location, rating, review } = req.body;
    
    // Validate required fields
    if (!name || !rating || !review) {
      return res.status(400).json({ 
        error: 'Missing required fields: name, rating, and review are required' 
      });
    }

    // Validate rating
    const ratingNum = parseInt(rating);
    if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    const db = readDb();
    if (!db.reviews) {
      db.reviews = [];
    }
    
    // Create new review
    const newReview = {
      id: 'review-' + crypto.randomUUID(),
      name: name.trim(),
      location: location ? location.trim() : '',
      rating: ratingNum,
      review: review.trim(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      status: 'pending' // Reviews need approval
    };
    
    db.reviews.push(newReview);
    writeDb(db);
    
    res.status(201).json({ 
      success: true, 
      message: 'Thank you for your review!',
      review: newReview
    });
  } catch (error) {
    console.error('Error submitting review:', error);
    res.status(500).json({ error: 'Failed to submit review. Please try again later.' });
  }
});

app.use('/api/products', createCrudRoutes('products'));
app.use('/api/services', createCrudRoutes('services'));
app.use('/api/news', createCrudRoutes('news'));
app.use('/api/arrivals', createCrudRoutes('arrivals'));
app.use('/api/categories', createCrudRoutes('categories'));
app.use('/api/sections', createCrudRoutes('sections'));
app.use('/api/reviews', createCrudRoutes('reviews'));
app.use('/api/repurposed', createCrudRoutes('repurposed'));

// Upload endpoint (authenticated) - supports single file upload
app.post('/api/upload', requireAuth, (req, res) => {
  upload.single('image')(req, res, function(err){
    if (err) {
      return res.status(400).json({ error: err.message || 'Upload failed' });
    }
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    // Serve path relative to public root
    const publicPath = `/uploads/${req.file.filename}`;
    res.status(201).json({ url: publicPath, filename: req.file.filename, size: req.file.size, type: req.file.mimetype });
  });
});

// Multiple file upload endpoint (authenticated) - supports 1-3 files
app.post('/api/upload-multiple', requireAuth, (req, res) => {
  upload.array('images', 3)(req, res, function(err){
    if (err) {
      return res.status(400).json({ error: err.message || 'Upload failed' });
    }
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }
    if (req.files.length > 3) {
      return res.status(400).json({ error: 'Maximum 3 files allowed' });
    }
    
    const uploadedFiles = req.files.map(file => ({
      url: `/uploads/${file.filename}`,
      filename: file.filename,
      size: file.size,
      type: file.mimetype
    }));
    
    res.status(201).json({ 
      files: uploadedFiles,
      count: uploadedFiles.length,
      message: `${uploadedFiles.length} file(s) uploaded successfully`
    });
  });
});


// Contact form endpoint - saves to file
app.post('/api/contact', (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    
    // Validate required fields
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ 
        error: 'Missing required fields: name, email, subject, and message are required' 
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    const contactData = {
      timestamp: new Date().toISOString(),
      name,
      email,
      phone: phone || 'Not provided',
      subject,
      message
    };
    
    // Save to a contacts.json file
    const contactsFile = path.join(DATA_DIR, 'contacts.json');
    let contacts = [];
    
    if (fs.existsSync(contactsFile)) {
      contacts = JSON.parse(fs.readFileSync(contactsFile, 'utf-8'));
    }
    
    contacts.push(contactData);
    fs.writeFileSync(contactsFile, JSON.stringify(contacts, null, 2));
    
    console.log('Contact form data saved to contacts.json');
    
    res.json({ 
      success: true, 
      message: 'Your message has been received! We\'ll get back to you within 24 hours.' 
    });

  } catch (error) {
    console.error('Contact form error:', error);
    res.status(500).json({ error: 'Something went wrong while saving your message. Please try again later.' });
  }
});


// Fallback to index for static hosting convenience
app.get('/admin', (req, res) => {
  const token = req.cookies.pd_admin;
  const db = readDb();
  if (!token || !db.sessions[token]) {
    return res.redirect('/admin-login');
  }
  return res.sendFile(path.join(PUBLIC_DIR, 'admin.html'));
});

app.get('/admin-login', (req, res) => {
  return res.sendFile(path.join(PUBLIC_DIR, 'admin-login.html'));
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// Special endpoint for getting sections by type
app.get('/api/sections/type/:type', (req, res) => {
  const db = readDb();
  const sections = db.sections.filter(section => section.type === req.params.type && section.status === 'active');
  res.json(sections);
});


// 404 handler for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

app.listen(PORT, () => {
  console.log(`Plant Darbar server running on http://localhost:${PORT}`);
});


