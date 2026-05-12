/**
 * Natural language filter - convert keywords into filters (basic version)
 * Examples: "Show sales in Gujarat" -> region: Gujarat
 *           "Top products this month" -> date range: this month
 */
const MONTH_NAMES = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
];

/**
 * Parse natural language query into { region?, category?, startDate?, endDate?, topProducts? }
 */
function parseNLQuery(query) {
  if (!query || typeof query !== 'string') return {};
  const q = query.toLowerCase().trim();
  const filters = {};

  // Region: "in Gujarat", "Gujarat", "region Gujarat", "sales in West"
  const regionPatterns = [
    /\b(?:in|for|region)\s+([a-z\s]+?)(?:\s+sales|\s+revenue|$|\s+and)/i,
    /\bsales\s+in\s+([a-z\s]+?)(?:\s+and|\s*$)/i,
    /\b(west|east|north|south|gujarat|maharashtra|karnataka|delhi|mumbai)\b/i,
  ];
  for (const pattern of regionPatterns) {
    const m = q.match(pattern);
    if (m) {
      const region = m[1].trim();
      if (region.length > 0 && region.length < 50) {
        filters.region = region;
        break;
      }
    }
  }

  // Category / product: "top products", "category Electronics", "products - Furniture"
  const categoryPatterns = [
    /\b(?:category|product|type)\s+(?:is\s+)?([a-z\s]+?)(?:\s+and|\s*$)/i,
    /\b(?:for|in)\s+([a-z\s]+?)\s+category\b/i,
  ];
  for (const pattern of categoryPatterns) {
    const m = q.match(pattern);
    if (m) {
      const category = m[1].trim();
      if (category.length > 0 && category.length < 50) {
        filters.category = category;
        break;
      }
    }
  }

  // Date: "this month", "last month", "2024", "january"
  const now = new Date();
  if (/\bthis\s+month\b/.test(q)) {
    filters.startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    filters.endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  } else if (/\blast\s+month\b/.test(q)) {
    filters.startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    filters.endDate = new Date(now.getFullYear(), now.getMonth(), 0);
  } else if (/\bthis\s+year\b/.test(q)) {
    filters.startDate = new Date(now.getFullYear(), 0, 1);
    filters.endDate = new Date();
  } else if (/\blast\s+year\b/.test(q)) {
    filters.startDate = new Date(now.getFullYear() - 1, 0, 1);
    filters.endDate = new Date(now.getFullYear() - 1, 11, 31);
  }
  for (let i = 0; i < MONTH_NAMES.length; i++) {
    if (q.includes(MONTH_NAMES[i])) {
      const year = now.getFullYear();
      filters.startDate = new Date(year, i, 1);
      filters.endDate = new Date(year, i + 1, 0);
      break;
    }
  }

  // Top products intent (for UI to show top products section)
  if (/\btop\s+products?\b/.test(q) || /\bbest\s+products?\b/.test(q)) {
    filters.topProducts = 5;
  }

  return filters;
}

module.exports = { parseNLQuery };
