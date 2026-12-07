import { getWishlist, saveWishlist } from "./storage.mjs";

export default class Wishlist {
    init() {
        this.wishlistContainer = document.querySelector("#wishlist-grid");
        this.status = document.querySelector("#wishlist-status");

        this.displayWishList();

        this.wishlistContainer.addEventListener("click", event => {
            const clickedButton = event.target;

            if (clickedButton.classList.contains("wishlist-button")) {
                const cardId = clickedButton.dataset.cardId;

                this.removeFromWishList(cardId);
            }
        });
    }

    displayWishList() {
        const savedCards = getWishlist();

        this.wishlistContainer.innerHTML = "";

        if (savedCards.length === 0) {
            this.status.textContent = "Your wishlist is empty. Visit Trading Cards to add some!";
            return;
        }

        const cardsHTML = savedCards.map(card => {
            return this.wishlistCardTemplate(card);
        }).join("");

        this.wishlistContainer.innerHTML = cardsHTML;
        this.status.textContent =
            `You have ${savedCards.length} cards in your wishlist.`;
    }

    wishlistCardTemplate(card) {
        let imageHTML;

        if (card.image) {
            const imageURL = `${card.image}/low.webp`;

            imageHTML = `
                <img src="${imageURL}"
                    alt="${card.name} trading card"
                    loading="lazy">
            `;
        }
        else {
            imageHTML = `<p>No card image available</p>`;
        }

        return `
            <article class="trading-card-item">

                <div class="wishlist-heart-row">
                    <button
                        type="button"
                        class="wishlist-button saved"
                        data-card-id="${card.id}"
                        aria-label="Remove ${card.name} from wishlist">
                        ♥
                    </button>
                </div>

                <div class="trading-card-image">
                    ${imageHTML}
                </div>

                <h2>${card.name}</h2>
                <p>Card #${card.localId}</p>

            </article>
        `;
    }

    removeFromWishList(cardId) {
        const savedCards = getWishlist();

        const updatedWishList = savedCards.filter(card => {
            return cardId.id !== cardId;
        });

        saveWishlist(updatedWishList);

        this.displayWishList();
    }
}