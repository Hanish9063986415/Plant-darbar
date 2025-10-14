// Universal price formatting functions
function formatPrice(price, currency = '₹') {
    const num = Number(price) || 0;
    if (num === 0) return 'Contact for pricing';
    
    // Format with Indian number system (lakhs, crores)
    return currency + num.toLocaleString('en-IN', { 
        maximumFractionDigits: 0,
        minimumFractionDigits: 0
    });
}

// Currency configuration for future multi-currency support
const CURRENCY_CONFIG = {
    'INR': { symbol: '₹', code: 'INR' },
    'USD': { symbol: '$', code: 'USD' },
    'EUR': { symbol: '€', code: 'EUR' }
};

// Get current currency (can be made dynamic later)
function getCurrentCurrency() {
    return 'INR'; // Default to INR, can be changed based on user preference
}

// Format price with current currency
function formatPriceWithCurrency(price) {
    const currency = getCurrentCurrency();
    const config = CURRENCY_CONFIG[currency];
    return formatPrice(price, config.symbol);
}

// Enhanced Mobile Navigation Toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');
const navLinks = document.querySelectorAll('.nav-link');
const body = document.body;

// Add smooth opening animation
hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
    
    // Prevent body scroll when menu is open
    if (navMenu.classList.contains('active')) {
        body.style.overflow = 'hidden';
        // Add backdrop blur effect
        document.body.classList.add('nav-open');
    } else {
        body.style.overflow = '';
        document.body.classList.remove('nav-open');
    }
});

// Enhanced dropdown functionality
const dropdownToggles = document.querySelectorAll('.dropdown-toggle');
dropdownToggles.forEach(toggle => {
    toggle.addEventListener('click', (e) => {
        e.preventDefault();
        const dropdown = toggle.nextElementSibling;
        const isActive = dropdown.classList.contains('active');
        
        // Close all other dropdowns
        document.querySelectorAll('.dropdown-content.active').forEach(drop => {
            if (drop !== dropdown) {
                drop.classList.remove('active');
            }
        });
        
        // Toggle current dropdown
        dropdown.classList.toggle('active', !isActive);
    });
});

// Enhanced link click handling with smooth transitions
navLinks.forEach((link, index) => {
    link.addEventListener('click', (e) => {
        // Skip dropdown toggles
        if (link.classList.contains('dropdown-toggle')) {
            return;
        }
        
        // Add click animation
        link.style.transform = 'scale(0.95)';
        setTimeout(() => {
            link.style.transform = '';
        }, 150);
        
        // Close menu with delay for smooth transition
        setTimeout(() => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
            body.style.overflow = '';
            document.body.classList.remove('nav-open');
        }, 200);
        
        // Handle internal navigation
        const href = link.getAttribute('href');
        if (href && href.startsWith('#')) {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                setTimeout(() => {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }, 300);
            }
        }
    });
});

// Close menu when clicking outside
document.addEventListener('click', (e) => {
    if (navMenu.classList.contains('active') && 
        !navMenu.contains(e.target) && 
        !hamburger.contains(e.target)) {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
        body.style.overflow = '';
        document.body.classList.remove('nav-open');
    }
});

// Close menu on escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('active')) {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
        body.style.overflow = '';
        document.body.classList.remove('nav-open');
    }
});

// Smooth scrolling for the navigation menu
navMenu.addEventListener('scroll', () => {
    // Add subtle shadow when scrolling
    if (navMenu.scrollTop > 0) {
        navMenu.style.boxShadow = '0 15px 35px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(0, 0, 0, 0.1)';
    } else {
        navMenu.style.boxShadow = '0 15px 35px rgba(0, 0, 0, 0.1)';
    }
});

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Navbar scroll effect
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.style.background = '#FFFFFF';
        navbar.style.boxShadow = '0 2px 20px rgba(45, 90, 39, 0.15)';
    } else {
        navbar.style.background = '#FFFFFF';
        navbar.style.boxShadow = '0 2px 20px rgba(45, 90, 39, 0.1)';
    }
});

