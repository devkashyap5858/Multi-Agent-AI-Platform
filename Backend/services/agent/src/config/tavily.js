import { TavilySearch } from "@langchain/tavily";

// CREATE SEARCH TOOL BY USING TAVILY SEARCH
export const searchTool = new TavilySearch({
  maxResults: 3,
  topic: "general",
  includeAnswer: true,
  includeImages: true,
  includeImageDescriptions: false,
  searchDepth: "basic",
});
