import { getPokemonDetails, getPokemonSpecies } from "./api.mjs";

export default class PokemonDetails {

    async init() {
        this.setupTabs();

        const params = new URLSearchParams(window.location.search);

        const pokemonId = params.get("pokemon");

        const status = document.querySelector("#pokemon-status");

        if (!pokemonId) {
            status.textContent = "No Pokémon selected.";
            return;
        }

        try {
            const pokemon = await getPokemonDetails(pokemonId);

            this.renderBasicInfo(pokemon);
            this.renderStats(pokemon);

            const species = await getPokemonSpecies(pokemon.id);

            // Find an English Pokédex description
            const englishDescription = species.flavor_text_entries.find(
                entry => entry.language.name === "en"
            );

            if (englishDescription) {
                const description = englishDescription.flavor_text
                    .replace(/[\n\f\r]/g, " ");

                document.querySelector("#pokemon-description").textContent =
                    description;
            } else {
                document.querySelector("#pokemon-description").textContent =
                    "No Pokédex description available.";
            }

            status.textContent = "";

        } catch (error) {
            console.error("Error loading Pokémon:", error);
            status.textContent = "Unable to load Pokémon information.";
        }
    }

    renderBasicInfo(pokemon) {
        // 1. National Pokédex number
        document.querySelector("#pokemon-number").textContent =
            `#${String(pokemon.id).padStart(4, "0")}`;

        // 2. Pokémon name
        const name = pokemon.name
            .split("-")
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");

        document.querySelector("#pokemon-name").textContent = name;

        // 3. Official Pokémon artwork
        const image = document.querySelector("#pokemon-image");

        const artwork =
            pokemon.sprites.other?.["official-artwork"]?.front_default
            ?? pokemon.sprites.front_default;

        if (artwork) {
            image.src = artwork;
            image.alt = `${name} artwork`;
            image.hidden = false;
        }

        // 4. Pokémon types
        const types = pokemon.types.map(item => {
            const typeName = item.type.name;

            return `
                <span class="pokemon-type pokemon-type--${typeName}">
                    ${typeName}
                </span>
            `;
        }).join("");

        document.querySelector("#pokemon-types").innerHTML = types;

        // 5. Height
        document.querySelector("#pokemon-height").textContent =
            `${pokemon.height / 10} m`;

        // 6. Weight
        document.querySelector("#pokemon-weight").textContent =
            `${pokemon.weight / 10} kg`;
    }

    setupTabs() {
        const tabs = document.querySelectorAll(".info-tab");
        const panels = document.querySelectorAll(".info-panel");

        tabs.forEach((tab) => {
            tab.addEventListener("click", () => {
                tabs.forEach((button) => {
                    button.classList.remove("active");
                    button.setAttribute("aria-expanded", "false");
                });

                panels.forEach((panel) => {
                    panel.hidden = true;
                });

                tab.classList.add("active");
                tab.setAttribute("aria-expanded", "true");

                const panelId = tab.getAttribute("aria-controls");
                const selectedPanel = document.getElementById(panelId);

                selectedPanel.hidden = false;
            });
        });
    }

    renderStats(pokemon) {
        const statsContainer = document.querySelector("#pokemon-stats");

        const statsHTML = pokemon.stats.map(item => {
            const statName = item.stat.name;
            const statValue = item.base_stat;

            // Format the stat names
            const statLabels = {
                hp: "HP",
                attack: "Attack",
                defense: "Defense",
                "special-attack": "Sp. Attack",
                "special-defense": "Sp. Defense",
                speed: "Speed"
            };

            const displayName = statLabels[statName];

            const barWidth = Math.min((statValue / 225) * 100, 100);

            return `
            <div class="stat-row">
                <span class="stat-name">${displayName}</span>
                <span class="stat-value">${statValue}</span>

                <div class="stat-bar">
                    <div class="stat-fill stat-fill--${statName}"
                        style="width: ${barWidth}%">
                    </div>
                </div>
            </div>
        `;

        }).join("");

        statsContainer.innerHTML = statsHTML;
    }

    renderAbilities(pokemon) {
        const abilitiesContainer = document.querySelector("#pokemon-abilities");


    }

}