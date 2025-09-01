import { type Document, type InsertDocument } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getDocument(id: string): Promise<Document | undefined>;
  getAllDocuments(): Promise<Document[]>;
  createDocument(document: InsertDocument): Promise<Document>;
  searchDocuments(query: string): Promise<Document[]>;
  updateDocumentViews(id: string): Promise<void>;
  updateDocumentDownloads(id: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private documents: Map<string, Document>;

  constructor() {
    this.documents = new Map();
    this.seedDocuments();
  }

  private seedDocuments() {
    const sampleDocuments: InsertDocument[] = [
      {
        id: "doc1",
        title: "Introducción a los algoritmos de búsqueda",
        content: "Los algoritmos de búsqueda son fundamentales en ciencias de la computación. Este documento explora diferentes técnicas de indexación y búsqueda en estructuras de datos complejas, incluyendo árboles binarios y hash tables. Se analizan algoritmos como búsqueda lineal, búsqueda binaria, búsqueda por interpolación y búsqueda exponencial. También se cubren conceptos avanzados como índices invertidos, búsqueda difusa y algoritmos de aproximación para grandes conjuntos de datos.",
        url: "https://ejemplo.com/documentos/algoritmos-busqueda.pdf",
        fileType: "PDF",
        dateCreated: "2024-03-15",
        downloads: 324,
        views: 1200,
        rating: 4.2,
        pages: 25,
        readingTime: null,
        author: "Dr. María González",
        description: "Guía completa sobre algoritmos de búsqueda y estructuras de datos",
        tags: ["algoritmos", "búsqueda", "estructuras de datos", "programación"]
      },
      {
        id: "doc2",
        title: "Motores de búsqueda: Guía completa para desarrolladores",
        content: "Guía comprehensiva sobre cómo implementar algoritmos de búsqueda eficientes. Cubre desde conceptos básicos hasta técnicas avanzadas de indexación, ranking y optimización para grandes volúmenes de datos. Se exploran tecnologías como Elasticsearch, Apache Solr y algoritmos de machine learning para mejorar la relevancia de los resultados. Incluye ejemplos prácticos de implementación y casos de uso reales en aplicaciones web modernas.",
        url: "https://desarrolloweb.com/guias/motores-busqueda-completa",
        fileType: "HTML",
        dateCreated: "2024-03-12",
        downloads: 156,
        views: 2300,
        rating: 4.8,
        pages: null,
        readingTime: 15,
        author: "Carlos Ruiz",
        description: "Todo lo que necesitas saber sobre motores de búsqueda",
        tags: ["motores de búsqueda", "desarrollo web", "indexación", "SEO"]
      },
      {
        id: "doc3",
        title: "Estructuras de datos para algoritmos de búsqueda rápida",
        content: "Análisis detallado de diferentes estructuras de datos optimizadas para búsqueda. Se examinan árboles B+, índices invertidos y técnicas de hashing para mejorar el rendimiento de los algoritmos de búsqueda. El documento incluye comparaciones de complejidad temporal y espacial, así como implementaciones prácticas en diferentes lenguajes de programación. Se abordan casos especiales como búsqueda en tiempo real y optimizaciones para memoria limitada.",
        url: "https://academia.edu/papers/estructuras-datos-busqueda.docx",
        fileType: "DOCX",
        dateCreated: "2024-03-08",
        downloads: 89,
        views: 657,
        rating: 4.1,
        pages: 18,
        readingTime: null,
        author: "Prof. Ana Martínez",
        description: "Optimización de estructuras de datos para búsquedas eficientes",
        tags: ["estructuras de datos", "optimización", "algoritmos", "rendimiento"]
      },
      {
        id: "doc4",
        title: "Machine Learning en sistemas de búsqueda modernos",
        content: "Aplicación de técnicas de aprendizaje automático en motores de búsqueda. Se exploran algoritmos de ranking basados en ML, procesamiento de lenguaje natural para mejorar la comprensión de consultas, y sistemas de recomendación integrados. El documento cubre desde conceptos básicos de NLP hasta implementaciones avanzadas con redes neuronales y transformers para búsqueda semántica.",
        url: "https://research.ai/ml-search-systems.pdf",
        fileType: "PDF",
        dateCreated: "2024-03-05",
        downloads: 445,
        views: 1890,
        rating: 4.6,
        pages: 32,
        readingTime: null,
        author: "Dr. Luis Hernández",
        description: "Integración de IA en sistemas de búsqueda avanzados",
        tags: ["machine learning", "IA", "búsqueda semántica", "NLP"]
      },
      {
        id: "doc5",
        title: "Optimización de índices para búsquedas distribuidas",
        content: "Técnicas avanzadas para la construcción y mantenimiento de índices en sistemas distribuidos. Se cubren estrategias de particionamiento, replicación y sincronización de índices across múltiples nodos. El documento incluye casos de estudio de sistemas como Google Search, Amazon, y otros motores de búsqueda a gran escala, analizando arquitecturas y trade-offs de rendimiento.",
        url: "https://distributed-systems.org/search-indexing.html",
        fileType: "HTML",
        dateCreated: "2024-03-01",
        downloads: 234,
        views: 1456,
        rating: 4.4,
        pages: null,
        readingTime: 22,
        author: "Equipo de Arquitectura",
        description: "Escalabilidad y distribución en sistemas de búsqueda",
        tags: ["sistemas distribuidos", "indexación", "escalabilidad", "arquitectura"]
      }
    ];

    sampleDocuments.forEach(doc => {
      this.documents.set(doc.id, doc as Document);
    });
  }

  async getDocument(id: string): Promise<Document | undefined> {
    return this.documents.get(id);
  }

  async getAllDocuments(): Promise<Document[]> {
    return Array.from(this.documents.values());
  }

  async createDocument(insertDocument: InsertDocument): Promise<Document> {
    const id = insertDocument.id || randomUUID();
    const document: Document = { ...insertDocument, id, downloads: insertDocument.downloads || 0, views: insertDocument.views || 0, rating: insertDocument.rating || 0, tags: insertDocument.tags || [] };
    this.documents.set(id, document);
    return document;
  }

  async searchDocuments(query: string): Promise<Document[]> {
    const searchTerms = query.toLowerCase().split(' ').filter(term => term.length > 0);
    const results: Document[] = [];

    for (const doc of Array.from(this.documents.values())) {
      const searchableText = `${doc.title} ${doc.content} ${doc.description || ''} ${doc.author || ''} ${doc.tags?.join(' ') || ''}`.toLowerCase();
      
      let relevanceScore = 0;
      for (const term of searchTerms) {
        const titleMatches = (doc.title.toLowerCase().match(new RegExp(term, 'g')) || []).length;
        const contentMatches = (doc.content.toLowerCase().match(new RegExp(term, 'g')) || []).length;
        
        // Weight title matches higher than content matches
        relevanceScore += titleMatches * 10 + contentMatches * 1;
      }
      
      if (relevanceScore > 0) {
        results.push({ ...doc, relevanceScore } as Document & { relevanceScore: number });
      }
    }

    return results.sort((a: any, b: any) => b.relevanceScore - a.relevanceScore);
  }

  async updateDocumentViews(id: string): Promise<void> {
    const doc = this.documents.get(id);
    if (doc) {
      this.documents.set(id, { ...doc, views: (doc.views || 0) + 1 });
    }
  }

  async updateDocumentDownloads(id: string): Promise<void> {
    const doc = this.documents.get(id);
    if (doc) {
      this.documents.set(id, { ...doc, downloads: (doc.downloads || 0) + 1 });
    }
  }
}

export const storage = new MemStorage();
