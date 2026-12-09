const POKEAPI_URL = import.meta.env.VITE_POKEAPI_URL;
const TCGDEX_URL = import.meta.env.VITE_TCGDEX_URL;

// Reusable function to fetch data from PokéAPI
async function fetchPokemonData(apiPath) {
    if (!POKEAPI_URL) {
        throw new Error("VITE_POKEAPI_URL is missing.");
    }

    const response = await fetch(`${POKEAPI_URL}/${apiPath}`);

    if (!response.ok) {
        throw new Error(`PokéAPI error: ${response.status}`);
    }

    return await response.json();
}

// Fetch an individual Pokémon's details
export async function getPokemonDetails(pokemonNameOrId) {
    return await fetchPokemonData(
        `pokemon/${encodeURIComponent(pokemonNameOrId)}`
    );
}


// Get the names of Pokémon belonging to a selected type
export async function getPokemonNamesByType(typeName) {

    const typeData = await fetchPokemonData(
        `type/${encodeURIComponent(typeName)}`
    );

    const pokemonNames = typeData.pokemon.map(item => {
        return item.pokemon.name;
    });

    return pokemonNames;
}


export async function getPokemonSpecies(id) {
    return await fetchPokemonData(`pokemon-species/${id}`);
}

// Fetch Pokémon with their details
export async function getPokemonCatalog() {
    const pokemonCount = await fetchPokemonData("pokemon?limit=1");

    const response = await fetchPokemonData(`pokemon?limit=${pokemonCount.count}`);

    const pokemonCatalog = response.results.map(pokemon => {

        // Get the Pokémon's URL
        const pokemonURL = pokemon.url;

        // Split the URL into separate parts
        const urlParts = pokemonURL.split("/");

        // Remove empty parts from the array
        const urlPartValues = urlParts.filter(part => part !== "");

        // Get the Pokémon ID from the last part
        const pokemonId = Number(urlPartValues.pop());

        return {
            name: pokemon.name,
            id: pokemonId
        };
    });
    return pokemonCatalog;
}

export async function getAbilityDetails(abilityName) {
    return await fetchPokemonData(`ability/${encodeURIComponent(abilityName)}`);
}

export async function getEvolutionChain(url) {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Could not load evolutions");
    }

    return await response.json();
}


export async function getTradingCards() {

    const excludedRarities = [
        "Common",
        "Uncommon",
        "Rare",
        "Rare Holo",
        "Promo"
    ];

    const raritiesResponse = await fetch(`${TCGDEX_URL}/rarities`);

    if (!raritiesResponse.ok) {
        throw new Error("Could not load card rarities.");
    }

    const allRarities = await raritiesResponse.json();

    const selectedRarities = allRarities.filter(rarity => {
        return !excludedRarities.includes(rarity);
    });

    const rarityFilter = encodeURIComponent(
        `eq:${selectedRarities.join("|")}`
    );

    const rarityResponse = await fetch(
        `${TCGDEX_URL}/cards?rarity=${rarityFilter}`
    );

    if (!rarityResponse.ok) {
        throw new Error("Could not load special rarity cards.");
    }

    const rarityCards = await rarityResponse.json();

    const specialSuffixes = [
        "ex", "EX", "GX", "V", "VMAX", "VSTAR"
    ];

    const suffixFilter = encodeURIComponent(
        `eq:${specialSuffixes.join("|")}`
    );

    const suffixResponse = await fetch(
        `${TCGDEX_URL}/cards?suffix=${suffixFilter}`
    );

    if (!suffixResponse.ok) {
        throw new Error("Could not load special Pokémon cards.");
    }

    const specialCards = await suffixResponse.json();

    const galleryResponse = await fetch(
        `${TCGDEX_URL}/cards?localId=GG*`
    );

    if (!galleryResponse.ok) {
        throw new Error("Could not load Galarian Gallery cards.");
    }

    const galleryCards = await galleryResponse.json();

    const trainerGalleryResponse = await fetch(
        `${TCGDEX_URL}/cards?localId=TG*`
    );

    if (!trainerGalleryResponse.ok) {
        throw new Error("Could not load Trainer Gallery cards.");
    }

    const trainerGalleryCards = await trainerGalleryResponse.json();

    const allCards = rarityCards.concat(
        specialCards,
        galleryCards,
        trainerGalleryCards
    );

    const tradingCards = [];

    for (const card of allCards) {
        const alreadyAdded = tradingCards.some(existingCard => {
            return existingCard.id === card.id;
        });

        if (!alreadyAdded) {
            tradingCards.push(card);
        }
    }

    return tradingCards;
}

export async function getTradingCardDetails(cardId) {
    const response = await fetch(
        `${TCGDEX_URL}/cards/${encodeURIComponent(cardId)}`
    );

    if (!response.ok) {
        throw new Error("Could not load trading card details.");
    }

    return await response.json();
}

export async function getTradingCardRarityRanks() {

    // Approximate rarity groups for PokeBinder
    const rarityGroups = [
        {
            rank: 1,
            rarities: [
                "Rare",
                "Rare Holo",
                "Holo Rare",
                "Holo Rare V",
                "Holo Rare VMAX",
                "Holo Rare VSTAR",
                "Double rare",
                "Triple Rare",
                "Promo",
                "None"
            ]
        },
        {
            rank: 2,
            rarities: [
                "ACE SPEC Rare",
                "Amazing Rare",
                "Radiant Rare",
                "Rare Holo LV.X",
                "Rare PRIME",
                "Rare Shining",
                "LEGEND",
                "Prism Star",
                "Shiny rare",
                "Shiny rare V",
                "Shiny rare VMAX"
            ]
        },
        {
            rank: 3,
            rarities: [
                "Illustration rare",
                "Character Rare",
                "Full Art Trainer",
                "Classic Collection",
                "Ultra Rare",
                "Shiny Ultra Rare"
            ]
        },
        {
            rank: 4,
            rarities: [
                "Special illustration rare",
                "Secret Rare",
                "Hyper rare",
                "Mega Hyper Rare",
                "Mega Attack Rare",
                "Character Super Rare",
                "Black White Rare",
                "Futuristic Rare",
                "Pikachu Rare",
                "RGB Rare"
            ]
        }
    ];

    const cardRanks = {};

    // Retrieve cards belonging to each rarity group
    for (const group of rarityGroups) {

        const rarityFilter = encodeURIComponent(
            `eq:${group.rarities.join("|")}`
        );

        const response = await fetch(
            `${TCGDEX_URL}/cards?rarity=${rarityFilter}`
        );

        if (!response.ok) {
            throw new Error("Could not load card rarity rankings.");
        }

        const cards = await response.json();

        // Associate each card ID with its rarity ranking
        for (const card of cards) {
            cardRanks[card.id] = group.rank;
        }
    }

    return cardRanks;
}


export async function getTradingCardRarities() {
    const response = await fetch(`${TCGDEX_URL}/rarities`);

    if (!response.ok) {
        throw new Error("Could not load trading card rarities.");
    }

    const rarities = await response.json();

    return rarities;
}

// Find all card IDs belonging to one rarity
export async function getTradingCardIdsByRarity(rarity) {

    const rarityFilter = encodeURIComponent(`eq:${rarity}`);

    const response = await fetch(
        `${TCGDEX_URL}/cards?rarity=${rarityFilter}`
    );

    if (!response.ok) {
        throw new Error("Could not filter trading cards by rarity.");
    }

    const cards = await response.json();

    const cardIds = cards.map(card => {
        return card.id;
    });

    return cardIds;
}



