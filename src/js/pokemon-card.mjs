export function pokemonCardTemplate(pokemon) {

    //link to information page
    const pokemonURL =
        `${import.meta.env.BASE_URL}information-pages/index.html?pokemon=${pokemon.id}`;

    // Format the National Pokédex number
    const number = String(pokemon.id).padStart(4, "0");

    // Format the Pokémon name
    const nameParts = pokemon.name.split("-");

    const capitalizedWords = nameParts.map(word => {
        const firstLetter = word.charAt(0).toUpperCase();
        const remainingLetters = word.slice(1);

        return firstLetter + remainingLetters;
    });

    const name = capitalizedWords.join(" ");

    // Get the official Pokémon artwork
    let image = pokemon.sprites.front_default;

    if (pokemon.sprites.other) {
        const officialArtwork = pokemon.sprites.other["official-artwork"];

        if (officialArtwork && officialArtwork.front_default) {
            image = officialArtwork.front_default;
        }
    }

    // Generate the Pokémon type badges
    const types = pokemon.types.map(pType => {
        const typeName = pType.type.name;

        return `
            <span class="pokemon-type pokemon-type--${typeName}">
                ${typeName}
            </span>
        `;
    }).join("");

    let imageHTML;

    if (image) {
        imageHTML = `<img src="${image}" alt="${name}" loading="lazy">`;
    } else {
        imageHTML = `<p>No artwork available</p>`;
    }

    // Return the complete Pokémon card
    return `
        <article class="pokemon-card">
            <a href="${pokemonURL}" class="pokemon-card__link">
                <div class="pokemon-card__image">
                    ${imageHTML}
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
