const form = document.getElementById("searchForm");
const queryInput = document.getElementById("query");
const summaryDiv = document.getElementById("summary");
const resultsDiv = document.getElementById("results");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const query = queryInput.value.trim();
  if (!query) return;

  summaryDiv.textContent = "Fetching insights...";
  resultsDiv.innerHTML = "";

  const res = await fetch("/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });

  const data = await res.json();
  if (data.error) {
    summaryDiv.textContent = "Error: " + data.error;
    return;
  }

  summaryDiv.textContent = data.summary;
  resultsDiv.innerHTML = data.results
    .map(
      (r) => `
      <div class="result">
        <a href="${r.link}" target="_blank">${r.title}</a>
        <p>${r.snippet}</p>
      </div>`
    )
    .join("");
});
