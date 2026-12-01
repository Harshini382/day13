const API_URL = "https://pokeapi.co/api/v2/pokemon?limit=20";

const pokemonContainer = document.getElementById("pokemonContainer");
const statusText = document.getElementById("status");
const searchInput = document.getElementById("searchInput");

let pokemonList = [];

// Fetch Pokémon data

async function fetchPokemon() {

    try {

        // Show loading state
        statusText.textContent = "Preparing your field journal...";
        statusText.className = "status";
        pokemonContainer.innerHTML = "";

        // Fetch Pokémon list
        const response = await fetch(API_URL);

        // Check response
        if (!response.ok) {
            throw new Error("Unable to fetch Pokémon list");
        }

        const data = await response.json();

        // Fetch individual Pokémon details
        const requests = data.results.map(async (pokemon) => {

            const pokemonResponse = await fetch(pokemon.url);

            if (!pokemonResponse.ok) {
                throw new Error("Unable to fetch Pokémon details");
            }

            return await pokemonResponse.json();

        });

        pokemonList = await Promise.all(requests);

        displayPokemon(pokemonList);

    } catch (error) {

        console.error("API Error:", error);

        // Clear previous cards
        pokemonContainer.innerHTML = "";

        // Show visible error message
        statusText.textContent =
            "Oops! Unable to load Pokémon. Please check your internet connection and try again.";

        statusText.className = "status error";

    }

}



// Display Pokémon cards
function displayPokemon(items) {

    pokemonContainer.innerHTML = "";

    if (items.length === 0) {

        statusText.textContent =
            "No Pokémon found. Try another name!";

        statusText.className = "status empty";

        return;

    }

    statusText.textContent =
        `Showing ${items.length} Pokémon specimens`;

    statusText.className = "status";

    items.forEach(pokemon => {

        // Create card
        const card = document.createElement("article");
        card.className = "pokemon-card";

        // Image section
        const imageSection = document.createElement("div");
        imageSection.className = "card-image";

        const image = document.createElement("img");

        image.src =
            pokemon.sprites.other["official-artwork"].front_default ||
            pokemon.sprites.front_default;

        image.alt = pokemon.name;
        image.loading = "lazy";

        imageSection.appendChild(image);

        // Specimen number
        const number = document.createElement("span");

        number.className = "specimen-number";

        number.textContent =
            `NO. ${String(pokemon.id).padStart(3, "0")}`;

        imageSection.appendChild(number);

        // Card content
        const content = document.createElement("div");
        content.className = "card-content";

        // Category
        const category = document.createElement("p");

        category.className = "card-category";
        category.textContent = "POKÉMON SPECIMEN";

        // Name
        const title = document.createElement("h3");

        title.textContent = pokemon.name;

        // Type badges
        const typeList = document.createElement("div");

        typeList.className = "type-list";

        pokemon.types.forEach(item => {

            const badge = document.createElement("span");

            badge.className =
                `type-badge type-${item.type.name}`;

            badge.textContent = item.type.name;

            typeList.appendChild(badge);

        });

        // Details section
        const details = document.createElement("div");

        details.className = "card-details";

        // Height
        const height = document.createElement("div");

        height.className = "detail";

        height.innerHTML = `
            <p class="detail-label">HEIGHT</p>
            <p class="detail-value">${(pokemon.height / 10).toFixed(1)} m</p>
        `;

        // Weight
        const weight = document.createElement("div");

        weight.className = "detail";

        weight.innerHTML = `
            <p class="detail-label">WEIGHT</p>
            <p class="detail-value">${(pokemon.weight / 10).toFixed(1)} kg</p>
        `;

        details.append(height, weight);

        // Combine content
        content.append(
            category,
            title,
            typeList,
            details
        );

        card.append(imageSection, content);

        pokemonContainer.appendChild(card);

    });

}


// Live Search
function searchPokemon() {

    const searchValue =
        searchInput.value.toLowerCase().trim();

    const filteredPokemon = pokemonList.filter(pokemon =>
        pokemon.name.toLowerCase().includes(searchValue)
    );

    displayPokemon(filteredPokemon);

}


// Search event
searchInput.addEventListener(
    "input",
    searchPokemon
);


// Start website
fetchPokemon();
