// The data this page's scripts draw, which the page carries as JSON (src/components/PageData.astro).
const island = document.getElementById("page-data");
export const pageData = island ? JSON.parse(island.textContent) : {};
