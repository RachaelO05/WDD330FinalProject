import { getPokemonDetails, getPokemonSpecies, getAbilityDetails, getEvolutionChain, getTradingCards } from "./api.mjs";
import { setupCardDetails } from "./card-details.mjs";

export default class PokemonDetails {

    async init() {
        this.setupTabs();

        const urlParams = new URLSearchParams(window.location.search);

        const pokemonId = urlParams.get("pokemon");

        const status = document.querySelector("#pokemon-status");

        if (!pokemonId) {
            status.textContent = "No Pokémon selected.";
            return;
        }

        try {
            const pokemonDetails = await getPokemonDetails(pokemonId);

            this.renderBasicInfo(pokemonDetails);
            this.renderStats(pokemonDetails);
            await this.renderAbilities(pokemonDetails);

            const pokemonSpecies = await getPokemonSpecies(pokemonDetails.id);

            // Find an English Pokédex description
            const englishDescription = pokemonSpecies.flavor_text_entries.find(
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

            const evolutionData = await getEvolutionChain(pokemonSpecies.evolution_chain.url);

            const evolutionNames = this.getEvolutionNames(evolutionData.chain);

            await this.renderEvolutions(evolutionNames, pokemonDetails.id);
            
            await this.renderTradingCards(pokemonDetails);
            const cardContainer = document.querySelector("#trading-card-list");

            setupCardDetails(cardContainer);

            status.textContent = "";

        } catch (error) {
            console.error("Error loading Pokémon:", error);
            status.textContent = "Unable to load Pokémon information.";
        }
    }

    renderBasicInfo(pokemon) {
        // 1. National Pokédex number
        const pokemonNumber = String(pokemon.id).padStart(4, "0");

        document.querySelector("#pokemon-number").textContent =
            `#${pokemonNumber}`;

        // 2. Pokémon name
        const nameParts = pokemon.name.split("-");

        const capitalizedWords = nameParts.map(word => {
            const firstLetter = word.charAt(0).toUpperCase();
            const remainingLetters = word.slice(1);

            return firstLetter + remainingLetters;
        });

        const name = capitalizedWords.join(" ");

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
        const types = pokemon.types.map(type => {
            const typeName = type.type.name;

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

    renderStats(pokemon) {
        const statsContainer = document.querySelector("#pokemon-stats");

        const statsHTML = pokemon.stats.map(pStat => {
            const statName = pStat.stat.name;
            const statValue = pStat.base_stat;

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

    async renderAbilities(pokemon) {
        const abilitiesContainer = document.querySelector("#pokemon-abilities");
        
        for (const pAbility of pokemon.abilities) {
            const abilityName = pAbility.ability.name.split("-")
                .map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
            
            let abilityType;

            if (pAbility.is_hidden === true) {
                abilityType = "Hidden Ability";
            } else {
                abilityType = "Normal Ability";
            }

            const card = document.createElement("div");
            card.classList.add("ability-card");

            const heading = document.createElement("h4");
            heading.textContent = abilityName;

            const type = document.createElement("p");
            type.textContent = abilityType;

            const description = document.createElement("p");
            description.classList.add("ability-description");
            description.textContent = "Loading description...";

            card.append(heading, type, description);
            abilitiesContainer.appendChild(card);

            try {
                const abilityDetails = await getAbilityDetails(pAbility.ability.name);

                // Find an English description
                const englishDescription = abilityDetails.flavor_text_entries.find(
                    entry => entry.language.name === "en"
                );

                // Find a shorter effect description as a fallback
                const englishEffect = abilityDetails.effect_entries.find(
                    entry => entry.language.name === "en"
                );

                let abilityText;

                if (englishDescription && englishDescription.flavor_text != null) {
                    abilityText = englishDescription.flavor_text;
                } else if (englishEffect && englishEffect.short_effect != null) {
                    abilityText = englishEffect.short_effect;
                } else {
                    abilityText = "No description available.";
                }

                // Clean up special characters
                description.textContent =
                    abilityText.replace(/\s+/g, " ");

            } catch (error) {
                console.error("Error loading ability:", error);
                description.textContent = "Description unavailable.";
            }
        }
    }

    getEvolutionNames(chain) {
        const names = [];
        const stages = [chain];

        while (stages.length > 0) {
            const currentStage = stages.shift();

            names.push(currentStage.species.name);

            for (const nextStage of currentStage.evolves_to) {
                stages.push(nextStage);
            }
        }
        return names;
    }

    async renderEvolutions(evoNames, selectedPokemonId) {
        const evoContainer = document.querySelector("#pokemon-evolutions");

        evoContainer.innerHTML = "";

        if (evoNames.length === 1) {
            evoContainer.textContent = "This Pokémon has no other evolutions.";
            return;
        }

        for (const name of evoNames) {
            const pokemon = await getPokemonDetails(name);

            const image = pokemon.sprites.other?.["official-artwork"]?.front_default
                ?? pokemon.sprites.front_default;
            
            const isSelectedPokemon = pokemon.id === Number(selectedPokemonId);

            let selectedPokemonClass;

            if (isSelectedPokemon === true) {
                selectedPokemonClass = "current-pokemon";
            }
            else {
                selectedPokemonClass = "";
            }

            const pokemonURL = `${import.meta.env.BASE_URL}information-pages/index.html?pokemon=${pokemon.id}`;

            const card = `
            <a href="${pokemonURL}" class="evolution-card ${selectedPokemonClass}">
                <img src="${image}" alt="${pokemon.name}">
                <h4>${pokemon.name}</h4>
                <p>#${String(pokemon.id).padStart(4, "0")}</p>
            </a>
        `;
            
            evoContainer.innerHTML += card;
        }
    }

    async renderTradingCards(pokemon) {
        const cardContainer = document.querySelector("#trading-card-list");

        cardContainer.textContent = "Loading trading cards...";

        try {
            const tradingCards = await getTradingCards();

            const pokemonName = pokemon.name.toLowerCase().replaceAll("-", " ").replaceAll(".", "");

            const matchingCards = tradingCards.filter(card => {
                const cardName = card.name.toLowerCase()
                    .replaceAll("-", " ")
                    .replaceAll(".", "");

                return cardName === pokemonName ||
                    cardName.startsWith(pokemonName + " ");
            });

            if (matchingCards.length === 0) {
                cardContainer.textContent =
                    "No trading cards found for this Pokémon.";
                return;
            }

            const cardsHTML = matchingCards.map(card => {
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
                    imageHTML = "<p>No card image available</p>";
                }

                return `
                <article class="trading-card-item">
                    <div class="trading-card-image">
                        <button
                            type="button"
                            class="card-details-button"
                            data-card-id="${card.id}"
                            aria-label="View details for ${card.name}">

                            ${imageHTML}
                        </button>
                    </div>

                    <h2>${card.name}</h2>
                    <p>Card #${card.localId}</p>
                </article>
            `;
            }).join("");
            cardContainer.innerHTML = cardsHTML;
        }
        catch (error) {
            console.error("Error loading trading cards:", error);

            cardContainer.textContent =
                "Unable to load trading cards.";
        }
    }

    setupTabs() {
        const tabs = document.querySelectorAll(".info-tab");
        const infoPanels = document.querySelectorAll(".info-panel");

        tabs.forEach((tab) => {
            tab.addEventListener("click", () => {
                tabs.forEach((button) => {
                    button.classList.remove("active");
                    button.setAttribute("aria-expanded", "false");
                });

                infoPanels.forEach((infoPanel) => {
                    infoPanel.hidden = true;
                });

                tab.classList.add("active");
                tab.setAttribute("aria-expanded", "true");

                const selectedPanelId = tab.getAttribute("aria-controls");
                const selectedPanel = document.getElementById(selectedPanelId);

                selectedPanel.hidden = false;
            });
        });
    }
}