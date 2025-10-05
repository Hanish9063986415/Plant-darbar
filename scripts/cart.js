// Cart page script
(function(){
    // Configuration - Easy to update admin details
    const CONFIG = {
        ADMIN_WHATSAPP_NUMBER: '+919392668228', // Update this number as needed
        TAX_RATE: 0.00 // Adjust if needed
    };

    const listEl = document.getElementById('cartList');
    const subtotalEl = document.getElementById('subtotal');
    const taxEl = document.getElementById('tax');
    const totalEl = document.getElementById('total');
    const TAX_RATE = CONFIG.TAX_RATE;

    function key(){
        try { return (window.PDAuth && PDAuth.getCartKey && PDAuth.getCartKey()) || 'pd_cart'; } catch { return 'pd_cart'; }
    }
    function getCart(){
        try { return JSON.parse(localStorage.getItem(key()) || '[]'); } catch { return []; }
    }
    function setCart(items){
        localStorage.setItem(key(), JSON.stringify(items));
        if (typeof updateCartCount === 'function') updateCartCount();
        render();
    }

    // Function to clear form data from localStorage
    function clearFormData(){
        localStorage.removeItem('contactFormData');
    }

    // Use the universal price formatting function from main.js
    // formatINR function is now replaced by formatPriceWithCurrency

    function render(){
        const items = getCart();
        if (!items.length) {
            listEl.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-basket"></i>
                    <h3>Your cart is empty</h3>
                    <p class="muted">Browse our <a href="products.html">products</a> to add some plants!</p>
                </div>
            `;
            subtotalEl.textContent = formatPriceWithCurrency(0);
            taxEl.textContent = formatPriceWithCurrency(0);
            totalEl.textContent = formatPriceWithCurrency(0);
            return;
        }
        listEl.innerHTML = items.map(item => `
            <div class="cart-item" data-id="${item.id}">
                <div class="cart-item-image">
                    ${item.image? `<img src="${item.image}" alt="${item.name}">` : '<i class="fas fa-seedling"></i>'}
                </div>
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <div class="price">${formatPriceWithCurrency(item.price)}</div>
                    <div class="quantity-control">
                        <button class="qty-btn" data-action="dec">-</button>
                        <input type="number" class="qty-input" value="${item.quantity||1}" min="1">
                        <button class="qty-btn" data-action="inc">+</button>
                    </div>
                    <div class="cart-actions-row">
                        <button class="link-btn remove-btn">REMOVE</button>
                        <button class="link-btn save-btn">SAVE FOR LATER</button>
                    </div>
                </div>
                <div class="cart-item-actions">
                    
                </div>
            </div>
        `).join('');

        const subtotal = items.reduce((sum, i)=> sum + (Number(i.price)||0) * (Number(i.quantity)||1), 0);
        const tax = Math.round(subtotal * TAX_RATE);
        const total = subtotal + tax;
        subtotalEl.textContent = formatPriceWithCurrency(subtotal);
        taxEl.textContent = formatPriceWithCurrency(tax);
        totalEl.textContent = formatPriceWithCurrency(total);
    }

    // Event delegation for qty changes and removal
    listEl.addEventListener('click', (e)=>{
        const itemEl = e.target.closest('.cart-item');
        if (!itemEl) return;
        const id = itemEl.getAttribute('data-id');
        const items = getCart();
        const idx = items.findIndex(i=> i.id === id);
        if (idx === -1) return;
        if (e.target.closest('.remove-btn')) {
            items.splice(idx, 1);
            setCart(items);
            return;
        }
        if (e.target.closest('.qty-btn')) {
            const action = e.target.closest('.qty-btn').getAttribute('data-action');
            if (action === 'inc') items[idx].quantity = (items[idx].quantity||1) + 1;
            if (action === 'dec') items[idx].quantity = Math.max(1, (items[idx].quantity||1) - 1);
            setCart(items);
        }
    });

    listEl.addEventListener('change', (e)=>{
        if (e.target.classList.contains('qty-input')){
            const itemEl = e.target.closest('.cart-item');
            const id = itemEl.getAttribute('data-id');
            const items = getCart();
            const idx = items.findIndex(i=> i.id === id);
            if (idx === -1) return;
            const val = Math.max(1, Number(e.target.value)||1);
            items[idx].quantity = val;
            setCart(items);
        }
    });

    // WhatsApp functionality
    function initWhatsAppButton() {
        const whatsappBtn = document.getElementById('whatsappBtn');
        if (whatsappBtn) {
            whatsappBtn.addEventListener('click', handleWhatsAppOrder);
        }
    }

    function handleWhatsAppOrder() {
        const items = getCart();
        if (!items.length) {
            alert('Your cart is empty. Please add some products first.');
            return;
        }

        // Show the user details form
        showUserDetailsForm(items);
    }

    function showUserDetailsForm(items) {
        // Get existing user data if available
        const user = window.PDAuth ? window.PDAuth.getCurrentUser() : null;
        const existingData = getUserDetails(user);
        
        // Check if this is a fresh form (no existing data in localStorage)
        const hasStoredData = localStorage.getItem('contactFormData');
        const formData = hasStoredData ? existingData : { name: '', email: '', phone: '', address: '' };
        
        // Create the form modal
        const modal = document.createElement('div');
        modal.className = 'whatsapp-form-modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            font-family: 'Poppins', sans-serif;
        `;
        
        modal.innerHTML = `
            <div class="whatsapp-form-container" style="
                background: white;
                border-radius: 16px;
                padding: 2rem;
                max-width: 500px;
                width: 100%;
                max-height: 90vh;
                overflow-y: auto;
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
                position: relative;
            ">
                <div class="form-header" style="
                    text-align: center;
                    margin-bottom: 2rem;
                    padding-bottom: 1rem;
                    border-bottom: 2px solid #f0f0f0;
                ">
                    <div style="
                        display: inline-flex;
                        align-items: center;
                        justify-content: center;
                        width: 60px;
                        height: 60px;
                        background: linear-gradient(135deg, #25D366, #128C7E);
                        border-radius: 50%;
                        margin-bottom: 1rem;
                    ">
                        <i class="fab fa-whatsapp" style="color: white; font-size: 24px;"></i>
                    </div>
                    <h3 style="
                        color: #2d5a27;
                        font-family: 'Playfair Display', serif;
                        font-size: 1.5rem;
                        margin: 0;
                        font-weight: 600;
                    ">Complete Your Order</h3>
                    <p style="
                        color: #666;
                        margin: 0.5rem 0 0 0;
                        font-size: 0.9rem;
                    ">We'll send your order details via WhatsApp</p>
                </div>
                
                <form id="whatsappOrderForm" class="whatsapp-form" style="
                    display: flex;
                    flex-direction: column;
                    gap: 1.5rem;
                ">
                    <div class="form-group" style="display: flex; flex-direction: column; gap: 0.5rem;">
                        <label for="customerName" style="
                            color: #2d5a27;
                            font-weight: 500;
                            font-size: 0.9rem;
                        ">Full Name *</label>
                        <input type="text" id="customerName" name="name" required 
                               value="${formData.name || ''}" 
                               placeholder="Enter your full name"
                               style="
                                   padding: 12px 16px;
                                   border: 2px solid #e8e8e8;
                                   border-radius: 8px;
                                   font-size: 1rem;
                                   transition: border-color 0.3s ease;
                                   outline: none;
                               "
                               onfocus="this.style.borderColor='#25D366'"
                               onblur="this.style.borderColor='#e8e8e8'">
                    </div>
                    
                    <div class="form-group" style="display: flex; flex-direction: column; gap: 0.5rem;">
                        <label for="customerEmail" style="
                            color: #2d5a27;
                            font-weight: 500;
                            font-size: 0.9rem;
                        ">Email Address *</label>
                        <input type="email" id="customerEmail" name="email" required 
                               value="${formData.email || ''}" 
                               placeholder="Enter your email address"
                               style="
                                   padding: 12px 16px;
                                   border: 2px solid #e8e8e8;
                                   border-radius: 8px;
                                   font-size: 1rem;
                                   transition: border-color 0.3s ease;
                                   outline: none;
                               "
                               onfocus="this.style.borderColor='#25D366'"
                               onblur="this.style.borderColor='#e8e8e8'">
                    </div>
                    
                    <div class="form-group" style="display: flex; flex-direction: column; gap: 0.5rem;">
                        <label for="customerPhone" style="
                            color: #2d5a27;
                            font-weight: 500;
                            font-size: 0.9rem;
                        ">Phone Number *</label>
                        <input type="tel" id="customerPhone" name="phone" required 
                               value="${formData.phone || ''}" 
                               placeholder="Enter your phone number"
                               style="
                                   padding: 12px 16px;
                                   border: 2px solid #e8e8e8;
                                   border-radius: 8px;
                                   font-size: 1rem;
                                   transition: border-color 0.3s ease;
                                   outline: none;
                               "
                               onfocus="this.style.borderColor='#25D366'"
                               onblur="this.style.borderColor='#e8e8e8'">
                    </div>
                    
                    <div class="form-group" style="display: flex; flex-direction: column; gap: 0.5rem;">
                        <label for="customerAddress" style="
                            color: #2d5a27;
                            font-weight: 500;
                            font-size: 0.9rem;
                        ">Delivery Address *</label>
                        <textarea id="customerAddress" name="address" required 
                                  placeholder="Enter your complete delivery address"
                                  rows="3"
                                  style="
                                      padding: 12px 16px;
                                      border: 2px solid #e8e8e8;
                                      border-radius: 8px;
                                      font-size: 1rem;
                                      transition: border-color 0.3s ease;
                                      outline: none;
                                      resize: vertical;
                                      font-family: inherit;
                                  "
                                  onfocus="this.style.borderColor='#25D366'"
                                  onblur="this.style.borderColor='#e8e8e8'">${formData.address || ''}</textarea>
                    </div>
                    
                    <div class="form-actions" style="
                        display: flex;
                        gap: 1rem;
                        margin-top: 1rem;
                    ">
                        <button type="button" id="cancelFormBtn" style="
                            flex: 1;
                            padding: 12px 24px;
                            background: #f8f9fa;
                            color: #666;
                            border: 2px solid #e8e8e8;
                            border-radius: 8px;
                            font-size: 1rem;
                            font-weight: 500;
                            cursor: pointer;
                            transition: all 0.3s ease;
                        ">Cancel</button>
                        <button type="submit" id="proceedBtn" style="
                            flex: 2;
                            padding: 12px 24px;
                            background: linear-gradient(135deg, #25D366, #128C7E);
                            color: white;
                            border: none;
                            border-radius: 8px;
                            font-size: 1rem;
                            font-weight: 600;
                            cursor: pointer;
                            transition: all 0.3s ease;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            gap: 0.5rem;
                        ">
                            <i class="fab fa-whatsapp"></i>
                            Proceed to WhatsApp
                        </button>
                    </div>
                </form>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Add form submission handler
        const form = modal.querySelector('#whatsappOrderForm');
        const cancelBtn = modal.querySelector('#cancelFormBtn');
        const proceedBtn = modal.querySelector('#proceedBtn');
        
        // Form submission
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Validate form
            if (validateWhatsAppForm(form)) {
                // Get form data
                const formData = new FormData(form);
                const userDetails = {
                    name: formData.get('name'),
                    email: formData.get('email'),
                    phone: formData.get('phone'),
                    address: formData.get('address')
                };
                
                // Save form data to localStorage for future use
                localStorage.setItem('contactFormData', JSON.stringify(userDetails));
                
                // Show loading state
                proceedBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
                proceedBtn.disabled = true;
                
                // Format and send WhatsApp message
                setTimeout(() => {
                    const message = formatWhatsAppMessage(items, userDetails);
                    showMessagePreview(message, () => {
                        openWhatsApp(message);
                        // Clear form fields and localStorage after successful order
                        clearFormData();
                        document.body.removeChild(modal);
                    });
                }, 1000);
            }
        });
        
        // Cancel button
        cancelBtn.addEventListener('click', () => {
            document.body.removeChild(modal);
        });
        
        // Close on background click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
        
        // Add hover effects
        proceedBtn.addEventListener('mouseenter', () => {
            proceedBtn.style.transform = 'translateY(-2px)';
            proceedBtn.style.boxShadow = '0 8px 25px rgba(37, 211, 102, 0.4)';
        });
        
        proceedBtn.addEventListener('mouseleave', () => {
            proceedBtn.style.transform = 'translateY(0)';
            proceedBtn.style.boxShadow = 'none';
        });
    }

    function validateWhatsAppForm(form) {
        const name = form.querySelector('#customerName').value.trim();
        const email = form.querySelector('#customerEmail').value.trim();
        const phone = form.querySelector('#customerPhone').value.trim();
        const address = form.querySelector('#customerAddress').value.trim();
        
        // Clear previous errors
        form.querySelectorAll('.error-message').forEach(error => error.remove());
        form.querySelectorAll('.form-group').forEach(group => group.classList.remove('error'));
        
        let isValid = true;
        
        if (!name) {
            showFormError('customerName', 'Name is required');
            isValid = false;
        }
        
        if (!email || !isValidEmail(email)) {
            showFormError('customerEmail', 'Valid email is required');
            isValid = false;
        }
        
        if (!phone || !isValidPhone(phone)) {
            showFormError('customerPhone', 'Valid phone number is required');
            isValid = false;
        }
        
        if (!address) {
            showFormError('customerAddress', 'Delivery address is required');
            isValid = false;
        }
        
        return isValid;
    }

    function showFormError(fieldId, message) {
        const field = document.getElementById(fieldId);
        const formGroup = field.closest('.form-group');
        
        formGroup.classList.add('error');
        field.style.borderColor = '#e74c3c';
        
        const errorElement = document.createElement('div');
        errorElement.className = 'error-message';
        errorElement.style.cssText = `
            color: #e74c3c;
            font-size: 0.8rem;
            margin-top: 0.25rem;
        `;
        errorElement.textContent = message;
        formGroup.appendChild(errorElement);
    }

    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    function isValidPhone(phone) {
        const phoneRegex = /^[\+]?[1-9][\d]{9,14}$/;
        return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
    }

    function showMessagePreview(message, onConfirm) {
        // Create a modal to show the message preview
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
        `;
        
        modal.innerHTML = `
            <div style="
                background: white;
                border-radius: 12px;
                padding: 2rem;
                max-width: 500px;
                width: 100%;
                max-height: 80vh;
                overflow-y: auto;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            ">
                <h3 style="color: #25D366; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                    <i class="fab fa-whatsapp"></i> WhatsApp Order Preview
                </h3>
                <div style="
                    background: #f8f9fa;
                    border: 1px solid #e9ecef;
                    border-radius: 8px;
                    padding: 1rem;
                    margin-bottom: 1.5rem;
                    font-family: monospace;
                    white-space: pre-wrap;
                    font-size: 0.9rem;
                    max-height: 300px;
                    overflow-y: auto;
                ">${message}</div>
                <div style="display: flex; gap: 1rem; justify-content: flex-end;">
                    <button id="cancelBtn" style="
                        padding: 10px 20px;
                        border: 1px solid #ccc;
                        background: white;
                        border-radius: 6px;
                        cursor: pointer;
                    ">Cancel</button>
                    <button id="sendBtn" style="
                        padding: 10px 20px;
                        background: #25D366;
                        color: white;
                        border: none;
                        border-radius: 6px;
                        cursor: pointer;
                        display: flex;
                        align-items: center;
                        gap: 0.5rem;
                    ">
                        <i class="fab fa-whatsapp"></i> Send via WhatsApp
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Add event listeners
        modal.querySelector('#cancelBtn').onclick = () => {
            document.body.removeChild(modal);
        };
        
        modal.querySelector('#sendBtn').onclick = () => {
            document.body.removeChild(modal);
            onConfirm();
        };
        
        // Close on background click
        modal.onclick = (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        };
    }

    function getUserDetails(user) {
        // Try to get user details from various sources
        let name = '';
        let email = '';
        let phone = '';
        let address = '';

        if (user) {
            name = user.name || '';
            email = user.email || '';
        }

        // Check if there are saved form details in localStorage
        try {
            const savedFormData = localStorage.getItem('contactFormData');
            if (savedFormData) {
                const formData = JSON.parse(savedFormData);
                name = name || formData.name || '';
                email = email || formData.email || '';
                phone = formData.phone || '';
                address = formData.address || '';
            }
        } catch (e) {
            console.log('No saved form data found');
        }

        return { name, email, phone, address };
    }

    function formatWhatsAppMessage(items, userDetails) {
        const adminNumber = CONFIG.ADMIN_WHATSAPP_NUMBER;
        const currentDate = new Date().toLocaleDateString('en-IN');
        const currentTime = new Date().toLocaleTimeString('en-IN', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        // Simple message format with bold headings only
        let message = `*NEW ORDER RECEIVED*\n`;
        message += `Plant Darbar - Your Green Paradise\n`;
        message += `Order Date: ${currentDate} at ${currentTime}\n\n`;
        
        message += `*CUSTOMER INFORMATION*\n`;
        message += `Name: ${userDetails.name}\n`;
        message += `Email: ${userDetails.email}\n`;
        if (userDetails.phone) message += `Phone: ${userDetails.phone}\n`;
        if (userDetails.address) message += `Address: ${userDetails.address}\n\n`;
        
        message += `*ORDER ITEMS*\n`;
        
        let subtotal = 0;
        items.forEach((item, index) => {
            const itemTotal = (Number(item.price) || 0) * (Number(item.quantity) || 1);
            subtotal += itemTotal;
            message += `\n${index + 1}. *${item.name}*\n`;
            message += `   Quantity: ${item.quantity} units\n`;
            message += `   Price: ${formatPriceForWhatsApp(item.price)} each\n`;
            message += `   Subtotal: ${formatPriceForWhatsApp(itemTotal)}\n`;
        });
        
        const tax = Math.round(subtotal * 0.00); // TAX_RATE from cart.js
        const total = subtotal + tax;
        
        message += `\n*ORDER SUMMARY*\n`;
        message += `Subtotal: ${formatPriceForWhatsApp(subtotal)}\n`;
        message += `Tax: ${formatPriceForWhatsApp(tax)}\n`;
        message += `TOTAL: ${formatPriceForWhatsApp(total)}\n\n`;
        
        message += `*NEXT STEPS*\n`;
        message += `- Please confirm this order\n`;
        message += `- Provide delivery details\n`;
        message += `- Share estimated delivery time\n`;
        message += `- Confirm payment method\n\n`;
        
        message += `Thank you for choosing Plant Darbar!\n`;
        message += `We're excited to bring nature to your doorstep!\n\n`;
        message += `Need help? Contact us anytime!`;
        
        return message;
    }
    
    // Helper function to format prices specifically for WhatsApp compatibility
    function formatPriceForWhatsApp(price) {
        const num = Number(price) || 0;
        if (num === 0) return 'Contact for pricing';
        
        // Use "₹" symbol for better visual appeal
        const formatted = num.toLocaleString('en-IN', { 
            maximumFractionDigits: 0,
            minimumFractionDigits: 0
        });
        
        return `₹${formatted}`;
    }

    function openWhatsApp(message) {
        const adminNumber = CONFIG.ADMIN_WHATSAPP_NUMBER;
        
        // Clean the phone number (remove all non-digits)
        const cleanNumber = adminNumber.replace(/[^0-9]/g, '');
        
        // Pre-process message to ensure proper Unicode handling
        const processedMessage = preprocessMessageForWhatsApp(message);
        
        // Encode the message properly for WhatsApp with emoji support
        const encodedMessage = encodeURIComponent(processedMessage);
        
        // Create WhatsApp URLs with different formats for better compatibility
        const whatsappWebUrl = `https://wa.me/${cleanNumber}?text=${encodedMessage}`;
        const whatsappAppUrl = `whatsapp://send?phone=${cleanNumber}&text=${encodedMessage}`;
        
        // Alternative direct protocol URLs that bypass web detection
        const whatsappDirectUrl = `whatsapp://send?phone=${cleanNumber}&text=${encodedMessage}`;
        const whatsappApiUrl = `https://api.whatsapp.com/send?phone=${cleanNumber}&text=${encodedMessage}`;
        
        // Debug: Log the URLs for troubleshooting
        console.log('WhatsApp Web URL:', whatsappWebUrl);
        console.log('WhatsApp App URL:', whatsappAppUrl);
        console.log('Admin Number:', cleanNumber);
        console.log('Message Length:', processedMessage.length);
        
        // Show user choice modal for better UX
        showWhatsAppChoiceModal(whatsappWebUrl, whatsappAppUrl, processedMessage);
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
    
    function showWhatsAppChoiceModal(webUrl, appUrl, message) {
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            z-index: 10002;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            font-family: 'Poppins', sans-serif;
        `;
        
        modal.innerHTML = `
            <div style="
                background: white;
                border-radius: 16px;
                padding: 2rem;
                max-width: 500px;
                width: 100%;
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
                text-align: center;
            ">
                <div style="
                    width: 80px;
                    height: 80px;
                    background: linear-gradient(135deg, #25D366, #128C7E);
                    border-radius: 50%;
                    margin: 0 auto 1.5rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                ">
                    <i class="fab fa-whatsapp" style="color: white; font-size: 32px;"></i>
                </div>
                
                <h3 style="
                    color: #2d5a27;
                    font-family: 'Playfair Display', serif;
                    font-size: 1.5rem;
                    margin: 0 0 1rem 0;
                    font-weight: 600;
                ">Choose How to Send Your Order</h3>
                
                <p style="
                    color: #666;
                    margin: 0 0 2rem 0;
                    font-size: 0.95rem;
                    line-height: 1.5;
                ">Select your preferred method to send the order details via WhatsApp</p>
                
                <div style="
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                    margin-bottom: 1.5rem;
                ">
                    <button id="openAppBtn" style="
                        padding: 15px 20px;
                        background: linear-gradient(135deg, #25D366, #128C7E);
                        color: white;
                        border: none;
                        border-radius: 10px;
                        cursor: pointer;
                        font-size: 1rem;
                        font-weight: 600;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: 0.5rem;
                        transition: all 0.3s ease;
                    ">
                        <i class="fab fa-whatsapp"></i>
                        Open WhatsApp App
                    </button>
                    
                    <button id="openWebBtn" style="
                        padding: 15px 20px;
                        background: #f8f9fa;
                        color: #2d5a27;
                        border: 2px solid #25D366;
                        border-radius: 10px;
                        cursor: pointer;
                        font-size: 1rem;
                        font-weight: 600;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: 0.5rem;
                        transition: all 0.3s ease;
                    ">
                        <i class="fas fa-globe"></i>
                        Open WhatsApp Web
                    </button>
                    
                    <button id="copyMessageBtn" style="
                        padding: 15px 20px;
                        background: #e9ecef;
                        color: #495057;
                        border: none;
                        border-radius: 10px;
                        cursor: pointer;
                        font-size: 1rem;
                        font-weight: 600;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: 0.5rem;
                        transition: all 0.3s ease;
                    ">
                        <i class="fas fa-copy"></i>
                        Copy Message & Close
                    </button>
                </div>
                
                <button id="cancelBtn" style="
                    padding: 10px 20px;
                    background: transparent;
                    color: #6c757d;
                    border: 1px solid #dee2e6;
                    border-radius: 6px;
                    cursor: pointer;
                    font-size: 0.9rem;
                    transition: all 0.3s ease;
                ">
                    Cancel
                </button>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Add event listeners
        const openAppBtn = modal.querySelector('#openAppBtn');
        const openWebBtn = modal.querySelector('#openWebBtn');
        const copyMessageBtn = modal.querySelector('#copyMessageBtn');
        const cancelBtn = modal.querySelector('#cancelBtn');
        
        // Open WhatsApp App
        openAppBtn.addEventListener('click', () => {
            try {
                // Debug logging
                console.log('Attempting to open WhatsApp app with URL:', appUrl);
                console.log('User agent:', navigator.userAgent);
                console.log('Is mobile device:', isMobileDevice());
                
                // Use the robust fallback method
                openWhatsAppWithFallback(appUrl, webUrl, modal);
                
            } catch (error) {
                console.error('Error opening WhatsApp app:', error);
                // Fallback to web version on error
                window.open(webUrl, '_blank', 'noopener,noreferrer');
                document.body.removeChild(modal);
            }
        });
        
        // Open WhatsApp Web
        openWebBtn.addEventListener('click', () => {
            try {
                // For desktop users, try to bypass the web detection issue
                if (!isMobileDevice()) {
                    // Try direct protocol first on desktop too
                    try {
                        window.location.href = appUrl;
                        
                        // Use detection to see if it worked
                        const cleanup = detectWhatsAppAppOpen((opened) => {
                            if (opened) {
                                console.log('WhatsApp desktop app opened successfully');
                                setTimeout(() => {
                                    if (document.body.contains(modal)) {
                                        document.body.removeChild(modal);
                                    }
                                }, 500);
                            } else {
                                console.log('Desktop app not available, opening web version');
                                window.open(webUrl, '_blank', 'noopener,noreferrer');
                                document.body.removeChild(modal);
                            }
                        }, 2000);
                        
                        return;
                    } catch (e) {
                        console.log('Desktop app failed, opening web version');
                    }
                }
                
                // Standard web opening
                window.open(webUrl, '_blank', 'noopener,noreferrer');
                document.body.removeChild(modal);
            } catch (error) {
                console.error('Error opening WhatsApp Web:', error);
                // Fallback: direct navigation
                window.location.href = webUrl;
            }
        });
        
        // Copy message to clipboard
        copyMessageBtn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(message);
                alert('Message copied to clipboard! You can now paste it in WhatsApp manually.');
                document.body.removeChild(modal);
            } catch (error) {
                console.error('Error copying to clipboard:', error);
                // Fallback: show message in a textarea
                showMessageCopyFallback(message);
                document.body.removeChild(modal);
            }
        });
        
        // Cancel button
        cancelBtn.addEventListener('click', () => {
            document.body.removeChild(modal);
        });
        
        // Close on overlay click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
        
        // Add hover effects
        [openAppBtn, openWebBtn, copyMessageBtn, cancelBtn].forEach(btn => {
            btn.addEventListener('mouseenter', () => {
                btn.style.transform = 'translateY(-2px)';
                btn.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = 'translateY(0)';
                btn.style.boxShadow = 'none';
            });
        });
    }
    
    function showMessageCopyFallback(message) {
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            z-index: 10003;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
        `;
        
        modal.innerHTML = `
            <div style="
                background: white;
                border-radius: 12px;
                padding: 2rem;
                max-width: 600px;
                width: 100%;
                max-height: 80vh;
                overflow-y: auto;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            ">
                <h3 style="color: #25D366; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                    <i class="fas fa-copy"></i> Copy Your Order Message
                </h3>
                <p style="margin-bottom: 1rem; color: #666;">
                    Select and copy the text below, then paste it in WhatsApp:
                </p>
                <textarea readonly style="
                    width: 100%;
                    height: 300px;
                    padding: 1rem;
                    border: 1px solid #ddd;
                    border-radius: 8px;
                    font-family: monospace;
                    font-size: 0.9rem;
                    resize: vertical;
                    margin-bottom: 1rem;
                ">${message}</textarea>
                <div style="display: flex; gap: 1rem; justify-content: flex-end;">
                    <button id="selectAllBtn" style="
                        padding: 10px 20px;
                        background: #25D366;
                        color: white;
                        border: none;
                        border-radius: 6px;
                        cursor: pointer;
                    ">Select All</button>
                    <button id="closeCopyBtn" style="
                        padding: 10px 20px;
                        background: #6c757d;
                        color: white;
                        border: none;
                        border-radius: 6px;
                        cursor: pointer;
                    ">Close</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        const textarea = modal.querySelector('textarea');
        const selectAllBtn = modal.querySelector('#selectAllBtn');
        const closeBtn = modal.querySelector('#closeCopyBtn');
        
        selectAllBtn.addEventListener('click', () => {
            textarea.select();
        });
        
        closeBtn.addEventListener('click', () => {
            document.body.removeChild(modal);
        });
        
        // Auto-select text when modal opens
        setTimeout(() => textarea.select(), 100);
    }
    
    // Helper function to detect mobile devices
    function isMobileDevice() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    }
    
    // Helper function to detect if WhatsApp is likely available
    function isWhatsAppAvailable() {
        // On mobile devices, WhatsApp is usually available
        if (isMobileDevice()) {
            return true;
        }
        
        // On desktop, check if we're on Windows or Mac (where WhatsApp desktop might be installed)
        const isDesktop = navigator.userAgent.includes('Windows') || 
                         navigator.userAgent.includes('Mac') || 
                         navigator.userAgent.includes('Linux');
        
        // For desktop, we'll assume WhatsApp Web is always available
        // and WhatsApp desktop might be installed
        return true;
    }
    
    // Helper function to check if we should try WhatsApp app first
    function shouldTryWhatsAppApp() {
        // On mobile, always try app first
        if (isMobileDevice()) {
            return true;
        }
        
        // On desktop, we can try app but should have web fallback
        return true;
    }
    
    // Helper function to open WhatsApp with better error handling
    function openWhatsAppWithFallback(appUrl, webUrl, modal) {
        // Try multiple methods to open WhatsApp
        const methods = [
            // Method 1: Direct protocol
            () => {
                window.location.href = appUrl;
                return detectWhatsAppAppOpen((opened) => {
                    if (opened) {
                        console.log('WhatsApp opened via direct protocol');
                        setTimeout(() => {
                            if (document.body.contains(modal)) {
                                document.body.removeChild(modal);
                            }
                        }, 500);
                    } else {
                        console.log('Direct protocol failed, trying next method');
                        tryNextMethod();
                    }
                }, 2000);
            },
            
            // Method 2: Hidden iframe
            () => {
                const iframe = document.createElement('iframe');
                iframe.style.display = 'none';
                iframe.src = appUrl;
                document.body.appendChild(iframe);
                
                setTimeout(() => {
                    if (document.body.contains(iframe)) {
                        document.body.removeChild(iframe);
                    }
                }, 1000);
                
                return detectWhatsAppAppOpen((opened) => {
                    if (opened) {
                        console.log('WhatsApp opened via iframe');
                        setTimeout(() => {
                            if (document.body.contains(modal)) {
                                document.body.removeChild(modal);
                            }
                        }, 500);
                    } else {
                        console.log('Iframe method failed, trying next method');
                        tryNextMethod();
                    }
                }, 2000);
            },
            
            // Method 3: Web version as final fallback
            () => {
                console.log('All app methods failed, opening web version');
                window.open(webUrl, '_blank', 'noopener,noreferrer');
                document.body.removeChild(modal);
            }
        ];
        
        let currentMethod = 0;
        
        const tryNextMethod = () => {
            currentMethod++;
            if (currentMethod < methods.length) {
                methods[currentMethod]();
            }
        };
        
        // Start with the first method
        methods[0]();
    }
    
    // Helper function to detect if WhatsApp app opened successfully
    function detectWhatsAppAppOpen(callback, timeout = 3000) {
        let appOpened = false;
        let resolved = false;
        
        const resolve = (opened) => {
            if (!resolved) {
                resolved = true;
                appOpened = opened;
                callback(opened);
            }
        };
        
        // Listen for page visibility changes
        const handleVisibilityChange = () => {
            if (document.hidden) {
                resolve(true);
                document.removeEventListener('visibilitychange', handleVisibilityChange);
            }
        };
        
        // Listen for page blur events (when user switches to another app)
        const handleBlur = () => {
            resolve(true);
            window.removeEventListener('blur', handleBlur);
        };
        
        // Listen for page focus events (when user returns to the page)
        const handleFocus = () => {
            // If user returns to page quickly, WhatsApp might have opened and closed
            setTimeout(() => {
                if (!appOpened) {
                    resolve(false);
                }
            }, 500);
        };
        
        // Add event listeners
        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('blur', handleBlur);
        window.addEventListener('focus', handleFocus);
        
        // Timeout fallback
        setTimeout(() => {
            if (!resolved) {
                resolve(false);
            }
            // Clean up event listeners
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('blur', handleBlur);
            window.removeEventListener('focus', handleFocus);
        }, timeout);
        
        return () => {
            // Cleanup function
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('blur', handleBlur);
            window.removeEventListener('focus', handleFocus);
        };
    }

    function showFallbackOptions(whatsappUrl, message) {
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            z-index: 10001;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
        `;
        
        modal.innerHTML = `
            <div style="
                background: white;
                border-radius: 12px;
                padding: 2rem;
                max-width: 500px;
                width: 100%;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            ">
                <h3 style="color: #e74c3c; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                    <i class="fas fa-exclamation-triangle"></i> WhatsApp Not Available
                </h3>
                <p style="margin-bottom: 1.5rem; color: #666;">
                    WhatsApp couldn't open automatically. Please choose one of the options below:
                </p>
                <div style="display: flex; flex-direction: column; gap: 1rem;">
                    <button id="copyUrlBtn" style="
                        padding: 12px 20px;
                        background: #25D366;
                        color: white;
                        border: none;
                        border-radius: 6px;
                        cursor: pointer;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: 0.5rem;
                    ">
                        <i class="fas fa-copy"></i> Copy WhatsApp Link
                    </button>
                    <button id="copyMessageBtn" style="
                        padding: 12px 20px;
                        background: #3498db;
                        color: white;
                        border: none;
                        border-radius: 6px;
                        cursor: pointer;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: 0.5rem;
                    ">
                        <i class="fas fa-copy"></i> Copy Message Text
                    </button>
                    <button id="closeBtn" style="
                        padding: 12px 20px;
                        background: #95a5a6;
                        color: white;
                        border: none;
                        border-radius: 6px;
                        cursor: pointer;
                    ">
                        Close
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Add event listeners
        modal.querySelector('#copyUrlBtn').onclick = async () => {
            try {
                await navigator.clipboard.writeText(whatsappUrl);
                alert('WhatsApp link copied to clipboard! You can now paste it in your browser.');
            } catch (err) {
                // Fallback for older browsers
                const textArea = document.createElement('textarea');
                textArea.value = whatsappUrl;
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand('copy');
                document.body.removeChild(textArea);
                alert('WhatsApp link copied to clipboard!');
            }
        };
        
        modal.querySelector('#copyMessageBtn').onclick = async () => {
            try {
                await navigator.clipboard.writeText(message);
                alert('Message copied to clipboard! You can now paste it in WhatsApp manually.');
            } catch (err) {
                // Fallback for older browsers
                const textArea = document.createElement('textarea');
                textArea.value = message;
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand('copy');
                document.body.removeChild(textArea);
                alert('Message copied to clipboard!');
            }
        };
        
        modal.querySelector('#closeBtn').onclick = () => {
            document.body.removeChild(modal);
        };
        
        // Close on background click
        modal.onclick = (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        };
    }

    // Initialize WhatsApp button when DOM is loaded
    document.addEventListener('DOMContentLoaded', function() {
        initWhatsAppButton();
    });

    // Initial render
    render();
})();


