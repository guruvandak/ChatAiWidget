import { 
  users,
  websites, 
  websiteContent, 
  chatbots, 
  conversations,
  type Website, 
  type InsertWebsite,
  type WebsiteContent,
  type InsertWebsiteContent,
  type Chatbot,
  type InsertChatbot,
  type Conversation,
  type InsertConversation,
  type User,
  type InsertUser
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, count, sql } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Website methods
  getWebsites(userId: string): Promise<Website[]>;
  getWebsite(id: string): Promise<Website | undefined>;
  createWebsite(website: InsertWebsite): Promise<Website>;
  updateWebsiteStatus(id: string, status: string, errorMessage?: string): Promise<void>;
  updateWebsiteLastCrawled(id: string): Promise<void>;

  // Website content methods
  getWebsiteContent(websiteId: string): Promise<WebsiteContent[]>;
  createWebsiteContent(content: InsertWebsiteContent): Promise<WebsiteContent>;
  clearWebsiteContent(websiteId: string): Promise<void>;

  // Chatbot methods
  getChatbots(websiteId: string): Promise<Chatbot[]>;
  getChatbot(id: string): Promise<Chatbot | undefined>;
  getChatbotByApiKey(apiKey: string): Promise<Chatbot | undefined>;
  createChatbot(chatbot: InsertChatbot): Promise<Chatbot>;
  updateChatbot(id: string, updates: Partial<Chatbot>): Promise<Chatbot | undefined>;

  // Conversation methods
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  getConversations(chatbotId: string, limit?: number): Promise<Conversation[]>;

  // Analytics methods
  getDashboardStats(userId: string): Promise<{
    totalWebsites: number;
    activeChatbots: number;
    monthlyConversations: number;
    avgResponseTime: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getWebsites(userId: string): Promise<Website[]> {
    return await db
      .select()
      .from(websites)
      .where(eq(websites.userId, userId))
      .orderBy(desc(websites.createdAt));
  }

  async getWebsite(id: string): Promise<Website | undefined> {
    const [website] = await db
      .select()
      .from(websites)
      .where(eq(websites.id, id));
    return website || undefined;
  }

  async createWebsite(website: InsertWebsite): Promise<Website> {
    const [newWebsite] = await db
      .insert(websites)
      .values(website)
      .returning();
    return newWebsite;
  }

  async updateWebsiteStatus(id: string, status: string, errorMessage?: string): Promise<void> {
    await db
      .update(websites)
      .set({ 
        status, 
        errorMessage,
        lastCrawled: status === "active" ? new Date() : undefined
      })
      .where(eq(websites.id, id));
  }

  async updateWebsiteLastCrawled(id: string): Promise<void> {
    await db
      .update(websites)
      .set({ lastCrawled: new Date() })
      .where(eq(websites.id, id));
  }

  async getWebsiteContent(websiteId: string): Promise<WebsiteContent[]> {
    return await db
      .select()
      .from(websiteContent)
      .where(eq(websiteContent.websiteId, websiteId))
      .orderBy(desc(websiteContent.createdAt));
  }

  async createWebsiteContent(content: InsertWebsiteContent): Promise<WebsiteContent> {
    const [newContent] = await db
      .insert(websiteContent)
      .values(content)
      .returning();
    return newContent;
  }

  async clearWebsiteContent(websiteId: string): Promise<void> {
    await db
      .delete(websiteContent)
      .where(eq(websiteContent.websiteId, websiteId));
  }

  async getChatbots(websiteId: string): Promise<Chatbot[]> {
    return await db
      .select()
      .from(chatbots)
      .where(eq(chatbots.websiteId, websiteId))
      .orderBy(desc(chatbots.createdAt));
  }

  async getChatbot(id: string): Promise<Chatbot | undefined> {
    const [chatbot] = await db
      .select()
      .from(chatbots)
      .where(eq(chatbots.id, id));
    return chatbot || undefined;
  }

  async getChatbotByApiKey(apiKey: string): Promise<Chatbot | undefined> {
    const [chatbot] = await db
      .select()
      .from(chatbots)
      .where(eq(chatbots.apiKey, apiKey));
    return chatbot || undefined;
  }

  async createChatbot(chatbot: InsertChatbot): Promise<Chatbot> {
    const apiKey = `cb_${randomUUID().replace(/-/g, '')}`;
    const [newChatbot] = await db
      .insert(chatbots)
      .values({ ...chatbot, apiKey })
      .returning();
    return newChatbot;
  }

  async updateChatbot(id: string, updates: Partial<Chatbot>): Promise<Chatbot | undefined> {
    const [updatedChatbot] = await db
      .update(chatbots)
      .set(updates)
      .where(eq(chatbots.id, id))
      .returning();
    return updatedChatbot || undefined;
  }

  async createConversation(conversation: InsertConversation): Promise<Conversation> {
    const [newConversation] = await db
      .insert(conversations)
      .values(conversation)
      .returning();
    return newConversation;
  }

  async getConversations(chatbotId: string, limit = 50): Promise<Conversation[]> {
    return await db
      .select()
      .from(conversations)
      .where(eq(conversations.chatbotId, chatbotId))
      .orderBy(desc(conversations.createdAt))
      .limit(limit);
  }

  async getDashboardStats(userId: string): Promise<{
    totalWebsites: number;
    activeChatbots: number;
    monthlyConversations: number;
    avgResponseTime: number;
  }> {
    // Get total websites
    const [totalWebsitesResult] = await db
      .select({ count: count() })
      .from(websites)
      .where(eq(websites.userId, userId));

    // Get active chatbots
    const [activeChatbotsResult] = await db
      .select({ count: count() })
      .from(chatbots)
      .innerJoin(websites, eq(chatbots.websiteId, websites.id))
      .where(and(eq(websites.userId, userId), eq(chatbots.isActive, true)));

    // Get monthly conversations (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [monthlyConversationsResult] = await db
      .select({ count: count() })
      .from(conversations)
      .innerJoin(chatbots, eq(conversations.chatbotId, chatbots.id))
      .innerJoin(websites, eq(chatbots.websiteId, websites.id))
      .where(and(
        eq(websites.userId, userId),
        sql`${conversations.createdAt} >= ${thirtyDaysAgo}`
      ));

    // Get average response time
    const [avgResponseTimeResult] = await db
      .select({ avgTime: sql<number>`AVG(${conversations.responseTime})` })
      .from(conversations)
      .innerJoin(chatbots, eq(conversations.chatbotId, chatbots.id))
      .innerJoin(websites, eq(chatbots.websiteId, websites.id))
      .where(and(
        eq(websites.userId, userId),
        sql`${conversations.createdAt} >= ${thirtyDaysAgo}`
      ));

    return {
      totalWebsites: totalWebsitesResult.count,
      activeChatbots: activeChatbotsResult.count,
      monthlyConversations: monthlyConversationsResult.count,
      avgResponseTime: avgResponseTimeResult.avgTime || 0,
    };
  }
}

export const storage = new DatabaseStorage();
