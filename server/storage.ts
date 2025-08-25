import {
  users,
  houses,
  dailyLogs,
  customers,
  sales,
  dailyCosts,
  type User,
  type UpsertUser,
  type House,
  type InsertHouse,
  type DailyLog,
  type InsertDailyLog,
  type Customer,
  type InsertCustomer,
  type Sale,
  type InsertSale,
  type DailyCost,
  type InsertDailyCost,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte, sql } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // House operations
  getHouses(): Promise<House[]>;
  createHouse(house: InsertHouse): Promise<House>;
  updateHouse(id: number, house: Partial<InsertHouse>): Promise<House>;
  
  // Daily log operations
  getDailyLogs(date?: string, houseId?: number): Promise<DailyLog[]>;
  createDailyLog(log: InsertDailyLog): Promise<DailyLog>;
  updateDailyLog(id: number, log: Partial<InsertDailyLog>): Promise<DailyLog>;
  
  // Customer operations
  getCustomers(): Promise<Customer[]>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: number, customer: Partial<InsertCustomer>): Promise<Customer>;
  
  // Sales operations
  getSales(startDate?: string, endDate?: string, customerId?: number): Promise<Sale[]>;
  createSale(sale: InsertSale): Promise<Sale>;
  updateSale(id: number, sale: Partial<InsertSale>): Promise<Sale>;
  
  // Cost operations
  getDailyCosts(startDate?: string, endDate?: string): Promise<DailyCost[]>;
  calculateDailyCost(date: string): Promise<DailyCost>;
  
  // Analytics operations
  getProductionStats(startDate: string, endDate: string): Promise<any>;
  getSalesStats(startDate: string, endDate: string): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // House operations
  async getHouses(): Promise<House[]> {
    return await db.select().from(houses).orderBy(houses.houseName);
  }

  async createHouse(house: InsertHouse): Promise<House> {
    const [newHouse] = await db.insert(houses).values(house).returning();
    return newHouse;
  }

  async updateHouse(id: number, house: Partial<InsertHouse>): Promise<House> {
    const [updatedHouse] = await db
      .update(houses)
      .set(house)
      .where(eq(houses.id, id))
      .returning();
    return updatedHouse;
  }

  // Daily log operations
  async getDailyLogs(date?: string, houseId?: number): Promise<DailyLog[]> {
    let query = db.select().from(dailyLogs);
    
    const conditions = [];
    if (date) {
      conditions.push(eq(dailyLogs.logDate, date));
    }
    if (houseId) {
      conditions.push(eq(dailyLogs.houseId, houseId));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(dailyLogs.logDate), dailyLogs.houseId);
  }

  async createDailyLog(log: InsertDailyLog): Promise<DailyLog> {
    const [newLog] = await db.insert(dailyLogs).values(log).returning();
    return newLog;
  }

  async updateDailyLog(id: number, log: Partial<InsertDailyLog>): Promise<DailyLog> {
    const [updatedLog] = await db
      .update(dailyLogs)
      .set(log)
      .where(eq(dailyLogs.id, id))
      .returning();
    return updatedLog;
  }

  // Customer operations
  async getCustomers(): Promise<Customer[]> {
    return await db.select().from(customers).where(eq(customers.isActive, true)).orderBy(customers.customerName);
  }

  async createCustomer(customer: InsertCustomer): Promise<Customer> {
    const [newCustomer] = await db.insert(customers).values(customer).returning();
    return newCustomer;
  }

  async updateCustomer(id: number, customer: Partial<InsertCustomer>): Promise<Customer> {
    const [updatedCustomer] = await db
      .update(customers)
      .set(customer)
      .where(eq(customers.id, id))
      .returning();
    return updatedCustomer;
  }

  // Sales operations
  async getSales(startDate?: string, endDate?: string, customerId?: number): Promise<Sale[]> {
    let query = db.select().from(sales);
    
    const conditions = [];
    if (startDate) {
      conditions.push(gte(sales.saleDate, startDate));
    }
    if (endDate) {
      conditions.push(lte(sales.saleDate, endDate));
    }
    if (customerId) {
      conditions.push(eq(sales.customerId, customerId));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(sales.saleDate));
  }

  async createSale(sale: InsertSale): Promise<Sale> {
    const [newSale] = await db.insert(sales).values(sale).returning();
    return newSale;
  }

  async updateSale(id: number, sale: Partial<InsertSale>): Promise<Sale> {
    const [updatedSale] = await db
      .update(sales)
      .set(sale)
      .where(eq(sales.id, id))
      .returning();
    return updatedSale;
  }

  // Cost operations
  async getDailyCosts(startDate?: string, endDate?: string): Promise<DailyCost[]> {
    let query = db.select().from(dailyCosts);
    
    const conditions = [];
    if (startDate) {
      conditions.push(gte(dailyCosts.costDate, startDate));
    }
    if (endDate) {
      conditions.push(lte(dailyCosts.costDate, endDate));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(dailyCosts.costDate));
  }

  async calculateDailyCost(date: string): Promise<DailyCost> {
    // Simple cost calculation - in a real system this would be more complex
    const logs = await this.getDailyLogs(date);
    
    const totalEggs = logs.reduce((sum, log) => sum + log.eggsTotal, 0);
    const totalFeed = logs.reduce((sum, log) => sum + parseFloat(log.feedGivenKg || '0'), 0);
    
    // Basic calculations (simplified)
    const feedCostPerKg = 0.50; // $0.50 per kg
    const totalFeedCost = totalFeed * feedCostPerKg;
    const feedCostPerEgg = totalEggs > 0 ? totalFeedCost / totalEggs : 0;
    const fixedCostPerEgg = 0.05; // $0.05 fixed cost per egg
    const totalCostPerEgg = feedCostPerEgg + fixedCostPerEgg;
    
    const costData: InsertDailyCost = {
      costDate: date,
      totalFeedCost: totalFeedCost.toString(),
      totalEggsProduced: totalEggs,
      feedCostPerEgg: feedCostPerEgg.toString(),
      fixedCostPerEgg: fixedCostPerEgg.toString(),
      totalCostPerEgg: totalCostPerEgg.toString(),
      suggestedPriceGradeA: (totalCostPerEgg * 1.25).toString(), // 25% markup
      suggestedPriceGradeB: (totalCostPerEgg * 1.20).toString(), // 20% markup
      suggestedPriceGradeC: (totalCostPerEgg * 1.15).toString(), // 15% markup
    };

    const [cost] = await db
      .insert(dailyCosts)
      .values(costData)
      .onConflictDoUpdate({
        target: dailyCosts.costDate,
        set: costData,
      })
      .returning();
    
    return cost;
  }

  // Analytics operations
  async getProductionStats(startDate: string, endDate: string): Promise<any> {
    const result = await db
      .select({
        date: dailyLogs.logDate,
        totalEggs: sql<number>`sum(${dailyLogs.eggsTotal})`,
        gradeA: sql<number>`sum(${dailyLogs.eggsGradeA})`,
        gradeB: sql<number>`sum(${dailyLogs.eggsGradeB})`,
        gradeC: sql<number>`sum(${dailyLogs.eggsGradeC})`,
      })
      .from(dailyLogs)
      .where(and(gte(dailyLogs.logDate, startDate), lte(dailyLogs.logDate, endDate)))
      .groupBy(dailyLogs.logDate)
      .orderBy(dailyLogs.logDate);
    
    return result;
  }

  async getSalesStats(startDate: string, endDate: string): Promise<any> {
    const result = await db
      .select({
        date: sales.saleDate,
        totalAmount: sql<number>`sum(${sales.totalAmount})`,
        totalQuantity: sql<number>`sum(${sales.gradeAQty} + ${sales.gradeBQty} + ${sales.gradeCQty})`,
      })
      .from(sales)
      .where(and(gte(sales.saleDate, startDate), lte(sales.saleDate, endDate)))
      .groupBy(sales.saleDate)
      .orderBy(sales.saleDate);
    
    return result;
  }
}

export const storage = new DatabaseStorage();
