// Admin panel JS - handles auth and CRUD for products, services, news, arrivals
(function(){
    const API_BASE = '';
    const storageKey = 'pd_admin_token';

    const loginView = document.getElementById('loginView');
    const dashboardView = document.getElementById('dashboardView');
    const loginBtn = document.getElementById('loginBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const authUser = document.getElementById('authUser');
    const tabs = document.querySelectorAll('.admin-tab');
    const listHead = document.getElementById('listHead');
    const listBody = document.getElementById('listBody');
    const form = document.getElementById('entityForm');
    const formTitle = document.getElementById('formTitle');
    const dynamicFields = document.getElementById('dynamicFields');
    const resetBtn = document.getElementById('resetBtn');
    const listTitle = document.getElementById('listTitle');
    const addServiceBtn = document.getElementById('addServiceBtn');

    const schemas = {
        products: [
            { key: 'title', label: 'Title', type: 'text', required: true },
            { key: 'price', label: 'Price (₹)', type: 'number', required: true },
            { key: 'category', label: 'Category', type: 'select', required: true, options: [
                { value: 'bottles', label: 'Bottles' },
                { value: 'jars', label: 'Jars' },
            ] },
            { key: 'requirements', label: 'Requirements', type: 'textarea' },
            { key: 'image', label: 'Image URL', type: 'text' },
            { key: 'tags', label: 'Tags', type: 'tags' },
            { key: 'productDetails', label: 'Product Details (one per line)', type: 'textarea', placeholder: 'Enter product details, one per line. These will appear as bullet points in Quick View.' },
        ],
        services: [
            { key: 'title', label: 'Service Title', type: 'text', required: true },
            { key: 'description', label: 'Service Description', type: 'textarea', required: true },
            { key: 'price', label: 'Pricing', type: 'text' },
            { key: 'image', label: 'Image URL', type: 'text' },
            { key: 'tags', label: 'Custom Tags', type: 'tags' },
            { key: 'status', label: 'Status', type: 'select', required: true, options: [
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
            ] },
            { key: 'features', label: 'Features (one per line)', type: 'textarea' },
        ],
        news: [
            { key: 'title', label: 'Title', type: 'text', required: true },
            { key: 'content', label: 'Content', type: 'textarea', required: true },
            { key: 'image', label: 'Image URL', type: 'text' },
            { key: 'date', label: 'Date', type: 'date' },
            { key: 'tags', label: 'Tags', type: 'tags' },
        ],
        reviews: [
            { key: 'name', label: 'Customer Name', type: 'text', required: true },
            { key: 'location', label: 'Location', type: 'text' },
            { key: 'rating', label: 'Rating', type: 'select', required: true, options: [
                { value: '1', label: '1 Star' },
                { value: '2', label: '2 Stars' },
                { value: '3', label: '3 Stars' },
                { value: '4', label: '4 Stars' },
                { value: '5', label: '5 Stars' },
            ] },
            { key: 'review', label: 'Review Text', type: 'textarea', required: true },
            { key: 'status', label: 'Status', type: 'select', required: true, options: [
                { value: 'pending', label: 'Pending' },
                { value: 'approved', label: 'Approved' },
                { value: 'rejected', label: 'Rejected' },
            ] },
        ],
        repurposed: [
            { key: 'title', label: 'Transformation Title', type: 'text', required: true },
            { key: 'beforeImage', label: 'Before Image URL', type: 'text' },
            { key: 'afterImage', label: 'After Image URL', type: 'text' },
            { key: 'status', label: 'Status', type: 'select', required: true, options: [
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
            ] },
        ],
        categories: [
            { key: 'name', label: 'Category Name', type: 'text', required: true },
            { key: 'description', label: 'Description', type: 'textarea' },
            { key: 'type', label: 'Type', type: 'select', required: true, options: [
                { value: 'product', label: 'Product' },
                { value: 'service', label: 'Service' }
            ] }
        ],
    };

    let currentEntity = 'products';

    function token() { return localStorage.getItem(storageKey) || ''; }

    function setView(authenticated, username) {
        if (authenticated) {
            loginView.classList.add('hidden');
            dashboardView.classList.remove('hidden');
            authUser.textContent = username || 'admin';
            updateListHeader();
            renderForm();
            fetchList();
        } else {
            dashboardView.classList.add('hidden');
            loginView.classList.remove('hidden');
        }
    }

    async function api(path, options = {}) {
        const headers = options.headers || {};
        if (token()) headers['Authorization'] = 'Bearer ' + token();
        headers['Content-Type'] = 'application/json';
        const res = await fetch(API_BASE + path, { ...options, headers });
        if (!res.ok) throw new Error((await res.json()).error || 'Request failed');
        return res.json();
    }

    loginBtn && loginBtn.addEventListener('click', async () => {
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        try {
            const res = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) });
            if (!res.ok) throw new Error('Invalid credentials');
            const data = await res.json();
            if (data.token) localStorage.setItem(storageKey, data.token);
            setView(true, username);
        } catch (e) {
            alert('Login failed: ' + e.message);
        }
    });

    logoutBtn && logoutBtn.addEventListener('click', async () => {
        try { await api('/api/auth/logout', { method: 'POST' }); } catch {}
        localStorage.removeItem(storageKey);
        setView(false);
    });

    tabs.forEach(tab => tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        currentEntity = tab.getAttribute('data-entity');
        form.reset();
        document.getElementById('field_id').value = '';
        formTitle.textContent = 'Add Item';
        
        // Update list title and show/hide add button
        updateListHeader();
        renderForm();
        fetchList();
    }));

    async function renderForm() {
        const fields = schemas[currentEntity];
        dynamicFields.innerHTML = '';
        
        // Load categories for products dropdown only
        if (currentEntity === 'products') {
            try {
                const categories = await api(`/api/categories/product`);
                const categoryField = fields.find(f => f.key === 'category');
                if (categoryField) {
                    categoryField.options = categories.map(cat => ({
                        value: cat.name,
                        label: cat.name
                    }));
                }
            } catch (e) {
                console.warn('Could not load categories:', e);
            }
        }
        
        fields.forEach(field => {
            const wrapper = document.createElement('div');
            wrapper.className = 'form-group';
            const label = document.createElement('label');
            label.textContent = field.label;
            let input;
            if (field.type === 'textarea') {
                input = document.createElement('textarea');
                input.rows = 4;
            } else if (field.type === 'json') {
                input = document.createElement('textarea');
                input.rows = field.rows || 10;
                input.placeholder = field.placeholder || 'Enter JSON content';
                input.style.fontFamily = 'monospace';
                input.style.fontSize = '12px';
            } else if (field.type === 'select') {
                input = document.createElement('select');
                if (Array.isArray(field.options)) {
                    const placeholder = document.createElement('option');
                    placeholder.value = '';
                    placeholder.textContent = 'Select a category';
                    placeholder.disabled = true;
                    placeholder.selected = true;
                    input.appendChild(placeholder);
                    field.options.forEach(opt => {
                        const o = document.createElement('option');
                        o.value = opt.value;
                        o.textContent = opt.label;
                        input.appendChild(o);
                    });
                }
            } else if (field.type === 'tags') {
                // Create tags input container
                const tagsContainer = document.createElement('div');
                tagsContainer.className = 'tags-input-container';
                tagsContainer.style.cssText = `
                    border: 1px solid var(--border-light);
                    border-radius: 8px;
                    padding: 8px;
                    min-height: 40px;
                    display: flex;
                    flex-wrap: wrap;
                    gap: 5px;
                    align-items: center;
                `;
                
                const tagsInput = document.createElement('input');
                tagsInput.type = 'text';
                tagsInput.placeholder = 'Type and press Enter to add tags...';
                tagsInput.style.cssText = `
                    border: none;
                    outline: none;
                    flex: 1;
                    min-width: 200px;
                    padding: 5px;
                `;
                
                const tagsDisplay = document.createElement('div');
                tagsDisplay.className = 'tags-display';
                tagsDisplay.style.cssText = `
                    display: flex;
                    flex-wrap: wrap;
                    gap: 5px;
                `;
                
                tagsContainer.appendChild(tagsDisplay);
                tagsContainer.appendChild(tagsInput);
                
                // Handle tag input
                tagsInput.addEventListener('keydown', function(e) {
                    if (e.key === 'Enter' || e.key === ',') {
                        e.preventDefault();
                        const tagValue = this.value.trim();
                        if (tagValue && !getCurrentTags().includes(tagValue)) {
                            addTag(tagValue);
                            this.value = '';
                        }
                    }
                });
                
                tagsInput.addEventListener('blur', function() {
                    const tagValue = this.value.trim();
                    if (tagValue && !getCurrentTags().includes(tagValue)) {
                        addTag(tagValue);
                        this.value = '';
                    }
                });
                
                function getCurrentTags() {
                    return Array.from(tagsDisplay.querySelectorAll('.tag-item')).map(tag => tag.dataset.value);
                }
                
                function addTag(value) {
                    const tagItem = document.createElement('span');
                    tagItem.className = 'tag-item';
                    tagItem.dataset.value = value;
                    tagItem.style.cssText = `
                        background: var(--accent-green);
                        color: white;
                        padding: 4px 8px;
                        border-radius: 15px;
                        font-size: 12px;
                        display: flex;
                        align-items: center;
                        gap: 5px;
                    `;
                    
                    tagItem.innerHTML = `
                        ${value}
                        <button type="button" class="remove-tag" style="
                            background: none;
                            border: none;
                            color: white;
                            cursor: pointer;
                            font-size: 14px;
                            padding: 0;
                            margin-left: 5px;
                        ">&times;</button>
                    `;
                    
                    tagItem.querySelector('.remove-tag').addEventListener('click', function() {
                        tagItem.remove();
                        updateHiddenInput();
                    });
                    
                    tagsDisplay.appendChild(tagItem);
                    updateHiddenInput();
                }
                
                function updateHiddenInput() {
                    const tags = getCurrentTags();
                    hiddenInput.value = tags.join(',');
                }
                
                // Make updateHiddenInput available globally for edit functionality
                window.updateHiddenInput = updateHiddenInput;
                
                const hiddenInput = document.createElement('input');
                hiddenInput.type = 'hidden';
                hiddenInput.id = 'field_' + field.key;
                
                wrapper.appendChild(label);
                wrapper.appendChild(tagsContainer);
                wrapper.appendChild(hiddenInput);
                dynamicFields.appendChild(wrapper);
                return; // Skip the normal input creation
            } else {
                input = document.createElement('input');
                input.type = field.type;
            }
            input.id = 'field_' + field.key;
            if (field.required) input.required = true;
            wrapper.appendChild(label);
            wrapper.appendChild(input);
            dynamicFields.appendChild(wrapper);
        });

        // Special handling for sections content field
        if (currentEntity === 'sections') {
            const contentField = fields.find(f => f.key === 'content');
            if (contentField) {
                contentField.type = 'json';
                contentField.rows = 10;
            }
        }

        // If products, services, or sections, add file upload control adjacent to image URL
        if (currentEntity === 'products' || currentEntity === 'services' || currentEntity === 'sections') {
            const imageGroup = document.createElement('div');
            imageGroup.className = 'form-group';
            const uploadLabel = document.createElement('label');
            uploadLabel.textContent = 'Upload Image (JPG, PNG, WEBP)';
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = 'image/jpeg,image/png,image/webp';
            fileInput.multiple = true;
            fileInput.id = 'file_image_upload';
            const helper = document.createElement('div');
            helper.className = 'muted';
            helper.textContent = 'Select 1-3 images (Max 10MB each). Either paste Image URLs above or upload here.';
            
            // Create preview container
            const previewContainer = document.createElement('div');
            previewContainer.id = 'image_preview_container';
            previewContainer.className = 'image-preview-container';
            previewContainer.style.cssText = `
                margin-top: 10px;
                display: none;
                grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                gap: 10px;
            `;
            imageGroup.appendChild(uploadLabel);
            imageGroup.appendChild(fileInput);
            imageGroup.appendChild(helper);
            imageGroup.appendChild(previewContainer);
            dynamicFields.appendChild(imageGroup);

            // Handle upload on file select
            fileInput.addEventListener('change', async (e)=>{
                const files = Array.from(e.target.files || []);
                
                // Validate file count
                if (files.length === 0) {
                    previewContainer.style.display = 'none';
                    previewContainer.innerHTML = '';
                    return;
                }
                
                if (files.length > 3) {
                    alert('You can only select up to 3 images');
                    e.target.value = '';
                    previewContainer.style.display = 'none';
                    previewContainer.innerHTML = '';
                    return;
                }
                
                // Validate each file
                for (const file of files) {
                    if (!['image/jpeg','image/png','image/webp'].includes(file.type)) {
                        alert('Only JPG, PNG, or WEBP images are allowed');
                        e.target.value = '';
                        previewContainer.style.display = 'none';
                        previewContainer.innerHTML = '';
                        return;
                    }
                    if (file.size > 10 * 1024 * 1024) {
                        alert(`File "${file.name}" exceeds 10MB limit`);
                        e.target.value = '';
                        previewContainer.style.display = 'none';
                        previewContainer.innerHTML = '';
                        return;
                    }
                }
                
                // Show previews
                previewContainer.innerHTML = '';
                previewContainer.style.display = 'grid';
                
                const uploadedUrls = [];
                
                // Upload files one by one
                for (let i = 0; i < files.length; i++) {
                    const file = files[i];
                    
                    // Create preview element
                    const previewDiv = document.createElement('div');
                    previewDiv.className = 'image-preview-item';
                    previewDiv.style.cssText = `
                        position: relative;
                        border: 2px solid #ddd;
                        border-radius: 8px;
                        overflow: hidden;
                        background: #f9f9f9;
                    `;
                    
                    const previewImg = document.createElement('img');
                    previewImg.style.cssText = `
                        width: 100%;
                        height: 120px;
                        object-fit: cover;
                        display: block;
                    `;
                    
                    const loadingDiv = document.createElement('div');
                    loadingDiv.style.cssText = `
                        position: absolute;
                        top: 0;
                        left: 0;
                        right: 0;
                        bottom: 0;
                        background: rgba(0,0,0,0.7);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        color: white;
                        font-size: 12px;
                    `;
                    loadingDiv.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Uploading...';
                    
                    const removeBtn = document.createElement('button');
                    removeBtn.type = 'button';
                    removeBtn.innerHTML = '<i class="fas fa-times"></i>';
                    removeBtn.style.cssText = `
                        position: absolute;
                        top: 5px;
                        right: 5px;
                        background: rgba(231, 76, 60, 0.9);
                        color: white;
                        border: none;
                        border-radius: 50%;
                        width: 25px;
                        height: 25px;
                        cursor: pointer;
                        display: none;
                    `;
                    
                    previewDiv.appendChild(previewImg);
                    previewDiv.appendChild(loadingDiv);
                    previewDiv.appendChild(removeBtn);
                    previewContainer.appendChild(previewDiv);
                    
                    // Create object URL for preview
                    const objectUrl = URL.createObjectURL(file);
                    previewImg.src = objectUrl;
                    
                    try {
                        const formData = new FormData();
                        formData.append('image', file);
                        const res = await fetch('/api/upload', {
                            method: 'POST',
                            headers: token()? { 'Authorization': 'Bearer ' + token() } : undefined,
                            body: formData,
                        });
                        
                        if (!res.ok) {
                            const err = await res.json().catch(()=>({error:'Upload failed'}));
                            throw new Error(err.error || 'Upload failed');
                        }
                        
                        const data = await res.json();
                        uploadedUrls.push(data.url);
                        
                        // Update preview with success state
                        loadingDiv.style.display = 'none';
                        removeBtn.style.display = 'block';
                        
                        // Add remove functionality
                        removeBtn.addEventListener('click', () => {
                            const index = uploadedUrls.indexOf(data.url);
                            if (index > -1) {
                                uploadedUrls.splice(index, 1);
                            }
                            previewDiv.remove();
                            
                        // Update image URL field
                        if (currentEntity === 'sections') {
                            // For sections, update the content JSON with the image URL
                            const contentInput = document.getElementById('field_content');
                            if (contentInput) {
                                try {
                                    const content = JSON.parse(contentInput.value || '{}');
                                    content.image = data.url;
                                    contentInput.value = JSON.stringify(content, null, 2);
                                } catch (e) {
                                    console.error('Error updating sections content:', e);
                                }
                            }
                        } else {
                            const imageUrlInput = document.getElementById('field_image');
                            if (imageUrlInput) {
                                imageUrlInput.value = uploadedUrls.join(', ');
                            }
                        }
                            
                            // Hide container if no images left
                            if (uploadedUrls.length === 0) {
                                previewContainer.style.display = 'none';
                            }
                        });
                        
                    } catch (err) {
                        // Update preview with error state
                        loadingDiv.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Failed';
                        loadingDiv.style.background = 'rgba(231, 76, 60, 0.9)';
                        setTimeout(() => {
                            previewDiv.remove();
                        }, 2000);
                        alert(`Upload failed for "${file.name}": ${err.message}`);
                    } finally {
                        // Clean up object URL
                        URL.revokeObjectURL(objectUrl);
                    }
                }
                
                // Update image URL field with all uploaded URLs
                if (currentEntity === 'sections') {
                    // For sections, update the content JSON with the image URL
                    const contentInput = document.getElementById('field_content');
                    if (contentInput && uploadedUrls.length > 0) {
                        try {
                            const content = JSON.parse(contentInput.value || '{}');
                            content.image = uploadedUrls[uploadedUrls.length - 1];
                            contentInput.value = JSON.stringify(content, null, 2);
                        } catch (e) {
                            console.error('Error updating sections content:', e);
                        }
                    }
                } else {
                    const imageUrlInput = document.getElementById('field_image');
                    if (imageUrlInput && uploadedUrls.length > 0) {
                        imageUrlInput.value = uploadedUrls.join(', ');
                    }
                }
            });
        }
        
        // Special handling for repurposed section - separate before and after image uploads
        if (currentEntity === 'repurposed') {
            // Before Image Upload
            const beforeImageGroup = document.createElement('div');
            beforeImageGroup.className = 'form-group';
            const beforeUploadLabel = document.createElement('label');
            beforeUploadLabel.textContent = 'Upload Before Image (JPG, PNG, WEBP)';
            const beforeFileInput = document.createElement('input');
            beforeFileInput.type = 'file';
            beforeFileInput.accept = 'image/jpeg,image/png,image/webp';
            beforeFileInput.id = 'file_before_image_upload';
            const beforeHelper = document.createElement('div');
            beforeHelper.className = 'muted';
            beforeHelper.textContent = 'Upload before image or use URL above.';
            
            const beforePreviewContainer = document.createElement('div');
            beforePreviewContainer.id = 'before_image_preview_container';
            beforePreviewContainer.className = 'image-preview-container';
            beforePreviewContainer.style.cssText = `
                margin-top: 10px;
                display: none;
                grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                gap: 10px;
            `;
            
            beforeImageGroup.appendChild(beforeUploadLabel);
            beforeImageGroup.appendChild(beforeFileInput);
            beforeImageGroup.appendChild(beforeHelper);
            beforeImageGroup.appendChild(beforePreviewContainer);
            dynamicFields.appendChild(beforeImageGroup);
            
            // After Image Upload
            const afterImageGroup = document.createElement('div');
            afterImageGroup.className = 'form-group';
            const afterUploadLabel = document.createElement('label');
            afterUploadLabel.textContent = 'Upload After Image (JPG, PNG, WEBP)';
            const afterFileInput = document.createElement('input');
            afterFileInput.type = 'file';
            afterFileInput.accept = 'image/jpeg,image/png,image/webp';
            afterFileInput.id = 'file_after_image_upload';
            const afterHelper = document.createElement('div');
            afterHelper.className = 'muted';
            afterHelper.textContent = 'Upload after image or use URL above.';
            
            const afterPreviewContainer = document.createElement('div');
            afterPreviewContainer.id = 'after_image_preview_container';
            afterPreviewContainer.className = 'image-preview-container';
            afterPreviewContainer.style.cssText = `
                margin-top: 10px;
                display: none;
                grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                gap: 10px;
            `;
            
            afterImageGroup.appendChild(afterUploadLabel);
            afterImageGroup.appendChild(afterFileInput);
            afterImageGroup.appendChild(afterHelper);
            afterImageGroup.appendChild(afterPreviewContainer);
            dynamicFields.appendChild(afterImageGroup);
            
            // Handle before image upload
            beforeFileInput.addEventListener('change', async (e) => {
                const files = Array.from(e.target.files || []);
                if (files.length === 0) return;
                
                if (files.length > 1) {
                    alert('Please select only one before image.');
                    return;
                }
                
                const file = files[0];
                if (file.size > 10 * 1024 * 1024) {
                    alert('File size must be less than 10MB.');
                    return;
                }
                
                try {
                    const formData = new FormData();
                    formData.append('image', file);
                    
                    const response = await fetch('/api/upload', {
                        method: 'POST',
                        headers: { 'Authorization': `Bearer ${token()}` },
                        body: formData
                    });
                    
                    if (response.ok) {
                        const result = await response.json();
                        const beforeImageInput = document.getElementById('field_beforeImage');
                        if (beforeImageInput) {
                            beforeImageInput.value = result.url;
                        }
                        
                        // Show preview
                        beforePreviewContainer.innerHTML = `
                            <div class="image-preview-item">
                                <img src="${result.url}" alt="Before Preview" style="width: 100%; height: 150px; object-fit: cover; border-radius: 8px;">
                                <div class="image-preview-actions">
                                    <button type="button" onclick="this.parentElement.parentElement.remove(); document.getElementById('field_beforeImage').value='';" style="background: #e74c3c; color: white; border: none; padding: 4px 8px; border-radius: 4px; font-size: 12px; cursor: pointer;">Remove</button>
                                </div>
                            </div>
                        `;
                        beforePreviewContainer.style.display = 'grid';
                    } else {
                        alert('Upload failed. Please try again.');
                    }
                } catch (error) {
                    console.error('Upload error:', error);
                    alert('Upload failed. Please try again.');
                }
            });
            
            // Handle after image upload
            afterFileInput.addEventListener('change', async (e) => {
                const files = Array.from(e.target.files || []);
                if (files.length === 0) return;
                
                if (files.length > 1) {
                    alert('Please select only one after image.');
                    return;
                }
                
                const file = files[0];
                if (file.size > 10 * 1024 * 1024) {
                    alert('File size must be less than 10MB.');
                    return;
                }
                
                try {
                    const formData = new FormData();
                    formData.append('image', file);
                    
                    const response = await fetch('/api/upload', {
                        method: 'POST',
                        headers: { 'Authorization': `Bearer ${token()}` },
                        body: formData
                    });
                    
                    if (response.ok) {
                        const result = await response.json();
                        const afterImageInput = document.getElementById('field_afterImage');
                        if (afterImageInput) {
                            afterImageInput.value = result.url;
                        }
                        
                        // Show preview
                        afterPreviewContainer.innerHTML = `
                            <div class="image-preview-item">
                                <img src="${result.url}" alt="After Preview" style="width: 100%; height: 150px; object-fit: cover; border-radius: 8px;">
                                <div class="image-preview-actions">
                                    <button type="button" onclick="this.parentElement.parentElement.remove(); document.getElementById('field_afterImage').value='';" style="background: #e74c3c; color: white; border: none; padding: 4px 8px; border-radius: 4px; font-size: 12px; cursor: pointer;">Remove</button>
                                </div>
                            </div>
                        `;
                        afterPreviewContainer.style.display = 'grid';
                    } else {
                        alert('Upload failed. Please try again.');
                    }
                } catch (error) {
                    console.error('Upload error:', error);
                    alert('Upload failed. Please try again.');
                }
            });
        }
    }

    function headersFor(entity){
        switch(entity){
            case 'products': return ['Title','Price','Category','Details','Updated','Actions'];
            case 'services': return ['Title','Description','Status','Tags','Updated','Actions'];
            case 'news': return ['Title','Date','Actions'];
            case 'reviews': return ['Name','Location','Rating','Review','Status','Actions'];
            case 'repurposed': return ['Title','Before Image','After Image','Status','Actions'];
            case 'categories': return ['Name','ID','Type','Description','Color','Actions'];
            default: return [];
        }
    }

    async function fetchList() {
        try {
            const items = await api(`/api/${currentEntity}`);
            renderList(items);
        } catch (e) {
            listBody.innerHTML = `<tr><td colspan="5">Error loading: ${e.message}</td></tr>`;
        }
    }

    function renderList(items){
        // header
        listHead.innerHTML = headersFor(currentEntity).map(h=>`<th>${h}</th>`).join('');
        // rows
        listBody.innerHTML = '';
        
        // Add data-entity attribute to admin-list for specific styling
        const adminList = document.querySelector('.admin-list');
        if (adminList) {
            adminList.setAttribute('data-entity', currentEntity);
        }
        
        // Update table minimum width based on entity
        const table = adminList.querySelector('table');
        if (table) {
            if (currentEntity === 'reviews') {
                table.style.minWidth = '1000px';
            } else {
                table.style.minWidth = '800px';
            }
        }
        
        // Sort items by date - latest first for products
        if (currentEntity === 'products') {
            items.sort((a, b) => {
                const dateA = new Date(a.updatedAt || a.createdAt || 0);
                const dateB = new Date(b.updatedAt || b.createdAt || 0);
                return dateB - dateA; // Latest first
            });
        }
        
        items.forEach(item => {
            const tr = document.createElement('tr');
            const cells = [];
            if (currentEntity==='products') {
                const detailsPreview = item.productDetails ? 
                    (item.productDetails.length > 50 ? item.productDetails.substring(0, 50) + '...' : item.productDetails) : 
                    '-';
                const detailsFull = item.productDetails ? item.productDetails : 'No details available';
                cells.push(item.title||'', formatPriceWithCurrency(item.price), item.category||'', detailsPreview, item.updatedAt? new Date(item.updatedAt).toLocaleString(): '-', '');
            }
            if (currentEntity==='services') {
                const shortDescription = item.description ? (item.description.length > 50 ? item.description.substring(0, 50) + '...' : item.description) : '-';
                const statusBadge = item.status === 'active' ? 
                    '<span style="background: #27ae60; color: white; padding: 2px 8px; border-radius: 12px; font-size: 11px;">Active</span>' : 
                    '<span style="background: #e74c3c; color: white; padding: 2px 8px; border-radius: 12px; font-size: 11px;">Inactive</span>';
                const tagsDisplay = item.tags ? item.tags.split(',').slice(0, 2).map(tag => `<span style="background: #f0f0f0; padding: 2px 6px; border-radius: 8px; font-size: 10px; margin-right: 4px;">${tag.trim()}</span>`).join('') : '-';
                cells.push(item.title||'', shortDescription, statusBadge, tagsDisplay, item.updatedAt? new Date(item.updatedAt).toLocaleString(): '-', '');
            }
            if (currentEntity==='news') cells.push(item.title||'', item.date||'-', '');
            if (currentEntity==='reviews') {
                const reviewPreview = item.review ? (item.review.length > 50 ? item.review.substring(0, 50) + '...' : item.review) : '-';
                const ratingStars = item.rating ? '★'.repeat(item.rating) + '☆'.repeat(5 - item.rating) : '-';
                const statusBadge = item.status === 'approved' ? 
                    '<span class="status-badge status-approved">Approved</span>' : 
                    item.status === 'rejected' ?
                    '<span class="status-badge status-rejected">Rejected</span>' :
                    '<span class="status-badge status-pending">Pending</span>';
                
                cells.push(
                    `<span class="reviewer-name">${item.name||''}</span>`, 
                    `<span class="reviewer-location">${item.location||'-'}</span>`, 
                    `<span class="rating-stars">${ratingStars}</span>`, 
                    `<span class="review-text" title="${item.review || ''}">${reviewPreview}</span>`, 
                    statusBadge, 
                    ''
                );
            }
            if (currentEntity==='repurposed') {
                const beforeImagePreview = item.beforeImage ? 
                    `<img src="${item.beforeImage}" alt="Before" style="width: 40px; height: 40px; object-fit: cover; border-radius: 4px;" onerror="this.style.display='none'; this.nextElementSibling.style.display='inline';">
                     <span style="display: none; color: #666; font-size: 12px;">No Image</span>` : 
                    '<span style="color: #666; font-size: 12px;">No Image</span>';
                
                const afterImagePreview = item.afterImage ? 
                    `<img src="${item.afterImage}" alt="After" style="width: 40px; height: 40px; object-fit: cover; border-radius: 4px;" onerror="this.style.display='none'; this.nextElementSibling.style.display='inline';">
                     <span style="display: none; color: #666; font-size: 12px;">No Image</span>` : 
                    '<span style="color: #666; font-size: 12px;">No Image</span>';
                
                const statusBadge = item.status === 'active' ? 
                    '<span style="background: #27ae60; color: white; padding: 2px 8px; border-radius: 12px; font-size: 11px;">Active</span>' : 
                    '<span style="background: #e74c3c; color: white; padding: 2px 8px; border-radius: 12px; font-size: 11px;">Inactive</span>';
                
                cells.push(
                    item.title||'', 
                    beforeImagePreview, 
                    afterImagePreview, 
                    statusBadge, 
                    ''
                );
            }
            if (currentEntity==='categories') {
                cells.push(item.name||'', item.id||'', item.type||'', item.description||'', item.color||'', '');
            }
            cells.forEach((c, idx)=>{
                const td = document.createElement('td');
                if (idx === cells.length-1) {
                    td.className = 'admin-actions';
                    if (currentEntity === 'reviews') {
                        // Special action buttons for reviews
                        let actionButtons = `
                            <button class="btn" data-action="edit" data-id="${item.id}"><i class="fas fa-edit"></i></button>
                            <button class="btn" data-action="delete" data-id="${item.id}"><i class="fas fa-trash"></i></button>
                        `;
                        
                        // Add approve/reject buttons based on current status
                        if (item.status === 'pending') {
                            actionButtons += `
                                <button class="btn" data-action="approve" data-id="${item.id}"><i class="fas fa-check"></i> Approve</button>
                                <button class="btn" data-action="reject" data-id="${item.id}"><i class="fas fa-times"></i> Reject</button>
                            `;
                        } else if (item.status === 'approved') {
                            actionButtons += `
                                <button class="btn" data-action="reject" data-id="${item.id}"><i class="fas fa-times"></i> Reject</button>
                            `;
                        } else if (item.status === 'rejected') {
                            actionButtons += `
                                <button class="btn" data-action="approve" data-id="${item.id}"><i class="fas fa-check"></i> Approve</button>
                            `;
                        }
                        
                        td.innerHTML = actionButtons;
                    } else {
                        td.innerHTML = `
                            <button class="btn btn-outline" data-action="edit" data-id="${item.id}"><i class="fas fa-edit"></i></button>
                            <button class="btn btn-outline" data-action="delete" data-id="${item.id}"><i class="fas fa-trash"></i></button>
                        `;
                    }
                } else {
                    if (typeof c === 'string' && c.includes('<span')) {
                        td.innerHTML = c;
                    } else {
                        td.textContent = c;
                    }
                    
                    // Add title attribute for Details column (4th column for products)
                    if (currentEntity === 'products' && idx === 3 && item.productDetails) {
                        td.title = item.productDetails;
                    }
                    
                    // Add title attribute for Review column (4th column for reviews)
                    if (currentEntity === 'reviews' && idx === 3 && item.review) {
                        td.title = item.review;
                    }
                }
                tr.appendChild(td);
            });
            listBody.appendChild(tr);
        });
    }

    listBody.addEventListener('click', async (e)=>{
        const btn = e.target.closest('button');
        if (!btn) return;
        const id = btn.getAttribute('data-id');
        const action = btn.getAttribute('data-action');
        if (action==='edit') {
            const item = await api(`/api/${currentEntity}/${id}`);
            document.getElementById('field_id').value = item.id;
            schemas[currentEntity].forEach(f=>{
                const el = document.getElementById('field_'+f.key);
                if (el) {
                    if (f.type === 'tags' && item[f.key]) {
                        // Handle tags field specially
                        const tagsContainer = el.parentElement.querySelector('.tags-display');
                        if (tagsContainer) {
                            tagsContainer.innerHTML = '';
                            const tags = item[f.key].split(',').map(tag => tag.trim()).filter(tag => tag);
                            tags.forEach(tag => {
                                const tagItem = document.createElement('span');
                                tagItem.className = 'tag-item';
                                tagItem.dataset.value = tag;
                                tagItem.style.cssText = `
                                    background: var(--accent-green);
                                    color: white;
                                    padding: 4px 8px;
                                    border-radius: 15px;
                                    font-size: 12px;
                                    display: flex;
                                    align-items: center;
                                    gap: 5px;
                                `;
                                tagItem.innerHTML = `
                                    ${tag}
                                    <button type="button" class="remove-tag" style="
                                        background: none;
                                        border: none;
                                        color: white;
                                        cursor: pointer;
                                        font-size: 14px;
                                        padding: 0;
                                        margin-left: 5px;
                                    ">&times;</button>
                                `;
                                
                                tagItem.querySelector('.remove-tag').addEventListener('click', function() {
                                    tagItem.remove();
                                    updateHiddenInput();
                                });
                                
                                tagsContainer.appendChild(tagItem);
                            });
                            el.value = item[f.key];
                        }
                    } else {
                        // Special handling for JSON content in sections
                        if (currentEntity === 'sections' && f.key === 'content' && typeof item[f.key] === 'object') {
                            el.value = JSON.stringify(item[f.key], null, 2);
                        } else if (f.key === 'features' && Array.isArray(item[f.key])) {
                            // Convert features array back to textarea format (one per line)
                            el.value = item[f.key].join('\n');
                        } else if (f.key === 'productDetails' && Array.isArray(item[f.key])) {
                            // Convert productDetails array back to textarea format (one per line)
                            el.value = item[f.key].join('\n');
                        } else if (f.key === 'processSteps' && Array.isArray(item[f.key])) {
                            // Convert processSteps array back to textarea format (one per line)
                            el.value = item[f.key].join('\n');
                        } else if (f.key === 'rating' && typeof item[f.key] === 'number') {
                            // Convert rating number to string for select field
                            el.value = item[f.key].toString();
                        } else {
                            el.value = item[f.key] || '';
                        }
                    }
                }
            });
            formTitle.textContent = 'Edit Item';
        } else if (action==='delete') {
            // Get item details for confirmation
            const row = btn.closest('tr');
            const itemTitle = row.cells[0]?.textContent || 'this item';
            
            if (!confirm(`Are you sure you want to delete "${itemTitle}"?\n\nThis action cannot be undone.`)) return;
            
            // Show loading state on delete button
            const originalContent = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
            btn.disabled = true;
            
            try {
                await api(`/api/${currentEntity}/${id}`, { method: 'DELETE' });
                fetchList();
                form.reset();
                document.getElementById('field_id').value = '';
                formTitle.textContent = 'Add Item';
                // Show success message
                showNotification(`"${itemTitle}" deleted successfully!`, 'success');
            } catch (error) {
                console.error('Delete error:', error);
                showNotification(`Delete failed: ${error.message}`, 'error');
            } finally {
                // Restore button state
                btn.innerHTML = originalContent;
                btn.disabled = false;
            }
        } else if (action === 'approve' || action === 'reject') {
            // Handle review approval/rejection
            const row = btn.closest('tr');
            const itemTitle = row.cells[0]?.textContent || 'this review';
            const newStatus = action === 'approve' ? 'approved' : 'rejected';
            const actionText = action === 'approve' ? 'approve' : 'reject';
            
            if (!confirm(`Are you sure you want to ${actionText} "${itemTitle}"?`)) return;
            
            // Show loading state on button
            const originalContent = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
            btn.disabled = true;
            
            try {
                // Update the review status
                const reviewData = { status: newStatus };
                await api(`/api/${currentEntity}/${id}`, { method: 'PUT', body: JSON.stringify(reviewData) });
                fetchList();
                showNotification(`Review "${itemTitle}" ${actionText}d successfully!`, 'success');
            } catch (error) {
                console.error(`${actionText} error:`, error);
                showNotification(`Failed to ${actionText} review: ${error.message}`, 'error');
            } finally {
                // Restore button state
                btn.innerHTML = originalContent;
                btn.disabled = false;
            }
        }
    });

    form.addEventListener('submit', async (e)=>{
        e.preventDefault();
        const id = document.getElementById('field_id').value;
        const body = { };
        schemas[currentEntity].forEach(f=>{
            let value = document.getElementById('field_'+f.key).value;
            
            // Special handling for JSON content in sections
            if (currentEntity === 'sections' && f.key === 'content') {
                try {
                    value = JSON.parse(value);
                } catch (e) {
                    showNotification('Invalid JSON format in content field', 'error');
                    return;
                }
            }
            
            // Special handling for features field - convert textarea input to array
            if (f.key === 'features' && value) {
                value = value.split('\n')
                    .map(line => line.trim())
                    .filter(line => line.length > 0);
            }
            
            // Special handling for productDetails field - convert textarea input to array
            if (f.key === 'productDetails' && value) {
                value = value.split('\n')
                    .map(line => line.trim())
                    .filter(line => line.length > 0);
            }
            
            // Special handling for processSteps field - convert textarea input to array
            if (f.key === 'processSteps' && value) {
                value = value.split('\n')
                    .map(line => line.trim())
                    .filter(line => line.length > 0);
            }
            
            // Special handling for rating field - convert string to number
            if (f.key === 'rating' && value) {
                value = parseInt(value);
            }
            
            body[f.key] = value;
        });

        // Auto-generate Category ID if empty (slug from name)
        if (currentEntity === 'categories') {
            if ((!body.id || !body.id.trim()) && body.name) {
                body.id = body.name
                    .toLowerCase()
                    .trim()
                    .replace(/&/g, ' and ')
                    .replace(/[^a-z0-9]+/g, '_')
                    .replace(/^_+|_+$/g, '')
                    .replace(/_{2,}/g, '_');
            }
        }
        try {
            if (id) {
                await api(`/api/${currentEntity}/${id}`, { method: 'PUT', body: JSON.stringify(body) });
            } else {
                await api(`/api/${currentEntity}`, { method: 'POST', body: JSON.stringify(body) });
            }
            fetchList();
            form.reset();
            document.getElementById('field_id').value = '';
            formTitle.textContent = 'Add Item';
        } catch (e) {
            alert('Save failed: ' + e.message);
        }
    });

    resetBtn.addEventListener('click', ()=>{
        form.reset();
        document.getElementById('field_id').value = '';
        formTitle.textContent = 'Add Item';
    });

    // Show notification function
    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        let icon = 'info-circle';
        let bgColor = '#3498db';
        
        if (type === 'success') {
            icon = 'check-circle';
            bgColor = '#27ae60';
        } else if (type === 'error') {
            icon = 'exclamation-triangle';
            bgColor = '#e74c3c';
        }
        
        notification.innerHTML = `
            <i class="fas fa-${icon}"></i>
            ${message}
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${bgColor};
            color: white;
            padding: 1rem 2rem;
            border-radius: 10px;
            z-index: 1001;
            animation: slideIn 0.3s ease;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            max-width: 400px;
            word-wrap: break-word;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => notification.remove(), 300);
        }, type === 'error' ? 5000 : 3000);
    }


    // Update list header based on current entity
    function updateListHeader() {
        const entityNames = {
            'products': 'Products',
            'services': 'Services',
            'news': 'Plant News',
            'categories': 'Categories',
            'sections': 'Website Sections',
            'reviews': 'Reviews',
            'repurposed': 'Repurposed Transformations'
        };
        
        listTitle.textContent = entityNames[currentEntity] || 'Items';
        
        // Show add button only for services
        if (addServiceBtn) {
            addServiceBtn.style.display = currentEntity === 'services' ? 'block' : 'none';
        }
    }

    // Add Service button functionality
    if (addServiceBtn) {
        addServiceBtn.addEventListener('click', () => {
            form.reset();
            document.getElementById('field_id').value = '';
            formTitle.textContent = 'Add Service';
            
            // Scroll to form
            document.querySelector('.admin-grid > div:last-child').scrollIntoView({ 
                behavior: 'smooth', 
                block: 'start' 
            });
        });
    }


    // Auto init
    if (localStorage.getItem(storageKey)) {
        setView(true);
    } else {
        setView(false);
    }
})();


