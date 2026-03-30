const platformsByCountry = {
    IN: [
        { id: 'amazon', name: 'Amazon', icon: 'fa-brands fa-amazon' },
        { id: 'flipkart', name: 'Flipkart', icon: 'fa-solid fa-bag-shopping' },
        { id: 'myntra', name: 'Myntra', icon: 'fa-solid fa-shirt' },
        { id: 'meesho', name: 'Meesho', icon: 'fa-solid fa-store' },
        { id: 'blinkit', name: 'Blinkit', icon: 'fa-solid fa-bolt' },
        { id: 'zepto', name: 'Zepto', icon: 'fa-solid fa-bolt' },
        { id: 'instamart', name: 'Instamart', icon: 'fa-solid fa-basket-shopping' },
        { id: 'snapdeal', name: 'Snapdeal', icon: 'fa-solid fa-tag' },
        { id: 'ajio', name: 'AJIO', icon: 'fa-solid fa-shop' },
        { id: 'nykaa', name: 'Nykaa', icon: 'fa-solid fa-sparkles' },
    ],
    US: [
        { id: 'amazon', name: 'Amazon', icon: 'fa-brands fa-amazon' },
        { id: 'walmart', name: 'Walmart', icon: 'fa-solid fa-store' },
        { id: 'target', name: 'Target', icon: 'fa-solid fa-bullseye' },
        { id: 'bestbuy', name: 'Best Buy', icon: 'fa-solid fa-tag' },
    ],
};

function getCountry() {
    return localStorage.getItem('buywiseCountry') || '';
}

function getPlatformsForCountry(country) {
    return platformsByCountry[country] || [];
}

function getPlatformIconById(country) {
    return new Map(getPlatformsForCountry(country).map((p) => [p.id, p.icon]));
}

function rupees(n) {
    return '₹' + n.toLocaleString('en-IN');
}

function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getToken() {
    return localStorage.getItem('buywiseToken') || '';
}

function getApiOrigin() {
    const saved = localStorage.getItem('buywiseApiOrigin');
    if (saved) return saved;
    if (window.location.protocol === 'file:') return 'http://localhost:5173';
    return window.location.origin;
}

