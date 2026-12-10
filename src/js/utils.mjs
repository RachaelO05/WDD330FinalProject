export function qs(selector, parent = document) {
    return parent.querySelector(selector);
}

export async function loadHeaderFooter() {
    const basePath = import.meta.env.BASE_URL;

    const headerHTML = await loadTemplate(
        `${basePath}partials/header.html`
    );

    const footerHTML = await loadTemplate(
        `${basePath}partials/footer.html`
    );

    const header = qs("#main-header");
    const footer = qs("#main-footer");

    if (header) {
        renderWithTemplate(headerHTML, header);

        const logoImg = header.querySelector(".logo img");

        if (logoImg) {
            logoImg.src = `${basePath}images/pokebinder-logo.webp`;
        }

        const navigationLinks = header.querySelectorAll("nav a[data-page]");

        for (const navigationLink of navigationLinks) {
            const pagePath = navigationLink.dataset.page;

            navigationLink.href = `${basePath}${pagePath}`;
        }
    }
    
    if (footer) {
        renderWithTemplate(footerHTML, footer);
    }
}

export function renderWithTemplate(templateHTML, targetElement) {
    targetElement.innerHTML = templateHTML;
}

export async function loadTemplate(path) {
    const response = await fetch(path);

    if (!response.ok) {
        throw new Error(`Could not load template from ${path}`);
    }
    return await response.text();
}