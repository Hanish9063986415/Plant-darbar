(function(){
    // Use the universal price formatting function from main.js
    // formatINR function is now replaced by formatPriceWithCurrency

    function escapeHtml(str){
        return String(str||'').replace(/[&<>"']/g, s=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[s]));
    }

    function pickBadge(category){
        if (!category) return '';
        if (category === 'indoor') return '<div class="product-badge">Popular</div>';
        if (category === 'succulents') return '<div class="product-badge new">New</div>';
        return '';
    }

    function imageOrIcon(src){
        if (src) return `<img src="${src}" alt="" style="width:100%;height:100%;object-fit:contain;object-position:center;padding:10px;border-radius:12px">`;
        return '<i class="fas fa-seedling"></i>';
    }

    async function loadFeatured(){
        const grid = document.getElementById('featuredGrid');
        if (!grid) return;
        try {
            const res = await fetch('/api/products');
            if (!res.ok) throw new Error('Failed to load products');
            const items = await res.json();
            const firstThree = (Array.isArray(items)? items: []).slice(0, 3);
            if (!firstThree.length){
                grid.innerHTML = `
                    <div class="product-card">
                        <div class="product-image">${imageOrIcon('')}</div>
                        <h3>More coming soon</h3>
                        <p>Check back for featured plants</p>
                        <span class="price">${formatPriceWithCurrency(0)}</span>
                        <button class="btn btn-outline">Quick View</button>
                    </div>`;
                return;
            }
            grid.innerHTML = firstThree.map(p=>{
                const id = escapeHtml(p.id || '');
                const title = escapeHtml(p.title || '');
                const price = formatPriceWithCurrency(p.price || 0);
                const category = escapeHtml(p.category || '');
                const img = escapeHtml(p.image || '');
                return `
                <div class="product-card" data-category="${category}" data-price="${Number(p.price)||0}" data-name="${title}" data-id="${id}">
                    <div class="product-image">
                        ${imageOrIcon(img)}
                        ${pickBadge(category)}
                        ${p.tags ? `<div class="product-tags"><span class="tag">${p.tags.split(',')[0].trim()}</span></div>` : ''}
                    </div>
                    <div class="product-info">
                        <h3>${title}</h3>
                        <p>${escapeHtml(p.requirements || 'Beautiful and sustainable')}</p>
                        <div class="product-price">
                            <span class="current-price">${price}</span>
                        </div>
                        <div class="product-actions">
                            <button class="btn btn-primary add-to-cart" data-id="${id}" data-name="${title}" data-price="${Number(p.price)||0}">
                                <i class="fas fa-shopping-cart"></i> Add to Cart
                            </button>
                            <button class="btn btn-outline quick-view" data-id="${id}">
                                <i class="fas fa-eye"></i> Quick View
                            </button>
                        </div>
                    </div>
                </div>`;
            }).join('');

            // Add to cart functionality is handled globally in main.js

            // Bind image click functionality for lightbox
            grid.addEventListener('click', function(e){
                const imageContainer = e.target.closest('.product-image');
                if (!imageContainer) return;
                
                const productCard = imageContainer.closest('.product-card');
                const productImage = imageContainer.querySelector('img');
                const productName = productCard.querySelector('h3').textContent;
                
                if (productImage && typeof window.openImageLightbox === 'function') {
                    window.openImageLightbox(productImage.src, productName);
                }
            });
        } catch (e) {
            console.warn('Featured products failed to load:', e);
        }
    }

    document.addEventListener('DOMContentLoaded', loadFeatured);
})();


