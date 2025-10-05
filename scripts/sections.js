// Sections management - loads dynamic content from admin panel
(function() {
    const API_BASE = '';

    // Load sections by type
    async function loadSectionsByType(type) {
        try {
            const response = await fetch(`${API_BASE}/api/sections/type/${type}`);
            if (!response.ok) throw new Error('Failed to load sections');
            return await response.json();
        } catch (error) {
            console.error(`Error loading ${type} sections:`, error);
            return [];
        }
    }

    // Load a specific section by ID
    async function loadSectionById(id) {
        try {
            const response = await fetch(`${API_BASE}/api/sections/${id}`);
            if (!response.ok) throw new Error('Failed to load section');
            return await response.json();
        } catch (error) {
            console.error(`Error loading section ${id}:`, error);
            return null;
        }
    }

    // Render about section
    function renderAboutSection(section) {
        const aboutSection = document.querySelector('.about');
        if (!aboutSection || !section) return;

        const aboutText = aboutSection.querySelector('.about-text');
        const aboutImage = aboutSection.querySelector('.about-image');
        
        if (aboutText && section.content) {
            const { heading, description, mission, features } = section.content;
            
            // Update heading
            const headingEl = aboutText.querySelector('h2');
            if (headingEl && heading) headingEl.textContent = heading;
            
            // Update description paragraphs
            const paragraphs = aboutText.querySelectorAll('p');
            if (paragraphs.length >= 2) {
                if (description) paragraphs[0].textContent = description;
                if (mission) paragraphs[1].textContent = mission;
            }
            
            // Update features
            const featuresContainer = aboutText.querySelector('.about-features');
            if (featuresContainer && features && Array.isArray(features)) {
                featuresContainer.innerHTML = features.map(feature => `
                    <div class="feature">
                        <i class="${feature.icon}"></i>
                        <span>${feature.text}</span>
                    </div>
                `).join('');
            }
        }
        
        if (aboutImage && section.content && section.content.image) {
            const imagePlaceholder = aboutImage.querySelector('.image-placeholder');
            if (imagePlaceholder) {
                imagePlaceholder.innerHTML = `
                    <img src="${section.content.image}" alt="${section.content.imageAlt || 'About Plant Darbar'}" style="width: 100%; height: 100%; object-fit: contain; object-position: center; border-radius: 20px;">
                `;
            }
        }
    }

    // Render hero section
    function renderHeroSection(section) {
        const heroSection = document.querySelector('.hero');
        if (!heroSection || !section) return;

        const heroText = heroSection.querySelector('.hero-text');
        
        if (heroText && section.content) {
            const { title, subtitle, description, primaryButton, secondaryButton } = section.content;
            
            // Update title
            const titleEl = heroText.querySelector('.hero-title');
            if (titleEl && title) titleEl.textContent = title;
            
            // Update subtitle
            const subtitleEl = heroText.querySelector('.hero-subtitle');
            if (subtitleEl && subtitle) subtitleEl.textContent = subtitle;
            
            // Update description
            const descriptionEl = heroText.querySelector('.hero-description');
            if (descriptionEl && description) descriptionEl.textContent = description;
            
            // Update buttons
            const buttonsContainer = heroText.querySelector('.hero-buttons');
            if (buttonsContainer) {
                let buttonsHTML = '';
                if (primaryButton) {
                    buttonsHTML += `<a href="${primaryButton.link}" class="btn btn-primary">${primaryButton.text}</a>`;
                }
                if (secondaryButton) {
                    buttonsHTML += `<a href="${secondaryButton.link}" class="btn btn-secondary">${secondaryButton.text}</a>`;
                }
                buttonsContainer.innerHTML = buttonsHTML;
            }
        }
    }

    // Render sustainability story section
    function renderStorySection(section) {
        const storySection = document.querySelector('.sustainability-story');
        if (!storySection || !section) return;

        const storyContent = storySection.querySelector('.story-content');
        if (!storyContent) return;

        const { heading, description, missionPoints, button, image } = section.content;
        
        // Update heading
        const headingEl = storyContent.querySelector('h2');
        if (headingEl && heading) headingEl.textContent = heading;
        
        // Update description
        const descriptionEl = storyContent.querySelector('p');
        if (descriptionEl && description) descriptionEl.textContent = description;
        
        // Update mission points
        const missionPointsContainer = storyContent.querySelector('.mission-points');
        if (missionPointsContainer && missionPoints && Array.isArray(missionPoints)) {
            missionPointsContainer.innerHTML = missionPoints.map(point => `
                <div class="mission-point">
                    <i class="${point.icon}"></i>
                    <h4>${point.title}</h4>
                    <p>${point.description}</p>
                </div>
            `).join('');
        }
        
        // Update button
        const buttonEl = storyContent.querySelector('.btn');
        if (buttonEl && button) {
            buttonEl.textContent = button.text;
            buttonEl.href = button.link;
        }
        
        // Update image if provided
        if (image) {
            const storyVisual = storyContent.querySelector('.story-visual');
            if (storyVisual) {
                storyVisual.innerHTML = `
                    <img src="${image}" alt="${section.content.imageAlt || 'Sustainability in Action'}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 20px;">
                `;
            }
        }
    }

    // Initialize sections loading
    async function initSections() {
        // Load about section
        const aboutSections = await loadSectionsByType('about');
        if (aboutSections.length > 0) {
            renderAboutSection(aboutSections[0]);
        }

        // Load hero section
        const heroSections = await loadSectionsByType('hero');
        if (heroSections.length > 0) {
            renderHeroSection(heroSections[0]);
        }

        // Load story section
        const storySections = await loadSectionsByType('story');
        if (storySections.length > 0) {
            renderStorySection(storySections[0]);
        }
    }

    // Auto-initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSections);
    } else {
        initSections();
    }

    // Export functions for manual use
    window.SectionsManager = {
        loadSectionsByType,
        loadSectionById,
        renderAboutSection,
        renderHeroSection,
        renderStorySection,
        initSections
    };
})();
