import { Document, SearchRequest, SearchResult, SearchResponse } from "@shared/schema";
import { storage } from "../storage";

export class SearchEngine {
  private highlightText(text: string, searchTerms: string[]): string {
    let highlightedText = text;
    
    searchTerms.forEach(term => {
      const regex = new RegExp(`(${term})`, 'gi');
      highlightedText = highlightedText.replace(regex, '<span class="search-highlight">$1</span>');
    });
    
    return highlightedText;
  }

  private extractFragment(content: string, searchTerms: string[], maxLength: number = 300): string {
    const contentLower = content.toLowerCase();
    let bestPosition = 0;
    let bestScore = 0;

    // Find the position with the most search term matches
    for (let i = 0; i < content.length - maxLength; i += 50) {
      const fragment = contentLower.substring(i, i + maxLength);
      let score = 0;
      
      searchTerms.forEach(term => {
        const matches = (fragment.match(new RegExp(term.toLowerCase(), 'g')) || []).length;
        score += matches;
      });
      
      if (score > bestScore) {
        bestScore = score;
        bestPosition = i;
      }
    }

    let fragment = content.substring(bestPosition, bestPosition + maxLength);
    
    // Try to start at a word boundary
    const spaceIndex = fragment.indexOf(' ', 10);
    if (spaceIndex > 0 && bestPosition > 0) {
      fragment = fragment.substring(spaceIndex + 1);
    }
    
    // Try to end at a word boundary
    const lastSpaceIndex = fragment.lastIndexOf(' ', fragment.length - 10);
    if (lastSpaceIndex > 0) {
      fragment = fragment.substring(0, lastSpaceIndex);
    }
    
    return fragment.trim() + (bestPosition + maxLength < content.length ? '...' : '');
  }

  private calculateRelevanceScore(doc: Document, searchTerms: string[], exactPhrase?: string): number {
    let score = 0;
    const titleLower = doc.title.toLowerCase();
    const contentLower = doc.content.toLowerCase();
    const descriptionLower = (doc.description || '').toLowerCase();

    // Exact phrase matching (highest priority)
    if (exactPhrase) {
      const phraseLower = exactPhrase.toLowerCase();
      if (titleLower.includes(phraseLower)) score += 100;
      if (contentLower.includes(phraseLower)) score += 50;
      if (descriptionLower.includes(phraseLower)) score += 25;
    }

    // Individual term matching
    searchTerms.forEach(term => {
      const termLower = term.toLowerCase();
      
      // Title matches (weighted heavily)
      const titleMatches = (titleLower.match(new RegExp(termLower, 'g')) || []).length;
      score += titleMatches * 20;
      
      // Content matches
      const contentMatches = (contentLower.match(new RegExp(termLower, 'g')) || []).length;
      score += contentMatches * 2;
      
      // Description matches
      const descriptionMatches = (descriptionLower.match(new RegExp(termLower, 'g')) || []).length;
      score += descriptionMatches * 5;
      
      // Tag matches
      if (doc.tags?.some(tag => tag.toLowerCase().includes(termLower))) {
        score += 15;
      }
    });

    // Boost score based on document popularity
    score += Math.log((doc.views || 0) + 1) * 0.1;
    score += Math.log((doc.downloads || 0) + 1) * 0.2;
    score += (doc.rating || 0) * 2;

    return score;
  }

  private filterByExcludedWords(doc: Document, excludeWords: string[]): boolean {
    const searchableText = `${doc.title} ${doc.content} ${doc.description || ''}`.toLowerCase();
    
    return !excludeWords.some(word => 
      searchableText.includes(word.toLowerCase())
    );
  }

  private filterByFileType(doc: Document, fileType: string): boolean {
    if (!fileType || fileType === 'Todos los tipos') return true;
    return doc.fileType.toLowerCase() === fileType.toLowerCase();
  }

  private filterByDate(doc: Document, dateFilter: string): boolean {
    if (!dateFilter || dateFilter === 'Cualquier fecha') return true;
    
    const docDate = new Date(doc.dateCreated);
    const now = new Date();
    
    switch (dateFilter) {
      case 'Última semana':
        return (now.getTime() - docDate.getTime()) <= 7 * 24 * 60 * 60 * 1000;
      case 'Último mes':
        return (now.getTime() - docDate.getTime()) <= 30 * 24 * 60 * 60 * 1000;
      case 'Último año':
        return (now.getTime() - docDate.getTime()) <= 365 * 24 * 60 * 60 * 1000;
      default:
        return true;
    }
  }

  async search(request: SearchRequest): Promise<SearchResponse> {
    const startTime = Date.now();
    
    // Parse search terms
    const searchTerms = request.query.toLowerCase().split(' ').filter(term => term.length > 0);
    const excludeWords = request.excludeWords ? request.excludeWords.split(' ').filter(word => word.startsWith('-')).map(word => word.substring(1)) : [];
    
    // Get all documents
    const allDocuments = await storage.getAllDocuments();
    
    // Filter and score documents
    const scoredResults: (Document & { relevanceScore: number })[] = [];
    
    for (const doc of allDocuments) {
      // Apply filters
      if (!this.filterByExcludedWords(doc, excludeWords)) continue;
      if (!this.filterByFileType(doc, request.fileType || '')) continue;
      if (!this.filterByDate(doc, request.dateFilter || '')) continue;
      
      // Calculate relevance score
      const relevanceScore = this.calculateRelevanceScore(doc, searchTerms, request.exactPhrase);
      
      if (relevanceScore > 0) {
        scoredResults.push({ ...doc, relevanceScore });
      }
    }
    
    // Sort results
    scoredResults.sort((a, b) => {
      switch (request.sortBy) {
        case 'date_desc':
          return new Date(b.dateCreated).getTime() - new Date(a.dateCreated).getTime();
        case 'date_asc':
          return new Date(a.dateCreated).getTime() - new Date(b.dateCreated).getTime();
        case 'alphabetical':
          return a.title.localeCompare(b.title);
        case 'relevance':
        default:
          return b.relevanceScore - a.relevanceScore;
      }
    });
    
    // Pagination
    const totalResults = scoredResults.length;
    const totalPages = Math.ceil(totalResults / request.limit);
    const startIndex = (request.page - 1) * request.limit;
    const endIndex = startIndex + request.limit;
    const paginatedResults = scoredResults.slice(startIndex, endIndex);
    
    // Create search results with highlighting and fragments
    const results: SearchResult[] = paginatedResults.map(doc => ({
      ...doc,
      tags: doc.tags || [],
      relevanceScore: Math.round((doc.relevanceScore / Math.max(...scoredResults.map(r => r.relevanceScore))) * 100),
      highlightedTitle: this.highlightText(doc.title, searchTerms),
      highlightedContent: this.highlightText(doc.content, searchTerms),
      fragment: this.extractFragment(doc.content, searchTerms),
    }));
    
    const searchTime = (Date.now() - startTime) / 1000;
    
    return {
      results,
      totalResults,
      searchTime,
      currentPage: request.page,
      totalPages,
      hasNextPage: request.page < totalPages,
      hasPreviousPage: request.page > 1,
    };
  }
}

export const searchEngine = new SearchEngine();