async function apiSearch({ query, pincode, deliverWithin, minRating, sort, platforms, country }) {
    const token = getToken();
    if (!token) throw new Error('Not signed in. Please login again.');

    const url = new URL('/api/search', getApiOrigin());
    url.searchParams.set('query', query);
    url.searchParams.set('pincode', pincode);
    url.searchParams.set('deliverWithin', String(deliverWithin));
    url.searchParams.set('minRating', String(minRating));
    url.searchParams.set('sort', sort);
    if (country) url.searchParams.set('country', country);
    if (Array.isArray(platforms) && platforms.length) {
        url.searchParams.set('platforms', platforms.join(','));
    }

    const r = await fetch(url.toString(), {
        headers: { Authorization: `Bearer ${token}` },
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error || 'Search failed');
    return data.results || [];
}

function renderSources(country, selectedPlatformIds, onToggle) {
    const sourcesEl = document.getElementById('sources');
    if (!sourcesEl) return;

    const platforms = getPlatformsForCountry(country);

    sourcesEl.innerHTML = platforms
        .map(
            (p) =>
                `<button type="button" class="chip chip--selectable ${selectedPlatformIds.has(p.id) ? 'active' : ''}" data-platform-id="${p.id}" aria-pressed="${selectedPlatformIds.has(p.id) ? 'true' : 'false'}"><i class="${p.icon}"></i><span>${p.name}</span></button>`
        )
        .join('');

    sourcesEl.querySelectorAll('[data-platform-id]').forEach((el) => {
        el.addEventListener('click', () => {
            const id = el.getAttribute('data-platform-id');
            if (!id) return;
            if (typeof onToggle === 'function') onToggle(id);
        });
    });
}

function setResultsMessage(message) {
    const listEl = document.getElementById('resultsList');
    const emptyEl = document.getElementById('resultsEmpty');
    const resultsWrap = document.getElementById('resultsWrap');
    if (resultsWrap) resultsWrap.style.display = 'block';
    if (listEl) listEl.innerHTML = '';
    if (emptyEl) {
        emptyEl.textContent = message;
        emptyEl.style.display = 'block';
    }
}

function renderResults(results, selectedIds) {
    const listEl = document.getElementById('resultsList');
    const emptyEl = document.getElementById('resultsEmpty');

    if (!listEl || !emptyEl) return;

    if (!results.length) {
        listEl.innerHTML = '';
        emptyEl.textContent =
            'No results match your filters. Try lowering rating or increasing delivery time.';
        emptyEl.style.display = 'block';
        return;
    }

    emptyEl.style.display = 'none';
    const platformIconById = getPlatformIconById(getCountry());
    listEl.innerHTML = results
        .map((r) => {
            const checked = selectedIds.has(r.id) ? 'checked' : '';
            const deliveryText = `${r.deliveryDays} day${r.deliveryDays === 1 ? '' : 's'}`;
            const platformIcon = platformIconById.get(r.platformId) || 'fa-solid fa-store';
            const thumb = r.image
                ? `<img class="result-thumb" src="${r.image}" alt="${r.title}" loading="lazy" />`
                : `<div class="result-thumb result-thumb--placeholder"><i class="fa-solid fa-box"></i></div>`;

            const buyUrl = r.url ? String(r.url) : '';
            const linkAttrs = buyUrl
                ? `href="${buyUrl}" target="_blank" rel="noopener noreferrer"`
                : '';

            return `
            <div class="result-card" data-id="${r.id}">
                <label class="result-check">
                    <input type="checkbox" ${checked} />
                </label>

                <a class="result-link" ${linkAttrs} aria-label="Open on ${r.platformName}">
                    <div class="result-media">
                        ${thumb}
                    </div>

                    <div class="result-main">
                        <div class="result-top">
                            <span class="platform-badge">
                                <i class="${platformIcon}"></i>
                                <span>${r.platformName}</span>
                            </span>
                            <span class="result-price">${rupees(r.price)}</span>
                        </div>

                        <div class="result-title">${r.title}</div>

                        <div class="result-meta">
                            <span class="meta-item"><i class="fa-solid fa-star"></i> ${r.rating}</span>
                            <span class="meta-item"><i class="fa-solid fa-comment"></i> ${r.reviews.toLocaleString('en-IN')}</span>
                            <span class="meta-item"><i class="fa-solid fa-truck"></i> ${deliveryText}</span>
                        </div>
                    </div>
                </a>
            </div>
            `;
        })
        .join('');

    listEl.querySelectorAll('.result-card').forEach((card) => {
        const id = card.getAttribute('data-id');
        const checkbox = card.querySelector('input[type="checkbox"]');
        if (!id || !checkbox) return;

        checkbox.addEventListener('change', () => {
            if (checkbox.checked) selectedIds.add(id);
            else selectedIds.delete(id);
            updateSelectedBar(selectedIds);
        });
    });
}

function updateSelectedBar(selectedIds) {
    const countEl = document.getElementById('selectedCount');
    const btn = document.getElementById('compareSelected');

    if (countEl) countEl.textContent = String(selectedIds.size);
    if (btn) btn.disabled = selectedIds.size === 0;
}

(function initDashboard() {
    // Require sign-in
    if (!getToken()) {
        window.location.href = 'index.html';
        return;
    }

    // User must explicitly choose platforms
    const selectedPlatformIds = new Set();

    const countrySelect = document.getElementById('country');
    const queryInput = document.getElementById('q');
    const pincodeInput = document.getElementById('pincode');
    const pincodeLabel = document.getElementById('pincodeLabel');
    const deliveryWithinSelect = document.getElementById('deliveryWithin');
    const minRatingSelect = document.getElementById('minRating');
    const searchBtn = document.getElementById('searchBtn');
    const sortSelect = document.getElementById('sortBy');
    const compareSelectedBtn = document.getElementById('compareSelected');
    const logoutBtn = document.getElementById('logoutBtn');

    let allResults = [];
    let results = [];
    const selectedIds = new Set();
    let hasSearched = false;

    function applyCountryUI(country) {
        if (countrySelect) countrySelect.value = country || '';

        // Clear selections when country changes
        selectedPlatformIds.clear();
        selectedIds.clear();
        updateSelectedBar(selectedIds);

        // PIN vs ZIP UI
        if (pincodeInput) {
            if (country === 'US') {
                pincodeInput.maxLength = 5;
                pincodeInput.setAttribute('placeholder', 'Enter 5-digit ZIP code');
                if (pincodeLabel) pincodeLabel.textContent = 'ZIP Code';
            } else {
                pincodeInput.maxLength = 6;
                pincodeInput.setAttribute('placeholder', 'Enter 6-digit pincode');
                if (pincodeLabel) pincodeLabel.textContent = 'Pincode';
            }
            pincodeInput.value = '';
        }

        renderSources(country, selectedPlatformIds, togglePlatform);
        setResultsMessage(country ? 'Select at least one platform to see results.' : 'Select your country to continue.');
    }

    function getVisibleResults() {
        if (selectedPlatformIds.size === 0) return [];
        return (allResults || []).filter((r) => selectedPlatformIds.has(r.platformId));
    }

    function togglePlatform(id) {
        const country = getCountry();
        if (!country) {
            setResultsMessage('Select your country to continue.');
            return;
        }
        if (selectedPlatformIds.has(id)) selectedPlatformIds.delete(id);
        else selectedPlatformIds.add(id);

        renderSources(country, selectedPlatformIds, togglePlatform);

        // Clear item selections since visible set changed
        selectedIds.clear();
        updateSelectedBar(selectedIds);

        if (selectedPlatformIds.size === 0) {
            setResultsMessage('Select at least one platform to see results.');
            return;
        }

        // If a search already happened, refresh so the backend searches only selected platforms
        if (hasSearched) {
            runSearch({ enterResultsOnly: false });
            return;
        }

        results = getVisibleResults();
        renderResults(results, selectedIds);
    }

    // Ask for country (required)
    applyCountryUI(getCountry());
    if (countrySelect) {
        countrySelect.addEventListener('change', () => {
            const next = String(countrySelect.value || '');
            localStorage.setItem('buywiseCountry', next);
            applyCountryUI(next);
        });
    }

    function applySort() {
        // Sorting is performed server-side; this keeps the UI rendering consistent.
        renderResults(results, selectedIds);
    }

    function canAutoRefresh() {
        const resultsWrap = document.getElementById('resultsWrap');
        return !!(resultsWrap && resultsWrap.style.display !== 'none');
    }

    async function runSearch(opts = { enterResultsOnly: true }) {
        const country = getCountry();
        if (!country) {
            setResultsMessage('Select your country to continue.');
            return;
        }
        const q = queryInput?.value?.trim();
        if (!q) return alert('Please enter a product name to search.');

        const pincode = (pincodeInput?.value || '').trim();
        if (country === 'IN') {
            if (!/^[0-9]{6}$/.test(pincode)) {
                return alert('Please enter a valid 6-digit pincode for delivery.');
            }
        } else if (country === 'US') {
            if (!/^[0-9]{5}$/.test(pincode)) {
                return alert('Please enter a valid 5-digit ZIP code.');
            }
        }

        const deliveryWithin = Number(deliveryWithinSelect?.value || 3);
        const minRating = Number(minRatingSelect?.value || 0);
        const sort = String(sortSelect?.value || 'priceAsc');

        // reset selection on new search
        selectedIds.clear();
        updateSelectedBar(selectedIds);

        if (selectedPlatformIds.size === 0) {
            setResultsMessage('Select at least one platform to search.');
            return;
        }

        setResultsMessage('Searching…');

        try {
            allResults = await apiSearch({
                query: q,
                pincode,
                deliverWithin: deliveryWithin,
                minRating,
                sort,
                platforms: Array.from(selectedPlatformIds),
                country,
            });
        } catch (e) {
            setResultsMessage(e?.message || 'Search failed');
            return;
        }

        results = getVisibleResults();
        applySort();

        hasSearched = true;

        // After explicit searching, show only the search bar + product list
        if (opts && opts.enterResultsOnly) {
            document.body.classList.add('dashboard--results-only');
        }
    }

    if (searchBtn) searchBtn.addEventListener('click', () => runSearch({ enterResultsOnly: true }));
    if (queryInput) {
        const exitResultsOnly = () => {
            document.body.classList.remove('dashboard--results-only');
        };

        queryInput.addEventListener('focus', exitResultsOnly);
        queryInput.addEventListener('click', exitResultsOnly);

        queryInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') runSearch({ enterResultsOnly: true });
        });
    }
    if (pincodeInput) {
        pincodeInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') runSearch({ enterResultsOnly: true });
        });
    }
    if (deliveryWithinSelect) deliveryWithinSelect.addEventListener('change', () => {
        if (canAutoRefresh()) runSearch({ enterResultsOnly: false });
    });
    if (minRatingSelect) minRatingSelect.addEventListener('change', () => {
        if (canAutoRefresh()) runSearch({ enterResultsOnly: false });
    });
    if (sortSelect) sortSelect.addEventListener('change', () => {
        if (canAutoRefresh()) runSearch({ enterResultsOnly: false });
    });

    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('buywiseToken');
            localStorage.removeItem('buywiseUser');
            window.location.href = 'index.html';
        });
    }

    if (compareSelectedBtn) {
        compareSelectedBtn.addEventListener('click', () => {
            const selected = results.filter((r) => selectedIds.has(r.id));
            if (!selected.length) return;

            const lines = selected
                .map(
                    (r) =>
                        `${r.platformName}: ${rupees(r.price)} | ⭐ ${r.rating} | ${r.reviews.toLocaleString('en-IN')} reviews | ${r.deliveryDays}d`
                )
                .join('\n');

            alert('Selected items for comparison:\n\n' + lines);
        });
    }

    updateSelectedBar(selectedIds);
})();
