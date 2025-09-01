import { useState } from "react";
import { Card } from "@/components/ui/card";
import SearchForm from "@/components/SearchForm";
import SearchResults from "@/components/SearchResults";
import { SearchRequest, SearchResponse } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function SearchPage() {
  const [searchParams, setSearchParams] = useState<SearchRequest>({
    query: "",
    sortBy: "relevance",
    page: 1,
    limit: 10,
  });

  const [hasSearched, setHasSearched] = useState(false);

  const { data: searchResponse, isLoading, error } = useQuery({
    queryKey: ["/api/search", searchParams],
    queryFn: async () => {
      if (!searchParams.query.trim()) return null;
      
      const response = await apiRequest("POST", "/api/search", searchParams);
      return response.json() as Promise<SearchResponse>;
    },
    enabled: hasSearched && !!searchParams.query.trim(),
  });

  const { data: stats } = useQuery({
    queryKey: ["/api/stats"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/stats");
      return response.json();
    },
  });

  const handleSearch = (newSearchParams: SearchRequest) => {
    setSearchParams({ ...newSearchParams, page: 1 });
    setHasSearched(true);
  };

  const handlePageChange = (page: number) => {
    setSearchParams(prev => ({ ...prev, page }));
  };

  const handleSortChange = (sortBy: SearchRequest["sortBy"]) => {
    setSearchParams(prev => ({ ...prev, sortBy, page: 1 }));
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-primary text-primary-foreground p-2 rounded-lg">
                <i className="fas fa-search text-xl" data-testid="icon-search-logo"></i>
              </div>
              <h1 className="text-xl font-bold text-foreground" data-testid="text-app-title">
                Busca & Encuentra
              </h1>
            </div>
            <nav className="hidden md:flex items-center space-x-6">
              <a 
                href="#" 
                className="text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-nav-inicio"
              >
                Inicio
              </a>
              <a 
                href="#" 
                className="text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-nav-api"
              >
                API
              </a>
              <a 
                href="#" 
                className="text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-nav-documentos"
              >
                Documentos
              </a>
              <a 
                href="#" 
                className="text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-nav-ayuda"
              >
                Ayuda
              </a>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <SearchForm 
          onSearch={handleSearch} 
          totalDocuments={stats?.totalDocuments || 0}
          data-testid="component-search-form"
        />

        {error && (
          <Card className="p-6 mb-8 bg-destructive/10 border-destructive/20">
            <div className="text-destructive" data-testid="text-error-message">
              Error al realizar la búsqueda: {error.message}
            </div>
          </Card>
        )}

        {isLoading && (
          <div className="flex items-center justify-center py-12" data-testid="loading-search">
            <div className="loading-pulse">
              <i className="fas fa-spinner fa-spin text-2xl text-primary"></i>
              <span className="ml-3 text-muted-foreground">Buscando...</span>
            </div>
          </div>
        )}

        {searchResponse && (
          <SearchResults
            searchResponse={searchResponse}
            onPageChange={handlePageChange}
            onSortChange={handleSortChange}
            currentSort={searchParams.sortBy}
            data-testid="component-search-results"
          />
        )}

        {hasSearched && !isLoading && !searchResponse?.results.length && !error && (
          <Card className="p-8 text-center">
            <i className="fas fa-search text-4xl text-muted-foreground mb-4" data-testid="icon-no-results"></i>
            <h3 className="text-lg font-semibold text-foreground mb-2" data-testid="text-no-results-title">
              No se encontraron resultados
            </h3>
            <p className="text-muted-foreground" data-testid="text-no-results-description">
              Intenta con diferentes palabras clave o revisa tu búsqueda.
            </p>
          </Card>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <div className="bg-primary text-primary-foreground p-2 rounded-lg">
                  <i className="fas fa-search" data-testid="icon-footer-logo"></i>
                </div>
                <span className="font-bold text-foreground" data-testid="text-footer-title">
                  Busca & Encuentra
                </span>
              </div>
              <p className="text-sm text-muted-foreground" data-testid="text-footer-description">
                Motor de búsqueda inteligente para encontrar información relevante de forma rápida y precisa.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-3" data-testid="text-footer-api-title">API</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-documentacion">Documentación</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-endpoints">Endpoints</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-autenticacion">Autenticación</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-ejemplos">Ejemplos</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-3" data-testid="text-footer-recursos-title">Recursos</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-guias">Guías</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-blog">Blog</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-faq">FAQ</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-soporte">Soporte</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-3" data-testid="text-footer-estadisticas-title">Estadísticas</h4>
              <ul className="space-y-2 text-sm">
                <li className="text-muted-foreground">
                  Documentos indexados: <span className="font-medium text-foreground" data-testid="text-stat-documents">{stats?.totalDocuments || 0}</span>
                </li>
                <li className="text-muted-foreground">
                  Búsquedas diarias: <span className="font-medium text-foreground" data-testid="text-stat-searches">~2,500</span>
                </li>
                <li className="text-muted-foreground">
                  Tiempo promedio: <span className="font-medium text-foreground" data-testid="text-stat-time">0.18s</span>
                </li>
                <li className="text-muted-foreground">
                  Precisión: <span className="font-medium text-foreground" data-testid="text-stat-precision">94.2%</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border mt-8 pt-8 flex flex-col sm:flex-row items-center justify-between">
            <p className="text-sm text-muted-foreground" data-testid="text-footer-copyright">
              © 2024 Busca & Encuentra. Todos los derechos reservados.
            </p>
            <div className="flex items-center space-x-4 mt-4 sm:mt-0">
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-terminos">Términos</a>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-privacidad">Privacidad</a>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-contacto">Contacto</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
