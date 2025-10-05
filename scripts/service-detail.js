// Service Detail Page Functionality
document.addEventListener('DOMContentLoaded', async function() {
    // Get service ID from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const serviceId = urlParams.get('id');
    
    if (!serviceId) {
        // If no service ID, redirect to services page
        window.location.href = 'services.html';
        return;
    }

    // Load service details
    await loadServiceDetails(serviceId);
    
    // Bind event listeners
    bindEventListeners();
});

// Load service details from API
async function loadServiceDetails(serviceId) {
    try {
        const response = await fetch(`/api/services/${serviceId}`);
        if (!response.ok) {
            throw new Error('Service not found');
        }
        
        const service = await response.json();
        populateServiceDetails(service);
    } catch (error) {
        console.error('Error loading service details:', error);
        showErrorState();
    }
}

// Populate service details in the page
function populateServiceDetails(service) {
    // Update page title
    document.getElementById('page-title').textContent = `${service.title} - Plant Darbar`;
    document.title = `${service.title} - Plant Darbar`;
    
    // Update hero section
    document.getElementById('service-title').textContent = service.title;
    document.getElementById('service-subtitle').textContent = service.description || 'Professional plant care service';
    document.getElementById('service-price').textContent = formatPriceWithCurrency(service.price || 0);
    
    // Update main content
    document.getElementById('service-description').textContent = service.description || 'No description available.';
    
    // Update features list
    const featuresList = document.getElementById('service-features');
    if (service.features && Array.isArray(service.features)) {
        featuresList.innerHTML = service.features.map(feature => `
            <li>
                <i class="fas fa-check-circle"></i>
                <span>${feature}</span>
            </li>
        `).join('');
    } else {
        // Default features based on service type
        const defaultFeatures = getDefaultFeatures(service.title);
        featuresList.innerHTML = defaultFeatures.map(feature => `
            <li>
                <i class="fas fa-check-circle"></i>
                <span>${feature}</span>
            </li>
        `).join('');
    }
    
    // Update gallery
    updateServiceGallery(service);
    
    // Update sidebar price
    document.getElementById('sidebar-price').textContent = formatPriceWithCurrency(service.price || 0);
    
    // Update testimonials
    updateServiceTestimonials(service);
    
    // Update service buttons with service data
    const bookBtn = document.getElementById('book-service-btn');
    const contactBtn = document.getElementById('contact-service-btn');
    
    bookBtn.setAttribute('data-service-id', service.id);
    bookBtn.setAttribute('data-service-name', service.title);
    contactBtn.setAttribute('data-service-id', service.id);
    contactBtn.setAttribute('data-service-name', service.title);
}

// Get default features based on service title
function getDefaultFeatures(serviceTitle) {
    const title = serviceTitle.toLowerCase();
    
    if (title.includes('nutrient') || title.includes('fertilizer')) {
        return [
            '100% Organic and Natural',
            'Safe for all plant types',
            'Easy application instructions',
            'Long-lasting effect',
            'Expert consultation included'
        ];
    } else if (title.includes('care') || title.includes('maintenance')) {
        return [
            'Professional plant assessment',
            'Customized care plan',
            'Regular monitoring',
            'Expert guidance and tips',
            'Follow-up support'
        ];
    } else if (title.includes('gardening') || title.includes('landscaping')) {
        return [
            'Site assessment and planning',
            'Professional installation',
            'Quality plant selection',
            'Maintenance guidance',
            'Warranty on plants'
        ];
    } else if (title.includes('consultation') || title.includes('advice')) {
        return [
            'One-on-one expert consultation',
            'Personalized recommendations',
            'Detailed care instructions',
            'Follow-up support',
            'Written care guide'
        ];
    } else {
        return [
            'Professional service delivery',
            'Expert guidance',
            'Quality assurance',
            'Customer support',
            'Satisfaction guarantee'
        ];
    }
}

