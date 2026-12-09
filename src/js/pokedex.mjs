import { getPokemonDetails, getPokemonCatalog, getPokemonNamesByType } from "./api.mjs";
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
        this.sortSelect = document.querySelector("#sort-options");

        this.typeSelect = document.querySelector("#type-filter");
        this.typePokemonNames = [];
        this.typeCache = {};
    }

    async init() {
        const searchForm = document.querySelector("#search-form");

        if (searchForm) {
            setupSearch(searchForm, searchTerm => {
                this.applySearch(searchTerm);
            });
        }

        this.loadMoreButton.addEventListener("click", () => {
            this.loadNextPage();
        });

        this.sortSelect.addEventListener("change", () => {
            const searchInput = document.querySelector("#search-input");

            this.applySearch(searchInput.value);
        });

        // Filter Pokémon by type
        this.typeSelect.addEventListener("change", async () => {

            const selectedType = this.typeSelect.value;

            this.typeSelect.disabled = true;
            this.statusElement.textContent = "Filtering Pokémon...";

            try {

                if (selectedType === "all") {
                    this.typePokemonNames = [];
                }

                else if (this.typeCache[selectedType]) {
                    this.typePokemonNames = this.typeCache[selectedType];
                }

                // Get the selected type from PokéAPI
                else {
                    this.typePokemonNames =
                        await getPokemonNamesByType(selectedType);

                    this.typeCache[selectedType] = this.typePokemonNames;
                }

                this.typeSelect.disabled = false;

                const searchInput = document.querySelector("#search-input");

                this.applySearch(searchInput.value);

            } catch (error) {

                console.error("Error filtering Pokémon:", error);

                this.typeSelect.value = "all";
                this.typePokemonNames = [];
                this.typeSelect.disabled = false;

                const searchInput = document.querySelector("#search-input");

                this.applySearch(searchInput.value);

                this.statusElement.textContent =
                    "Could not load the selected type. Showing all Pokémon.";
            }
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
        ).slice();


        // Apply the selected Pokémon type filter
        const selectedType = this.typeSelect.value;

        if (selectedType !== "all") {

            this.searchResults = this.searchResults.filter(pokemon => {
                return this.typePokemonNames.includes(pokemon.name);
            });

        }

        const selectedSort = this.sortSelect.value;

        // Sort by Pokédex number ascending
        if (selectedSort === "number-asc") {

            this.searchResults.sort((firstPokemon, secondPokemon) => {
                return firstPokemon.id - secondPokemon.id;
            });

        }
        // Sort by Pokédex number descending
        else if (selectedSort === "number-desc") {

            this.searchResults.sort((firstPokemon, secondPokemon) => {
                return secondPokemon.id - firstPokemon.id;
            });

        }
        // Sort alphabetically A-Z
        else if (selectedSort === "name-asc") {

            this.searchResults.sort((firstPokemon, secondPokemon) => {
                return firstPokemon.name.localeCompare(secondPokemon.name);
            });

        }
        // Sort alphabetically Z-A
        else if (selectedSort === "name-desc") {

            this.searchResults.sort((firstPokemon, secondPokemon) => {
                return secondPokemon.name.localeCompare(firstPokemon.name);
            });

        }


        if (this.searchResults.length === 0) {
            this.statusElement.textContent = "No Pokémon found.";
            return;
        }

        // Display the first 20 matching Pokémon
        this.loadNextPage();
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
