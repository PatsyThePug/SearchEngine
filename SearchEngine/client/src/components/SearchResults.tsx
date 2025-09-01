import { SearchResponse, SearchRequest } from "@shared/schema";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import SearchResultItem from "./SearchResultItem";
import Pagination from "./Pagination";

interface SearchResultsProps {
  searchResponse: SearchResponse;
  onPageChange: (page: number) => void;
  onSortChange: (sortBy: SearchRequest["sortBy"]) => void;
  currentSort: SearchRequest["sortBy"];
}

export default function SearchResults({ 
  searchResponse, 
  onPageChange, 
  onSortChange, 
  currentSort 
}: SearchResultsProps) {
  const { results, totalResults, searchTime, currentPage, totalPages } = searchResponse;

  return (
    <div className="space-y-6" data-testid="container-search-results">
      {/* Results Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-3 sm:space-y-0">
        <div className="flex items-center space-x-4">
          <span className="text-sm text-muted-foreground" data-testid="text-results-summary">
            Aproximadamente <span className="font-medium text-foreground" data-testid="text-total-results">{totalResults.toLocaleString()} resultados</span>
            {' '}(<span data-testid="text-search-time">{searchTime.toFixed(2)} segundos</span>)
          </span>
        </div>
        <div className="flex items-center space-x-3">
          <label className="text-sm font-medium text-foreground" data-testid="label-sort">
            Ordenar por:
          </label>
          <Select value={currentSort} onValueChange={onSortChange}>
            <SelectTrigger className="w-[180px]" data-testid="select-sort">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="relevance">Relevancia</SelectItem>
              <SelectItem value="date_desc">Fecha (más reciente)</SelectItem>
              <SelectItem value="date_asc">Fecha (más antigua)</SelectItem>
              <SelectItem value="alphabetical">Alfabético</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex border border-input rounded-md">
            <Button 
              variant="ghost" 
              size="sm" 
              className="px-3 py-1 bg-accent text-accent-foreground rounded-l-md rounded-r-none border-0"
              data-testid="button-view-list"
            >
              <i className="fas fa-list"></i>
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="px-3 py-1 hover:bg-accent hover:text-accent-foreground rounded-r-md rounded-l-none border-0"
              data-testid="button-view-grid"
            >
              <i className="fas fa-th"></i>
            </Button>
          </div>
        </div>
      </div>

      {/* Search Results */}
      <div className="space-y-6" data-testid="list-search-results">
        {results.map((result) => (
          <SearchResultItem key={result.id} result={result} />
        ))}
      </div>

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
        hasNextPage={searchResponse.hasNextPage}
        hasPreviousPage={searchResponse.hasPreviousPage}
      />
    </div>
  );
}
