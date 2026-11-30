import { getPokemonPage } from "./api.mjs";
import { pokemonCardTemplate } from "./pokemon-card.mjs";

export default class Pokedex {
    constructor(listElement) {
        this.listElement = listElement;
        this.limit = 20;
        this.offset = 0;
        this.isLoading = false;

        this.loadMoreButton = document.querySelector("#load-more");
        this.statusElement = document.querySelector("#pokemon-status");
    }

    async init() {
        console.log("Load More button:", this.loadMoreButton);
        // Allow the user to load more Pokémon
        this.loadMoreButton.addEventListener("click", () => {
            console.log("Load More button clicked!");
            this.loadNextPage();
        });

        // Load the first 20 Pokémon
        await this.loadNextPage();
    }

    async loadNextPage() {
        if (this.isLoading) return;

        this.isLoading = true;
        this.loadMoreButton.disabled = true;
        this.statusElement.textContent = "Loading Pokémon...";

        try {
            // Retrieve Pokémon from the API
            const data = await getPokemonPage(this.limit, this.offset);

            // Convert the Pokémon into HTML cards
            const cards = data.pokemon
                .map(pokemonCardTemplate)
                .join("");

            // Add the cards to the page
            this.listElement.insertAdjacentHTML("beforeend", cards);

            // Move to the next group of Pokémon
            this.offset += data.pokemon.length;

            // Hide the button when there are no more results
            this.loadMoreButton.hidden = !data.next;

            this.statusElement.textContent = "";

        } catch (error) {
            console.error("Error loading Pokédex:", error);

            this.statusElement.textContent =
                "Unable to load Pokémon. Please try again.";

            this.loadMoreButton.hidden = false;

        } 
        this.isLoading = false;
        this.loadMoreButton.disabled = false;
    }
}
