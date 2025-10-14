// Express backend for Plant Darbar Admin Panel with Supabase
require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const cookieParser = require('cookie-parser');
const { createClient } = require('@supabase/supabase-js');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3005;
const PUBLIC_DIR = __dirname;
const UPLOADS_DIR = path.join(PUBLIC_DIR, 'uploads');

// Supabase configuration
const supabaseUrl = process.env.SUPABASE_URL || "https://uxfrclocuvgrvwgizglc.supabase.co";
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR);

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
app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'Missing credentials' });

  try {
    const { data: admin, error } = await supabase
      .from('admins')
      .select('*')
      .eq('username', username)
      .single();

    if (error || !admin || admin.passwordHash !== hashPassword(password)) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const token = generateToken();
    const { error: sessionError } = await supabase
      .from('sessions')
      .insert({ token, username });

    if (sessionError) {
      console.error('Session creation error:', sessionError);
    }

    const isProd = process.env.NODE_ENV === 'production';
    res.cookie('pd_admin', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProd,
      maxAge: 1000 * 60 * 60 * 8,
      path: '/',
    });
    res.json({ token });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

app.post('/api/auth/logout', async (req, res) => {
  const token = (req.headers.authorization || '').replace('Bearer ', '') || req.cookies.pd_admin;
  
  try {
    if (token) {
      await supabase
        .from('sessions')
        .delete()
        .eq('token', token);
    }
    res.clearCookie('pd_admin', { path: '/' });
    res.json({ ok: true });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Logout failed' });
  }
});

async function requireAuth(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '') || req.cookies.pd_admin;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  
  try {
    const { data: session, error } = await supabase
      .from('sessions')
      .select('*')
      .eq('token', token)
      .single();

    if (error || !session) return res.status(401).json({ error: 'Unauthorized' });
    req.admin = session;
    next();
  } catch (error) {
    console.error('Auth error:', error);
    res.status(401).json({ error: 'Unauthorized' });
  }
}

