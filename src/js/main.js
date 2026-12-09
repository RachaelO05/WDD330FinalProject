import { loadHeaderFooter } from "./utils.mjs";
import Pokedex from "./pokedex.mjs";
import PokemonDetails from "./pokemon-details.mjs";
import TradingCards from "./trading-cards.mjs";
import Wishlist from "./wishlist.mjs";
import { setupContactPopup } from "./contact.mjs";

async function init() {
    await loadHeaderFooter();
    setupContactPopup();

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

    const tradingCardsPage = document.querySelector("#trading-cards-page");

    if (tradingCardsPage) {
        const tradingCards = new TradingCards();
        tradingCards.init();
    }

    const wishlistPage = document.querySelector("#wishlist-page");

    if (wishlistPage) {
        const wishlist = new Wishlist();
        wishlist.init();
    }
}

init();