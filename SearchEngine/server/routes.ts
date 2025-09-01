import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { searchEngine } from "./services/searchEngine";
import { searchRequestSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Search endpoint
  app.post("/api/search", async (req, res) => {
    try {
      const searchRequest = searchRequestSchema.parse(req.body);
      const searchResponse = await searchEngine.search(searchRequest);
      res.json(searchResponse);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ 
          message: "Invalid search request", 
          errors: error.errors 
        });
      } else {
        console.error("Search error:", error);
        res.status(500).json({ 
          message: "Internal server error during search" 
        });
      }
    }
  });

  // Get document by ID
  app.get("/api/documents/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const document = await storage.getDocument(id);
      
      if (!document) {
        res.status(404).json({ message: "Document not found" });
        return;
      }
      
      res.json(document);
    } catch (error) {
      console.error("Get document error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Update document views
  app.post("/api/documents/:id/view", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.updateDocumentViews(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Update views error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Update document downloads
  app.post("/api/documents/:id/download", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.updateDocumentDownloads(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Update downloads error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get search statistics
  app.get("/api/stats", async (req, res) => {
    try {
      const documents = await storage.getAllDocuments();
      const stats = {
        totalDocuments: documents.length,
        totalViews: documents.reduce((sum, doc) => sum + doc.views, 0),
        totalDownloads: documents.reduce((sum, doc) => sum + doc.downloads, 0),
        averageRating: documents.reduce((sum, doc) => sum + doc.rating, 0) / documents.length,
      };
      
      res.json(stats);
    } catch (error) {
      console.error("Get stats error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