// Generic CRUD factory for Supabase
function createCrudRoutes(entity) {
  const router = express.Router();

  // Public GET list/detail
  router.get('/', async (req, res) => {
    try {
      const { data, error } = await supabase
        .from(entity)
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      res.json(data || []);
    } catch (error) {
      console.error(`Error fetching ${entity}:`, error);
      res.status(500).json({ error: `Failed to fetch ${entity}` });
    }
  });

  router.get('/:id', async (req, res) => {
    try {
      const { data, error } = await supabase
        .from(entity)
        .select('*')
        .eq('id', req.params.id)
        .single();

      if (error) throw error;
      if (!data) return res.status(404).json({ error: 'Not found' });
      res.json(data);
    } catch (error) {
      console.error(`Error fetching ${entity} by id:`, error);
      res.status(500).json({ error: `Failed to fetch ${entity}` });
    }
  });

  // Protected create/update/delete
  router.post('/', requireAuth, async (req, res) => {
    try {
      // Validation for products category
      if (entity === 'products') {
        const category = (req.body.category || '').trim();
        if (!category) return res.status(400).json({ error: 'Category is required' });
        
        const { data: validCategories } = await supabase
          .from('categories')
          .select('name')
          .eq('type', 'product');
        
        const categoryNames = validCategories?.map(cat => cat.name) || [];
        if (!categoryNames.includes(category)) {
          return res.status(400).json({ error: 'Invalid category. Please select a valid product category.' });
        }
      }
      
      // Validation for categories
      if (entity === 'categories') {
        const name = (req.body.name || '').trim();
        const type = (req.body.type || '').trim();
        if (!name) return res.status(400).json({ error: 'Category name is required' });
        if (!type) return res.status(400).json({ error: 'Category type is required' });
        if (!['product', 'service'].includes(type)) {
          return res.status(400).json({ error: 'Category type must be either "product" or "service"' });
        }
        
        const { data: existingCategory } = await supabase
          .from('categories')
          .select('id')
          .eq('name', name)
          .eq('type', type)
          .single();
        
        if (existingCategory) {
          return res.status(400).json({ error: `Category with this name already exists in ${type} categories` });
        }
      }
      
      // Generate ID
      const itemId = req.body.id || crypto.randomUUID();
      const item = { 
        ...req.body, 
        id: itemId, 
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      const { data, error } = await supabase
        .from(entity)
        .insert([item])
        .select()
        .single();

      if (error) throw error;
      
      // Auto-sync products with new_arrival tag to arrivals
      if (entity === 'products' && req.body.tags) {
        const tags = req.body.tags.split(',').map(tag => tag.trim().toLowerCase());
        if (tags.includes('new_arrival')) {
          const arrivalItem = {
            id: itemId + '_arrival',
            title: req.body.title,
            price: req.body.price,
            description: req.body.requirements || '',
            date: new Date().toISOString().split('T')[0],
            badges: 'New',
            image: req.body.image || '',
            tags: req.body.tags,
            product_id: itemId,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          
          await supabase
            .from('arrivals')
            .insert([arrivalItem]);
        }
      }
      
      res.status(201).json(data);
    } catch (error) {
      console.error(`Error creating ${entity}:`, error);
      res.status(500).json({ error: `Failed to create ${entity}: ${error.message}` });
    }
  });

  router.put('/:id', requireAuth, async (req, res) => {
    try {
      if (entity === 'products' && 'category' in req.body) {
        const category = (req.body.category || '').trim();
        if (!category) return res.status(400).json({ error: 'Category is required' });
        
        const { data: validCategories } = await supabase
          .from('categories')
          .select('name')
          .eq('type', 'product');
        
        const categoryNames = validCategories?.map(cat => cat.name) || [];
        if (!categoryNames.includes(category)) {
          return res.status(400).json({ error: 'Invalid category. Please select a valid product category.' });
        }
      }
      
      if (entity === 'categories' && 'name' in req.body) {
        const name = (req.body.name || '').trim();
        const type = (req.body.type || '').trim();
        if (!name) return res.status(400).json({ error: 'Category name is required' });
        if (type && !['product', 'service'].includes(type)) {
          return res.status(400).json({ error: 'Category type must be either "product" or "service"' });
        }
        
        const { data: existingCategory } = await supabase
          .from('categories')
          .select('id')
          .eq('name', name)
          .eq('type', type)
          .neq('id', req.params.id)
          .single();
        
        if (existingCategory) {
          return res.status(400).json({ error: `Category with this name already exists in ${type} categories` });
        }
      }
      
      const updated = { 
        ...req.body, 
        id: req.params.id, 
        updated_at: new Date().toISOString() 
      };
      
      const { data, error } = await supabase
        .from(entity)
        .update(updated)
        .eq('id', req.params.id)
        .select()
        .single();

      if (error) throw error;
      
      // Auto-sync products with new_arrival tag to arrivals
      if (entity === 'products' && req.body.tags) {
        const tags = req.body.tags.split(',').map(tag => tag.trim().toLowerCase());
        const hasNewArrivalTag = tags.includes('new_arrival');
        
        const { data: existingArrival } = await supabase
          .from('arrivals')
          .select('id')
          .eq('product_id', req.params.id)
          .single();
        
        if (hasNewArrivalTag) {
          const arrivalItem = {
            id: req.params.id + '_arrival',
            title: req.body.title || data.title,
            price: req.body.price || data.price,
            description: req.body.requirements || data.requirements || '',
            date: new Date().toISOString().split('T')[0],
            badges: 'New',
            image: req.body.image || data.image || '',
            tags: req.body.tags || data.tags,
            product_id: req.params.id,
            created_at: existingArrival ? data.created_at : new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          
          if (existingArrival) {
            await supabase
              .from('arrivals')
              .update(arrivalItem)
              .eq('id', existingArrival.id);
          } else {
            await supabase
              .from('arrivals')
              .insert([arrivalItem]);
          }
        } else if (existingArrival) {
          await supabase
            .from('arrivals')
            .delete()
            .eq('id', existingArrival.id);
        }
      }
      
      res.json(data);
    } catch (error) {
      console.error(`Error updating ${entity}:`, error);
      res.status(500).json({ error: `Failed to update ${entity}: ${error.message}` });
    }
  });

  router.delete('/:id', requireAuth, async (req, res) => {
    try {
      // Check if category is being used by products before deletion
      if (entity === 'categories') {
        const { data: productsUsingCategory } = await supabase
          .from('products')
          .select('id')
          .eq('category', req.params.id);
        
        if (productsUsingCategory && productsUsingCategory.length > 0) {
          return res.status(400).json({ 
            error: `Cannot delete category. It is being used by ${productsUsingCategory.length} product(s). Please reassign or delete those items first.` 
          });
        }
      }
      
      // If deleting a product, also remove corresponding arrival entry
      if (entity === 'products') {
        await supabase
          .from('arrivals')
          .delete()
          .eq('product_id', req.params.id);
      }
      
      const { error } = await supabase
        .from(entity)
        .delete()
        .eq('id', req.params.id);

      if (error) throw error;
      res.json({ ok: true });
    } catch (error) {
      console.error(`Error deleting ${entity}:`, error);
      res.status(500).json({ error: `Failed to delete ${entity}: ${error.message}` });
    }
  });

  return router;
}

// Additional category endpoints for filtering by type
app.get('/api/categories/product', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('type', 'product');
    
    if (error) throw error;
    res.json(data || []);
  } catch (error) {
    console.error('Error fetching product categories:', error);
    res.status(500).json({ error: 'Failed to fetch product categories' });
  }
});

app.get('/api/categories/service', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('type', 'service');
    
    if (error) throw error;
    res.json(data || []);
  } catch (error) {
    console.error('Error fetching service categories:', error);
    res.status(500).json({ error: 'Failed to fetch service categories' });
  }
});

