import { pgTable, text, varchar, integer, real, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const documents = pgTable("documents", {
  id: varchar("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  url: text("url").notNull(),
  fileType: text("file_type").notNull(),
  dateCreated: text("date_created").notNull(),
  downloads: integer("downloads").default(0).notNull(),
  views: integer("views").default(0).notNull(),
  rating: real("rating").default(0).notNull(),
  pages: integer("pages"),
  readingTime: integer("reading_time"),
  author: text("author"),
  description: text("description"),
  tags: jsonb("tags").$type<string[]>().default([]).notNull(),
});

export const insertDocumentSchema = createInsertSchema(documents);
export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Document = typeof documents.$inferSelect;

export const searchResultSchema = z.object({
  id: z.string(),
  title: z.string(),
  content: z.string(),
  url: z.string(),
  fileType: z.string(),
  dateCreated: z.string(),
  downloads: z.number(),
  views: z.number(),
  rating: z.number(),
  pages: z.number().nullable(),
  readingTime: z.number().nullable(),
  author: z.string().nullable(),
  description: z.string().nullable(),
  tags: z.array(z.string()),
  relevanceScore: z.number(),
  highlightedTitle: z.string(),
  highlightedContent: z.string(),
  fragment: z.string(),
});

export type SearchResult = z.infer<typeof searchResultSchema>;

export const searchRequestSchema = z.object({
  query: z.string().min(1),
  exactPhrase: z.string().optional(),
  excludeWords: z.string().optional(),
  fileType: z.string().optional(),
  dateFilter: z.string().optional(),
  sortBy: z.enum(["relevance", "date_desc", "date_asc", "alphabetical"]).default("relevance"),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(50).default(10),
});

export type SearchRequest = z.infer<typeof searchRequestSchema>;

export const searchResponseSchema = z.object({
  results: z.array(searchResultSchema),
  totalResults: z.number(),
  searchTime: z.number(),
  currentPage: z.number(),
  totalPages: z.number(),
  hasNextPage: z.boolean(),
  hasPreviousPage: z.boolean(),
});

export type SearchResponse = z.infer<typeof searchResponseSchema>;