// Animate elements on scroll
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for animation
document.addEventListener('DOMContentLoaded', () => {
    const animateElements = document.querySelectorAll('.product-card, .feature, .plant-item');
    
    animateElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Product card hover effects
document.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
        card.style.transform = 'translateY(-10px) scale(1.02)';
    });
    
    card.addEventListener('mouseleave', () => {
        card.style.transform = 'translateY(0) scale(1)';
    });
});

// Button click effects
document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
        // Create ripple effect
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        
        ripple.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            left: ${x}px;
            top: ${y}px;
            background: rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            transform: scale(0);
            animation: ripple 0.6s linear;
            pointer-events: none;
        `;
        
        this.style.position = 'relative';
        this.style.overflow = 'hidden';
        this.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    });
});

// Global Quick View functionality
document.addEventListener('click', function(e) {
    if (e.target.closest('.quick-view')) {
        const button = e.target.closest('.quick-view');
        const productId = button.getAttribute('data-id');
        
        if (productId) {
            openQuickView(productId);
        }
    }
});

// Global Image Lightbox functionality
function openImageLightbox(imageSrc, productName) {
    // Create lightbox modal
    const lightbox = document.createElement('div');
    lightbox.className = 'image-lightbox';
    lightbox.innerHTML = `
        <div class="lightbox-overlay"></div>
        <div class="lightbox-content">
            <button class="lightbox-close">&times;</button>
            <div class="lightbox-image-container">
                <img src="${imageSrc}" alt="${productName}" class="lightbox-image">
            </div>
            <div class="lightbox-caption">${productName}</div>
        </div>
    `;
    
    document.body.appendChild(lightbox);
    document.body.style.overflow = 'hidden';
    
    // Show lightbox with animation
    setTimeout(() => {
        lightbox.classList.add('active');
    }, 10);
    
    // Close lightbox functionality
    const closeLightbox = () => {
        lightbox.classList.remove('active');
        setTimeout(() => {
            document.body.removeChild(lightbox);
            document.body.style.overflow = '';
        }, 300);
    };
    
    lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
    lightbox.querySelector('.lightbox-overlay').addEventListener('click', closeLightbox);
    
    // Close on escape key
    const handleEscape = (e) => {
        if (e.key === 'Escape') {
            closeLightbox();
            document.removeEventListener('keydown', handleEscape);
        }
    };
    document.addEventListener('keydown', handleEscape);
}

// Global variable to track Quick View state
let isQuickViewOpen = false;

// Global Quick View side panel function
async function openQuickView(productId) {
    console.log('Opening Quick View for product:', productId, 'isQuickViewOpen:', isQuickViewOpen);
    
    // Prevent multiple Quick Views from opening
    if (isQuickViewOpen) {
        console.log('Quick View already open, closing existing one');
        closeAllQuickViews();
        return;
    }
    
    // First, completely close any existing Quick View
    closeAllQuickViews();
    
    isQuickViewOpen = true;
    console.log('Quick View flag set to true');
    
    const productCard = document.querySelector(`[data-id="${productId}"]`).closest('.product-card');
    if (!productCard) return;
    
    const productName = productCard.getAttribute('data-name');
    const productPrice = productCard.getAttribute('data-price');
    const productDescription = productCard.querySelector('p').textContent;
    const productRating = productCard.querySelector('.product-rating')?.innerHTML || '';
    const cardImgEl = productCard.querySelector('.product-image img');
    const dataImg = productCard.getAttribute('data-image');
    const productImgHtml = (cardImgEl && cardImgEl.getAttribute('src')) || dataImg
        ? `<img src="${(cardImgEl && cardImgEl.getAttribute('src')) || dataImg}" alt="${productName}">`
        : `<i class="fas fa-seedling"></i>`;

    // Default product details (fallback)
    const defaultDetails = [
        'Container: Upcycled material',
        'Care Level: Easy to Moderate',
        'Light: Bright, indirect light',
        'Water: Weekly watering',
        'Pet Safe: Please check specific plant details'
    ];

    // Try to fetch product details from API
    let productDetails = defaultDetails;
    try {
        const response = await fetch(`/api/products/${productId}`);
        if (response.ok) {
            const product = await response.json();
            if (product.productDetails && Array.isArray(product.productDetails) && product.productDetails.length > 0) {
                productDetails = product.productDetails;
            }
        }
    } catch (error) {
        console.warn('Could not fetch product details:', error);
    }

    // Generate product details HTML
    const productDetailsHtml = productDetails.map(detail => `<li>${detail}</li>`).join('');

    // Create overlay
    const overlay = document.createElement('div');
    overlay.className = 'quick-view-panel-overlay';
    overlay.id = 'quick-view-overlay';

    // Create side panel
    const panel = document.createElement('div');
    panel.className = 'quick-view-panel';
    panel.id = 'quick-view-panel';
    panel.innerHTML = `
        <div class="panel-header">
            <h3 class="panel-title">Quick View</h3>
            <button class="panel-close">&times;</button>
        </div>
        <div class="panel-content">
            <div class="panel-image">
                ${productImgHtml}
            </div>
            <div class="panel-info">
                <h2>${productName}</h2>
                ${productRating ? `<div class="panel-rating">${productRating}</div>` : ''}
                <p class="panel-description">${productDescription}</p>
                <div class="panel-price">${formatPriceWithCurrency(productPrice)}</div>
                <div class="panel-actions">
                    <button class="btn btn-primary add-to-cart" data-id="${productId}" data-name="${productName}" data-price="${productPrice}">
                        <i class="fas fa-shopping-cart"></i> Add to Cart
                    </button>
                    <button class="btn btn-secondary wishlist-btn">
                        <i class="fas fa-heart"></i> Wishlist
                    </button>
                </div>
                <div class="panel-details">
                    <h4>Product Details:</h4>
                    <ul>
                        ${productDetailsHtml}
                    </ul>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);
    document.body.appendChild(panel);

    // Close panel functionality
    const closeBtn = panel.querySelector('.panel-close');
    
    const closePanel = () => {
        console.log('Closing Quick View panel');
        
        // Remove classes
        panel.classList.remove('open');
        overlay.classList.remove('show');
        
        // Restore body scroll
        document.body.style.overflow = '';
        
        // Reset flag
        isQuickViewOpen = false;
        console.log('Quick View flag set to false');
        
        // Remove elements immediately
        setTimeout(() => {
            if (document.body.contains(panel)) {
                document.body.removeChild(panel);
                console.log('Panel removed from DOM');
            }
            if (document.body.contains(overlay)) {
                document.body.removeChild(overlay);
                console.log('Overlay removed from DOM');
            }
        }, 300);
    };

    // Event listeners
    closeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        closePanel();
    });
    
    overlay.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        closePanel();
    });

    // Escape key handler
    const handleEscape = (e) => {
        if (e.key === 'Escape') {
            closePanel();
            document.removeEventListener('keydown', handleEscape);
        }
    };
    document.addEventListener('keydown', handleEscape);

    // Wishlist functionality
    const wishlistBtn = panel.querySelector('.wishlist-btn');
    wishlistBtn.addEventListener('click', function() {
        const icon = this.querySelector('i');
        if (icon.classList.contains('far')) {
            icon.classList.remove('far');
            icon.classList.add('fas');
            this.style.color = '#e74c3c';
            showNotification('Added to wishlist!', 'success');
        } else {
            icon.classList.remove('fas');
            icon.classList.add('far');
            this.style.color = '';
            showNotification('Removed from wishlist!', 'info');
        }
    });

    // Image click to expand functionality
    const panelImage = panel.querySelector('.panel-image');
    const panelImg = panelImage.querySelector('img');
    
    if (panelImg && panelImg.src) {
        panelImage.addEventListener('click', function() {
            openImageLightbox(panelImg.src, productName);
        });
        
        // Add visual indicator that image is clickable
        panelImage.style.cursor = 'pointer';
        panelImage.title = 'Click to view full size image';
    }

    // Animate panel opening
    setTimeout(() => {
        overlay.classList.add('show');
        panel.classList.add('open');
    }, 10);

    // Prevent body scroll when panel is open
    document.body.style.overflow = 'hidden';
}