// Special endpoints
app.get('/api/reviews/top', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .eq('status', 'approved')
      .order('rating', { ascending: false })
      .limit(3);
    
    if (error) throw error;
    res.json(data || []);
  } catch (error) {
    console.error('Error fetching top reviews:', error);
    res.status(500).json({ error: 'Failed to fetch top reviews' });
  }
});

// Public review submission endpoint
app.post('/api/reviews/submit', async (req, res) => {
  try {
    const { name, location, rating, review } = req.body;
    
    if (!name || !rating || !review) {
      return res.status(400).json({ 
        error: 'Missing required fields: name, rating, and review are required' 
      });
    }

    const ratingNum = parseInt(rating);
    if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    const newReview = {
      id: 'review-' + crypto.randomUUID(),
      name: name.trim(),
      location: location ? location.trim() : '',
      rating: ratingNum,
      review: review.trim(),
      status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    const { data, error } = await supabase
      .from('reviews')
      .insert([newReview])
      .select()
      .single();

    if (error) throw error;
    
    res.status(201).json({ 
      success: true, 
      message: 'Thank you for your review!',
      review: data
    });
  } catch (error) {
    console.error('Error submitting review:', error);
    res.status(500).json({ error: 'Failed to submit review. Please try again later.' });
  }
});

// Contact form endpoint
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ 
        error: 'Missing required fields: name, email, subject, and message are required' 
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    const contactData = {
      id: 'contact-' + crypto.randomUUID(),
      name,
      email,
      phone: phone || '',
      subject,
      message,
      created_at: new Date().toISOString()
    };
    
    const { data, error } = await supabase
      .from('contacts')
      .insert([contactData])
      .select()
      .single();

    if (error) throw error;
    
    res.json({ 
      success: true, 
      message: 'Your message has been received! We\'ll get back to you within 24 hours.' 
    });
  } catch (error) {
    console.error('Contact form error:', error);
    res.status(500).json({ error: 'Something went wrong while saving your message. Please try again later.' });
  }
});

// Upload endpoints
app.post('/api/upload', requireAuth, (req, res) => {
  upload.single('image')(req, res, function(err){
    if (err) {
      return res.status(400).json({ error: err.message || 'Upload failed' });
    }
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const publicPath = `/uploads/${req.file.filename}`;
    res.status(201).json({ url: publicPath, filename: req.file.filename, size: req.file.size, type: req.file.mimetype });
  });
});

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

// Special endpoint for getting sections by type
app.get('/api/sections/type/:type', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('sections')
      .select('*')
      .eq('type', req.params.type)
      .eq('status', 'active');
    
    if (error) throw error;
    res.json(data || []);
  } catch (error) {
    console.error('Error fetching sections by type:', error);
    res.status(500).json({ error: 'Failed to fetch sections' });
  }
});

// Admin routes
app.get('/admin', async (req, res) => {
  const token = req.cookies.pd_admin;
  if (!token) {
    return res.redirect('/admin-login');
  }
  
  try {
    const { data: session } = await supabase
      .from('sessions')
      .select('*')
      .eq('token', token)
      .single();
    
    if (!session) {
      return res.redirect('/admin-login');
    }
    
    return res.sendFile(path.join(PUBLIC_DIR, 'admin.html'));
  } catch (error) {
    console.error('Admin auth error:', error);
    return res.redirect('/admin-login');
  }
});

app.get('/admin-login', (req, res) => {
  return res.sendFile(path.join(PUBLIC_DIR, 'admin-login.html'));
});

// API routes
app.use('/api/products', createCrudRoutes('products'));
app.use('/api/services', createCrudRoutes('services'));
app.use('/api/news', createCrudRoutes('news'));
app.use('/api/arrivals', createCrudRoutes('arrivals'));
app.use('/api/categories', createCrudRoutes('categories'));
app.use('/api/sections', createCrudRoutes('sections'));
app.use('/api/reviews', createCrudRoutes('reviews'));
app.use('/api/repurposed', createCrudRoutes('repurposed'));

// 404 handler for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

app.listen(PORT, () => {
  console.log(`Plant Darbar server running on http://localhost:${PORT}`);
});
