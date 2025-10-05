// Services page functionality
document.addEventListener('DOMContentLoaded', async function() {
    const servicesSlider = document.getElementById('servicesSlider');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const indicators = document.getElementById('sliderIndicators');
    
    let currentSlide = 0;
    let totalSlides = 0;
    let servicesPerSlide = 3; // Number of services visible at once
    let serviceCards = [];

    // Update services per slide based on screen size
    function updateServicesPerSlide() {
        if (window.innerWidth <= 480) {
            servicesPerSlide = 1;
        } else if (window.innerWidth <= 768) {
            servicesPerSlide = 2;
        } else {
            servicesPerSlide = 3;
        }
    }

    // Initialize slider
    function initSlider() {
        updateServicesPerSlide();
        totalSlides = Math.ceil(serviceCards.length / servicesPerSlide);
        updateSliderPosition();
        updateIndicators();
        updateNavButtons();
    }

    // Update slider position
    function updateSliderPosition() {
        const translateX = -currentSlide * (100 / servicesPerSlide);
        servicesSlider.style.transform = `translateX(${translateX}%)`;
    }

    // Update indicators
    function updateIndicators() {
        indicators.innerHTML = '';
        for (let i = 0; i < totalSlides; i++) {
            const indicator = document.createElement('button');
            indicator.className = `indicator ${i === currentSlide ? 'active' : ''}`;
            indicator.addEventListener('click', () => goToSlide(i));
            indicators.appendChild(indicator);
        }
    }

    // Update navigation buttons
    function updateNavButtons() {
        prevBtn.disabled = currentSlide === 0;
        nextBtn.disabled = currentSlide >= totalSlides - 1;
    }

    // Go to specific slide
    function goToSlide(slideIndex) {
        currentSlide = Math.max(0, Math.min(slideIndex, totalSlides - 1));
        updateSliderPosition();
        updateIndicators();
        updateNavButtons();
    }

    // Next slide
    function nextSlide() {
        if (currentSlide < totalSlides - 1) {
            goToSlide(currentSlide + 1);
        }
    }

    // Previous slide
    function prevSlide() {
        if (currentSlide > 0) {
            goToSlide(currentSlide - 1);
        }
    }

    // Bind navigation events
    prevBtn.addEventListener('click', prevSlide);
    nextBtn.addEventListener('click', nextSlide);

    // Touch/swipe support
    let startX = 0;
    let endX = 0;

    servicesSlider.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
    });

    servicesSlider.addEventListener('touchend', (e) => {
        endX = e.changedTouches[0].clientX;
        handleSwipe();
    });

    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = startX - endX;

        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                nextSlide();
            } else {
                prevSlide();
            }
        }
    }

    // Handle window resize
    window.addEventListener('resize', () => {
        updateServicesPerSlide();
        initSlider();
    });

    // Hydrate services slider from API (fallback to existing static HTML if API unavailable)
    try {
        const res = await fetch('/api/services');
        if (res.ok) {
            const items = await res.json();
            if (Array.isArray(items) && items.length) {
                servicesSlider.innerHTML = items.map((s, idx) => `
                    <div class="service-card" data-id="${s.id}" data-name="${s.title||''}" ${s.image?`data-image="${s.image}"`:''}>
                        ${s.image ? `
                            <div class="service-image">
                                ${s.image.includes(',') ? 
                                    // Handle multiple images - show first image
                                    `<img src="${s.image.split(',')[0].trim()}" alt="${s.title || 'Service image'}" loading="lazy" 
                                         onload="this.style.opacity='1';" 
                                         onerror="this.style.display='none'; this.parentElement.innerHTML='<div class=\'service-image-placeholder\'><i class=\'fas fa-image\'></i></div>';"
                                         style="opacity: 0; transition: opacity 0.3s ease;">
                                     <div class="image-count">+${s.image.split(',').length - 1}</div>` :
                                    // Handle single image
                                    `<img src="${s.image}" alt="${s.title || 'Service image'}" loading="lazy" 
                                         onload="this.style.opacity='1';" 
                                         onerror="this.style.display='none'; this.parentElement.innerHTML='<div class=\'service-image-placeholder\'><i class=\'fas fa-image\'></i></div>';"
                                         style="opacity: 0; transition: opacity 0.3s ease;">`
                                }
                            </div>
                        ` : ''}
                        <div class="service-card-header">
                            <h3 class="service-title">${s.title||''}</h3>
                            <p class="service-description">${s.description||''}</p>
                        </div>
                        <div class="service-card-body">
                            ${s.tags ? `
                                <div class="service-tags">
                                    ${s.tags.split(',').map(tag => `<span class="service-tag" data-tag="${tag.trim().toLowerCase()}">${tag.trim()}</span>`).join('')}
                                </div>
                            ` : ''}
                        </div>
                        ${s.price ? `
                            <div class="service-price-badge">
                                <span class="price-text">${formatPriceWithCurrency(s.price)}</span>
                            </div>
                        ` : ''}
                        <div class="service-card-footer">
                            <div class="service-actions">
                                <button class="service-btn service-btn-primary contact-service" data-id="${s.id}" data-name="${s.title||''}">
                                    <i class="fas fa-phone"></i> Contact Us
                                </button>
                                <button class="service-btn service-btn-secondary learn-more" data-id="${s.id}">
                                    <i class="fas fa-info-circle"></i> Learn More
                                </button>
                            </div>
                        </div>
                    </div>
                `).join('');
                // Refresh service cards reference after hydration
                serviceCards = Array.from(document.querySelectorAll('.service-card'));
                // Initialize slider after cards are loaded
                initSlider();
                // Re-bind event listeners for newly injected elements
                bindServiceEventListeners();
            }
        }
    } catch (e) {
        console.warn('Services API unavailable, using static content');
        // Initialize slider with existing static content
        serviceCards = Array.from(document.querySelectorAll('.service-card'));
        if (serviceCards.length > 0) {
            initSlider();
        }
    }

    // Bind event listeners for service cards
    function bindServiceEventListeners() {
        // Contact service button
        document.querySelectorAll('.contact-service').forEach(button => {
            button.addEventListener('click', function() {
                const serviceTitle = this.getAttribute('data-name');
                // Redirect to contact page with service pre-selected
                window.location.href = `contact.html?service=${encodeURIComponent(serviceTitle)}`;
            });
        });
        
        // Learn more button
        document.querySelectorAll('.learn-more').forEach(button => {
            button.addEventListener('click', function() {
                const serviceId = this.getAttribute('data-id');
                // Show service details in a modal or redirect to detailed view
                showServiceDetails(serviceId);
            });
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
});