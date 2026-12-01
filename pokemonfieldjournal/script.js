const API_URL = "https://pokeapi.co/api/v2/pokemon?limit=20";

const pokemonContainer = document.getElementById("pokemonContainer");
const statusText = document.getElementById("status");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");

const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const pageInfo = document.getElementById("pageInfo");

let pokemonList = [];
let currentPage = 1;

const itemsPerPage = 10;


// FETCH POKEMON

async function fetchPokemon() {

    try {

        statusText.textContent = "Preparing your field journal...";
        statusText.className = "status";

        pokemonContainer.innerHTML = "";

        prevBtn.disabled = true;
        nextBtn.disabled = true;

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to fetch Pokémon list");
        }

        const data = await response.json();

        const requests = data.results.map(async (pokemon) => {

            const pokemonResponse = await fetch(pokemon.url);

            if (!pokemonResponse.ok) {
                throw new Error("Unable to fetch Pokémon details");
            }

            return await pokemonResponse.json();

        });

        pokemonList = await Promise.all(requests);

        currentPage = 1;

        displayPokemon();

    } catch (error) {

        console.error("API Error:", error);

        pokemonContainer.innerHTML = "";

        statusText.textContent =
            "Oops! Unable to load Pokémon. Please check your internet connection.";

        statusText.className = "status error";

        pageInfo.textContent = "";

    }

}


// DISPLAY POKEMON

function displayPokemon() {

    pokemonContainer.innerHTML = "";

    const searchValue =
        searchInput.value.toLowerCase().trim();

    // Search
    let filteredPokemon = pokemonList.filter(pokemon =>
        pokemon.name.toLowerCase().includes(searchValue)
    );

    // Sorting
    if (sortSelect.value === "az") {

        filteredPokemon.sort((a, b) =>
            a.name.localeCompare(b.name)
        );

    } else if (sortSelect.value === "za") {

        filteredPokemon.sort((a, b) =>
            b.name.localeCompare(a.name)
        );

    }

    // Empty state
    if (filteredPokemon.length === 0) {

        statusText.textContent =
            "No Pokémon found. Try another name!";

        statusText.className = "status empty";

        pageInfo.textContent = "";

        prevBtn.disabled = true;
        nextBtn.disabled = true;

        return;

    }

    statusText.textContent =
        `Showing ${filteredPokemon.length} Pokémon specimens`;

    statusText.className = "status";

    // Pagination calculations
    const totalPages =
        Math.ceil(filteredPokemon.length / itemsPerPage);

    if (currentPage > totalPages) {
        currentPage = totalPages;
    }

    const startIndex =
        (currentPage - 1) * itemsPerPage;

    const endIndex =
        startIndex + itemsPerPage;

    const currentPokemon =
        filteredPokemon.slice(startIndex, endIndex);


    // Create cards
    currentPokemon.forEach(pokemon => {

        const card = document.createElement("article");
        card.className = "pokemon-card";

        const imageSection = document.createElement("div");
        imageSection.className = "card-image";

        const image = document.createElement("img");

        image.src =
            pokemon.sprites.other["official-artwork"].front_default ||
            pokemon.sprites.front_default;

        image.alt = pokemon.name;
        image.loading = "lazy";

        image.onerror = () => {
            image.alt = "Image unavailable";
            image.removeAttribute("src");
        };

        const number = document.createElement("span");

        number.className = "specimen-number";

        number.textContent =
            `NO. ${String(pokemon.id).padStart(3, "0")}`;

        imageSection.append(image, number);

        const content = document.createElement("div");
        content.className = "card-content";

        const category = document.createElement("p");

        category.className = "card-category";
        category.textContent = "POKÉMON SPECIMEN";

        const title = document.createElement("h3");

        title.textContent = pokemon.name;

        const typeList = document.createElement("div");

        typeList.className = "type-list";

        pokemon.types.forEach(item => {

            const badge = document.createElement("span");

            badge.className =
                `type-badge type-${item.type.name}`;

            badge.textContent = item.type.name;

            typeList.appendChild(badge);

        });

        const details = document.createElement("div");

        details.className = "card-details";

        const height = document.createElement("div");

        height.className = "detail";

        const heightLabel = document.createElement("p");
        heightLabel.className = "detail-label";
        heightLabel.textContent = "HEIGHT";

        const heightValue = document.createElement("p");
        heightValue.className = "detail-value";
        heightValue.textContent =
            `${(pokemon.height / 10).toFixed(1)} m`;

        height.append(heightLabel, heightValue);

        const weight = document.createElement("div");

        weight.className = "detail";

        const weightLabel = document.createElement("p");
        weightLabel.className = "detail-label";
        weightLabel.textContent = "WEIGHT";

        const weightValue = document.createElement("p");
        weightValue.className = "detail-value";
        weightValue.textContent =
            `${(pokemon.weight / 10).toFixed(1)} kg`;

        weight.append(weightLabel, weightValue);

        details.append(height, weight);

        content.append(
            category,
            title,
            typeList,
            details
        );

        card.append(imageSection, content);

        pokemonContainer.appendChild(card);

    });


    // Update pagination
    pageInfo.textContent =
        `PAGE ${currentPage} OF ${totalPages}`;

    prevBtn.disabled = currentPage === 1;

    nextBtn.disabled = currentPage === totalPages;

}


// SEARCH

searchInput.addEventListener("input", () => {

    currentPage = 1;

    displayPokemon();

});


// SORT

sortSelect.addEventListener("change", () => {

    currentPage = 1;

    displayPokemon();

});


// NEXT PAGE

nextBtn.addEventListener("click", () => {

    currentPage++;

    displayPokemon();

});


// PREVIOUS PAGE

prevBtn.addEventListener("click", () => {

    currentPage--;

    displayPokemon();

});


// START APPLICATION

fetchPokemon();
