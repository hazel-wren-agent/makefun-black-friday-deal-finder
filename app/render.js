// Rendering for the deal finder: summary strip, deal cards, result count.

var VERDICT_LABEL = { great: "Great deal", good: "Decent", weak: "Weak / inflated" };

function formatPrice(value) {
  return "$" + value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderSummary(deals) {
  var great = deals.filter(function (d) { return d.verdict === "great"; }).length;
  var stores = distinctValues(deals, "store").length;
  var best = deals.slice().sort(function (a, b) { return discountPct(b) - discountPct(a); })[0];
  var stats = [
    { value: String(deals.length), label: "deals checked" },
    { value: String(stores), label: "stores compared" },
    { value: String(great), label: "rated Great deal" },
    { value: "-" + discountPct(best) + "%", label: "deepest cut: " + best.name },
    { value: "Nov 29, 2026", label: "prices checked (JST)" }
  ];
  return stats.map(function (s) {
    return '<div class="stat"><b>' + escapeHtml(s.value) + "</b><span>" + escapeHtml(s.label) + "</span></div>";
  }).join("");
}

function dealCard(deal) {
  var pct = discountPct(deal);
  var cta = deal.url
    ? '<a class="cta" href="' + escapeHtml(deal.url) + '" target="_blank" rel="noopener">View at ' + escapeHtml(deal.store) + ' &#8599;</a>'
    : '<a class="cta" href="' + escapeHtml(deal.sourceUrl) + '" target="_blank" rel="noopener">See the deal coverage &#8599;</a>';
  return (
    '<article class="card">' +
      '<div class="card-top">' +
        '<span class="store-chip">' + escapeHtml(deal.store) + "</span>" +
        '<span class="category">' + escapeHtml(deal.category) + "</span>" +
        '<span class="pct">-' + pct + "%</span>" +
      "</div>" +
      "<h3>" + escapeHtml(deal.name) + "</h3>" +
      '<p class="tag">' + escapeHtml(deal.tag) + "</p>" +
      '<div class="price-row">' +
        '<span class="sale-price">' + formatPrice(deal.sale) + "</span>" +
        '<span class="usual-price">' + formatPrice(deal.usual) + "</span>" +
        '<span class="saving">Save ' + formatPrice(savingAmount(deal)) + "</span>" +
      "</div>" +
      '<div><span class="badge badge-' + deal.verdict + '">' + VERDICT_LABEL[deal.verdict] + "</span></div>" +
      '<p class="note">' + escapeHtml(deal.note) + "</p>" +
      '<p class="meta">Checked ' + escapeHtml(deal.checked) + ' &middot; Source: <a href="' + escapeHtml(deal.sourceUrl) + '" target="_blank" rel="noopener">' + escapeHtml(deal.sourceName) + "</a></p>" +
      cta +
    "</article>"
  );
}

function renderDeals(list) {
  return list.map(dealCard).join("");
}

function resultCountText(shown, total) {
  if (shown === total) return "Showing all " + total + " checked deals.";
  return "Showing " + shown + " of " + total + " checked deals.";
}
