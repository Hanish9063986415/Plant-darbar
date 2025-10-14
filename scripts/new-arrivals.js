// New Arrivals page functionality

// Function to calculate days ago from timestamp
function getDaysAgo(timestamp) {
    if (!timestamp) return 'Recently';
    
    const now = new Date();
    const productDate = new Date(timestamp);
    const timeDiff = now - productDate;
    const daysDiff = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
    
    if (daysDiff === 0) return 'Added today';
    if (daysDiff === 1) return 'Added 1 day ago';
    if (daysDiff < 7) return `Added ${daysDiff} days ago`;
    if (daysDiff < 30) {
        const weeks = Math.floor(daysDiff / 7);
        return weeks === 1 ? 'Added 1 week ago' : `Added ${weeks} weeks ago`;
    }
    if (daysDiff < 365) {
        const months = Math.floor(daysDiff / 30);
        return months === 1 ? 'Added 1 month ago' : `Added ${months} months ago`;
    }
    
    const years = Math.floor(daysDiff / 365);
    return years === 1 ? 'Added 1 year ago' : `Added ${years} years ago`;
}

document.addEventListener('DOMContentLoaded', async function() {
    const arrivalCards = document.querySelectorAll('.new-arrival-card');
    const loadMoreBtn = document.querySelector('.load-more-btn');
    const notifyButtons = document.querySelectorAll('.notify-btn');
    
    let visibleCardsCount = 999; // Show all new arrival products

    // Hydrate arrivals from API - now using products with new_arrival tag
    try {
        const res = await fetch('/api/products');
        if (res.ok) {
            const products = await res.json();
            if (Array.isArray(products) && products.length) {
                // Filter products with new_arrival tag
                const newArrivalProducts = products.filter(product => {
                    if (!product.tags) return false;
                    const tags = product.tags.split(',').map(tag => tag.trim().toLowerCase());
                    return tags.includes('new_arrival');
                });
                
                if (newArrivalProducts.length > 0) {
                    const grid = document.getElementById('newArrivalsGrid');
                    grid.innerHTML = newArrivalProducts.map(product => `
                        <div class="new-arrival-card" data-price="${product.price||0}" data-date="${product.createdAt ? new Date(product.createdAt).toISOString().split('T')[0] : ''}">
                            <div class="card-badges">
                                ${product.tags && product.tags.includes('new_arrival') ? '<span class="badge new-arrival">New Arrival</span>' : '<span class="badge new">New</span>'}
                                ${product.tags && product.tags.includes('featured') ? '<span class="badge featured">Featured</span>' : ''}
                                ${product.tags && product.tags.includes('bestseller') ? '<span class="badge bestseller">Best Seller</span>' : ''}
                                ${product.tags && product.tags.includes('limited') ? '<span class="badge limited">Limited</span>' : ''}
                            </div>
                            <div class="card-image">
                                ${product.image ? `<img src="${product.image}" alt="${product.title}">` : '<i class="fas fa-leaf"></i>'}
                                ${product.tags ? `<div class="product-tags">${product.tags.split(',').map(tag => tag.trim()).filter(tag => !['new_arrival', 'featured', 'bestseller', 'limited'].includes(tag.toLowerCase())).map(tag => `<span class="tag">${tag}</span>`).join('')}</div>` : ''}
                            </div>
                            <div class="card-content">
                                <div class="arrival-date">${getDaysAgo(product.createdAt)}</div>
                                <h3>${product.title||''}</h3>
                                <p>${product.requirements||''}</p>
                                <div class="card-features">
                                    <!-- Static tags removed - only dynamic tags from admin should be shown -->
                                </div>
                                <div class="card-pricing">
                                    <span class="price">${formatPriceWithCurrency(product.price)}</span>
                                </div>
                                <div class="card-actions">
                                    <button class="btn btn-primary add-to-cart" data-id="${product.id}" data-name="${product.title||''}" data-price="${product.price||0}">
                                        <i class="fas fa-shopping-cart"></i> Add to Cart
                                    </button>
                                    <button class="btn btn-outline quick-view" data-id="${product.id}">
                                        <i class="fas fa-eye"></i> Quick View
                                    </button>
                                </div>
                            </div>
                        </div>`).join('');
                    
                    // Update the arrival stats
                    updateArrivalStats(newArrivalProducts.length);
                } else {
                    // Show message if no new arrivals
                    const grid = document.getElementById('newArrivalsGrid');
                    grid.innerHTML = `
                        <div style="grid-column: 1 / -1; text-align: center; padding: 2rem; color: #666;">
                            <i class="fas fa-seedling" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                            <h3>No New Arrivals Yet</h3>
                            <p>Check back soon for our latest plant additions!</p>
                        </div>
                    `;
                }

                // Load Coming Soon products
                loadComingSoonProducts(products);
            }
        }
    } catch (e) { 
        console.warn('Products API unavailable, using static content'); 
    }

    // Load more functionality
    loadMoreBtn.addEventListener('click', function() {
        visibleCardsCount += 3;
        showCards();
        
        // Button animation
        this.style.transform = 'scale(0.95)';
        setTimeout(() => {
            this.style.transform = 'scale(1)';
        }, 150);
    });

    // Show/hide cards based on visible count
    function showCards() {
        // Re-query cards in case they were dynamically loaded
        const currentCards = document.querySelectorAll('.new-arrival-card');
        
        currentCards.forEach((card, index) => {
            if (index < visibleCardsCount) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });

        // Hide load more button if all cards are visible
        if (visibleCardsCount >= currentCards.length) {
            if (loadMoreBtn) loadMoreBtn.style.display = 'none';
        } else {
            if (loadMoreBtn) loadMoreBtn.style.display = 'block';
        }
    }

    // Notify me functionality for coming soon items (static content)
    notifyButtons.forEach(button => {
        button.addEventListener('click', function() {
            const originalText = this.innerHTML;
            this.innerHTML = '<i class="fas fa-check"></i> Notified!';
            this.disabled = true;
            this.style.background = '#27ae60';
            this.style.color = 'white';
            
            // Show success message
            showNotification('We\'ll notify you when this item arrives!', 'success');
            
            setTimeout(() => {
                this.innerHTML = '<i class="fas fa-bell"></i> Subscribed';
            }, 2000);
        });
    });

    // Wishlist functionality - using event delegation for dynamically loaded content
    document.addEventListener('click', function(e) {
        if (e.target.closest('.wishlist-btn')) {
            const button = e.target.closest('.wishlist-btn');
            const icon = button.querySelector('i');
            
            if (icon.classList.contains('far')) {
                icon.classList.remove('far');
                icon.classList.add('fas');
                button.style.color = '#e74c3c';
                showNotification('Added to wishlist!', 'success');
            } else {
                icon.classList.remove('fas');
                icon.classList.add('far');
                button.style.color = '';
                showNotification('Removed from wishlist!', 'info');
            }
        }
    });

    // Quick view functionality - using event delegation for dynamically loaded content
    document.addEventListener('click', function(e) {
        if (e.target.closest('.quick-view')) {
            const button = e.target.closest('.quick-view');
            const card = button.closest('.new-arrival-card');
            const productId = button.getAttribute('data-id');
            const productName = card.querySelector('h3').textContent;
            const productPrice = card.querySelector('.price').textContent;
            const productDescription = card.querySelector('p').textContent;
            
            // Extract product image
            const productImage = card.querySelector('.card-image img');
            const imageSrc = productImage ? productImage.src : null;
            const imageAlt = productImage ? productImage.alt : productName;
            
            openQuickView(productId, productName, productPrice, productDescription, imageSrc, imageAlt);
        }
    });

    // Open quick view side panel
    function openQuickView(productId, name, price, description, imageSrc = null, imageAlt = '') {
        // Remove any existing panel
        const existingPanel = document.querySelector('.quick-view-panel');
        const existingOverlay = document.querySelector('.quick-view-panel-overlay');
        if (existingPanel) existingPanel.remove();
        if (existingOverlay) existingOverlay.remove();

        // Create overlay
        const overlay = document.createElement('div');
        overlay.className = 'quick-view-panel-overlay';

        // Create side panel
        const panel = document.createElement('div');
        panel.className = 'quick-view-panel';
        panel.innerHTML = `
            <div class="panel-header">
                <h3 class="panel-title">Quick View</h3>
                <button class="panel-close">&times;</button>
            </div>
            <div class="panel-content">
                <div class="panel-image">
                    ${imageSrc ? 
                        `<img src="${imageSrc}" alt="${imageAlt}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 8px;">` : 
                        '<i class="fas fa-seedling" style="font-size: 3rem; color: #2d5a27;"></i>'
                    }
                </div>
                <div class="panel-info">
                    <h2>${name}</h2>
                    <p class="panel-description">${description}</p>
                    <div class="panel-price">${price}</div>
                    <div class="panel-actions">
                        <button class="btn btn-primary add-to-cart" data-id="${productId}" data-name="${name}" data-price="${price.replace(/[^\d.]/g, '')}">
                            <i class="fas fa-shopping-cart"></i> Add to Cart
                        </button>
                        <button class="btn btn-secondary wishlist-btn">
                            <i class="fas fa-heart"></i> Wishlist
                        </button>
                    </div>
                    <div class="panel-details">
                        <h4>New Arrival Benefits:</h4>
                        <ul>
                            <li>Latest variety in our collection</li>
                            <li>Fresh and healthy plants</li>
                            <li>Unique upcycled containers</li>
                            <li>Care instructions included</li>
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
            panel.classList.remove('open');
            overlay.classList.remove('show');
            setTimeout(() => {
                panel.remove();
                overlay.remove();
            }, 300);
        };

        closeBtn.addEventListener('click', closePanel);
        overlay.addEventListener('click', closePanel);

        // Add wishlist functionality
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
                if (typeof window.openImageLightbox === 'function') {
                    window.openImageLightbox(panelImg.src, name);
                }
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
        
        // Restore body scroll when panel closes
        const restoreScroll = () => {
            document.body.style.overflow = '';
        };
        
        closeBtn.addEventListener('click', restoreScroll);
        overlay.addEventListener('click', restoreScroll);
    }

    // Card hover effects - using event delegation for dynamically loaded content
    document.addEventListener('mouseenter', function(e) {
        if (e.target.closest('.new-arrival-card')) {
            const card = e.target.closest('.new-arrival-card');
            card.style.transform = 'translateY(-5px) scale(1.02)';
        }
    }, true);

    document.addEventListener('mouseleave', function(e) {
        if (e.target.closest('.new-arrival-card')) {
            const card = e.target.closest('.new-arrival-card');
            card.style.transform = 'translateY(0) scale(1)';
        }
    }, true);

    // Add floating animation to hero elements
    function animateFloatingElements() {
        const elements = document.querySelectorAll('.element');
        elements.forEach((element, index) => {
            element.style.animation = `float 3s ease-in-out infinite ${index * 0.5}s`;
        });
    }

    // Countdown timer for coming soon items
    function updateCountdowns() {
        document.querySelectorAll('.arrival-countdown span').forEach(countdown => {
            const dateText = countdown.textContent;
            const targetDate = new Date(dateText.replace('Expected: ', '') + ', 2024');
            const now = new Date();
            const timeDiff = targetDate - now;
            
            if (timeDiff > 0) {
                const days = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
                countdown.textContent = `${days} days to arrival`;
            }
        });
    }


    // Show notification function
    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            ${message}
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${type === 'success' ? '#27ae60' : '#3498db'};
            color: white;
            padding: 1rem 2rem;
            border-radius: 10px;
            z-index: 1001;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Function to update arrival stats
    function updateArrivalStats(count) {
        const statElements = document.querySelectorAll('.stat .number');
        if (statElements.length >= 1) {
            statElements[0].textContent = count;
        }
    }

    // Coming Soon Quick View functionality
    function openComingSoonQuickView(product) {
        // Remove any existing quick view first
        const existingModal = document.querySelector('.coming-soon-quick-view-modal');
        const existingOverlay = document.querySelector('.coming-soon-quick-view-overlay');
        if (existingModal) existingModal.remove();
        if (existingOverlay) existingOverlay.remove();

        // Create overlay
        const overlay = document.createElement('div');
        overlay.className = 'coming-soon-quick-view-overlay';

        // Create quick view modal
        const modal = document.createElement('div');
        modal.className = 'coming-soon-quick-view-modal';
        modal.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-content">
                <button class="modal-close">&times;</button>
                <div class="modal-product">
                    <div class="modal-image">
                        ${product.image ? 
                            `<img src="${product.image}" alt="${product.title}" style="width:100%;height:100%;object-fit:contain;">` : 
                            '<i class="fas fa-clock" style="font-size: 4rem; color: var(--accent-green);"></i>'
                        }
                    </div>
                    <div class="modal-info">
                        <div class="modal-badges">
                            <span class="badge coming-soon-badge">Coming Soon</span>
                            ${product.tags && product.tags.includes('premium') ? '<span class="badge premium">Premium</span>' : ''}
                            ${product.tags && product.tags.includes('limited') ? '<span class="badge limited">Limited</span>' : ''}
                        </div>
                        <h2>${product.title || 'New Product'}</h2>
                        <div class="modal-rating">
                            <i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="far fa-star"></i>
                            <span>(Coming Soon)</span>
                        </div>
                        <div class="modal-price">${formatPriceWithCurrency(product.price)}</div>
                        <div class="modal-description">
                            <p>${product.requirements || product.description || 'Exciting new variety coming soon. This product will be available for pre-order and will arrive at our store soon.'}</p>
                        </div>
                        <div class="modal-actions">
                            <button class="btn btn-primary notify-btn-quickview" data-product-id="${product.id}">
                                <i class="fas fa-bell"></i> Notify Me When Available
                            </button>
                            <button class="btn btn-secondary wishlist-btn-quickview" data-product-id="${product.id}">
                                <i class="far fa-heart"></i> Add to Wishlist
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(overlay);
        document.body.appendChild(modal);

        // Close modal functionality
        const closeBtn = modal.querySelector('.modal-close');
        const closeModal = () => {
            modal.classList.remove('open');
            overlay.classList.remove('show');
            setTimeout(() => {
                modal.remove();
                overlay.remove();
            }, 300);
        };

        closeBtn.addEventListener('click', closeModal);
        overlay.addEventListener('click', closeModal);

        // Notify button functionality
        const notifyBtn = modal.querySelector('.notify-btn-quickview');
        notifyBtn.addEventListener('click', function() {
            const originalText = this.innerHTML;
            this.innerHTML = '<i class="fas fa-check"></i> Notified!';
            this.disabled = true;
            this.style.background = '#27ae60';
            this.style.color = 'white';
            
            showNotification(`We'll notify you when ${product.title} arrives!`, 'success');
            
            setTimeout(() => {
                this.innerHTML = '<i class="fas fa-bell"></i> Subscribed';
            }, 2000);
        });

        // Wishlist button functionality
        const wishlistBtn = modal.querySelector('.wishlist-btn-quickview');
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

        // Animate modal opening
        setTimeout(() => {
            overlay.classList.add('show');
            modal.classList.add('open');
        }, 10);

        // Prevent body scroll when modal is open
        document.body.style.overflow = 'hidden';
        
        // Restore body scroll when modal closes
        const restoreScroll = () => {
            document.body.style.overflow = '';
        };
        
        closeBtn.addEventListener('click', restoreScroll);
        overlay.addEventListener('click', restoreScroll);
    }

    // Image lightbox functionality for Coming Soon cards
    function openImageLightbox(imageSrc, productName) {
        // Prevent multiple lightboxes from opening
        if (window.lightboxOpen) return;
        
        // Remove any existing lightbox first
        const existingLightbox = document.querySelector('.image-lightbox');
        if (existingLightbox) {
            existingLightbox.remove();
        }
        
        window.lightboxOpen = true;
        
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
            window.lightboxOpen = false;
            setTimeout(() => {
                if (document.body.contains(lightbox)) {
                    document.body.removeChild(lightbox);
                }
                document.body.style.overflow = '';
            }, 300);
        };
        
        // Close button click
        lightbox.querySelector('.lightbox-close').addEventListener('click', (e) => {
            e.stopPropagation();
            closeLightbox();
        });
        
        // Overlay click (but not on the image content)
        lightbox.querySelector('.lightbox-overlay').addEventListener('click', closeLightbox);
        
        // Prevent image content clicks from closing the lightbox
        lightbox.querySelector('.lightbox-content').addEventListener('click', (e) => {
            e.stopPropagation();
        });
        
        // Close on escape key
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                closeLightbox();
                document.removeEventListener('keydown', handleEscape);
            }
        };
        document.addEventListener('keydown', handleEscape);
    }

    // Function to load Coming Soon products
    function loadComingSoonProducts(products) {
        // Filter products with coming_soon tag
        const comingSoonProducts = products.filter(product => {
            if (!product.tags) return false;
            const tags = product.tags.split(',').map(tag => tag.trim().toLowerCase());
            return tags.includes('coming_soon');
        });

        const comingSoonGrid = document.querySelector('.coming-soon-grid');
        if (!comingSoonGrid) return;

        if (comingSoonProducts.length > 0) {
            // Replace static content with dynamic content using uniform card structure
            comingSoonGrid.innerHTML = comingSoonProducts.map(product => `
                <div class="coming-soon-card" data-product-id="${product.id}">
                    <div class="card-image">
                        ${product.image ? `<img src="${product.image}" alt="${product.title}" style="width:100%;height:100%;object-fit:contain;">` : '<i class="fas fa-clock"></i>'}
                    </div>
                    <div class="card-content">
                        <h3>${product.title || 'New Product'}</h3>
                        <p class="product-description">${product.requirements || product.description || 'Exciting new variety coming soon'}</p>
                        <div class="card-features">
                            <!-- Static tags removed - only dynamic tags from admin should be shown -->
                        </div>
                        <div class="card-pricing">
                            <span class="price">${formatPriceWithCurrency(product.price)}</span>
                        </div>
                        <div class="card-actions">
                            <button class="btn btn-primary notify-btn" data-product-id="${product.id}">
                                <i class="fas fa-bell"></i> Notify Me
                            </button>
                            <button class="btn btn-outline quick-view-btn" data-product-id="${product.id}">
                                <i class="fas fa-eye"></i> Quick View
                            </button>
                        </div>
                    </div>
                </div>
            `).join('');

            // Re-bind notify button event listeners for dynamic content
            document.querySelectorAll('.notify-btn').forEach(button => {
                button.addEventListener('click', function() {
                    const productId = this.getAttribute('data-product-id');
                    const product = comingSoonProducts.find(p => p.id === productId);
                    const originalText = this.innerHTML;
                    this.innerHTML = '<i class="fas fa-check"></i> Notified!';
                    this.disabled = true;
                    this.style.background = '#27ae60';
                    this.style.color = 'white';
                    
                    // Show success message
                    showNotification(`We'll notify you when ${product ? product.title : 'this item'} arrives!`, 'success');
                    
                    setTimeout(() => {
                        this.innerHTML = '<i class="fas fa-bell"></i> Subscribed';
                    }, 2000);
                });
            });

            // Add image click functionality for Coming Soon cards
            document.querySelectorAll('.coming-soon-card .card-image').forEach(imageContainer => {
                imageContainer.style.cursor = 'pointer';
                imageContainer.addEventListener('click', function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    const productCard = this.closest('.coming-soon-card');
                    const productImage = this.querySelector('img');
                    if (productImage) {
                        openImageLightbox(productImage.src, productCard.querySelector('h3').textContent);
                    }
                });
            });

            // Add Quick View button functionality for Coming Soon cards
            document.querySelectorAll('.coming-soon-card .quick-view-btn').forEach(button => {
                button.addEventListener('click', function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    const productId = this.getAttribute('data-product-id');
                    const product = comingSoonProducts.find(p => p.id === productId);
                    if (product) {
                        openComingSoonQuickView(product);
                    }
                });
            });
        } else {
            // Show message if no coming soon products
            comingSoonGrid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 2rem; color: #666;">
                    <i class="fas fa-clock" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                    <h3>No Coming Soon Items</h3>
                    <p>Check back later for exciting new arrivals!</p>
                </div>
            `;
        }
    }

    // Initialize page
    showCards();
    animateFloatingElements();
    updateCountdowns();
    
    // Update countdowns every hour
    setInterval(updateCountdowns, 3600000);
    
    console.log('New Arrivals page loaded successfully! ✨🌱');
});

// Add lightbox and popup styles for Coming Soon cards
const lightboxStyles = `
    /* Image Lightbox Styles for Coming Soon */
    .image-lightbox {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: 10000;
        display: flex;
        justify-content: center;
        align-items: center;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s ease;
    }
    
    .image-lightbox.active {
        opacity: 1;
        visibility: visible;
    }
    
    .lightbox-overlay {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.9);
        backdrop-filter: blur(5px);
    }
    
    .lightbox-content {
        position: relative;
        max-width: 90vw;
        max-height: 90vh;
        display: flex;
        flex-direction: column;
        align-items: center;
        transform: scale(0.8);
        transition: transform 0.3s ease;
    }
    
    .image-lightbox.active .lightbox-content {
        transform: scale(1);
    }
    
    .lightbox-close {
        position: absolute;
        top: -50px;
        right: -10px;
        background: rgba(255, 255, 255, 0.9);
        border: none;
        border-radius: 50%;
        width: 40px;
        height: 40px;
        font-size: 24px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #333;
        z-index: 10001;
        transition: all 0.3s ease;
    }
    
    .lightbox-close:hover {
        background: white;
        transform: scale(1.1);
    }
    
    .lightbox-image-container {
        border-radius: 15px;
        overflow: hidden;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
        max-width: 100%;
        max-height: 80vh;
    }
    
    .lightbox-image {
        width: 100%;
        height: auto;
        max-height: 80vh;
        object-fit: contain;
        display: block;
    }
    
    .lightbox-caption {
        margin-top: 20px;
        color: white;
        font-size: 1.2rem;
        font-weight: 500;
        text-align: center;
        background: rgba(0, 0, 0, 0.7);
        padding: 10px 20px;
        border-radius: 25px;
        backdrop-filter: blur(10px);
    }
    
    .coming-soon-card .card-image {
        cursor: pointer;
        transition: transform 0.3s ease;
    }
    
    .coming-soon-card .card-image:hover {
        transform: scale(1.02);
    }
    
    /* Coming Soon Quick View Modal Styles */
    .coming-soon-quick-view-modal {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: 1001;
        display: flex;
        justify-content: center;
        align-items: center;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s ease;
    }
    
    .coming-soon-quick-view-modal.open {
        opacity: 1;
        visibility: visible;
    }
    
    .coming-soon-quick-view-overlay {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        backdrop-filter: blur(5px);
    }
    
    .coming-soon-quick-view-modal .modal-content {
        background: white;
        border-radius: 20px;
        max-width: 600px;
        width: 90%;
        max-height: 90%;
        overflow-y: auto;
        position: relative;
        transform: scale(0.8);
        opacity: 0;
        transition: all 0.3s ease;
    }
    
    .coming-soon-quick-view-modal.open .modal-content {
        transform: scale(1);
        opacity: 1;
    }
    
    .coming-soon-quick-view-modal .modal-close {
        position: absolute;
        top: 20px;
        right: 20px;
        background: none;
        border: none;
        font-size: 2rem;
        cursor: pointer;
        color: #666;
        z-index: 1002;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        transition: all 0.3s ease;
    }
    
    .coming-soon-quick-view-modal .modal-close:hover {
        background: rgba(0, 0, 0, 0.1);
        color: #333;
    }
    
    .coming-soon-quick-view-modal .modal-product {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 2rem;
        padding: 2rem;
    }
    
    .coming-soon-quick-view-modal .modal-image {
        background: linear-gradient(135deg, var(--sage-green), var(--accent-green));
        border-radius: 15px;
        display: flex;
        justify-content: center;
        align-items: center;
        color: white;
        min-height: 300px;
    }
    
    .coming-soon-quick-view-modal .modal-image i {
        font-size: 5rem;
    }
    
    .coming-soon-quick-view-modal .modal-info h2 {
        margin-bottom: 1rem;
        color: var(--primary-green);
    }
    
    .coming-soon-quick-view-modal .modal-badges {
        display: flex;
        gap: 0.5rem;
        margin-bottom: 1rem;
        flex-wrap: wrap;
    }
    
    .coming-soon-quick-view-modal .modal-badges .badge {
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 0.7rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }
    
    .coming-soon-quick-view-modal .modal-badges .coming-soon-badge {
        background: linear-gradient(135deg, #ff6b6b, #ee5a24);
        color: white;
    }
    
    .coming-soon-quick-view-modal .modal-badges .premium {
        background: linear-gradient(135deg, #f39c12, #e67e22);
        color: white;
    }
    
    .coming-soon-quick-view-modal .modal-badges .limited {
        background: linear-gradient(135deg, #9b59b6, #8e44ad);
        color: white;
    }
    
    .coming-soon-quick-view-modal .modal-rating {
        margin-bottom: 1rem;
        color: #ffc107;
    }
    
    .coming-soon-quick-view-modal .modal-price {
        font-size: 2rem;
        font-weight: 600;
        color: var(--primary-green);
        margin: 1rem 0;
    }
    
    .coming-soon-quick-view-modal .modal-description {
        margin-bottom: 1rem;
    }
    
    .coming-soon-quick-view-modal .modal-description p {
        color: var(--text-light);
        line-height: 1.6;
    }
    
    
    .coming-soon-quick-view-modal .modal-actions {
        display: flex;
        gap: 1rem;
        margin: 2rem 0;
    }
    
    .coming-soon-quick-view-modal .modal-actions .btn {
        flex: 1;
        padding: 12px 20px;
        font-weight: 600;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
    }
    
    
    @media (max-width: 768px) {
        .lightbox-content {
            max-width: 95vw;
            max-height: 95vh;
        }
        
        .lightbox-close {
            top: -40px;
            right: 0;
            width: 35px;
            height: 35px;
            font-size: 20px;
        }
        
        .lightbox-caption {
            font-size: 1rem;
            padding: 8px 16px;
        }
        
        /* Coming Soon Quick View Mobile Styles */
        .coming-soon-quick-view-modal .modal-content {
            max-width: 95vw;
            max-height: 95vh;
        }
        
        .coming-soon-quick-view-modal .modal-product {
            grid-template-columns: 1fr;
            gap: 1.5rem;
            padding: 1.5rem;
        }
        
        .coming-soon-quick-view-modal .modal-image {
            min-height: 200px;
        }
        
        .coming-soon-quick-view-modal .modal-actions {
            flex-direction: column;
        }
        
        .coming-soon-quick-view-modal .modal-actions .btn {
            width: 100%;
        }
    }
`;

// Inject the styles
const styleSheet = document.createElement('style');
styleSheet.textContent = lightboxStyles;
document.head.appendChild(styleSheet);
