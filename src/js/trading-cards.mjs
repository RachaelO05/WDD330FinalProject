import { getTradingCards, getTradingCardRarityRanks, getTradingCardRarities, getTradingCardIdsByRarity} from "./api.mjs";
import { setupSearch, filterStartsWith } from "./search.mjs";
import { saveWishlist, getWishlist } from "./storage.mjs";
import { setupCardDetails} from "./card-details.mjs";

export default class TradingCards {
    async init() {
        this.status = document.querySelector("#trading-card-status");
        this.cardContainer = document.querySelector("#trading-card-grid");
        this.loadMoreButton = document.querySelector("#load-more-cards");
        this.sortSelect = document.querySelector("#card-sort");
        this.raritySelect = document.querySelector("#card-filter");

        this.rarityCardIds = null;
        this.rarityCache = {};

        this.cardsPerPage = 20;
        this.cardsShown = 0;
        this.rarityRanks = null;

        this.status.textContent = "Loading trading cards...";
        this.loadMoreButton.hidden = true;

        try {
            this.tradingCards = await getTradingCards();
            this.searchResults = this.tradingCards.slice();

            this.sortCards();

            this.loadMoreCards();

            this.loadMoreButton.addEventListener("click", () => {
                this.loadMoreCards();
            });


            this.sortSelect.addEventListener("change", async () => {

                const selectedSort = this.sortSelect.value;

                if (selectedSort === "rarity-asc" ||
                    selectedSort === "rarity-desc") {

                    if (this.rarityRanks === null) {

                        this.status.textContent = "Loading card rarities...";
                        this.sortSelect.disabled = true;

                        try {
                            this.rarityRanks =
                                await getTradingCardRarityRanks();

                        } catch (error) {

                            console.error("Error loading rarities:", error);

                            this.status.textContent =
                                "Unable to load rarity sorting.";

                            this.sortSelect.value = "name-asc";
                            this.sortSelect.disabled = false;
                            return;
                        }

                        this.sortSelect.disabled = false;
                    }
                }

                // Apply sorting to the current search results
                const searchInput = document.querySelector("#search-input");

                this.applySearch(searchInput.value);
            });


            this.cardContainer.addEventListener("click", event => {

                const clickedButton = event.target;

                if (clickedButton.classList.contains("wishlist-button")) {
                    this.toggleWishList(clickedButton);
                }
            });

            setupCardDetails(this.cardContainer);

            const searchForm = document.querySelector("#search-form");

            if (searchForm) {
                setupSearch(searchForm, searchTerm => {
                    this.applySearch(searchTerm);
                });
            }

            this.raritySelect.addEventListener("change", async () => {

                const selectedRarity = this.raritySelect.value;

                this.raritySelect.disabled = true;
                this.status.textContent = "Filtering trading cards...";

                try {

                    // Show every eligible card
                    if (selectedRarity === "all") {
                        this.rarityCardIds = null;
                    }

                    // Reuse previously retrieved rarity results
                    else if (this.rarityCache[selectedRarity]) {
                        this.rarityCardIds =
                            this.rarityCache[selectedRarity];
                    }

                    // Retrieve cards matching the selected rarity
                    else {
                        const cardIds =
                            await getTradingCardIdsByRarity(selectedRarity);

                        this.rarityCardIds = new Set(cardIds);

                        this.rarityCache[selectedRarity] =
                            this.rarityCardIds;
                    }

                    const searchInput = document.querySelector("#search-input");

                    this.applySearch(searchInput.value);

                } catch (error) {

                    console.error("Error filtering trading cards:", error);

                    this.raritySelect.value = "all";
                    this.rarityCardIds = null;

                    const searchInput = document.querySelector("#search-input");

                    this.applySearch(searchInput.value);

                    this.status.textContent =
                        "Could not load that rarity. Showing all rarities.";
                }

                this.raritySelect.disabled = false;
            });

            this.loadRarityOptions();
        }
        catch (error) {
            console.error("Error loading trading cards:", error);

            this.status.textContent =
                "Unable to load trading cards.";
        }
    }


    async loadRarityOptions() {

        try {
            const rarities = await getTradingCardRarities();

            // Display the rarity names alphabetically
            rarities.sort((firstRarity, secondRarity) => {
                return firstRarity.localeCompare(secondRarity);
            });

            for (const rarity of rarities) {

                // Exclude ordinary Common and Uncommon options
                if (rarity === "Common" || rarity === "Uncommon") {
                    continue;
                }

                const option = document.createElement("option");

                option.value = rarity;
                option.textContent = rarity;

                this.raritySelect.appendChild(option);
            }

            this.raritySelect.disabled = false;

        } catch (error) {
            console.error("Error loading rarity options:", error);

            this.raritySelect.disabled = true;
        }
    }


    applySearch(searchTerm) {
        const getSearchValues = card => {
            return [card.name, card.localId];
        };

        this.searchResults = filterStartsWith(this.tradingCards, searchTerm, getSearchValues).slice();


        // Filter by the selected rarity
        if (this.rarityCardIds !== null) {

            this.searchResults = this.searchResults.filter(card => {
                return this.rarityCardIds.has(card.id);
            });

        }

        this.sortCards();
        this.cardsShown = 0;

        this.cardContainer.innerHTML = "";

        if (this.searchResults.length === 0) {
            this.status.textContent = "No trading cards found";
            this.loadMoreButton.hidden = true;
            return;
        }

        this.loadMoreCards();
    }

    sortCards() {

        const selectedSort = this.sortSelect.value;

        // Sort alphabetically A-Z
        if (selectedSort === "name-asc") {

            this.searchResults.sort((firstCard, secondCard) => {
                return firstCard.name.localeCompare(secondCard.name);
            });

        }

        // Sort alphabetically Z-A
        else if (selectedSort === "name-desc") {

            this.searchResults.sort((firstCard, secondCard) => {
                return secondCard.name.localeCompare(firstCard.name);
            });

        }

        // Sort by rarity
        else if (selectedSort === "rarity-asc" ||
            selectedSort === "rarity-desc") {

            if (this.rarityRanks === null) {
                return;
            }

            this.searchResults.sort((firstCard, secondCard) => {

                const firstRank = this.rarityRanks[firstCard.id];
                const secondRank = this.rarityRanks[secondCard.id];

                // Cards with unknown rankings go last
                if (firstRank === undefined &&
                    secondRank === undefined) {
                    return firstCard.name.localeCompare(secondCard.name);
                }

                if (firstRank === undefined) {
                    return 1;
                }

                if (secondRank === undefined) {
                    return -1;
                }

                // Least rare to rarest
                if (selectedSort === "rarity-asc") {
                    return firstRank - secondRank;
                }

                // Rarest to least rare
                else {
                    return secondRank - firstRank;
                }
            });
        }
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
                <button type="button"
                    class="card-details-button"
                    data-card-id="${card.id}"
                    aria-label="View details for ${card.name}">
                    ${imageHTML}
                </button>
            </div>

            <h2>${card.name}</h2>
            <p>Card #${card.localId}</p>

        </article>`;
    }
}