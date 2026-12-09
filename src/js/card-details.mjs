
import { getTradingCardDetails } from "./api.mjs";

export function setupCardDetails(cardContainer) {

    const dialog = document.querySelector("#card-details-dialog");
    const closeButton = document.querySelector("#close-card-details");

    if (!cardContainer || !dialog || !closeButton) {
        return;
    }

    cardContainer.addEventListener("click", event => {

        const detailsButton = event.target.closest(".card-details-button");

        if (detailsButton) {
            const cardId = detailsButton.dataset.cardId;

            showCardDetails(cardId);
        }
    });

    closeButton.addEventListener("click", () => {
        dialog.close();
    });
}

function getCardPrice(card) {

    if (!card.pricing) {
        return {
            price: "Price unavailable",
            source: ""
        };
    }

    const tcgplayer = card.pricing.tcgplayer;

    if (tcgplayer) {

        const variants = [
            "holofoil",
            "holo",
            "normal",
            "reverse-holofoil",
            "reverse",
            "1st-edition-holofoil",
            "1st-edition",
            "unlimited-holofoil",
            "unlimited"
        ];

        for (const variantName of variants) {

            const variant = tcgplayer[variantName];

            if (variant && typeof variant.marketPrice === "number") {
                return {
                    price: `$${variant.marketPrice.toFixed(2)}`,
                    source: `TCGplayer market price (USD, ${variantName})`
                };
            }
        }
    }

    const cardmarket = card.pricing.cardmarket;

    if (cardmarket) {

        if (typeof cardmarket["trend-holo"] === "number") {
            return {
                price: `€${cardmarket["trend-holo"].toFixed(2)}`,
                source: "Cardmarket holo trend price (EUR)"
            };
        }

        if (typeof cardmarket.trend === "number") {
            return {
                price: `€${cardmarket.trend.toFixed(2)}`,
                source: "Cardmarket trend price (EUR)"
            };
        }
    }

    return {
        price: "Price unavailable",
        source: ""
    };
}

async function showCardDetails(cardId) {

    const dialog = document.querySelector("#card-details-dialog");

    const title = document.querySelector("#card-details-title");
    const cardImage = document.querySelector("#card-details-image");
    const set = document.querySelector("#card-details-set");
    const number = document.querySelector("#card-details-number");
    const rarity = document.querySelector("#card-details-rarity");
    const price = document.querySelector("#card-details-price");
    const priceSource = document.querySelector("#card-details-price-source");

    title.textContent = "Loading card details...";
    cardImage.hidden = true;
    cardImage.removeAttribute("src");
    set.textContent = "";
    number.textContent = "";
    rarity.textContent = "";
    price.textContent = "";
    priceSource.textContent = "";

    dialog.showModal();

    try {
        const card = await getTradingCardDetails(cardId);

        title.textContent = card.name;
        number.textContent = card.localId;
        rarity.textContent = card.rarity || "Unknown";

        if (card.set) {
            set.textContent = card.set.name;
        } else {
            set.textContent = "Unknown";
        }

        if (card.image) {
            cardImage.src = `${card.image}/high.webp`;
            cardImage.alt = `${card.name} trading card`;
            cardImage.hidden = false;
        }

        const cardPrice = getCardPrice(card);

        price.textContent = cardPrice.price;
        priceSource.textContent = cardPrice.source;

    } catch (error) {
        console.error("Error loading card details:", error);

        title.textContent = "Unable to load card details.";
    }
}
