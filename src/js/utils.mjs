// Find an element.
export function qs(selector, parent = document) {
    return parent.querySelector(selector);
}

export async function loadHeaderFooter() {
    const base = import.meta.env.BASE_URL;

    const [headerHTML, footerHTML] = await Promise.all([
        loadTemplate(`${base}partials/header.html`),
        loadTemplate(`${base}partials/footer.html`),
    ]);

    const header = qs("#main-header");
    const footer = qs("#main-footer");

    if (header) {
        renderWithTemplate(headerHTML, header);

        const logo = header.querySelector(".logo img");

        if (logo) {
            logo.src = `${base}images/pokebinder-logo.png`;
        }

        header.querySelectorAll("nav a[data-page]").forEach(link => {
            link.href = `${base}${link.dataset.page}`;
        });

        const searchForm = header.querySelector("#search-form");

        if (searchForm) {
            searchForm.addEventListener("submit", (event) => {
                event.preventDefault();

                const searchInput = searchForm.querySelector("#search-input");
                const searchTerm = searchInput.value.trim();

                if (!searchTerm) return;

                window.location.href =
                    `${base}information-pages/index.html?search=${encodeURIComponent(searchTerm)}`;
            });
        }
    }
    
    if (footer) {
        renderWithTemplate(footerHTML, footer);
    }
}

export function renderWithTemplate(
    template,
    parentElement,
    data,
    callback
) {
    parentElement.innerHTML = template;

    if (callback) {
        callback(data);
    }
}

export async function loadTemplate(path) {
    const response = await fetch(path);

    if (!response.ok) {
        throw new Error(`Could not load template from ${path}`);
    }
    return await response.text();
}