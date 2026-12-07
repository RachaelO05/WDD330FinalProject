export function filterStartsWith(itemsToSearch, searchTerm, getValues) {
    const search = searchTerm.trim().toLowerCase();

    if (search === "") {
        return itemsToSearch;
    }

    return itemsToSearch.filter(item => {
        const values = getValues(item);

        return values.some(value => {
            return String(value).toLowerCase().startsWith(search);
        });
    });
}

export function setupSearch(searchForm, onSearch) {
    const input = searchForm.querySelector("#search-input");

    let timeoutID;

    input.addEventListener("input", () => {
        clearTimeout(timeoutID);

        timeoutID = setTimeout(() => {
            onSearch(input.value);
        }, 200);
    });

    searchForm.addEventListener("submit", event => {
        event.preventDefault();
        clearTimeout(timeoutID);

        onSearch(input.value);
    });
}