// Function to close all Quick Views
function closeAllQuickViews() {
    console.log('closeAllQuickViews called, isQuickViewOpen:', isQuickViewOpen);
    
    // Remove all existing panels and overlays
    const existingPanels = document.querySelectorAll('.quick-view-panel, #quick-view-panel');
    const existingOverlays = document.querySelectorAll('.quick-view-panel-overlay, #quick-view-overlay');
    
    console.log('Found', existingPanels.length, 'panels and', existingOverlays.length, 'overlays to remove');
    
    existingPanels.forEach(panel => {
        if (document.body.contains(panel)) {
            document.body.removeChild(panel);
            console.log('Removed panel from DOM');
        }
    });
    
    existingOverlays.forEach(overlay => {
        if (document.body.contains(overlay)) {
            document.body.removeChild(overlay);
            console.log('Removed overlay from DOM');
        }
    });
    
    // Restore body scroll
    document.body.style.overflow = '';
    
    // Reset flag
    isQuickViewOpen = false;
    console.log('Quick View flag reset to false');
}

// Add ripple animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(2);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Floating leaves animation enhancement
function createFloatingLeaf() {
    const leaf = document.createElement('i');
    leaf.className = 'fas fa-leaf floating-leaf';
    leaf.style.cssText = `
        position: fixed;
        left: ${Math.random() * 100}vw;
        top: -50px;
        font-size: ${Math.random() * 20 + 10}px;
        color: rgba(139, 195, 74, ${Math.random() * 0.5 + 0.3});
        pointer-events: none;
        z-index: 1;
        animation: fallDown ${Math.random() * 3 + 5}s linear forwards;
    `;
    
    document.body.appendChild(leaf);
    
    setTimeout(() => {
        leaf.remove();
    }, 8000);
}

