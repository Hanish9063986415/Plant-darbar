// Reviews functionality for Services page
document.addEventListener('DOMContentLoaded', async function() {
    const topReviewsGrid = document.getElementById('topReviewsGrid');
    const reviewForm = document.getElementById('reviewForm');
    
    // Load and display top 3 reviews
    async function loadTopReviews() {
        try {
            const response = await fetch('/api/reviews/top');
            if (response.ok) {
                const reviews = await response.json();
                displayTopReviews(reviews);
            } else {
                console.error('Failed to load reviews');
                showNoReviewsMessage();
            }
        } catch (error) {
            console.error('Error loading reviews:', error);
            showNoReviewsMessage();
        }
    }
    
    // Display top reviews
    function displayTopReviews(reviews) {
        if (reviews.length === 0) {
            showNoReviewsMessage();
            return;
        }
        
        topReviewsGrid.innerHTML = reviews.map(review => `
            <div class="review-card">
                <div class="review-content">
                    <p>"${review.review}"</p>
                    <div class="review-rating">
                        ${generateStars(review.rating)}
                    </div>
                </div>
                <div class="review-author">
                    <div class="author-avatar">
                        <i class="fas fa-user"></i>
                    </div>
                    <div class="author-info">
                        <h5>${review.name}</h5>
                        <span>${review.location || 'Customer'}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }
    
    // Show message when no reviews available
    function showNoReviewsMessage() {
        topReviewsGrid.innerHTML = `
            <div class="no-reviews-message">
                <i class="fas fa-comments"></i>
                <h3>Be the First to Review!</h3>
                <p>Share your experience with our services and help others make informed decisions.</p>
            </div>
        `;
    }
    
    // Generate star rating HTML
    function generateStars(rating) {
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= rating) {
                stars += '<i class="fas fa-star"></i>';
            } else {
                stars += '<i class="far fa-star"></i>';
            }
        }
        return stars;
    }
    
    // Handle review form submission
    if (reviewForm) {
        reviewForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = new FormData(reviewForm);
            const reviewData = {
                name: formData.get('name'),
                location: formData.get('location'),
                rating: formData.get('rating'),
                review: formData.get('review')
            };
            
            // Validate required fields
            if (!reviewData.name || !reviewData.rating || !reviewData.review) {
                showNotification('Please fill in all required fields.', 'error');
                return;
            }
            
            // Show loading state
            const submitBtn = reviewForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';
            submitBtn.disabled = true;
            
            try {
                const response = await fetch('/api/reviews/submit', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(reviewData)
                });
                
                const result = await response.json();
                
                if (response.ok) {
                    showNotification(result.message, 'success');
                    reviewForm.reset();
                    // Reload top reviews to show the new one if it gets approved
                    setTimeout(() => loadTopReviews(), 1000);
                } else {
                    showNotification(result.error || 'Failed to submit review. Please try again.', 'error');
                }
            } catch (error) {
                console.error('Error submitting review:', error);
                showNotification('Failed to submit review. Please check your connection and try again.', 'error');
            } finally {
                // Reset button state
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        });
    }
    
    // Initialize star rating interaction
    function initializeStarRating() {
        const ratingInputs = document.querySelectorAll('.rating-input input[type="radio"]');
        const ratingLabels = document.querySelectorAll('.rating-input label');
        
        // Function to update star visual state
        function updateStarDisplay() {
            const checkedInput = document.querySelector('.rating-input input[type="radio"]:checked');
            const checkedValue = checkedInput ? parseInt(checkedInput.value) : 0;
            
            ratingLabels.forEach((label, index) => {
                const starValue = index + 1;
                if (starValue <= checkedValue) {
                    label.style.color = '#ffc107';
                } else {
                    label.style.color = '#ddd';
                }
            });
        }
        
        // Add change event listeners to radio inputs
        ratingInputs.forEach((input) => {
            input.addEventListener('change', function() {
                updateStarDisplay();
                console.log('Rating selected:', this.value);
            });
        });
        
        // Add hover effects for better user experience
        ratingLabels.forEach((label, index) => {
            label.addEventListener('mouseenter', function() {
                // Highlight current star and all previous stars on hover
                ratingLabels.forEach((hoverLabel, hoverIndex) => {
                    if (hoverIndex <= index) {
                        hoverLabel.style.color = '#ffc107';
                    }
                });
            });
        });
        
        // Reset hover effects when mouse leaves
        document.querySelector('.rating-input').addEventListener('mouseleave', function() {
            updateStarDisplay();
        });
        
        // Add click handlers for better accessibility
        ratingLabels.forEach((label, index) => {
            label.addEventListener('click', function() {
                const correspondingInput = this.previousElementSibling;
                if (correspondingInput) {
                    // Uncheck all inputs first
                    ratingInputs.forEach(input => input.checked = false);
                    // Check the clicked input
                    correspondingInput.checked = true;
                    // Update display
                    updateStarDisplay();
                    // Dispatch change event
                    correspondingInput.dispatchEvent(new Event('change'));
                }
            });
        });
        
        // Initialize display
        updateStarDisplay();
    }
    
    // Notification system
    function showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => notification.remove());
        
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
                <button class="notification-close">&times;</button>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.classList.add('fade-out');
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);
        
        // Close button functionality
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.addEventListener('click', () => {
            notification.classList.add('fade-out');
            setTimeout(() => notification.remove(), 300);
        });
    }
    
    // Initialize everything
    loadTopReviews();
    initializeStarRating();
});
