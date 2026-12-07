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

