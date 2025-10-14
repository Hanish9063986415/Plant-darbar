// Products page functionality
document.addEventListener('DOMContentLoaded', async function() {
    const searchInput = document.getElementById('searchInput');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const sortSelect = document.getElementById('sortSelect');
    const productsGrid = document.getElementById('productsGrid');
    let productCards = Array.from(document.querySelectorAll('.product-card'));
    const loadMoreBtn = document.querySelector('.load-more-btn');

    let currentFilter = 'all';
    let currentSort = 'default';
    let searchTerm = '';
    let visibleProductsCount = 999; // Show all products initially (no limit)
    let allProductsVisible = true; // Show all products by default

    // Load categories for dynamic filtering
    let availableCategories = ['bottles', 'jars']; // Default categories
    try {
        const categoriesRes = await fetch('/api/categories');
        if (categoriesRes.ok) {
            const categories = await categoriesRes.json();
            availableCategories = categories.map(cat => cat.id);
            updateFilterButtons(categories);
        }
    } catch (e) {
        console.warn('Could not load categories:', e);
    }

    // Hydrate products grid from API (fallback to existing static HTML if API unavailable)
    try {
        const res = await fetch('/api/products');
        if (res.ok) {
            const items = await res.json();
            if (Array.isArray(items) && items.length) {
                productsGrid.innerHTML = items.map((p, idx) => `
                    <div class="product-card" data-id="${p.id}" data-category="${p.category||'bottles'}" data-price="${p.price||0}" data-name="${p.title||''}" ${p.image?`data-image="${p.image}"`:''}>
                        <div class="product-image">
                            ${p.image?`<img src="${p.image}" alt="${p.title}">`:'<i class="fas fa-seedling"></i>'}
                            ${p.tags && p.tags.includes('popular') ? '<div class="product-badge popular">Popular</div>' : ''}
                            ${p.tags && p.tags.includes('new') ? '<div class="product-badge new">New</div>' : ''}
                            ${p.tags && p.tags.includes('bestseller') ? '<div class="product-badge bestseller">Best Seller</div>' : ''}
                        </div>
                        <div class="product-info">
                            <h3>${p.title||''}</h3>
                            <p>${p.requirements||p.description||'Beautiful and sustainable plant in upcycled container'}</p>
                            <div class="product-rating">
                                <i class="fas fa-star"></i>
                                <i class="fas fa-star"></i>
                                <i class="fas fa-star"></i>
                                <i class="fas fa-star"></i>
                                <i class="fas fa-star"></i>
                                <span>(${Math.floor(Math.random() * 30) + 10} reviews)</span>
                            </div>
                            <div class="product-price">
                                <span class="current-price">${formatPriceWithCurrency(p.price)}</span>
                                ${p.originalPrice && p.originalPrice > p.price ? `<span class="original-price">${formatPriceWithCurrency(p.originalPrice)}</span>` : ''}
                            </div>
                            <div class="product-actions">
                                <button class="btn btn-primary add-to-cart" data-id="${p.id}" data-name="${p.title||''}" data-price="${p.price||0}">
                                    <i class="fas fa-shopping-cart"></i> Add to Cart
                                </button>
                                <button class="btn btn-outline quick-view" data-id="${p.id}">
                                    <i class="fas fa-eye"></i> Quick View
                                </button>
                            </div>
                        </div>
                    </div>
                `).join('');
                // Refresh product cards reference after hydration
                productCards = Array.from(document.querySelectorAll('.product-card'));
                // Re-bind quick view listeners for newly injected elements
                document.querySelectorAll('.quick-view').forEach(button => {
                    button.addEventListener('click', function() {
                        const productId = this.getAttribute('data-id');
                        openQuickView(productId);
                    });
                });
                
                // Re-bind image click listeners for lightbox functionality
                document.querySelectorAll('.product-image').forEach(imageContainer => {
                    imageContainer.addEventListener('click', function(e) {
                        e.preventDefault();
                        e.stopPropagation();
                        const productCard = this.closest('.product-card');
                        const productId = productCard.getAttribute('data-id');
                        const productImage = this.querySelector('img');
                        if (productImage) {
                            openImageLightbox(productImage.src, productCard.querySelector('h3').textContent);
                        }
                    });
                });
                // Apply current filters to hydrated content
                filterProducts();
            }
        }
    } catch (e) {
        console.warn('Products API unavailable, using static content');
    }

    // Search functionality
    searchInput.addEventListener('input', function() {
        searchTerm = this.value.toLowerCase();
        allProductsVisible = true; // Show all products when searching
        filterProducts();
    });

    // Category filter functionality
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
            
            currentFilter = this.getAttribute('data-category');
            
            // Handle "All" button specially to show all products
            if (currentFilter === 'all') {
                visibleProductsCount = 999; // Show all products
                allProductsVisible = true; // Show all products
            } else {
                visibleProductsCount = 999; // Show all products for other categories too
                allProductsVisible = true; // Show all products
            }
            
            filterProducts();
        });
    });

    // Sort functionality
    sortSelect.addEventListener('change', function() {
        currentSort = this.value;
        sortProducts();
    });

    // Filter products based on search term and category
    function filterProducts() {
        let visibleCount = 0;

        productCards.forEach(card => {
            const category = card.getAttribute('data-category');
            const productName = card.getAttribute('data-name').toLowerCase();
            const productDescription = card.querySelector('p').textContent.toLowerCase();

            // Check if product matches filter criteria
            const matchesCategory = currentFilter === 'all' || category === currentFilter;
            const matchesSearch = searchTerm === '' || 
                productName.includes(searchTerm) || 
                productDescription.includes(searchTerm);

            if (matchesCategory && matchesSearch) {
                if (allProductsVisible) {
                    // Show ALL matching products when "View All Products" is clicked
                    card.style.display = 'block';
                    card.style.animation = 'fadeIn 0.5s ease';
                    visibleCount++;
                } else if (visibleCount < visibleProductsCount) {
                    // Show limited number of products initially
                    card.style.display = 'block';
                    card.style.animation = 'fadeIn 0.5s ease';
                    visibleCount++;
                } else {
                    card.style.display = 'none';
                }
            } else {
                card.style.display = 'none';
            }
        });

        // Show/hide load more button
        const totalMatchingProducts = Array.from(productCards).filter(card => {
            const category = card.getAttribute('data-category');
            const productName = card.getAttribute('data-name').toLowerCase();
            const productDescription = card.querySelector('p').textContent.toLowerCase();

            const matchesCategory = currentFilter === 'all' || category === currentFilter;
            const matchesSearch = searchTerm === '' || 
                productName.includes(searchTerm) || 
                productDescription.includes(searchTerm);

            return matchesCategory && matchesSearch;
        }).length;

        // Hide load more button since we show all products by default
        loadMoreBtn.style.display = 'none';

        // Update results count
        updateResultsCount(visibleCount, totalMatchingProducts);
    }

    // Sort products
    function sortProducts() {
        const visibleCards = Array.from(productCards).filter(card => 
            card.style.display !== 'none'
        );

        visibleCards.sort((a, b) => {
            switch (currentSort) {
                case 'price-low':
                    return parseInt(a.getAttribute('data-price')) - parseInt(b.getAttribute('data-price'));
                case 'price-high':
                    return parseInt(b.getAttribute('data-price')) - parseInt(a.getAttribute('data-price'));
                case 'name':
                    return a.getAttribute('data-name').localeCompare(b.getAttribute('data-name'));
                case 'popularity':
                    // Sort by number of reviews (extract from rating section)
                    const aReviews = parseInt(a.querySelector('.product-rating span').textContent.match(/\d+/)[0]);
                    const bReviews = parseInt(b.querySelector('.product-rating span').textContent.match(/\d+/)[0]);
                    return bReviews - aReviews;
                default:
                    return 0;
            }
        });

        // Reorder products in the DOM
        visibleCards.forEach(card => {
            productsGrid.appendChild(card);
        });
    }

    // Load more products
    loadMoreBtn.addEventListener('click', function() {
        // Since we show all products by default, this button is hidden
        // But keep the functionality in case it's needed
        allProductsVisible = true; // Show all products
        filterProducts();
        
        // Update button text and hide it
        this.innerHTML = '<i class="fas fa-check"></i> All Products Loaded';
        this.style.opacity = '0.7';
        this.disabled = true;
        this.style.display = 'none';
        
        // Animate button
        this.style.transform = 'scale(0.95)';
        setTimeout(() => {
            this.style.transform = 'scale(1)';
        }, 150);
    });

    // Get total matching products for current filter and search
    function getTotalMatchingProducts() {
        return Array.from(productCards).filter(card => {
            const category = card.getAttribute('data-category');
            const productName = card.getAttribute('data-name').toLowerCase();
            const productDescription = card.querySelector('p').textContent.toLowerCase();

            const matchesCategory = currentFilter === 'all' || category === currentFilter;
            const matchesSearch = searchTerm === '' || 
                productName.includes(searchTerm) || 
                productDescription.includes(searchTerm);

            return matchesCategory && matchesSearch;
        }).length;
    }

    // Update results count display
    function updateResultsCount(showing, total) {
        let resultsText = document.querySelector('.results-count');
        if (!resultsText) {
            resultsText = document.createElement('div');
            resultsText.className = 'results-count';
            document.querySelector('.filters-section .container').appendChild(resultsText);
        }
        
        resultsText.textContent = `Showing ${showing} of ${total} products`;
    }

    // Quick view functionality is now handled globally in main.js

    // Add to cart functionality is handled globally in main.js


    // Add image lightbox functionality
    let lightboxOpen = false;
    
    function openImageLightbox(imageSrc, productName) {
        // Prevent multiple lightboxes from opening
        if (lightboxOpen) return;
        
        // Remove any existing lightbox first
        const existingLightbox = document.querySelector('.image-lightbox');
        if (existingLightbox) {
            existingLightbox.remove();
        }
        
        lightboxOpen = true;
        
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
            lightboxOpen = false;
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

    // Add click listeners to existing static product images
    document.querySelectorAll('.product-image').forEach(imageContainer => {
        imageContainer.style.cursor = 'pointer';
        imageContainer.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            const productCard = this.closest('.product-card');
            const productImage = this.querySelector('img');
            if (productImage) {
                openImageLightbox(productImage.src, productCard.querySelector('h3').textContent);
            }
        });
    });

    // Function to update filter buttons dynamically
    function updateFilterButtons(categories) {
        const filterContainer = document.querySelector('.filter-categories');
        if (!filterContainer) return;
        
        // Clear existing category buttons (keep All Products)
        const existingButtons = filterContainer.querySelectorAll('.filter-btn[data-category]');
        existingButtons.forEach(btn => btn.remove());
        
        // Add new category buttons
        categories.forEach(category => {
            const button = document.createElement('button');
            button.className = 'filter-btn';
            button.setAttribute('data-category', category.id);
            button.textContent = category.name;
            filterContainer.appendChild(button);
        });
        
        // Re-bind event listeners
        const newFilterButtons = document.querySelectorAll('.filter-btn[data-category]');
        newFilterButtons.forEach(button => {
            button.addEventListener('click', function() {
                // Remove active class from all buttons
                document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
                // Add active class to clicked button
                this.classList.add('active');
                
                currentFilter = this.getAttribute('data-category');
                
                // Handle "All" button specially to show all products
                if (currentFilter === 'all') {
                    visibleProductsCount = 999; // Show all products
                    allProductsVisible = true; // Show all products
                } else {
                    visibleProductsCount = 9; // Reset to initial count for specific categories
                    allProductsVisible = false; // Reset all products visibility
                }
                
                filterProducts();
            });
        });
    }

    // Handle URL parameters for category filtering
    const urlParams = new URLSearchParams(window.location.search);
    const categoryParam = urlParams.get('category');
    if (categoryParam && availableCategories.includes(categoryParam)) {
        // Remove active class from all filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        // Add active class to the matching category button
        const matchingButton = document.querySelector(`[data-category="${categoryParam}"]`);
        if (matchingButton) {
            matchingButton.classList.add('active');
            currentFilter = categoryParam;
        }
    }

    // Initialize page
    filterProducts();
    
    // Add fade-in animation styles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        
        /* Image Lightbox Styles */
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
        
        .product-image {
            cursor: pointer;
            transition: transform 0.3s ease;
        }
        
        .product-image:hover {
            transform: scale(1.05);
        }
        
        /* Product Tags Styles */
        .product-tags {
            position: absolute;
            top: 10px;
            left: 10px;
            display: flex;
            flex-wrap: wrap;
            gap: 5px;
            z-index: 2;
        }
        
        .product-tags .tag {
            background: rgba(45, 90, 39, 0.9);
            color: white;
            padding: 4px 8px;
            border-radius: 12px;
            font-size: 11px;
            font-weight: 500;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.2);
            backdrop-filter: blur(5px);
        }
        
        .product-tags .tag:nth-child(1) { background: rgba(45, 90, 39, 0.9); }
        .product-tags .tag:nth-child(2) { background: rgba(74, 124, 89, 0.9); }
        .product-tags .tag:nth-child(3) { background: rgba(107, 142, 35, 0.9); }
        .product-tags .tag:nth-child(4) { background: rgba(143, 188, 143, 0.9); }
        .product-tags .tag:nth-child(5) { background: rgba(156, 175, 136, 0.9); }
        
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
        }
        
        .quick-view-modal {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: 1001;
            display: flex;
            justify-content: center;
            align-items: center;
        }
        
        .modal-overlay {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            backdrop-filter: blur(5px);
        }
        
        .modal-content {
            background: white;
            border-radius: 20px;
            max-width: 800px;
            width: 90%;
            max-height: 90%;
            overflow-y: auto;
            position: relative;
            transform: scale(0.8);
            opacity: 0;
            transition: all 0.3s ease;
        }
        
        .modal-close {
            position: absolute;
            top: 20px;
            right: 20px;
            background: none;
            border: none;
            font-size: 2rem;
            cursor: pointer;
            color: #666;
            z-index: 1002;
        }
        
        .modal-product {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 2rem;
            padding: 2rem;
        }
        
        .modal-image {
            background: linear-gradient(135deg, var(--accent-green), var(--sage-green));
            border-radius: 15px;
            display: flex;
            justify-content: center;
            align-items: center;
            color: white;
            min-height: 300px;
        }
        
        .modal-image i {
            font-size: 5rem;
        }
        
        .modal-info h2 {
            margin-bottom: 1rem;
            color: var(--primary-green);
        }
        
        .modal-rating {
            margin-bottom: 1rem;
        }
        
        .modal-price {
            font-size: 2rem;
            font-weight: 600;
            color: var(--primary-green);
            margin: 1rem 0;
        }
        
        .modal-actions {
            display: flex;
            gap: 1rem;
            margin: 2rem 0;
        }
        
        .product-details {
            border-top: 1px solid #eee;
            padding-top: 1rem;
        }
        
        .product-details ul {
            list-style: none;
            padding: 0;
        }
        
        .product-details li {
            padding: 0.25rem 0;
            color: var(--text-light);
        }
        
        .results-count {
            text-align: center;
            color: var(--text-light);
            margin-top: 1rem;
            font-size: 0.9rem;
        }
        
        @media (max-width: 768px) {
            .modal-product {
                grid-template-columns: 1fr;
            }
            
            .modal-actions {
                flex-direction: column;
            }
        }
    `;
    document.head.appendChild(style);
});
