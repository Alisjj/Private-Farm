import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  integer,
  decimal,
  date,
  text,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (mandatory for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role", { length: 20 }).notNull().default('supervisor'), // 'owner' or 'supervisor'
  fullName: varchar("full_name").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Houses/Coops table
export const houses = pgTable("houses", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  houseName: varchar("house_name", { length: 50 }).notNull(),
  capacity: integer("capacity").notNull(),
  currentBirdCount: integer("current_bird_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Daily production logs
export const dailyLogs = pgTable("daily_logs", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  logDate: date("log_date").notNull(),
  houseId: integer("house_id").references(() => houses.id).notNull(),
  eggsTotal: integer("eggs_total").notNull().default(0),
  eggsGradeA: integer("eggs_grade_a").notNull().default(0),
  eggsGradeB: integer("eggs_grade_b").notNull().default(0),
  eggsGradeC: integer("eggs_grade_c").notNull().default(0),
  feedGivenKg: decimal("feed_given_kg", { precision: 8, scale: 2 }).notNull().default('0'),
  mortalityCount: integer("mortality_count").notNull().default(0),
  notes: text("notes"),
  supervisorId: varchar("supervisor_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Customer management
export const customers = pgTable("customers", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  customerName: varchar("customer_name", { length: 100 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 100 }),
  address: text("address"),
  preferredContact: varchar("preferred_contact", { length: 20 }).default('phone'),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Sales records
export const sales = pgTable("sales", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  saleDate: date("sale_date").notNull(),
  customerId: integer("customer_id").references(() => customers.id).notNull(),
  gradeAQty: integer("grade_a_qty").default(0),
  gradeAPrice: decimal("grade_a_price", { precision: 8, scale: 2 }).default('0'),
  gradeBQty: integer("grade_b_qty").default(0),
  gradeBPrice: decimal("grade_b_price", { precision: 8, scale: 2 }).default('0'),
  gradeCQty: integer("grade_c_qty").default(0),
  gradeCPrice: decimal("grade_c_price", { precision: 8, scale: 2 }).default('0'),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  paymentMethod: varchar("payment_method", { length: 20 }).notNull(), // 'cash', 'transfer', 'check'
  paymentStatus: varchar("payment_status", { length: 20 }).notNull().default('pending'), // 'paid', 'pending'
  supervisorId: varchar("supervisor_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Daily cost calculations (auto-generated)
export const dailyCosts = pgTable("daily_costs", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  costDate: date("cost_date").notNull().unique(),
  totalFeedCost: decimal("total_feed_cost", { precision: 10, scale: 2 }).notNull(),
  totalEggsProduced: integer("total_eggs_produced").notNull(),
  feedCostPerEgg: decimal("feed_cost_per_egg", { precision: 8, scale: 4 }).notNull(),
  fixedCostPerEgg: decimal("fixed_cost_per_egg", { precision: 8, scale: 4 }).notNull(),
  healthCostPerEgg: decimal("health_cost_per_egg", { precision: 8, scale: 4 }).default('0'),
  totalCostPerEgg: decimal("total_cost_per_egg", { precision: 8, scale: 4 }).notNull(),
  suggestedPriceGradeA: decimal("suggested_price_grade_a", { precision: 8, scale: 2 }),
  suggestedPriceGradeB: decimal("suggested_price_grade_b", { precision: 8, scale: 2 }),
  suggestedPriceGradeC: decimal("suggested_price_grade_c", { precision: 8, scale: 2 }),
  calculatedAt: timestamp("calculated_at").defaultNow(),
});

// Relations
export const housesRelations = relations(houses, ({ many }) => ({
  dailyLogs: many(dailyLogs),
}));

export const dailyLogsRelations = relations(dailyLogs, ({ one }) => ({
  house: one(houses, {
    fields: [dailyLogs.houseId],
    references: [houses.id],
  }),
  supervisor: one(users, {
    fields: [dailyLogs.supervisorId],
    references: [users.id],
  }),
}));

export const customersRelations = relations(customers, ({ many }) => ({
  sales: many(sales),
}));

export const salesRelations = relations(sales, ({ one }) => ({
  customer: one(customers, {
    fields: [sales.customerId],
    references: [customers.id],
  }),
  supervisor: one(users, {
    fields: [sales.supervisorId],
    references: [users.id],
  }),
}));

export const usersRelations = relations(users, ({ many }) => ({
  dailyLogs: many(dailyLogs),
  sales: many(sales),
}));

// Insert schemas
export const insertHouseSchema = createInsertSchema(houses).omit({
  id: true,
  createdAt: true,
});

export const insertDailyLogSchema = createInsertSchema(dailyLogs).omit({
  id: true,
  createdAt: true,
});

export const insertCustomerSchema = createInsertSchema(customers).omit({
  id: true,
  createdAt: true,
});

export const insertSaleSchema = createInsertSchema(sales).omit({
  id: true,
  createdAt: true,
});

export const insertDailyCostSchema = createInsertSchema(dailyCosts).omit({
  id: true,
  calculatedAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type House = typeof houses.$inferSelect;
export type InsertHouse = z.infer<typeof insertHouseSchema>;
export type DailyLog = typeof dailyLogs.$inferSelect;
export type InsertDailyLog = z.infer<typeof insertDailyLogSchema>;
export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type Sale = typeof sales.$inferSelect;
export type InsertSale = z.infer<typeof insertSaleSchema>;
export type DailyCost = typeof dailyCosts.$inferSelect;
export type InsertDailyCost = z.infer<typeof insertDailyCostSchema>;
