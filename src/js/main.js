import { loadHeaderFooter } from "./utils.mjs";
import Pokedex from "./pokedex.mjs";

loadHeaderFooter();

const pokedexList = document.querySelector("#pokemon-list");

if (pokedexList) {
    const pokedex = new Pokedex(pokedexList);
    pokedex.init();
}