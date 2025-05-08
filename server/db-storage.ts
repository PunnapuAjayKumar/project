import { users, type User, type InsertUser, games, type Game, gameResults, type GameResult, userStats, type UserStat, type InsertGameResult } from "@shared/schema";
import session from "express-session";
import { db, pool } from "./db";
import { eq, desc, sql } from "drizzle-orm";
import connectPg from "connect-pg-simple";
import { IStorage } from "./storage";

const PostgresSessionStore = connectPg(session);

export class DatabaseStorage implements IStorage {
  sessionStore: any; // Fix for SessionStore type

  constructor() {
    this.sessionStore = new PostgresSessionStore({
      pool, 
      createTableIfMissing: true
    });
    
    // Seed initial games if none exist
    this.seedGamesIfNeeded();
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    
    // Create initial user stats
    await this.createUserStats(user.id);
    
    return user;
  }

  async getGames(): Promise<Game[]> {
    return await db.select().from(games);
  }

  async getGameById(id: number): Promise<Game | undefined> {
    const [game] = await db.select().from(games).where(eq(games.id, id));
    return game;
  }

  async createGameResult(result: InsertGameResult): Promise<GameResult> {
    // Don't set completedAt explicitly, let the default value handle it
    const [gameResult] = await db.insert(gameResults)
      .values(result)
      .returning();
    
    // Update user stats
    const userStat = await this.getUserStats(result.userId);
    if (userStat) {
      await this.updateUserStats(result.userId, {
        gamesCompleted: userStat.gamesCompleted + 1,
        totalTimeMinutes: userStat.totalTimeMinutes + 5, // Assuming 5 minutes per game
        lastPlayedAt: new Date(),
      });
    }
    
    return gameResult;
  }

  async getGameResultsByUserId(userId: number): Promise<GameResult[]> {
    return await db.select()
      .from(gameResults)
      .where(eq(gameResults.userId, userId))
      .orderBy(desc(gameResults.completedAt));
  }

  async getRecentGameResultsByUserId(userId: number, limit: number): Promise<GameResult[]> {
    return await db.select()
      .from(gameResults)
      .where(eq(gameResults.userId, userId))
      .orderBy(desc(gameResults.completedAt))
      .limit(limit);
  }

  async getUserStats(userId: number): Promise<UserStat | undefined> {
    const [stats] = await db.select()
      .from(userStats)
      .where(eq(userStats.userId, userId));
    return stats;
  }

  async updateUserStats(userId: number, stats: Partial<UserStat>): Promise<UserStat> {
    const currentStats = await this.getUserStats(userId);
    
    if (!currentStats) {
      return this.createUserStats(userId);
    }
    
    // Update the user stats
    const [updatedStats] = await db.update(userStats)
      .set(stats)
      .where(eq(userStats.id, currentStats.id))
      .returning();
    
    return updatedStats;
  }

  private async createUserStats(userId: number): Promise<UserStat> {
    const [userStat] = await db.insert(userStats)
      .values({
        userId,
        gamesCompleted: 0,
        streakDays: 0,
        totalTimeMinutes: 0,
        improvementPercentage: null,
        lastPlayedAt: null,
      })
      .returning();
    
    return userStat;
  }

  private async seedGamesIfNeeded() {
    // Check if games already exist
    const existingGames = await db.select().from(games);
    
    if (existingGames.length === 0) {
      // Seed initial games if none exist
      const initialGames = [
        {
          name: "Memory Challenge",
          description: "Test and improve your memory recall abilities.",
          type: "memory",
          difficulty: "Medium",
          durationMinutes: 5,
          iconName: "brain",
          iconColor: "primary",
        },
        {
          name: "Attention Focus",
          description: "Enhance your concentration and attention span.",
          type: "attention",
          difficulty: "Easy",
          durationMinutes: 3,
          iconName: "focus",
          iconColor: "info",
        },
        {
          name: "Speed Processor",
          description: "Improve your information processing speed.",
          type: "processing",
          difficulty: "Hard",
          durationMinutes: 4,
          iconName: "timer-flash",
          iconColor: "accent",
        },
        {
          name: "Problem Solver",
          description: "Develop critical thinking and problem-solving skills.",
          type: "problem-solving",
          difficulty: "Medium",
          durationMinutes: 6,
          iconName: "puzzle",
          iconColor: "secondary",
        },
      ];
      
      await db.insert(games).values(initialGames);
    }
  }
}