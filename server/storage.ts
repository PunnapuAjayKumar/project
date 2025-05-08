import { users, type User, type InsertUser, games, type Game, gameResults, type GameResult, userStats, type UserStat, type InsertGameResult } from "@shared/schema";
import session from "express-session";
import createMemoryStore from "memorystore";

const MemoryStore = createMemoryStore(session);

// Interface for all storage operations
export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Game operations
  getGames(): Promise<Game[]>;
  getGameById(id: number): Promise<Game | undefined>;
  
  // Game results operations
  createGameResult(result: InsertGameResult): Promise<GameResult>;
  getGameResultsByUserId(userId: number): Promise<GameResult[]>;
  getRecentGameResultsByUserId(userId: number, limit: number): Promise<GameResult[]>;
  
  // User stats operations
  getUserStats(userId: number): Promise<UserStat | undefined>;
  updateUserStats(userId: number, stats: Partial<UserStat>): Promise<UserStat>;
  
  // Session store
  sessionStore: any; // Use any type to avoid SessionStore type issues
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private games: Map<number, Game>;
  private gameResults: Map<number, GameResult>;
  private userStats: Map<number, UserStat>;
  sessionStore: any; // Fix SessionStore type
  currentId: { users: number; games: number; gameResults: number; userStats: number };

  constructor() {
    this.users = new Map();
    this.games = new Map();
    this.gameResults = new Map();
    this.userStats = new Map();
    this.currentId = {
      users: 1,
      games: 1,
      gameResults: 1,
      userStats: 1,
    };
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000,
    });
    
    // Seed initial games
    this.seedGames();
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentId.users++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    
    // Create initial user stats
    await this.createUserStats(id);
    
    return user;
  }

  // Game operations
  async getGames(): Promise<Game[]> {
    return Array.from(this.games.values());
  }

  async getGameById(id: number): Promise<Game | undefined> {
    return this.games.get(id);
  }

  // Game results operations
  async createGameResult(result: InsertGameResult): Promise<GameResult> {
    const id = this.currentId.gameResults++;
    const gameResult: GameResult = { 
      ...result, 
      id,
      completedAt: new Date(),
      potentialDisability: result.potentialDisability || null,
      report: result.report || null
    };
    this.gameResults.set(id, gameResult);
    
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
    return Array.from(this.gameResults.values()).filter(
      (result) => result.userId === userId,
    );
  }

  async getRecentGameResultsByUserId(userId: number, limit: number): Promise<GameResult[]> {
    return Array.from(this.gameResults.values())
      .filter((result) => result.userId === userId)
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
      .slice(0, limit);
  }

  // User stats operations
  async getUserStats(userId: number): Promise<UserStat | undefined> {
    return Array.from(this.userStats.values()).find(
      (stat) => stat.userId === userId,
    );
  }

  async updateUserStats(userId: number, stats: Partial<UserStat>): Promise<UserStat> {
    const currentStats = await this.getUserStats(userId);
    
    if (!currentStats) {
      throw new Error("User stats not found");
    }
    
    const updatedStats: UserStat = {
      ...currentStats,
      ...stats,
    };
    
    this.userStats.set(currentStats.id, updatedStats);
    return updatedStats;
  }

  // Helper method to create initial user stats
  private async createUserStats(userId: number): Promise<UserStat> {
    const id = this.currentId.userStats++;
    const userStat: UserStat = {
      id,
      userId,
      gamesCompleted: 0,
      streakDays: 0,
      totalTimeMinutes: 0,
      improvementPercentage: null,
      lastPlayedAt: null,
    };
    
    this.userStats.set(id, userStat);
    return userStat;
  }

  // Seed initial games
  private seedGames() {
    const initialGames: Omit<Game, "id">[] = [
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

    initialGames.forEach((game) => {
      const id = this.currentId.games++;
      this.games.set(id, { ...game, id });
    });
  }
}

// Import our database storage implementation
import { DatabaseStorage } from './db-storage';

// Use our database storage instead of memory storage
export const storage = new DatabaseStorage();
