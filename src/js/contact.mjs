
export function setupContactPopup() {

    const emailButton = document.querySelector("#email-button");
    const dialog = document.querySelector("#contact-dialog");
    const closeButton = document.querySelector("#close-contact-dialog");
    const contactForm = document.querySelector("#contact-form");

    if (!emailButton || !dialog || !closeButton || !contactForm) {
        return;
    }

    // Open the popup
    emailButton.addEventListener("click", event => {
        event.preventDefault();
        dialog.showModal();
    });

    // Close the popup
    closeButton.addEventListener("click", () => {
        dialog.close();
    });

    contactForm.addEventListener("submit", event => {
        event.preventDefault();

        const name = document.querySelector("#contact-name").value;
        const email = document.querySelector("#contact-email").value;
        const message = document.querySelector("#contact-message").value;

        const subject = "PokeBinder Contact";

        const body = `Name: ${name}
Email: ${email}

Message:
${message}`;

        // Use the address already stored in the footer link
        const recipient = emailButton.getAttribute("href").split("?")[0];

        const emailURL =
            `${recipient}?subject=${encodeURIComponent(subject)}` +
            `&body=${encodeURIComponent(body)}`;

        window.location.href = emailURL;
        dialog.close();
    });
}
