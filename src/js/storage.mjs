const WISHLIST_KEY = "pokebinder-wishlist";

export function getWishlist() {
    const savedCards = localStorage.getItem(WISHLIST_KEY);

    if (savedCards) {
        return JSON.parse(savedCards);
    } else {
        return [];
    }
}

export function saveWishlist(wishlist) {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
}