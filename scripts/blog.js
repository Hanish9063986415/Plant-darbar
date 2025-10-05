// Plant News blog functionality
document.addEventListener('DOMContentLoaded', async function() {
    const articlesContainer = document.getElementById('articlesContainer');
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    const loadMoreContainer = document.getElementById('loadMoreContainer');
    
    let articlesPerPage = 3; // Show only 3 articles per page
    let currentPage = 1;
    let allArticles = [];
    let totalPages = 1;

    // Populate articles from API if available
    try {
        const res = await fetch('/api/news');
        if (res.ok) {
            const items = await res.json();
            if (Array.isArray(items) && items.length) {
                allArticles = items;
                renderArticles();
            } else {
                // Show sample articles if no data
                showSampleArticles();
            }
        } else {
            showSampleArticles();
        }
    } catch(e) { 
        console.warn('News API unavailable, using sample content');
        showSampleArticles();
    }

    // Sample articles for demonstration
    function showSampleArticles() {
        allArticles = [
            {
                id: 1,
                title: "10 Essential Tips for Winter Plant Care",
                content: "As temperatures drop, your indoor plants need special attention to thrive through the winter months. Learn the essential care techniques that will keep your green friends healthy and vibrant during the colder season. From adjusting watering schedules to managing humidity levels, this comprehensive guide covers everything you need to know about winter plant care.",
                image: "/uploads/winter-care.jpg",
                category: "care-tips",
                date: "March 15, 2024"
            },
            {
                id: 2,
                title: "2024 Indoor Garden Design Trends",
                content: "Discover the hottest indoor gardening trends for 2024, from vertical gardens to statement plant arrangements. This year brings exciting new ways to incorporate plants into your living space, with a focus on sustainability and biophilic design. Learn how to create stunning plant displays that not only look beautiful but also improve your home's air quality and your overall well-being.",
                image: "/uploads/design-trends.jpg",
                category: "trends",
                date: "March 10, 2024"
            },
            {
                id: 3,
                title: "Upcycling Containers for Plant Lovers",
                content: "Transform everyday waste into beautiful planters with these creative upcycling ideas and step-by-step guides. From glass jars to plastic bottles, learn how to give new life to items that would otherwise end up in landfills. This sustainable approach to gardening not only helps the environment but also adds unique character to your plant collection.",
                image: "/uploads/upcycling.jpg",
                category: "sustainability",
                date: "March 8, 2024"
            },
            {
                id: 4,
                title: "Natural Pest Control for Indoor Plants",
                content: "Keep your plants healthy without harmful chemicals using these natural and effective pest control methods. Learn about beneficial insects, homemade remedies, and preventive measures that will protect your indoor garden. These eco-friendly solutions are safe for your family, pets, and the environment while effectively managing common plant pests.",
                image: "/uploads/pest-control.jpg",
                category: "care-tips",
                date: "March 5, 2024"
            },
            {
                id: 5,
                title: "Spring Planting Guide for Balconies",
                content: "Get your balcony garden ready for spring with this comprehensive planting guide and seasonal plant recommendations. Whether you have a small urban balcony or a spacious terrace, learn how to maximize your space and create a thriving garden. From choosing the right plants to proper soil preparation, this guide covers everything you need for a successful balcony garden.",
                image: "/uploads/balcony-garden.jpg",
                category: "seasonal",
                date: "March 3, 2024"
            },
            {
                id: 6,
                title: "Building Your Own Self-Watering System",
                content: "Create an efficient self-watering system for your plants using simple materials and easy-to-follow instructions. Perfect for busy plant parents or those who travel frequently, this DIY project will help keep your plants hydrated and healthy. Learn about different self-watering techniques and choose the best method for your specific needs and plant collection.",
                image: "/uploads/self-watering.jpg",
                category: "diy",
                date: "March 1, 2024"
            },
            {
                id: 7,
                title: "Understanding Plant Nutrition and Fertilizers",
                content: "Learn the fundamentals of plant nutrition and how to choose the right fertilizers for your indoor garden. Understanding NPK ratios, micronutrients, and organic vs synthetic fertilizers will help you provide optimal nutrition for your plants. This comprehensive guide covers everything from soil testing to application methods for healthy, thriving plants.",
                image: "/uploads/plant-nutrition.jpg",
                category: "care-tips",
                date: "February 28, 2024"
            },
            {
                id: 8,
                title: "Creating a Mini Greenhouse at Home",
                content: "Transform a small space in your home into a mini greenhouse for propagating and growing plants year-round. Learn about humidity control, temperature management, and proper lighting for indoor greenhouses. This DIY project will help you create the perfect environment for growing tropical plants and starting seeds indoors.",
                image: "/uploads/mini-greenhouse.jpg",
                category: "diy",
                date: "February 25, 2024"
            },
            {
                id: 9,
                title: "The Science of Plant Communication",
                content: "Discover the fascinating world of plant communication and how plants interact with their environment. Recent research has revealed that plants can communicate through chemical signals, root networks, and even sound. Learn about the complex relationships between plants and how this knowledge can improve your gardening practices.",
                image: "/uploads/plant-communication.jpg",
                category: "trends",
                date: "February 22, 2024"
            }
        ];
        allArticles = [...allArticles];
        renderArticles();
    }

    // Render articles in article format with pagination
    function renderArticles() {
        // Calculate pagination
        totalPages = Math.ceil(allArticles.length / articlesPerPage);
        const startIndex = (currentPage - 1) * articlesPerPage;
        const endIndex = startIndex + articlesPerPage;
        const articlesToShow = allArticles.slice(startIndex, endIndex);
        
        if (articlesToShow.length === 0) {
            articlesContainer.innerHTML = `
                <div class="no-articles">
                    <i class="fas fa-newspaper"></i>
                    <h3>No articles found</h3>
                    <p>Try selecting a different category or check back later for new content.</p>
                </div>
            `;
            loadMoreContainer.style.display = 'none';
            return;
        }

        // Render articles in simple two-column layout (image + content)
        articlesContainer.innerHTML = articlesToShow.map((article, index) => `
            <article class="news-article-simple" data-category="${article.category || 'care-tips'}" data-id="${article.id}">
                <div class="article-content-wrapper ${index % 2 === 0 ? 'image-left' : 'image-right'}">
                    <div class="article-image-section">
                        <div class="article-image">
                            ${article.image ? 
                                `<img src="${article.image}" alt="${article.title}" loading="lazy" onerror="this.style.display='none'; this.parentElement.innerHTML='<div class=\'article-image-placeholder\'><i class=\'fas fa-leaf\'></i></div>';" />` :
                                `<div class="article-image-placeholder"><i class="fas fa-leaf"></i></div>`
                            }
                        </div>
                    </div>
                    <div class="article-text-section">
                        <h2 class="article-title">${article.title || 'Untitled Article'}</h2>
                        <div class="article-content">
                            <p>${article.content || 'No content available.'}</p>
                        </div>
                        <div class="article-meta">
                            <span class="article-date">${article.date || 'Recent'}</span>
                            <button class="read-more" data-id="${article.id}"><i class="fas fa-book-open"></i> Read More</button>
                        </div>
                    </div>
                </div>
            </article>
        `).join('');

        // Render pagination
        renderPagination();

        // No event listeners needed for simple layout
        bindReadMoreHandlers();
    }

    // Render pagination controls
    function renderPagination() {
        if (totalPages <= 1) {
            loadMoreContainer.style.display = 'none';
            return;
        }

        loadMoreContainer.innerHTML = `
            <div class="pagination-container">
                <div class="pagination-info">
                    <span>Page ${currentPage} of ${totalPages}</span>
                    <span>Showing ${((currentPage - 1) * articlesPerPage) + 1}-${Math.min(currentPage * articlesPerPage, allArticles.length)} of ${allArticles.length} articles</span>
                </div>
                <div class="pagination-controls">
                    <button class="btn btn-outline pagination-btn" id="prevPage" ${currentPage === 1 ? 'disabled' : ''}>
                        <i class="fas fa-chevron-left"></i> Previous
                    </button>
                    <div class="pagination-numbers">
                        ${Array.from({length: totalPages}, (_, i) => i + 1).map(page => `
                            <button class="pagination-number ${page === currentPage ? 'active' : ''}" data-page="${page}">
                                ${page}
                            </button>
                        `).join('')}
                    </div>
                    <button class="btn btn-outline pagination-btn" id="nextPage" ${currentPage === totalPages ? 'disabled' : ''}>
                        Next <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
            </div>
        `;

        loadMoreContainer.style.display = 'block';

        // Add pagination event listeners
        addPaginationEventListeners();
    }

    // Add pagination event listeners
    function addPaginationEventListeners() {
        // Previous page button
        const prevBtn = document.getElementById('prevPage');
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (currentPage > 1) {
                    currentPage--;
                    renderArticles();
                    scrollToTop();
                }
            });
        }

        // Next page button
        const nextBtn = document.getElementById('nextPage');
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                if (currentPage < totalPages) {
                    currentPage++;
                    renderArticles();
                    scrollToTop();
                }
            });
        }

        // Page number buttons
        document.querySelectorAll('.pagination-number').forEach(btn => {
            btn.addEventListener('click', () => {
                const page = parseInt(btn.getAttribute('data-page'));
                if (page !== currentPage) {
                    currentPage = page;
                    renderArticles();
                    scrollToTop();
                }
            });
        });
    }

    // Scroll to top of articles section
    function scrollToTop() {
        document.querySelector('.articles-section').scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
    
    // Read More/Read Less handlers
    function bindReadMoreHandlers() {
        document.querySelectorAll('.news-article-simple .read-more').forEach(btn => {
            btn.addEventListener('click', () => {
                const article = btn.closest('.news-article-simple');
                const content = article.querySelector('.article-content p');
                const expanded = btn.getAttribute('data-expanded') === 'true';
                if (!expanded) {
                    content.style.maxHeight = 'unset';
                    btn.innerHTML = '<i class="fas fa-compress-alt"></i> Read Less';
                    btn.setAttribute('data-expanded', 'true');
                } else {
                    content.style.maxHeight = '4.2em';
                    btn.innerHTML = '<i class="fas fa-book-open"></i> Read More';
                    btn.setAttribute('data-expanded', 'false');
                }
            });
        });
    }

    // Category filtering removed - showing all articles


    // Featured article interaction
    document.querySelector('.featured-content .btn').addEventListener('click', function(e) {
        e.preventDefault();
        
        // Animate featured article
        const featuredArticle = document.querySelector('.featured-article');
        featuredArticle.style.transform = 'scale(0.98)';
        
        setTimeout(() => {
            featuredArticle.style.transform = 'scale(1)';
            alert('Featured article would open here. This is a demo.');
        }, 200);
    });

    // Smooth scrolling for category navigation
    categoryButtons.forEach(button => {
        button.addEventListener('click', function() {
            setTimeout(() => {
                document.querySelector('.articles-section').scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }, 100);
        });
    });

    // Reading progress indicator
    function addReadingProgress() {
        const progressBar = document.createElement('div');
        progressBar.className = 'reading-progress';
        progressBar.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 0%;
            height: 3px;
            background: linear-gradient(to right, var(--accent-green), var(--sage-green));
            z-index: 1000;
            transition: width 0.3s ease;
        `;
        document.body.appendChild(progressBar);

        window.addEventListener('scroll', () => {
            const scrolled = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;
            progressBar.style.width = Math.min(scrolled, 100) + '%';
        });
    }

    // Initialize features
    addReadingProgress();
    
    console.log('Plant News blog loaded successfully! 📰🌱');
});
