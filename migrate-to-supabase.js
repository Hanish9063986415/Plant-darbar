// Migration script to transfer data from JSON files to Supabase
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Supabase configuration
const supabaseUrl = process.env.SUPABASE_URL || "https://uxfrclocuvgrvwgizglc.supabase.co";
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdqbWl4dW1rdW12a2JiY3BjanBlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk2NjU2NjAsImV4cCI6MjA3NTI0MTY2MH0.ftZIDMionspwuPNQbgHSnanpDZ4tvTttDmXLT5FEhxQ";

const supabase = createClient(supabaseUrl, supabaseKey);

// Read JSON data
const dbPath = path.join(__dirname, 'data', 'db.json');
const contactsPath = path.join(__dirname, 'data', 'contacts.json');

let dbData = {};
let contactsData = [];

try {
  if (fs.existsSync(dbPath)) {
    dbData = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
  }
  if (fs.existsSync(contactsPath)) {
    contactsData = JSON.parse(fs.readFileSync(contactsPath, 'utf-8'));
  }
} catch (error) {
  console.error('Error reading JSON files:', error);
  process.exit(1);
}

async function migrateData() {
  console.log('Starting migration to Supabase...');

  try {
    // 1. Migrate Categories
    if (dbData.categories && dbData.categories.length > 0) {
      console.log('Migrating categories...');
      const { error: categoriesError } = await supabase
        .from('categories')
        .upsert(dbData.categories.map(cat => ({
          id: cat.id,
          name: cat.name,
          description: cat.description || '',
          type: cat.type,
          color: cat.color || '',
          icon: cat.icon || '',
          created_at: new Date(cat.createdAt).toISOString(),
          updated_at: new Date(cat.updatedAt || cat.createdAt).toISOString()
        })), { onConflict: 'id' });
      
      if (categoriesError) {
        console.error('Error migrating categories:', categoriesError);
      } else {
        console.log(`✅ Migrated ${dbData.categories.length} categories`);
      }
    }

    // 2. Migrate Products
    if (dbData.products && dbData.products.length > 0) {
      console.log('Migrating products...');
      const { error: productsError } = await supabase
        .from('products')
        .upsert(dbData.products.map(product => ({
          id: product.id,
          title: product.title,
          price: product.price,
          category: product.category,
          requirements: product.requirements || '',
          image: product.image || '',
          tags: product.tags || '',
          product_details: product.productDetails || [],
          expected_date: product.expectedDate || null,
          created_at: new Date(product.createdAt).toISOString(),
          updated_at: new Date(product.updatedAt || product.createdAt).toISOString()
        })), { onConflict: 'id' });
      
      if (productsError) {
        console.error('Error migrating products:', productsError);
      } else {
        console.log(`✅ Migrated ${dbData.products.length} products`);
      }
    }

    // 3. Migrate Services
    if (dbData.services && dbData.services.length > 0) {
      console.log('Migrating services...');
      const { error: servicesError } = await supabase
        .from('services')
        .upsert(dbData.services.map(service => ({
          id: service.id,
          title: service.title,
          description: service.description || '',
          price: service.price,
          image: service.image || '',
          tags: service.tags || '',
          status: service.status || 'active',
          icon: service.icon || '',
          features: service.features || [],
          created_at: new Date(service.createdAt).toISOString(),
          updated_at: new Date(service.updatedAt || service.createdAt).toISOString()
        })), { onConflict: 'id' });
      
      if (servicesError) {
        console.error('Error migrating services:', servicesError);
      } else {
        console.log(`✅ Migrated ${dbData.services.length} services`);
      }
    }

    // 4. Migrate News
    if (dbData.news && dbData.news.length > 0) {
      console.log('Migrating news...');
      const { error: newsError } = await supabase
        .from('news')
        .upsert(dbData.news.map(article => ({
          id: article.id,
          title: article.title,
          content: article.content,
          category: article.category || '',
          image: article.image || '',
          date: article.date || '',
          tags: article.tags || '',
          created_at: new Date(article.createdAt).toISOString(),
          updated_at: new Date(article.updatedAt || article.createdAt).toISOString()
        })), { onConflict: 'id' });
      
      if (newsError) {
        console.error('Error migrating news:', newsError);
      } else {
        console.log(`✅ Migrated ${dbData.news.length} news articles`);
      }
    }

    // 5. Migrate Arrivals
    if (dbData.arrivals && dbData.arrivals.length > 0) {
      console.log('Migrating arrivals...');
      const { error: arrivalsError } = await supabase
        .from('arrivals')
        .upsert(dbData.arrivals.map(arrival => ({
          id: arrival.id,
          title: arrival.title,
          price: arrival.price,
          description: arrival.description || '',
          date: arrival.date || '',
          badges: arrival.badges || '',
          image: arrival.image || '',
          tags: arrival.tags || '',
          product_id: arrival.productId || null,
          created_at: new Date(arrival.createdAt).toISOString(),
          updated_at: new Date(arrival.updatedAt || arrival.createdAt).toISOString()
        })), { onConflict: 'id' });
      
      if (arrivalsError) {
        console.error('Error migrating arrivals:', arrivalsError);
      } else {
        console.log(`✅ Migrated ${dbData.arrivals.length} arrivals`);
      }
    }

    // 6. Migrate Sections
    if (dbData.sections && dbData.sections.length > 0) {
      console.log('Migrating sections...');
      const { error: sectionsError } = await supabase
        .from('sections')
        .upsert(dbData.sections.map(section => ({
          id: section.id,
          title: section.title,
          type: section.type,
          content: section.content,
          status: section.status || 'active',
          created_at: new Date(section.createdAt).toISOString(),
          updated_at: new Date(section.updatedAt || section.createdAt).toISOString()
        })), { onConflict: 'id' });
      
      if (sectionsError) {
        console.error('Error migrating sections:', sectionsError);
      } else {
        console.log(`✅ Migrated ${dbData.sections.length} sections`);
      }
    }

    // 7. Migrate Reviews
    if (dbData.reviews && dbData.reviews.length > 0) {
      console.log('Migrating reviews...');
      const { error: reviewsError } = await supabase
        .from('reviews')
        .upsert(dbData.reviews.map(review => ({
          id: review.id,
          name: review.name,
          location: review.location || '',
          rating: review.rating,
          review: review.review,
          status: review.status || 'pending',
          created_at: new Date(review.createdAt).toISOString(),
          updated_at: new Date(review.updatedAt || review.createdAt).toISOString()
        })), { onConflict: 'id' });
      
      if (reviewsError) {
        console.error('Error migrating reviews:', reviewsError);
      } else {
        console.log(`✅ Migrated ${dbData.reviews.length} reviews`);
      }
    }

    // 8. Migrate Repurposed
    if (dbData.repurposed && dbData.repurposed.length > 0) {
      console.log('Migrating repurposed items...');
      const { error: repurposedError } = await supabase
        .from('repurposed')
        .upsert(dbData.repurposed.map(item => ({
          id: item.id,
          title: item.title,
          type: item.type || '',
          before_description: item.beforeDescription || '',
          after_description: item.afterDescription || '',
          before_image: item.beforeImage || '',
          after_image: item.afterImage || '',
          process_steps: item.processSteps || [],
          environmental_impact: item.environmentalImpact || '',
          status: item.status || 'active',
          created_at: new Date(item.createdAt).toISOString(),
          updated_at: new Date(item.updatedAt || item.createdAt).toISOString()
        })), { onConflict: 'id' });
      
      if (repurposedError) {
        console.error('Error migrating repurposed items:', repurposedError);
      } else {
        console.log(`✅ Migrated ${dbData.repurposed.length} repurposed items`);
      }
    }

    // 9. Migrate Email Subscriptions
    if (dbData.emailSubscriptions && dbData.emailSubscriptions.length > 0) {
      console.log('Migrating email subscriptions...');
      const { error: emailError } = await supabase
        .from('email_subscriptions')
        .upsert(dbData.emailSubscriptions.map(sub => ({
          id: sub.id,
          email: sub.email,
          name: sub.name || '',
          status: sub.status || 'active',
          subscribed_at: new Date(sub.subscribedAt).toISOString(),
          updated_at: new Date(sub.updatedAt || sub.subscribedAt).toISOString(),
          unsubscribe_token: sub.unsubscribeToken || ''
        })), { onConflict: 'id' });
      
      if (emailError) {
        console.error('Error migrating email subscriptions:', emailError);
      } else {
        console.log(`✅ Migrated ${dbData.emailSubscriptions.length} email subscriptions`);
      }
    }

    // 10. Migrate Contacts
    if (contactsData && contactsData.length > 0) {
      console.log('Migrating contacts...');
      const { error: contactsError } = await supabase
        .from('contacts')
        .upsert(contactsData.map(contact => ({
          id: `contact-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          name: contact.name,
          email: contact.email,
          phone: contact.phone || '',
          subject: contact.subject,
          message: contact.message,
          created_at: new Date(contact.timestamp).toISOString()
        })), { onConflict: 'id' });
      
      if (contactsError) {
        console.error('Error migrating contacts:', contactsError);
      } else {
        console.log(`✅ Migrated ${contactsData.length} contacts`);
      }
    }

    console.log('🎉 Migration completed successfully!');
    
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

// Run migration
migrateData();