// Add falling leaves animation
const fallDownStyle = document.createElement('style');
fallDownStyle.textContent = `
    @keyframes fallDown {
        0% {
            transform: translateY(-50px) rotate(0deg);
            opacity: 1;
        }
        100% {
            transform: translateY(calc(100vh + 50px)) rotate(360deg);
            opacity: 0;
        }
    }
`;
document.head.appendChild(fallDownStyle);

// Create floating leaves periodically
setInterval(createFloatingLeaf, 3000);

// Form validation (for future forms)
function validateForm(form) {
    const inputs = form.querySelectorAll('input[required], textarea[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!input.value.trim()) {
            input.style.borderColor = '#e74c3c';
            isValid = false;
        } else {
            input.style.borderColor = '#27ae60';
        }
    });
    
    return isValid;
}


// Shopping cart functionality
function cartStorageKey(){
    try {
        if (window.PDAuth && typeof window.PDAuth.getCartKey === 'function'){
            return window.PDAuth.getCartKey() || 'pd_cart';
        }
    } catch {}
    return 'pd_cart';
}

function getCart(){
    try { return JSON.parse(localStorage.getItem(cartStorageKey()) || '[]'); } catch { return []; }
}

function setCart(items){
    localStorage.setItem(cartStorageKey(), JSON.stringify(items));
    updateCartCount();
}

function findProductImage(productId){
    const card = document.querySelector(`[data-id="${productId}"]`);
    if (!card) return '';
    const img = card.querySelector('.product-image img');
    if (img && img.getAttribute('src')) return img.getAttribute('src');
    const dataImg = card.getAttribute('data-image');
    return dataImg || '';
}

function addToCart(productId, productName, price) {
    const items = getCart();
    const idx = items.findIndex(i => i.id === productId);
    const image = findProductImage(productId);
    if (idx !== -1) {
        items[idx].quantity = (items[idx].quantity || 1) + 1;
        // Backfill image if missing
        if (image && !items[idx].image) items[idx].image = image;
    } else {
        items.push({ id: productId, name: productName, price: Number(price)||0, quantity: 1, image });
    }
    setCart(items);
    showAddToCartNotification(productName);
}

