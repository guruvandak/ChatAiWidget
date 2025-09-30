import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateChatbotResponse, generateEmbedCode } from "./openai";
import { insertWebsiteSchema, insertChatbotSchema } from "@shared/schema";
import { spawn } from "child_process";
import path from "path";

export async function registerRoutes(app: Express): Promise<Server> {
  // Website routes
  app.get("/api/websites", async (req, res) => {
    try {
      // For now, using a default user ID - in production this would come from authentication
      const userId = "default-user";
      const websites = await storage.getWebsites(userId);
      res.json(websites);
    } catch (error) {
      console.error("Error fetching websites:", error);
      res.status(500).json({ message: "Failed to fetch websites" });
    }
  });

  app.post("/api/websites", async (req, res) => {
    try {
      const validatedData = insertWebsiteSchema.parse({
        ...req.body,
        userId: "default-user" // For now, using a default user ID
      });

      const website = await storage.createWebsite(validatedData);
      
      // Start crawling process
      crawlWebsite(website.id, website.url, website.crawlDepth);
      
      res.json(website);
    } catch (error) {
      console.error("Error creating website:", error);
      res.status(400).json({ message: "Failed to create website" });
    }
  });

  app.get("/api/websites/:id", async (req, res) => {
    try {
      const website = await storage.getWebsite(req.params.id);
      if (!website) {
        return res.status(404).json({ message: "Website not found" });
      }
      res.json(website);
    } catch (error) {
      console.error("Error fetching website:", error);
      res.status(500).json({ message: "Failed to fetch website" });
    }
  });

  // Chatbot routes
  app.get("/api/websites/:websiteId/chatbots", async (req, res) => {
    try {
      const chatbots = await storage.getChatbots(req.params.websiteId);
      res.json(chatbots);
    } catch (error) {
      console.error("Error fetching chatbots:", error);
      res.status(500).json({ message: "Failed to fetch chatbots" });
    }
  });

  app.post("/api/websites/:websiteId/chatbots", async (req, res) => {
    try {
      const validatedData = insertChatbotSchema.parse({
        ...req.body,
        websiteId: req.params.websiteId
      });

      const chatbot = await storage.createChatbot(validatedData);
      res.json(chatbot);
    } catch (error) {
      console.error("Error creating chatbot:", error);
      res.status(400).json({ message: "Failed to create chatbot" });
    }
  });

  app.get("/api/chatbots/:id/embed-code", async (req, res) => {
    try {
      const chatbot = await storage.getChatbot(req.params.id);
      if (!chatbot) {
        return res.status(404).json({ message: "Chatbot not found" });
      }

      const embedCode = await generateEmbedCode({
        apiKey: chatbot.apiKey,
        theme: chatbot.theme,
        position: chatbot.position,
        primaryColor: chatbot.primaryColor || '#3b82f6'
      });
      res.json({ embedCode });
    } catch (error) {
      console.error("Error generating embed code:", error);
      res.status(500).json({ message: "Failed to generate embed code" });
    }
  });

  // Chat API endpoint for widget
  app.post("/api/chat", async (req, res) => {
    try {
      const { apiKey, message, sessionId } = req.body;

      if (!apiKey || !message) {
        return res.status(400).json({ message: "API key and message are required" });
      }

      const chatbot = await storage.getChatbotByApiKey(apiKey);
      if (!chatbot) {
        return res.status(401).json({ message: "Invalid API key" });
      }

      // Get website content for context
      const websiteContent = await storage.getWebsiteContent(chatbot.websiteId);
      const contentText = websiteContent.map(content => content.content).join('\n\n');

      // Get recent conversation history
      const recentConversations = await storage.getConversations(chatbot.id, 5);
      const chatHistory = recentConversations.reverse().map(conv => ({
        message: conv.message,
        response: conv.response
      }));

      // Generate response using OpenAI
      const { response, responseTime } = await generateChatbotResponse(
        message,
        contentText,
        chatHistory
      );

      // Save conversation
      await storage.createConversation({
        chatbotId: chatbot.id,
        sessionId: sessionId || 'anonymous',
        message,
        response,
        responseTime
      });

      res.json({ response });
    } catch (error) {
      console.error("Error processing chat message:", error);
      res.status(500).json({ message: "Failed to process message" });
    }
  });

  // Dashboard stats
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const userId = "default-user"; // For now, using a default user ID
      const stats = await storage.getDashboardStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Content routes
  app.get("/api/websites/:websiteId/content", async (req, res) => {
    try {
      const content = await storage.getWebsiteContent(req.params.websiteId);
      res.json(content);
    } catch (error) {
      console.error("Error fetching website content:", error);
      res.status(500).json({ message: "Failed to fetch website content" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

async function crawlWebsite(websiteId: string, url: string, depth: number) {
  try {
    await storage.updateWebsiteStatus(websiteId, "crawling");

    const pythonPath = process.env.PYTHON_PATH || "python3";
    const crawlerPath = path.join(process.cwd(), "server", "crawler.py");
    
    const crawler = spawn(pythonPath, [crawlerPath, url, depth.toString()]);
    
    let outputData = "";
    let errorData = "";

    crawler.stdout.on("data", (data) => {
      outputData += data.toString();
    });

    crawler.stderr.on("data", (data) => {
      errorData += data.toString();
      console.log("Crawler progress:", data.toString());
    });

    crawler.on("close", async (code) => {
      if (code === 0) {
        try {
          const crawledData = JSON.parse(outputData);
          
          // Clear existing content
          await storage.clearWebsiteContent(websiteId);
          
          // Save new content
          for (const page of crawledData) {
            await storage.createWebsiteContent({
              websiteId,
              url: page.url,
              title: page.title,
              content: page.content,
              metadata: page.metadata
            });
          }
          
          await storage.updateWebsiteStatus(websiteId, "active");
          console.log(`Website ${websiteId} crawled successfully. Found ${crawledData.length} pages.`);
        } catch (error) {
          console.error("Error processing crawled data:", error);
          await storage.updateWebsiteStatus(websiteId, "error", "Failed to process crawled data");
        }
      } else {
        console.error("Crawler failed:", errorData);
        await storage.updateWebsiteStatus(websiteId, "error", errorData);
      }
    });

  } catch (error) {
    console.error("Error starting crawler:", error);
    await storage.updateWebsiteStatus(websiteId, "error", "Failed to start crawling process");
  }
}
