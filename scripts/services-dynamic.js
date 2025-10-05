// Dynamic Services Integration
// This script handles dynamic loading of services for the main website

(function() {
    let servicesCache = null;
    let lastFetch = 0;
    const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

    // Fetch services from API
    async function fetchServices() {
        const now = Date.now();
        if (servicesCache && (now - lastFetch) < CACHE_DURATION) {
            return servicesCache;
        }

        try {
            const response = await fetch('/api/services');
            if (!response.ok) throw new Error('Failed to fetch services');
            const services = await response.json();
            
            // Filter only active services
            servicesCache = services.filter(service => service.status === 'active');
            lastFetch = now;
            
            return servicesCache;
        } catch (error) {
            console.warn('Failed to fetch services:', error);
            return [];
        }
    }

    // Update navigation dropdown with services
    async function updateServicesDropdown() {
        // Services dropdown removed - no longer needed
        return;
    }

    // Update services pages with dynamic content
    async function updateServicesPages() {
        const services = await fetchServices();
        
        // Check if we're on a services page
        const currentPage = window.location.pathname.split('/').pop();
        const isServicesPage = currentPage === 'services.html' || 
                              currentPage === 'gardening.html' || 
                              currentPage === 'plant-care.html';
        
        if (!isServicesPage) return;

        // Update services.html with dynamic content
        if (currentPage === 'services.html') {
            await updateMainServicesPage(services);
        }
        
        // Update gardening.html with gardening services
        if (currentPage === 'gardening.html') {
            updateCategoryPage(services, 'gardening');
        }
        
        // Update plant-care.html with plant care services
        if (currentPage === 'plant-care.html') {
            updateCategoryPage(services, 'plant-care');
        }
    }

    // Update main services page with dynamic content
    async function updateMainServicesPage(services) {
        // This function is now handled by services.js
        // Keep this function for backward compatibility but don't interfere with new structure
        return;
    }
    

    // Update category-specific pages (gardening.html, plant-care.html)
    function updateCategoryPage(services, category) {
        // Category-specific pages are no longer used
        // All services are now displayed on the main services page
        return;
    }

    // Create a service card element matching product card design exactly
    function createServiceCard(service) {
        const card = document.createElement('div');
        card.className = 'product-card';
        // Category attribute removed - no longer needed
        card.setAttribute('data-id', service.id);
        
        // Create rating HTML (exactly like products)
        const rating = `
            <div class="product-rating">
                <i class="fas fa-star"></i>
                <i class="fas fa-star"></i>
                <i class="fas fa-star"></i>
                <i class="fas fa-star"></i>
                <i class="far fa-star"></i>
                <span>(12 reviews)</span>
            </div>
        `;
        
        // Create badge for popular services
        const badge = service.tags && service.tags.toLowerCase().includes('popular') ? 
            '<div class="product-badge">Popular</div>' : '';
        
        card.innerHTML = `
            <div class="product-image">
                ${service.image ? `<img src="${service.image}" alt="${service.title}">` : `<i class="${service.icon || 'fas fa-cog'}"></i>`}
                ${badge}
            </div>
            <div class="product-info">
                <h3>${service.title}</h3>
                <p>${service.description}</p>
                ${rating}
                <div class="product-price">
                    <span class="current-price">${formatPriceWithCurrency(service.price)}</span>
                </div>
                <div class="product-actions">
                    <button class="btn btn-primary contact-service" data-id="${service.id}" data-name="${service.title}">
                        <i class="fas fa-phone"></i> Contact Us
                    </button>
                    <button class="btn btn-outline learn-more" data-id="${service.id}">
                        <i class="fas fa-eye"></i> Learn More
                    </button>
                </div>
            </div>
        `;
        return card;
    }


    // Add event listeners for service card buttons
    function addServiceCardListeners() {
        // Contact service button
        document.addEventListener('click', function(e) {
            if (e.target.closest('.contact-service')) {
                const button = e.target.closest('.contact-service');
                const serviceTitle = button.getAttribute('data-title');
                // Redirect to contact page with service pre-selected
                window.location.href = `contact.html?service=${encodeURIComponent(serviceTitle)}`;
            }
        });
        
        // Learn more button
        document.addEventListener('click', function(e) {
            if (e.target.closest('.learn-more')) {
                const button = e.target.closest('.learn-more');
                const serviceId = button.getAttribute('data-id');
                // Show service details in a modal or redirect to detailed view
                showServiceDetails(serviceId);
            }
        });
    }

    // Get service features from API or use defaults
    async function getServiceFeatures(serviceId) {
        try {
            const response = await fetch(`/api/services/${serviceId}`);
            if (response.ok) {
                const service = await response.json();
                if (service.features && Array.isArray(service.features) && service.features.length > 0) {
                    // Filter out empty features and trim whitespace
                    return service.features
                        .map(feature => feature.trim())
                        .filter(feature => feature.length > 0);
                }
            }
        } catch (error) {
            console.warn('Could not fetch service features:', error);
        }
        
        // Return default features if API fails or no features found
        return [
            'Professional consultation',
            'Expert guidance and tips',
            'Quality assurance',
            'Follow-up support',
            'Satisfaction guarantee'
        ];
    }

    // Show service details in overlay (similar to products quick view)
    async function showServiceDetails(serviceId) {
        // Find the service card
        const serviceCard = document.querySelector(`[data-id="${serviceId}"]`);
        if (!serviceCard) return;
        
        // Get service data
        const serviceName = serviceCard.getAttribute('data-name') || 'Service';
        const serviceDescription = serviceCard.querySelector('.service-description')?.textContent || 'No description available.';
        const servicePrice = serviceCard.querySelector('.service-price-badge .price-text')?.textContent || 'Contact for pricing';
        const serviceImage = serviceCard.querySelector('.service-image img')?.src || null;
        const serviceTags = serviceCard.querySelector('.service-tags')?.innerHTML || '';
        
        // Get service features
        const serviceFeatures = await getServiceFeatures(serviceId);
        
        // Remove any existing service overlay
        const existingOverlay = document.querySelector('.service-detail-overlay');
        const existingPanel = document.querySelector('.service-detail-panel');
        if (existingOverlay) existingOverlay.remove();
        if (existingPanel) existingPanel.remove();

        // Create overlay
        const overlay = document.createElement('div');
        overlay.className = 'service-detail-overlay';

        // Create service detail panel
        const panel = document.createElement('div');
        panel.className = 'service-detail-panel';
        panel.innerHTML = `
            <div class="service-panel-header">
                <h3 class="service-panel-title">Service Details</h3>
                <button class="service-panel-close">&times;</button>
            </div>
            <div class="service-panel-content">
                <div class="service-panel-image">
                    ${serviceImage ? 
                        `<img src="${serviceImage}" alt="${serviceName}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 15px;">` : 
                        '<div class="service-image-placeholder"><i class="fas fa-cog" style="font-size: 4rem; color: white;"></i></div>'
                    }
                </div>
                <div class="service-panel-info">
                    <h2>${serviceName}</h2>
                    ${serviceTags ? `<div class="service-panel-tags">${serviceTags}</div>` : ''}
                    <p class="service-panel-description">${serviceDescription}</p>
                    <div class="service-panel-price">${servicePrice}</div>
                    <div class="service-panel-actions">
                        <button class="btn btn-primary contact-service-btn" data-id="${serviceId}" data-name="${serviceName}">
                            <i class="fas fa-phone"></i> Contact Us
                        </button>
                        <button class="btn btn-secondary book-service-btn" data-id="${serviceId}" data-name="${serviceName}">
                            <i class="fas fa-calendar-alt"></i> Book Now
                        </button>
                    </div>
                    <div class="service-panel-features">
                        <h4>What's Included:</h4>
                        <ul>
                            ${serviceFeatures.map(feature => `
                                <li><i class="fas fa-check-circle"></i> ${feature}</li>
                            `).join('')}
                        </ul>
                    </div>
                    <div class="service-panel-contact">
                        <h4>Need Help?</h4>
                        <p><i class="fas fa-phone"></i> +91 93926 68228</p>
                        <p><i class="fas fa-envelope"></i> plantdarbar@gmail.com</p>
                        <p><i class="fas fa-clock"></i> Mon-Sat: 9AM-6PM</p>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(overlay);
        document.body.appendChild(panel);

        // Close panel functionality
        const closeBtn = panel.querySelector('.service-panel-close');
        
        const closePanel = () => {
            panel.classList.remove('open');
            overlay.classList.remove('show');
            setTimeout(() => {
                panel.remove();
                overlay.remove();
                document.body.style.overflow = '';
            }, 300);
        };

        closeBtn.addEventListener('click', closePanel);
        overlay.addEventListener('click', closePanel);

        // Bind action buttons
        const contactBtn = panel.querySelector('.contact-service-btn');
        const bookBtn = panel.querySelector('.book-service-btn');
        
        contactBtn.addEventListener('click', function() {
            const serviceTitle = this.getAttribute('data-name');
            window.location.href = `contact.html?service=${encodeURIComponent(serviceTitle)}`;
        });
        
        bookBtn.addEventListener('click', function() {
            const serviceTitle = this.getAttribute('data-name');
            window.location.href = `contact.html?service=${encodeURIComponent(serviceTitle)}`;
        });

        // Animate panel opening
        setTimeout(() => {
            overlay.classList.add('show');
            panel.classList.add('open');
        }, 10);

        // Prevent body scroll when panel is open
        document.body.style.overflow = 'hidden';
    }

    // Initialize when DOM is loaded
    document.addEventListener('DOMContentLoaded', () => {
        updateServicesDropdown();
        updateServicesPages();
        addServiceCardListeners();
    });

    // Refresh services periodically
    setInterval(() => {
        updateServicesDropdown();
        updateServicesPages();
    }, CACHE_DURATION);

    // Make functions globally available for manual refresh
    window.refreshServices = () => {
        servicesCache = null;
        lastFetch = 0;
        updateServicesDropdown();
        updateServicesPages();
    };

})();
