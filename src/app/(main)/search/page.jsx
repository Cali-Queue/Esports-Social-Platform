import SearchResults from './SearchResults';
import { normalizeSearchType } from '../../../lib/search-query.mjs';

// /search?q=jake&type=students - full results for the navbar search box
export default async function SearchPage({ searchParams }) {
  const { q, type } = await searchParams;
  return <SearchResults q={typeof q === 'string' ? q : ''} type={normalizeSearchType(type)} />;
}
