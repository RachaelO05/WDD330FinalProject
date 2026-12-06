export function pokemonCardTemplate(pokemon) {

    //link to information page
    const pokemonURL =
        `${import.meta.env.BASE_URL}information-pages/index.html?pokemon=${pokemon.id}`;

    // Format the National Pokédex number
    const number = String(pokemon.id).padStart(4, "0");

    // Format the Pokémon name
    const name = pokemon.name
        .split("-")
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

    // Get the official Pokémon artwork
    const image =
        pokemon.sprites.other?.["official-artwork"]?.front_default
        ?? pokemon.sprites.front_default;

    // Generate the Pokémon type badges
    const types = pokemon.types.map(item => {
        const typeName = item.type.name;

        return `
            <span class="pokemon-type pokemon-type--${typeName}">
                ${typeName}
            </span>
        `;
    }).join("");

    // Return the complete Pokémon card
    return `
        <article class="pokemon-card">
            <a href="${pokemonURL}" class="pokemon-card__link">
                <div class="pokemon-card__image">
                    ${image
                ? `<img src="${image}" alt="${name}" loading="lazy">`
                : `<p>No artwork available</p>`
                    }
                </div>

                <p class="pokemon-number">#${number}</p>

                <h3>${name}</h3>

                <div class="pokemon-types">
                    ${types}
                </div>
            </a>        
        </article>
    `;
}