// Update service gallery
function updateServiceGallery(service) {
    const gallery = document.getElementById('service-gallery');
    
    if (service.image) {
        const images = service.image.includes(',') ? 
            service.image.split(',').map(img => img.trim()) : 
            [service.image];
        
        gallery.innerHTML = images.map((img, index) => `
            <div class="gallery-item">
                <img src="${img}" alt="${service.title} - Image ${index + 1}" 
                     onclick="openImageLightbox('${img}', '${service.title} - Image ${index + 1}')">
            </div>
        `).join('');
    } else {
        // Default gallery with placeholder images
        gallery.innerHTML = `
            <div class="gallery-item">
                <div style="background: linear-gradient(135deg, var(--accent-green), var(--sage-green)); height: 100%; display: flex; align-items: center; justify-content: center; color: white;">
                    <i class="fas fa-image" style="font-size: 2rem;"></i>
                </div>
            </div>
            <div class="gallery-item">
                <div style="background: linear-gradient(135deg, var(--sage-green), var(--accent-green)); height: 100%; display: flex; align-items: center; justify-content: center; color: white;">
                    <i class="fas fa-leaf" style="font-size: 2rem;"></i>
                </div>
            </div>
            <div class="gallery-item">
                <div style="background: linear-gradient(135deg, var(--primary-green), var(--accent-green)); height: 100%; display: flex; align-items: center; justify-content: center; color: white;">
                    <i class="fas fa-seedling" style="font-size: 2rem;"></i>
                </div>
            </div>
        `;
    }
}

// Update service testimonials
function updateServiceTestimonials(service) {
    const testimonials = document.getElementById('service-testimonials');
    
    // Default testimonials - in a real app, these would come from the API
    const defaultTestimonials = [
        {
            text: "Excellent service! My plants have never looked better. The expert guidance was invaluable.",
            author: "Priya Sharma",
            location: "Bangalore"
        },
        {
            text: "Professional and knowledgeable team. They transformed my balcony garden completely.",
            author: "Rajesh Kumar",
            location: "Mumbai"
        },
        {
            text: "Outstanding customer service and amazing results. Highly recommended!",
            author: "Anita Desai",
            location: "Delhi"
        }
    ];
    
    testimonials.innerHTML = defaultTestimonials.map(testimonial => `
        <div class="testimonial-card">
            <p>"${testimonial.text}"</p>
            <div class="testimonial-author">
                <div class="author-avatar">
                    <i class="fas fa-user"></i>
                </div>
                <div>
                    <h5>${testimonial.author}</h5>
                    <span>${testimonial.location}</span>
                </div>
            </div>
        </div>
    `).join('');
}

// Show error state when service is not found
function showErrorState() {
    document.getElementById('service-title').textContent = 'Service Not Found';
    document.getElementById('service-subtitle').textContent = 'The requested service could not be found.';
    document.getElementById('service-description').textContent = 'Please check the service ID and try again, or browse our available services.';
    
    // Hide action buttons
    document.getElementById('book-service-btn').style.display = 'none';
    document.getElementById('contact-service-btn').style.display = 'none';
}

// Bind event listeners
function bindEventListeners() {
    // Book service button
    document.getElementById('book-service-btn').addEventListener('click', function() {
        const serviceId = this.getAttribute('data-service-id');
        const serviceName = this.getAttribute('data-service-name');
        
        // Redirect to contact page with service pre-selected
        window.location.href = `contact.html?service=${encodeURIComponent(serviceName)}&serviceId=${serviceId}`;
    });
    
    // Contact service button
    document.getElementById('contact-service-btn').addEventListener('click', function() {
        const serviceId = this.getAttribute('data-service-id');
        const serviceName = this.getAttribute('data-service-name');
        
        // Redirect to contact page with service pre-selected
        window.location.href = `contact.html?service=${encodeURIComponent(serviceName)}&serviceId=${serviceId}`;
    });
}

// Make openImageLightbox available globally for gallery images
window.openImageLightbox = function(imageSrc, imageAlt) {
    // Create lightbox modal
    const lightbox = document.createElement('div');
    lightbox.className = 'image-lightbox';
    lightbox.innerHTML = `
        <div class="lightbox-overlay"></div>
        <div class="lightbox-content">
            <button class="lightbox-close">&times;</button>
            <div class="lightbox-image-container">
                <img src="${imageSrc}" alt="${imageAlt}" class="lightbox-image">
            </div>
            <div class="lightbox-caption">${imageAlt}</div>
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
};
