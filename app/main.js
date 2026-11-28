// Wires the controls to the deal data and keeps the list in sync.

(function () {
  var deals = window.DEALS || [];
  var els = {
    summary: document.getElementById("summary"),
    grid: document.getElementById("deals"),
    empty: document.getElementById("empty"),
    count: document.getElementById("result-count"),
    q: document.getElementById("q"),
    category: document.getElementById("category"),
    store: document.getElementById("store"),
    discount: document.getElementById("discount"),
    verdict: document.getElementById("verdict"),
    sort: document.getElementById("sort"),
    form: document.getElementById("controls")
  };

  function fillSelect(select, values, allLabel) {
    var html = '<option value="all">' + allLabel + "</option>";
    values.forEach(function (value) {
      html += '<option value="' + escapeHtml(value) + '">' + escapeHtml(value) + "</option>";
    });
    select.innerHTML = html;
  }

  function currentCriteria() {
    return {
      query: els.q.value,
      category: els.category.value,
      store: els.store.value,
      minDiscount: parseInt(els.discount.value, 10) || 0,
      verdict: els.verdict.value
    };
  }

  function update() {
    var filtered = applyFilters(deals, currentCriteria());
    var sorted = sortDeals(filtered, els.sort.value);
    els.grid.innerHTML = renderDeals(sorted);
    els.empty.hidden = sorted.length !== 0;
    els.count.textContent = resultCountText(sorted.length, deals.length);
  }

  fillSelect(els.category, distinctValues(deals, "category"), "All categories");
  fillSelect(els.store, distinctValues(deals, "store"), "All stores");
  els.summary.innerHTML = renderSummary(deals);

  [els.q, els.category, els.store, els.discount, els.verdict, els.sort].forEach(function (el) {
    el.addEventListener("input", update);
    el.addEventListener("change", update);
  });
  els.form.addEventListener("submit", function (event) { event.preventDefault(); });

  update();
})();
