
document.addEventListener("DOMContentLoaded", () => {

    const list = document.getElementById("book-list");
    const yearContainer = document.getElementById("reading-years");
    const countDisplay = document.getElementById("reading-count");
    const heading = document.getElementById("reading-heading");

    if (!list || !yearContainer) return;

    const books = Array.from(
        list.querySelectorAll(".book-card")
    );

    const sortButtons = document.querySelectorAll("[data-sort]");

    let currentSort = "date";
    let descending = true;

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

    let activeYear = selectedYear;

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

        let visibleCount = 0;

        books.forEach(book => {

            const relevantReads = year === "all"
            ? book.reads
            : book.reads.filter(
                read => Number(read.year) === year
            );

            book.hidden = relevantReads.length === 0;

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

        countDisplay.textContent =
        year === "all"
        ? `${visibleCount} books since 2017`
        : `${visibleCount} ${visibleCount === 1 ? "book" : "books"} read in ${year}`;

        sortBooks(currentSort, false);

    }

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

    sortButtons.forEach(button => {
        button.addEventListener("click", () => {
            sortBooks(button.dataset.sort);
        });
    });

    updateYear(activeYear);

});
