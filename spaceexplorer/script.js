// NASA Image and Video Library API
const API_URL =
    "https://images-api.nasa.gov/search?q=space&media_type=image&page_size=40";

// HTML Elements
const spaceContainer = document.getElementById("spaceContainer");
const statusText = document.getElementById("status");
const searchInput = document.getElementById("searchInput");
const centerFilter = document.getElementById("centerFilter");
const sortSelect = document.getElementById("sortSelect");

// Store NASA discoveries
let discoveries = [];


// 1. Fetch NASA Data
async function fetchDiscoveries() {

    try {

        statusText.textContent = "🚀 Exploring the universe...";
        statusText.className = "status";

        spaceContainer.innerHTML = "";

        const response = await fetch(API_URL);

        // Check API response
        if (!response.ok) {
            throw new Error("Unable to fetch NASA data");
        }

        const data = await response.json();

        // Extract image results
        discoveries = data.collection.items
            .filter(item =>
                item.data &&
                item.data.length > 0 &&
                item.links &&
                item.links.length > 0
            )
            .map(item => ({
                title: item.data[0].title || "Unknown Discovery",
                description: item.data[0].description || "No description available.",
                center: item.data[0].center || "NASA",
                date: item.data[0].date_created || "Unknown date",
                image: item.links[0].href,
                nasaId: item.data[0].nasa_id
            }));

        if (discoveries.length === 0) {
            statusText.textContent = "No discoveries available.";
            statusText.className = "status empty";
            return;
        }

        // Load NASA centers
        loadCenters();

        // Display all discoveries
        displayDiscoveries(discoveries);

    } catch (error) {

        statusText.textContent =
            "⚠️ Failed to load space discoveries. Please try again.";

        statusText.className = "status error";

        console.error("API Error:", error);
    }
}


// 2. Load NASA Centers into Dropdown
function loadCenters() {

    const centers = [
        ...new Set(
            discoveries.map(item => item.center)
        )
    ].sort();

    centerFilter.innerHTML =
        '<option value="all">All NASA Centers</option>';

    centers.forEach(center => {

        const option = document.createElement("option");

        option.value = center;
        option.textContent = center;

        centerFilter.appendChild(option);

    });

}


// 3. Display Discovery Cards
function displayDiscoveries(items) {

    spaceContainer.innerHTML = "";

    if (items.length === 0) {

        statusText.textContent =
            "🌌 No discoveries found. Try another search!";

        statusText.className = "status empty";

        return;
    }

    statusText.textContent =
        `Showing ${items.length} space discoveries`;

    statusText.className = "status";

    items.forEach(item => {

        // Create card
        const card = document.createElement("article");
        card.className = "space-card";

        // Create image
        const image = document.createElement("img");

        image.src = item.image;
        image.alt = item.title;
        image.loading = "lazy";

        image.onerror = () => {
            image.alt = "Image unavailable";
            image.removeAttribute("src");
        };

        // Create content section
        const content = document.createElement("div");
        content.className = "card-content";

        // NASA center badge
        const badge = document.createElement("span");
        badge.className = "center-badge";
        badge.textContent = item.center;

        // Title
        const title = document.createElement("h3");
        title.textContent = item.title;

        // Description
        const description = document.createElement("p");

        description.textContent =
            item.description.length > 130
                ? item.description.substring(0, 130) + "..."
                : item.description;

        // Date
        const date = document.createElement("p");

        date.textContent =
            "📅 " + item.date.substring(0, 10);

        // NASA link
        const link = document.createElement("a");

        link.href =
            "https://images.nasa.gov/details/" +
            encodeURIComponent(item.nasaId);

        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Explore Discovery →";
        link.className = "card-link";

        // Add elements
        content.append(
            badge,
            title,
            description,
            date,
            link
        );

        card.append(image, content);

        spaceContainer.appendChild(card);

    });

}


// 4. Search, Filter and Sort
function filterAndSort() {

    let result = [...discoveries];

    // Live Search
    const searchValue =
        searchInput.value.toLowerCase().trim();

    result = result.filter(item =>
        item.title.toLowerCase().includes(searchValue)
    );

    // Filter by NASA Center
    const selectedCenter = centerFilter.value;

    if (selectedCenter !== "all") {

        result = result.filter(item =>
            item.center === selectedCenter
        );

    }

    // Sort Discoveries
    const sortValue = sortSelect.value;

    if (sortValue === "az") {

        result.sort((a, b) =>
            a.title.localeCompare(b.title)
        );

    } else if (sortValue === "za") {

        result.sort((a, b) =>
            b.title.localeCompare(a.title)
        );

    }

    // Display final results
    displayDiscoveries(result);

}


// 5. Event Listeners

searchInput.addEventListener(
    "input",
    filterAndSort
);

centerFilter.addEventListener(
    "change",
    filterAndSort
);

sortSelect.addEventListener(
    "change",
    filterAndSort
);


// 6. Start Application

fetchDiscoveries();
