import { getTradingCards } from "./api.mjs";
import { setupSearch, filterStartsWith } from "./search.mjs";
import { saveWishlist, getWishlist } from "./storage.mjs";

export default class TradingCards {
    async init() {
        this.status = document.querySelector("#trading-card-status");
        this.cardContainer = document.querySelector("#trading-card-grid");
        this.loadMoreButton = document.querySelector("#load-more-cards");

        this.cardsPerPage = 20;
        this.cardsShown = 0;

        this.status.textContent = "Loading trading cards...";
        this.loadMoreButton.hidden = true;

        try {
            this.tradingCards = await getTradingCards();
            this.searchResults = this.tradingCards;

            this.loadMoreCards();

            this.loadMoreButton.addEventListener("click", () => {
                this.loadMoreCards();
            });

            this.cardContainer.addEventListener("click", event => {

                const clickedButton = event.target;

                if (clickedButton.classList.contains("wishlist-button")) {
                    this.toggleWishList(clickedButton);
                }
            });

            const searchForm = document.querySelector("#search-form");

            if (searchForm) {
                setupSearch(searchForm, searchTerm => {
                    this.applySearch(searchTerm);
                });
            }
        }
        catch (error) {
            console.error("Error loading trading cards:", error);

            this.status.textContent =
                "Unable to load trading cards.";
        }
    }

    applySearch(searchTerm) {
        const getSearchValues = card => {
            return [card.name, card.localId];
        };

        this.searchResults = filterStartsWith(this.tradingCards, searchTerm, getSearchValues);

        this.cardsShown = 0;

        this.cardContainer.innerHTML = "";

        if (this.searchResults.length === 0) {
            this.status.textContent = "No trading cards found";
            this.loadMoreButton.hidden = true;
            return;
        }

        this.loadMoreCards();
    }

    loadMoreCards() {
        const cardsToDisplay = this.searchResults.slice(this.cardsShown, this.cardsShown + this.cardsPerPage);

        const cardsHTML = cardsToDisplay.map(card => {
            return this.tradingCardTemplate(card);
        }).join("");

        this.cardContainer.innerHTML += cardsHTML;

        this.cardsShown += cardsToDisplay.length;

        this.status.textContent =
            `Showing ${this.cardsShown} of ${this.searchResults.length} trading cards.`;

        if (this.cardsShown >= this.searchResults.length) {
            this.loadMoreButton.hidden = true;
        } else {
            this.loadMoreButton.hidden = false;
        }
    }

    toggleWishList(button) {
        const cardId = button.dataset.cardId;

        const wishlist = getWishlist();

        const selectedCard = this.tradingCards.find(card => {
            return card.id === cardId;
        });

        if (!selectedCard) {
            return;
        }

        const alreadySaved = wishlist.some(card => {
            return card.id === cardId
        });

        if (alreadySaved) {
            const updatedWishList = wishlist.filter(card => {
                return card.id !== cardId;
            });

            saveWishlist(updatedWishList);

            button.textContent = "♡";
            button.classList.remove("saved");
            button.setAttribute("aria-label",
                `Add ${selectedCard.name} to wishlist`);
            button.setAttribute("aria-pressed", "false");
        }
        else {
            wishlist.push(selectedCard);

            saveWishlist(wishlist);

            button.textContent = "♥";
            button.classList.add("saved");
            button.setAttribute("aria-label",
                `Remove ${selectedCard.name} from wishlist`);
            button.setAttribute("aria-pressed", "true");
        }
    }

    tradingCardTemplate(card) {
        let imageHTML;

        if (card.image) {
            const imageURL = `${card.image}/low.webp`;

            imageHTML = `<img src="${imageURL}" alt="${card.name} trading card" loading="lazy">`;
        }
        else {
            imageHTML = `<p>No card image available</p>`;
        }

        const wishlist = getWishlist();

        const isSaved = wishlist.some(savedcard => {
            return savedcard.id === card.id;
        });

        let heart = "♡";
        let savedClass = "";
        let buttonLabel = `Add ${card.name} to wishlist`;
        let isPressed = false;

        if (isSaved) {
            heart = "♥";
            savedClass = "saved";
            buttonLabel = `Remove ${card.name} from wishlist`;
            isPressed = true;
        }

        return `
    <article class="trading-card-item">

            <div class="wishlist-heart-row">
                <button
                    type="button"
                    class="wishlist-button ${savedClass}"
                    data-card-id="${card.id}"
                    aria-label="${buttonLabel}"
                    aria-pressed="${isPressed}">
                    ${heart}
                </button>
            </div>

            <div class="trading-card-image">
                ${imageHTML}
            </div>

            <h2>${card.name}</h2>
            <p>Card #${card.localId}</p>

        </article>`;
    }
}