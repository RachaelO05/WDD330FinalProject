const POKEAPI_URL = import.meta.env.VITE_POKEAPI_URL;

// Reusable function to fetch data from PokéAPI
async function fetchPokemonData(endpoint) {
    if (!POKEAPI_URL) {
        throw new Error("VITE_POKEAPI_URL is missing.");
    }

    const response = await fetch(`${POKEAPI_URL}/${endpoint}`);

    if (!response.ok) {
        throw new Error(`PokéAPI error: ${response.status}`);
    }

    return await response.json();
}

// Fetch an individual Pokémon's details
export async function getPokemonDetails(nameOrId) {
    return await fetchPokemonData(
        `pokemon/${encodeURIComponent(nameOrId)}`
    );
}

export async function getPokemonSpecies(id) {
    return await fetchPokemonData(`pokemon-species/${id}`);
}

// Fetch a page of Pokémon with their details
export async function getPokemonPage(limit = 20, offset = 0) {
    const data = await fetchPokemonData(
        `pokemon?limit=${limit}&offset=${offset}`
    );

    const pokemon = await Promise.all(
        data.results.map((item) => getPokemonDetails(item.name))
    );

    return {
        pokemon: pokemon,
        next: data.next
    };
}
