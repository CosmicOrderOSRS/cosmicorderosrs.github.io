const MAX_VISIBLE_ROWS = 3;

function toggleCategory(categoryId) {
    const section = document.getElementById('section-' + categoryId);
    const checkbox = document.getElementById('check-' + categoryId);
    if (!section || !checkbox) return;

    if (checkbox.checked) {
        section.style.display = 'block';
        updateGallerySection(section);
    } else {
        section.style.display = 'none';
    }
}

function getColumnCount(grid) {
    const visibleCards = [...grid.querySelectorAll('.gallery-card')].filter(
        card => getComputedStyle(card).display !== 'none'
    );
    if (!visibleCards.length) return 1;

    const firstTop = visibleCards[0].getBoundingClientRect().top;
    let cols = 0;
    for (const card of visibleCards) {
        if (Math.abs(card.getBoundingClientRect().top - firstTop) < 2) {
            cols++;
        } else {
            break;
        }
    }
    return Math.max(1, cols);
}

function updateGallerySection(section) {
    const grid = section.querySelector('.gallery-grid');
    const cards = [...grid.querySelectorAll('.gallery-card')];
    const button = section.querySelector('.gallery-toggle');
    if (!button) return;

    const visibleCardLimit = getColumnCount(grid) * MAX_VISIBLE_ROWS;
    const isExpanded = section.dataset.expanded === 'true';
    const hasOverflow = cards.length > visibleCardLimit;

    cards.forEach((card, index) => {
        card.hidden = !isExpanded && index >= visibleCardLimit;
    });

    button.hidden = !hasOverflow;
    button.setAttribute('aria-expanded', String(isExpanded));
    button.textContent = isExpanded
        ? 'Show less'
        : `See more (${cards.length - visibleCardLimit})`;
}

function setupGalleryGrids() {
    document.querySelectorAll('.checkbox-label input[type="checkbox"][id^="check-"]').forEach(checkbox => {
        const categoryId = checkbox.id.replace('check-', '');
        checkbox.addEventListener('change', () => toggleCategory(categoryId));
    });

    document.querySelectorAll('.category-section').forEach((section, index) => {
        const grid = section.querySelector('.gallery-grid');
        const button = document.createElement('button');

        if (!grid.id) grid.id = `gallery-grid-${index + 1}`;

        button.type = 'button';
        button.className = 'gallery-toggle';
        button.setAttribute('aria-controls', grid.id);
        button.addEventListener('click', () => {
            section.dataset.expanded = String(section.dataset.expanded !== 'true');
            updateGallerySection(section);
        });

        section.querySelector('.gallery-grid-wrapper').append(button);
        updateGallerySection(section);
    });
}

let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        document.querySelectorAll('.category-section').forEach(updateGallerySection);
    }, 150);
});

setupGalleryGrids();