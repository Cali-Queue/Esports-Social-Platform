// Same rules as clean_search_query() in accounts/search_views.py, so the page can
// show the error right away instead of waiting on the server.
export const MAX_SEARCH_LENGTH = 40;
const ALLOWED = /^[A-Za-z0-9 ]*$/;
// the result filters on /search. must match SEARCH_TYPES in accounts/search_views.py
export const SEARCH_TYPES = ['all', 'students', 'teams'];

// anything that isn't a known filter (missing, typo'd in the URL) falls back to 'all'
export function normalizeSearchType(value) {
  return SEARCH_TYPES.includes(value) ? value : 'all';
}

// builds the /search URL for a query and filter, leaving out the defaults
export function searchHref(query, type = 'all') {
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  if (type !== 'all') params.set('type', type);
  const text = params.toString();
  return text ? `/search?${text}` : '/search';
}

// returns { query, error }. query is the trimmed text, error is a message or ''
export function checkSearchQuery(raw) {
  const query = (raw ?? '').trim();
  if (query.length > MAX_SEARCH_LENGTH) {
    return { query, error: `Search must be ${MAX_SEARCH_LENGTH} characters or fewer.` };
  }
  if (!ALLOWED.test(query)) {
    return { query, error: 'Search can only contain letters, numbers, and spaces.' };
  }
  return { query, error: '' };
}
