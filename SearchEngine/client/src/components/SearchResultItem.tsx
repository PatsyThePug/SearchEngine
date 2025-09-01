import { SearchResult } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useState } from "react";

interface SearchResultItemProps {
  result: SearchResult;
}

export default function SearchResultItem({ result }: SearchResultItemProps) {
  const [isBookmarked, setIsBookmarked] = useState(false);
  const queryClient = useQueryClient();

  const viewMutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/documents/${result.id}/view`),
  });

  const downloadMutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/documents/${result.id}/download`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/search"] });
    },
  });

  const handleView = () => {
    viewMutation.mutate();
    window.open(result.url, '_blank');
  };

  const handleDownload = () => {
    downloadMutation.mutate();
    // In a real app, this would trigger a download
    window.open(result.url, '_blank');
  };

  const getFileIcon = (fileType: string) => {
    switch (fileType.toLowerCase()) {
      case 'pdf':
        return 'fas fa-file-pdf text-red-500';
      case 'doc':
      case 'docx':
        return 'fas fa-file-word text-blue-600';
      case 'html':
        return 'fas fa-globe text-blue-500';
      case 'txt':
        return 'fas fa-file-alt text-gray-500';
      default:
        return 'fas fa-file text-gray-500';
    }
  };

  const getRelevanceColor = (score: number) => {
    if (score >= 90) return 'bg-green-100 text-green-700';
    if (score >= 70) return 'bg-blue-100 text-blue-700';
    return 'bg-yellow-100 text-yellow-700';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric' 
    });
  };

  return (
    <Card className="p-6 result-card shadow-sm hover:shadow-md transition-all duration-200 fade-in" data-testid={`card-result-${result.id}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <i className={`${getFileIcon(result.fileType)} text-sm`} data-testid={`icon-file-${result.id}`}></i>
            <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded" data-testid={`badge-filetype-${result.id}`}>
              {result.fileType}
            </span>
            <span className="text-xs text-muted-foreground">•</span>
            <span className="text-xs text-muted-foreground" data-testid={`text-date-${result.id}`}>
              {formatDate(result.dateCreated)}
            </span>
          </div>
          <h3 
            className="text-lg font-semibold text-primary hover:text-primary/80 cursor-pointer mb-2"
            onClick={handleView}
            dangerouslySetInnerHTML={{ __html: result.highlightedTitle }}
            data-testid={`title-${result.id}`}
          />
          <p className="text-sm text-muted-foreground mb-2" data-testid={`url-${result.id}`}>
            {result.url}
          </p>
          <p 
            className="text-foreground leading-relaxed"
            dangerouslySetInnerHTML={{ __html: result.fragment }}
            data-testid={`fragment-${result.id}`}
          />
        </div>
        <div className="flex flex-col items-end space-y-2 ml-4">
          <div className="flex items-center space-x-1">
            <div className="flex text-yellow-400">
              {[...Array(5)].map((_, i) => (
                <i 
                  key={i}
                  className={`${i < Math.floor(result.rating) ? 'fas' : 'far'} fa-star text-xs`}
                  data-testid={`star-${result.id}-${i}`}
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground ml-1" data-testid={`rating-${result.id}`}>
              {result.rating.toFixed(1)}
            </span>
          </div>
          <div className={`text-xs text-muted-foreground px-2 py-1 rounded ${getRelevanceColor(result.relevanceScore)}`} data-testid={`relevance-${result.id}`}>
            {result.relevanceScore}% relevancia
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between pt-3 border-t border-border">
        <div className="flex items-center space-x-4 text-xs text-muted-foreground">
          <span data-testid={`downloads-${result.id}`}>
            <i className="fas fa-download mr-1"></i>
            {result.downloads} descargas
          </span>
          <span data-testid={`views-${result.id}`}>
            <i className="fas fa-eye mr-1"></i>
            {result.views.toLocaleString()} vistas
          </span>
          {result.pages && (
            <span data-testid={`pages-${result.id}`}>
              <i className="fas fa-file-alt mr-1"></i>
              {result.pages} páginas
            </span>
          )}
          {result.readingTime && (
            <span data-testid={`reading-time-${result.id}`}>
              <i className="fas fa-clock mr-1"></i>
              {result.readingTime} min lectura
            </span>
          )}
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsBookmarked(!isBookmarked)}
            className="text-muted-foreground hover:text-foreground transition-colors p-2"
            data-testid={`button-bookmark-${result.id}`}
          >
            <i className={`${isBookmarked ? 'fas' : 'far'} fa-bookmark`}></i>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-foreground transition-colors p-2"
            data-testid={`button-share-${result.id}`}
          >
            <i className="fas fa-share"></i>
          </Button>
          <Button
            onClick={result.fileType === 'HTML' ? handleView : handleDownload}
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-3 py-1 rounded-md text-xs font-medium transition-colors"
            disabled={viewMutation.isPending || downloadMutation.isPending}
            data-testid={`button-action-${result.id}`}
          >
            {result.fileType === 'HTML' ? 'Leer artículo' : 'Ver documento'}
          </Button>
        </div>
      </div>
    </Card>
  );
}
