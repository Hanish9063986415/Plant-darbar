// Contact page functionality
document.addEventListener('DOMContentLoaded', function() {
    // Configuration - Admin WhatsApp number
    const CONFIG = {
        ADMIN_WHATSAPP_NUMBER: '+919392668228' // Same as cart.js
    };

    const contactForm = document.getElementById('contactForm');
    const faqItems = document.querySelectorAll('.faq-item');

    // Form validation and submission
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Validate form
        if (validateContactForm()) {
            submitForm();
        }
    });

    // Form validation
    function validateContactForm() {
        const formData = new FormData(contactForm);
        let isValid = true;
        
        // Clear previous error states
        contactForm.querySelectorAll('.form-group').forEach(group => {
            group.classList.remove('error');
        });

        // Validate required fields
        const requiredFields = ['name', 'email', 'subject', 'message'];
        requiredFields.forEach(field => {
            const value = formData.get(field);
            if (!value || value.trim() === '') {
                showFieldError(field, 'This field is required');
                isValid = false;
            }
        });

        // Validate email format
        const email = formData.get('email');
        if (email && !isValidEmail(email)) {
            showFieldError('email', 'Please enter a valid email address');
            isValid = false;
        }

        // Validate phone if provided
        const phone = formData.get('phone');
        if (phone && !isValidPhone(phone)) {
            showFieldError('phone', 'Please enter a valid phone number');
            isValid = false;
        }

        return isValid;
    }

    // Show field error
    function showFieldError(fieldName, message) {
        const field = document.getElementById(fieldName);
        const formGroup = field.closest('.form-group');
        
        formGroup.classList.add('error');
        
        // Remove existing error message
        const existingError = formGroup.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }
        
        // Add error message
        const errorElement = document.createElement('span');
        errorElement.className = 'error-message';
        errorElement.textContent = message;
        formGroup.appendChild(errorElement);
    }

    // Validate email format
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Validate phone format
    function isValidPhone(phone) {
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
    }

    // Submit form - redirect to WhatsApp
    function submitForm() {
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        
        // Show loading state
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Preparing...';
        submitBtn.disabled = true;
        
        // Get form data
        const formData = new FormData(contactForm);
        const data = {
            name: formData.get('name'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            subject: formData.get('subject'),
            message: formData.get('message')
        };

        // Format WhatsApp message
        const whatsappMessage = formatContactWhatsAppMessage(data);
        
        // Show loading for a moment, then redirect
        setTimeout(() => {
            // Reset button
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            
            // Open WhatsApp
            openWhatsApp(whatsappMessage);
            
            // Show success message
            showSuccessMessage('Redirecting to WhatsApp...');
            
            // Reset form
            contactForm.reset();
            
            // Clear saved form data
            localStorage.removeItem('contactFormData');
        }, 1000);
    }

    // Format WhatsApp message for contact enquiry
    function formatContactWhatsAppMessage(data) {
        const adminNumber = CONFIG.ADMIN_WHATSAPP_NUMBER;
        const currentDate = new Date().toLocaleDateString('en-IN');
        const currentTime = new Date().toLocaleTimeString('en-IN', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        // Get subject display name
        const subjectOptions = {
            'plant-care': 'Plant Care Advice',
            'order-inquiry': 'Order Inquiry',
            'service-booking': 'Service Booking',
            'consultation': 'Plant Consultation',
            'bulk-order': 'Bulk Orders',
            'feedback': 'Feedback',
            'other': 'Other'
        };
        
        const subjectDisplay = subjectOptions[data.subject] || data.subject;
        
        return `*NEW CONTACT ENQUIRY*
Plant Darbar - Your Green Paradise
Received: ${currentDate} at ${currentTime}

*CUSTOMER DETAILS*
Name: ${data.name}
Email: ${data.email}
${data.phone ? `Phone: ${data.phone}` : ''}
Subject: ${subjectDisplay}

*ENQUIRY MESSAGE*
${data.message}

*ACTION REQUIRED*
- Respond to customer enquiry
- Follow up if needed
- Update enquiry status
- Aim for quick response time

Thank you for your attention!
This enquiry was sent via the Plant Darbar website contact form.`;
    }

    // Open WhatsApp with message
    function openWhatsApp(message) {
        const adminNumber = CONFIG.ADMIN_WHATSAPP_NUMBER;
        
        // Clean the phone number (remove all non-digits)
        const cleanNumber = adminNumber.replace(/\D/g, '');
        
        // Pre-process message to ensure proper Unicode handling
        const processedMessage = preprocessMessageForWhatsApp(message);
        
        // Encode the message for URL with emoji support
        const encodedMessage = encodeURIComponent(processedMessage);
        
        // Create WhatsApp URLs with different formats for better compatibility
        const whatsappWebUrl = `https://wa.me/${cleanNumber}?text=${encodedMessage}`;
        const whatsappAppUrl = `whatsapp://send?phone=${cleanNumber}&text=${encodedMessage}`;
        
        // Debug: Log the URLs for troubleshooting
        console.log('WhatsApp Web URL:', whatsappWebUrl);
        console.log('WhatsApp App URL:', whatsappAppUrl);
        console.log('Original Message:', message);
        console.log('Processed Message:', processedMessage);
        
        // Try multiple methods to open WhatsApp
        try {
            // Method 1: Try WhatsApp app first (for mobile devices)
            if (isMobileDevice()) {
                try {
                    window.location.href = whatsappAppUrl;
                    return;
                } catch (e) {
                    console.log('WhatsApp app not available, trying web version');
                }
            }
            
            // Method 2: Try WhatsApp Web
            window.open(whatsappWebUrl, '_blank', 'noopener,noreferrer');
        } catch (error) {
            console.error('Error opening WhatsApp:', error);
            // Fallback - show the URL for manual copy
            alert(`WhatsApp couldn't open automatically. Please copy this link and open it manually:\n\n${whatsappWebUrl}`);
        }
    }
    
    // Helper function to preprocess message for better WhatsApp compatibility
    function preprocessMessageForWhatsApp(message) {
        // For now, let's try a simpler approach - just normalize and test encoding
        let processedMessage = message;
        
        // Basic normalization
        processedMessage = processedMessage
            .replace(/\r\n/g, '\n')
            .replace(/\r/g, '\n')
            .normalize('NFC');
        
        // Test if the message can be properly encoded/decoded
        try {
            const testEncoded = encodeURIComponent(processedMessage);
            const testDecoded = decodeURIComponent(testEncoded);
            
            // If encoding/decoding works fine, return the message as-is
            if (testDecoded === processedMessage) {
                console.log('Message encoding test passed - no preprocessing needed');
                return processedMessage;
            }
            
            console.warn('Message encoding test failed - applying fallback processing');
            
            // Only apply fallback if encoding fails
            processedMessage = processedMessage
                .replace(/[^\x00-\x7F]/g, (char) => {
                    // Keep all common Unicode ranges
                    const code = char.charCodeAt(0);
                    
                    // Emojis and symbols
                    if (code >= 0x1F600 && code <= 0x1F64F) return char; // Emoticons
                    if (code >= 0x1F300 && code <= 0x1F5FF) return char; // Misc Symbols
                    if (code >= 0x1F680 && code <= 0x1F6FF) return char; // Transport
                    if (code >= 0x1F700 && code <= 0x1F77F) return char; // Alchemical
                    if (code >= 0x1F780 && code <= 0x1F7FF) return char; // Geometric
                    if (code >= 0x1F800 && code <= 0x1F8FF) return char; // Supplemental
                    if (code >= 0x1F900 && code <= 0x1F9FF) return char; // Supplemental
                    if (code >= 0x1FA00 && code <= 0x1FA6F) return char; // Chess
                    if (code >= 0x1FA70 && code <= 0x1FAFF) return char; // Symbols
                    if (code >= 0x2600 && code <= 0x26FF) return char; // Misc symbols
                    if (code >= 0x2700 && code <= 0x27BF) return char; // Dingbats
                    if (code >= 0x20A0 && code <= 0x20CF) return char; // Currency symbols (includes ₹)
                    
                    // Specific currency symbols
                    if (char === '₹') return '₹'; // Keep Indian Rupee symbol
                    if (char === '€') return '€'; // Keep Euro symbol
                    if (char === '£') return '£'; // Keep Pound symbol
                    if (char === '¥') return '¥'; // Keep Yen symbol
                    if (char === '$') return '$'; // Keep Dollar symbol
                    
                    // Replace unknown characters with question mark
                    return '?';
                });
                
        } catch (error) {
            console.error('Error processing message for WhatsApp:', error);
            // If all else fails, return original message
            return message;
        }
        
        return processedMessage;
    }
    
    // Helper function to detect mobile devices
    function isMobileDevice() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    }

    // Show success message
    function showSuccessMessage(message = 'Redirecting to WhatsApp...') {
        const successModal = document.createElement('div');
        successModal.className = 'success-modal';
        successModal.innerHTML = `
            <div class="modal-overlay">
                <div class="modal-content success">
                    <div class="success-icon">
                        <i class="fab fa-whatsapp"></i>
                    </div>
                    <h3>${message}</h3>
                    <p>Your enquiry has been formatted and will open in WhatsApp. Please send the message to complete your enquiry.</p>
                    <button class="btn btn-primary close-modal">Close</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(successModal);
        
        // Close modal functionality
        successModal.querySelector('.close-modal').addEventListener('click', () => {
            successModal.remove();
        });
        
        successModal.querySelector('.modal-overlay').addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-overlay')) {
                successModal.remove();
            }
        });
        
        // Auto close after 5 seconds
        setTimeout(() => {
            if (successModal.parentNode) {
                successModal.remove();
            }
        }, 5000);
    }

    // Show error message
    function showErrorMessage(message) {
        const errorModal = document.createElement('div');
        errorModal.className = 'error-modal';
        errorModal.innerHTML = `
            <div class="modal-overlay">
                <div class="modal-content error">
                    <div class="error-icon">
                        <i class="fas fa-exclamation-triangle"></i>
                    </div>
                    <h3>Oops! Something went wrong</h3>
                    <p>${message}</p>
                    <button class="btn btn-primary close-modal">Try Again</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(errorModal);
        
        // Close modal functionality
        errorModal.querySelector('.close-modal').addEventListener('click', () => {
            errorModal.remove();
        });
        
        errorModal.querySelector('.modal-overlay').addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-overlay')) {
                errorModal.remove();
            }
        });
        
        // Auto close after 8 seconds
        setTimeout(() => {
            if (errorModal.parentNode) {
                errorModal.remove();
            }
        }, 8000);
    }

    // FAQ functionality
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');
        const icon = question.querySelector('i');
        
        question.addEventListener('click', () => {
            const isOpen = item.classList.contains('open');
            
            // Close all other FAQ items
            faqItems.forEach(otherItem => {
                if (otherItem !== item) {
                    otherItem.classList.remove('open');
                    otherItem.querySelector('.faq-answer').style.maxHeight = '0';
                    otherItem.querySelector('i').classList.remove('fa-minus');
                    otherItem.querySelector('i').classList.add('fa-plus');
                }
            });
            
            // Toggle current item
            if (isOpen) {
                item.classList.remove('open');
                answer.style.maxHeight = '0';
                icon.classList.remove('fa-minus');
                icon.classList.add('fa-plus');
            } else {
                item.classList.add('open');
                answer.style.maxHeight = answer.scrollHeight + 'px';
                icon.classList.remove('fa-plus');
                icon.classList.add('fa-minus');
            }
        });
    });

    // Form field focus effects
    const formInputs = contactForm.querySelectorAll('input, select, textarea');
    formInputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.closest('.form-group').classList.add('focused');
        });
        
        input.addEventListener('blur', function() {
            if (!this.value) {
                this.closest('.form-group').classList.remove('focused');
            }
        });
        
        // Clear error on input
        input.addEventListener('input', function() {
            const formGroup = this.closest('.form-group');
            formGroup.classList.remove('error');
            const errorMessage = formGroup.querySelector('.error-message');
            if (errorMessage) {
                errorMessage.remove();
            }
        });
    });

    // Contact method hover effects
    document.querySelectorAll('.contact-method').forEach(method => {
        method.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
            this.querySelector('.method-icon').style.transform = 'scale(1.1)';
        });
        
        method.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
            this.querySelector('.method-icon').style.transform = 'scale(1)';
        });
    });

    // Social link click tracking
    document.querySelectorAll('.social-link').forEach(link => {
        link.addEventListener('click', function(e) {
            // Don't prevent default - let the link work normally
            const platform = this.querySelector('i').classList[1].replace('fa-', '');
            
            // Animate click
            this.style.transform = 'scale(0.9)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 150);
            
            // Show message
            showNotification(`Opening ${platform} page...`, 'info');
        });
    });

    // Map interaction (placeholder)
    document.querySelector('.map-placeholder').addEventListener('click', function() {
        this.style.transform = 'scale(0.98)';
        setTimeout(() => {
            this.style.transform = 'scale(1)';
            showNotification('Opening in Google Maps...', 'info');
        }, 200);
    });

    // Character counter for textarea
    const messageTextarea = document.getElementById('message');
    const charCounter = document.createElement('div');
    charCounter.className = 'char-counter';
    charCounter.textContent = '0/500';
    messageTextarea.parentNode.appendChild(charCounter);
    
    messageTextarea.addEventListener('input', function() {
        const length = this.value.length;
        charCounter.textContent = `${length}/500`;
        
        if (length > 450) {
            charCounter.style.color = '#e74c3c';
        } else if (length > 400) {
            charCounter.style.color = '#f39c12';
        } else {
            charCounter.style.color = '#7f8c8d';
        }
    });

    // Auto-save form data to localStorage
    function saveFormData() {
        const formData = {};
        formInputs.forEach(input => {
            if (input.name) {
                formData[input.name] = input.value;
            }
        });
        localStorage.setItem('contactFormData', JSON.stringify(formData));
    }

    // Restore form data from localStorage
    function restoreFormData() {
        const savedData = localStorage.getItem('contactFormData');
        if (savedData) {
            const formData = JSON.parse(savedData);
            Object.keys(formData).forEach(key => {
                const input = contactForm.querySelector(`[name="${key}"]`);
                if (input && formData[key]) {
                    input.value = formData[key];
                    input.closest('.form-group').classList.add('focused');
                }
            });
        }
    }

    // Save form data on input
    formInputs.forEach(input => {
        input.addEventListener('input', saveFormData);
    });

    // Clear saved data on successful submission
    contactForm.addEventListener('submit', function() {
        if (validateContactForm()) {
            localStorage.removeItem('contactFormData');
        }
    });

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

    // Initialize page
    restoreFormData();
    
    console.log('Contact page loaded successfully! 📞🌱');
});
