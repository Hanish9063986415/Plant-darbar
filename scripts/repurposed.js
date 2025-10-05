// Repurposed section dynamic loading
(function() {
    const API_BASE = '';

    // Load repurposed transformations from admin
    async function loadRepurposedTransformations() {
        try {
            const response = await fetch(`${API_BASE}/api/repurposed`);
            if (!response.ok) {
                throw new Error('Failed to load repurposed data');
            }
            const transformations = await response.json();
            
            // Filter only active transformations
            const activeTransformations = transformations.filter(t => t.status === 'active');
            
            if (activeTransformations.length === 0) {
                showNoDataMessage();
                return;
            }
            
            renderTransformations(activeTransformations);
        } catch (error) {
            console.error('Error loading repurposed data:', error);
            showErrorMessage();
        }
    }

    function showNoDataMessage() {
        const grid = document.querySelector('.transformations-grid');
        if (grid) {
            grid.innerHTML = `
                <div class="no-data-message" style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: var(--text-light);">
                    <i class="fas fa-recycle" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                    <h3>No Transformations Available</h3>
                    <p>Check back soon for amazing before and after transformations!</p>
                </div>
            `;
        }
    }

    function showErrorMessage() {
        const grid = document.querySelector('.transformations-grid');
        if (grid) {
            grid.innerHTML = `
                <div class="error-message" style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: var(--error-color, #e74c3c);">
                    <i class="fas fa-exclamation-triangle" style="font-size: 3rem; margin-bottom: 1rem;"></i>
                    <h3>Unable to Load Transformations</h3>
                    <p>Please try refreshing the page or contact us if the problem persists.</p>
                </div>
            `;
        }
    }

    function renderTransformations(transformations) {
        const grid = document.querySelector('.transformations-grid');
        if (!grid) return;

        grid.innerHTML = transformations.map(transformation => {
            return `
                <div class="transformation-card">
                    <div class="transformation-header">
                        <h3>${escapeHtml(transformation.title)}</h3>
                    </div>
                    <div class="before-after">
                        <div class="before">
                            <div class="image-container">
                                ${transformation.beforeImage 
                                    ? `<img src="${transformation.beforeImage}" alt="Before: ${escapeHtml(transformation.title)}" loading="lazy">`
                                    : `<div class="image-placeholder">
                                        <i class="fas fa-recycle"></i>
                                        <span>Before: ${escapeHtml(transformation.title)}</span>
                                       </div>`
                                }
                            </div>
                            <h4>Before</h4>
                        </div>
                        <div class="transformation-arrow">
                            <i class="fas fa-arrow-right"></i>
                        </div>
                        <div class="after">
                            <div class="image-container">
                                ${transformation.afterImage 
                                    ? `<img src="${transformation.afterImage}" alt="After: ${escapeHtml(transformation.title)}" loading="lazy">`
                                    : `<div class="image-placeholder transformed">
                                        <i class="fas fa-seedling"></i>
                                        <span>After: ${escapeHtml(transformation.title)}</span>
                                       </div>`
                                }
                            </div>
                            <h4>After</h4>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Removed unused functions getTypeLabel and getTypeIcon as they are no longer needed

    function escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Initialize when DOM is loaded
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', loadRepurposedTransformations);
    } else {
        loadRepurposedTransformations();
    }
})();
