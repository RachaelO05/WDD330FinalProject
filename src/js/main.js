import { loadHeaderFooter } from "./utils.mjs";
import Pokedex from "./pokedex.mjs";
import PokemonDetails from "./pokemon-details.mjs";

loadHeaderFooter();

const pokedexList = document.querySelector("#pokemon-list");

if (pokedexList) {
    const pokedex = new Pokedex(pokedexList);
    pokedex.init();
}

const pokemonInformation = document.querySelector("#pokemon-information");

if (pokemonInformation) {
    const pokemonDetails = new PokemonDetails();

    pokemonDetails.init();
}