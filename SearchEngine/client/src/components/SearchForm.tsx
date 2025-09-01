import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SearchRequest } from "@shared/schema";

interface SearchFormProps {
  onSearch: (searchParams: SearchRequest) => void;
  totalDocuments: number;
}

export default function SearchForm({ onSearch, totalDocuments }: SearchFormProps) {
  const [query, setQuery] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [exactPhrase, setExactPhrase] = useState("");
  const [excludeWords, setExcludeWords] = useState("");
  const [fileType, setFileType] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    onSearch({
      query: query.trim(),
      exactPhrase: exactPhrase.trim() || undefined,
      excludeWords: excludeWords.trim() || undefined,
      fileType: fileType || undefined,
      dateFilter: dateFilter || undefined,
      sortBy: "relevance",
      page: 1,
      limit: 10,
    });
  };

  return (
    <Card className="rounded-xl shadow-lg border border-border p-6 mb-8" data-testid="card-search-form">
      <CardContent className="p-0">
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Main Search Bar */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <i className="fas fa-search text-muted-foreground" data-testid="icon-search-input"></i>
            </div>
            <Input
              type="text"
              placeholder="Ingresa tu búsqueda..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-10 pr-12 py-3 text-lg"
              data-testid="input-search-query"
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
              <Button 
                type="submit" 
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-md transition-colors font-medium"
                data-testid="button-search-submit"
              >
                Buscar
              </Button>
            </div>
          </div>

          {/* Advanced Search Toggle */}
          <div className="flex items-center justify-between">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-primary hover:text-primary/80 text-sm font-medium flex items-center space-x-1 transition-colors p-0 h-auto"
              data-testid="button-advanced-toggle"
            >
              <span>Búsqueda avanzada</span>
              <i className={`fas fa-chevron-down text-xs transform transition-transform ${showAdvanced ? 'rotate-180' : ''}`}></i>
            </Button>
            <div className="text-sm text-muted-foreground">
              Indexados: <span className="font-medium text-foreground" data-testid="text-indexed-count">{totalDocuments.toLocaleString()} documentos</span>
            </div>
          </div>

          {/* Advanced Search Panel */}
          {showAdvanced && (
            <div className="space-y-4 pt-4 border-t border-border" data-testid="panel-advanced-search">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2" data-testid="label-exact-phrase">
                    Frase exacta
                  </label>
                  <Input
                    type="text"
                    placeholder='"búsqueda exacta"'
                    value={exactPhrase}
                    onChange={(e) => setExactPhrase(e.target.value)}
                    data-testid="input-exact-phrase"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2" data-testid="label-exclude-words">
                    Excluir palabras
                  </label>
                  <Input
                    type="text"
                    placeholder="-palabra -excluida"
                    value={excludeWords}
                    onChange={(e) => setExcludeWords(e.target.value)}
                    data-testid="input-exclude-words"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2" data-testid="label-file-type">
                    Tipo de archivo
                  </label>
                  <Select value={fileType} onValueChange={setFileType}>
                    <SelectTrigger data-testid="select-file-type">
                      <SelectValue placeholder="Todos los tipos" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Todos los tipos</SelectItem>
                      <SelectItem value="PDF">PDF</SelectItem>
                      <SelectItem value="DOC">DOC</SelectItem>
                      <SelectItem value="DOCX">DOCX</SelectItem>
                      <SelectItem value="TXT">TXT</SelectItem>
                      <SelectItem value="HTML">HTML</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2" data-testid="label-date-filter">
                    Fecha
                  </label>
                  <Select value={dateFilter} onValueChange={setDateFilter}>
                    <SelectTrigger data-testid="select-date-filter">
                      <SelectValue placeholder="Cualquier fecha" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Cualquier fecha</SelectItem>
                      <SelectItem value="Última semana">Última semana</SelectItem>
                      <SelectItem value="Último mes">Último mes</SelectItem>
                      <SelectItem value="Último año">Último año</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
