import { getPokemonDetails, getPokemonCatalog } from "./api.mjs";
import { pokemonCardTemplate } from "./pokemon-card.mjs";
import { setupSearch, filterStartsWith } from "./search.mjs";

export default class Pokedex {
    constructor(pokemonListElement) {
        this.listElement = pokemonListElement;
        this.pokemonPerPage = 20;
        this.offset = 0;
        this.isLoading = false;

        this.catalog = [];
        this.searchResults = [];
        this.searchVersion = 0;

        this.loadMoreButton = document.querySelector("#load-more");
        this.statusElement = document.querySelector("#pokemon-status");
    }

    async init() {
        const searchForm = document.querySelector("#search-form");

        if (searchForm) {
            setupSearch(searchForm, searchTerm => {
                this.applySearch(searchTerm);
            });
        }

        // Allow the user to load more Pokémon
        this.loadMoreButton.addEventListener("click", () => {
            this.loadNextPage();
        });

        this.statusElement.textContent = "Loading Pokédex...";
        this.loadMoreButton.hidden = true;

        try {
            // Retrieve the complete list of names and numbers
            this.catalog = await getPokemonCatalog();

            let searchTerm = "";

            if (searchForm) {
                const searchInput = searchForm.querySelector("#search-input");
                searchTerm = searchInput.value;
            }

            this.applySearch(searchTerm);

        } catch (error) {
            console.error("Error loading Pokédex:", error);
            this.statusElement.textContent =
                "Unable to load the Pokédex.";
        }
    }

    applySearch(searchTerm) {
        this.searchVersion++;

        this.offset = 0;
        this.isLoading = false;
        
        this.loadMoreButton.disabled = false;
        this.loadMoreButton.hidden = true;

        this.listElement.innerHTML = "";

        if (this.catalog.length === 0) {
            return;
        }

        const getSearchValues = pokemon => {
            return [pokemon.name, pokemon.id];
        }

        // Find matching Pokémon by name or number
        this.searchResults = filterStartsWith(
            this.catalog,
            searchTerm,
            getSearchValues
        );

        if (this.searchResults.length === 0) {
            this.statusElement.textContent = "No Pokémon found.";
            return;
        }

        // Display the first 20 matching Pokémon
        this.loadNextPage();

        // Apply the selected sorting option
        // const sortValue = this.sortOptions?.value;

        // if (sortValue === "A-Z") {
        //     this.searchResults.sort((a, b) =>
        //         a.name.localeCompare(b.name)
        //     );
        // } else if (sortValue === "Z-A") {
        //     this.searchResults.sort((a, b) =>
        //         b.name.localeCompare(a.name)
        //     );
        // }

        // Check whether anything matched
    }

    async loadNextPage() {
        if (this.isLoading) {
            return;
        }
        
        if (this.offset >= this.searchResults.length) {
            return;
        }

        const currentSearchVersion = this.searchVersion;

        this.isLoading = true;
        this.loadMoreButton.disabled = true;
        this.statusElement.textContent = "Loading Pokémon...";

        const nextPokemon = this.searchResults.slice(
            this.offset,
            this.offset + this.pokemonPerPage
        );

        try {
            const pokemonRequests = nextPokemon.map(pokemon => {
                return getPokemonDetails(pokemon.name);
            });

            const pokemonDetails = await Promise.all(pokemonRequests);

            if (currentSearchVersion !== this.searchVersion) {
                return;
            }

            const pokemonCards = pokemonDetails.map(pokemonCardTemplate).join("");

            this.listElement.innerHTML += pokemonCards;

            // Update how many Pokémon we've displayed
            this.offset += pokemonDetails.length;

            // Hide Load More if there are no more results
            if (this.offset >= this.searchResults.length) {
                this.loadMoreButton.hidden = true;
            } else {
                this.loadMoreButton.hidden = false;
            }

            this.statusElement.textContent = "";

        } catch (error) {
            if (currentSearchVersion !== this.searchVersion) {
                return;
            }

            console.error("Error loading Pokémon:", error);

            this.statusElement.textContent =
                "Unable to load Pokémon. Please try again.";

            this.loadMoreButton.hidden = false;

        } 
        this.isLoading = false;
        this.loadMoreButton.disabled = false;
    }
}
