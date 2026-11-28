// Filtering and sorting for the deal list. Pure functions over window.DEALS.

function discountPct(deal) {
  if (!deal.usual || deal.usual <= 0) return 0;
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

function savingAmount(deal) {
  return Math.round((deal.usual - deal.sale) * 100) / 100;
}

var VERDICT_RANK = { great: 0, good: 1, weak: 2 };

function verdictRank(deal) {
  return VERDICT_RANK[deal.verdict] != null ? VERDICT_RANK[deal.verdict] : 3;
}

// criteria: { query, category, store, minDiscount, verdict }
function applyFilters(deals, criteria) {
  var q = (criteria.query || "").trim().toLowerCase();
  return deals.filter(function (deal) {
    if (q) {
      var haystack = (deal.name + " " + deal.store + " " + deal.category + " " + deal.tag).toLowerCase();
      if (haystack.indexOf(q) === -1) return false;
    }
    if (criteria.category && criteria.category !== "all" && deal.category !== criteria.category) return false;
    if (criteria.store && criteria.store !== "all" && deal.store !== criteria.store) return false;
    if (criteria.minDiscount && discountPct(deal) < criteria.minDiscount) return false;
    if (criteria.verdict && criteria.verdict !== "all" && deal.verdict !== criteria.verdict) return false;
    return true;
  });
}

function sortDeals(deals, key) {
  var list = deals.slice();
  if (key === "pct") {
    list.sort(function (a, b) { return discountPct(b) - discountPct(a); });
  } else if (key === "saving") {
    list.sort(function (a, b) { return savingAmount(b) - savingAmount(a); });
  } else if (key === "priceAsc") {
    list.sort(function (a, b) { return a.sale - b.sale; });
  } else if (key === "priceDesc") {
    list.sort(function (a, b) { return b.sale - a.sale; });
  } else {
    // Recommended: best verdict first, then deepest discount.
    list.sort(function (a, b) {
      var byVerdict = verdictRank(a) - verdictRank(b);
      return byVerdict !== 0 ? byVerdict : discountPct(b) - discountPct(a);
    });
  }
  return list;
}

function distinctValues(deals, field) {
  var seen = {};
  var values = [];
  deals.forEach(function (deal) {
    if (!seen[deal[field]]) {
      seen[deal[field]] = true;
      values.push(deal[field]);
    }
  });
  return values.sort();
}