function updateCartCount() {
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        const items = getCart();
        const totalQty = items.reduce((sum, i)=> sum + (i.quantity||0), 0);
        cartCount.textContent = totalQty;
    }
}

function showAddToCartNotification(productName) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: #27ae60;
        color: white;
        padding: 1rem 2rem;
        border-radius: 10px;
        z-index: 1001;
        animation: slideIn 0.3s ease;
    `;
    notification.innerHTML = `
        <i class="fas fa-check-circle"></i>
        ${productName} added to cart!
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease forwards';
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

// Add notification animations
const notificationStyle = document.createElement('style');
notificationStyle.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(notificationStyle);

// Page load animations
window.addEventListener('load', () => {
    document.body.style.opacity = '1';
    document.body.style.transition = 'opacity 0.5s ease';
    updateCartCount();
});

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
    // Set active navigation link based on current page
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const activeLink = document.querySelector(`a[href="${currentPage}"]`);
    if (activeLink) {
        document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
        activeLink.classList.add('active');
    }
    
    // Initialize any page-specific functionality
    console.log('Plant Darbar website loaded successfully! 🌱');
    // Inject cart icon if not present
    const navMenu = document.querySelector('.nav-menu');
    if (navMenu && !navMenu.querySelector('.cart-link')) {
        const li = document.createElement('li');
        li.innerHTML = `<a href="cart.html" class="nav-link cart-link"><i class="fas fa-shopping-cart"></i> Cart <span class="cart-count">0</span></a>`;
        navMenu.appendChild(li);
        updateCartCount();
    }
    
    // Load and update navigation categories
    loadNavigationCategories();
});

// Global Add to Cart event listener
document.addEventListener('click', function(e) {
    if (e.target.closest('.add-to-cart')) {
        const button = e.target.closest('.add-to-cart');
        
        // Prevent multiple clicks during animation
        if (button.disabled) return;
        
        const productId = button.getAttribute('data-id');
        const productName = button.getAttribute('data-name');
        const productPrice = button.getAttribute('data-price');

        addToCart(productId, productName, productPrice);

        // Button animation with disabled state
        button.disabled = true;
        button.style.transform = 'scale(0.95)';
        button.innerHTML = '<i class="fas fa-check"></i> Added!';
        setTimeout(() => {
            button.style.transform = 'scale(1)';
            button.innerHTML = '<i class="fas fa-shopping-cart"></i> Add to Cart';
            button.disabled = false;
        }, 1000);
    }
});

// Make functions globally available
window.openImageLightbox = openImageLightbox;

// Load and update navigation categories
async function loadNavigationCategories() {
    try {
        const response = await fetch('/api/categories');
        if (response.ok) {
            const categories = await response.json();
            // Filter only product categories for products dropdown
            const productCategories = categories.filter(cat => cat.type === 'product');
            updateNavigationDropdown(productCategories);
        }
    } catch (error) {
        console.warn('Could not load categories for navigation:', error);
    }
}

// Note: Individual product/service listings removed - only categories are shown in dropdowns

function updateNavigationDropdown(categories) {
    const dropdowns = document.querySelectorAll('.dropdown-content');
    dropdowns.forEach(dropdown => {
        // Clear existing category links (keep All Products and Repurposed)
        const existingLinks = dropdown.querySelectorAll('a[href*="category="]');
        existingLinks.forEach(link => link.remove());
        
        // Add new category links
        const allProductsLink = dropdown.querySelector('a[href="products.html"]');
        if (allProductsLink) {
            categories.forEach(category => {
                const categoryLink = document.createElement('a');
                categoryLink.href = `products.html?category=${category.id}`;
                categoryLink.textContent = category.name;
                categoryLink.style.cssText = `
                    display: flex;
                    align-items: center;
                    gap: 8px;
                `;
                
                if (category.icon) {
                    const icon = document.createElement('i');
                    icon.className = category.icon;
                    icon.style.color = category.color;
                    categoryLink.insertBefore(icon, categoryLink.firstChild);
                }
                
                allProductsLink.insertAdjacentElement('afterend', categoryLink);
            });
        }
    });
}

// Individual product/service dropdown functions removed - only categories are shown
