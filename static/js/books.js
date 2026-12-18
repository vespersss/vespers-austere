
document.addEventListener("DOMContentLoaded", () => {

    const list = document.getElementById("book-list");
    const yearContainer = document.getElementById("reading-years");
    const countDisplay = document.getElementById("reading-count");
    const heading = document.getElementById("reading-heading");
    const searchInput = document.getElementById("book-search");

    if (!list || !yearContainer) return;

    const books = Array.from(
        list.querySelectorAll(".book-card")
    );

    const sortButtons = document.querySelectorAll("[data-sort]");

    let currentSort = "date";
    let descending = true;
    let activeYear = "all";

    books.forEach(book => {
        book.reads = JSON.parse(book.dataset.reads);
    });

    // Discover available years
    const years = [
        ...new Set(
            books.flatMap(book =>
            book.reads.map(read => Number(read.year))
            )
        )
    ].sort((a, b) => b - a);

    if (years.length === 0) {
        yearContainer.textContent = "No reading history yet.";
        countDisplay.textContent = "No books read yet.";
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const requestedYear = params.get("year");

    // Default to latest year, unless a valid year or "all" is requested
    const selectedYear =
    requestedYear === "all"
    ? "all"
    : years.includes(Number(requestedYear))
    ? Number(requestedYear)
    : years[0];

    activeYear = selectedYear;

    // Create year buttons
    const availableYears = ["all", ...years];

    availableYears.forEach(year => {

        const button = document.createElement("button");

        button.type = "button";
        button.textContent = year === "all" ? "All" : year;
        button.dataset.year = year;

        button.addEventListener("click", () => {
            updateYear(year);
        });

        yearContainer.appendChild(button);

    });

    function updateYear(year) {

        year = year === "all" ? "all" : Number(year);
        activeYear = year;

        // Update URL
        const url = new URL(window.location.href);
        url.searchParams.set("year", year);
        window.history.replaceState({}, "", url);

        // Update heading
        if (heading) {
            heading.textContent =
            year === "all"
            ? "What I read"
            : `What I read in ${year}`;
        }

        // Update active year button
        yearContainer.querySelectorAll("button").forEach(button => {

            const active = button.dataset.year === String(year);

            button.classList.toggle("active", active);
            button.setAttribute("aria-pressed", active);

        });

        applyFilters();

    }

    // Apply year and search filters together
    function applyFilters() {

        const query = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

        let visibleCount = 0;

        books.forEach(book => {

            const relevantReads = activeYear === "all"
            ? book.reads
            : book.reads.filter(
                read => Number(read.year) === activeYear
            );

            // Check search against title, author and series
            const searchableText = (
                book.dataset.search ||
                book.textContent
            ).toLowerCase();

            const matchesSearch =
            !query || searchableText.includes(query);

            const matchesYear = relevantReads.length > 0;

            book.hidden = !matchesYear || !matchesSearch;

            if (book.hidden) return;

            visibleCount++;

            // Find latest completion date for selected view
            const latestDate = relevantReads
            .map(read => read.date)
            .sort()
            .at(-1);

            book.dataset.date = latestDate;

            // Display month and year
            const [y, m] = latestDate.split("-").map(Number);

            const formattedDate = new Date(y, m - 1, 1)
            .toLocaleDateString(undefined, {
                month: "long",
                year: "numeric"
            });

            book.querySelector(".book-date").textContent =
            formattedDate;

        });

        // Update reading count
        if (visibleCount === 0) {
            countDisplay.textContent = "No matching reads found.";
        } else if (activeYear === "all") {
            countDisplay.textContent =
            `${visibleCount} ${visibleCount === 1 ? "read" : "reads"} since 2017`;
        } else {
            countDisplay.textContent =
            `${visibleCount} ${visibleCount === 1 ? "read" : "reads"} in ${activeYear}`;
        }

        sortBooks(currentSort, false);

    }

    // Sort visible books
    function sortBooks(type, toggle = true) {

        if (toggle) {
            if (currentSort === type) {
                descending = !descending;
            } else {
                currentSort = type;
                descending = true;
            }
        }

        const visibleBooks = books.filter(
            book => !book.hidden
        );

        visibleBooks.sort((a, b) => {

            let comparison = 0;

            if (type === "date") {
                comparison = a.dataset.date.localeCompare(
                    b.dataset.date
                );
            }

            if (type === "rating") {
                comparison =
                Number(a.dataset.rating) -
                Number(b.dataset.rating);
            }

            return descending ? -comparison : comparison;

        });

        visibleBooks.forEach(book => list.appendChild(book));

        sortButtons.forEach(button => {

            const active = button.dataset.sort === type;

            button.classList.toggle("active", active);

            const label = button.dataset.sort === "date"
            ? "Date"
            : "Rating";

            button.textContent =
            label + (active ? (descending ? " ↓" : " ↑") : "");

        });

    }

    // Search as the user types
    if (searchInput) {
        searchInput.addEventListener("input", applyFilters);
    }

    // Sorting controls
    sortButtons.forEach(button => {
        button.addEventListener("click", () => {
            sortBooks(button.dataset.sort);
        });
    });

    // Initial display
    updateYear(activeYear);

});
