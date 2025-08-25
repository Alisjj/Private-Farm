import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import {
  insertHouseSchema,
  insertDailyLogSchema,
  insertCustomerSchema,
  insertSaleSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Houses routes
  app.get("/api/houses", isAuthenticated, async (req, res) => {
    try {
      const houses = await storage.getHouses();
      res.json(houses);
    } catch (error) {
      console.error("Error fetching houses:", error);
      res.status(500).json({ message: "Failed to fetch houses" });
    }
  });

  app.post("/api/houses", isAuthenticated, async (req, res) => {
    try {
      const houseData = insertHouseSchema.parse(req.body);
      const house = await storage.createHouse(houseData);
      res.json(house);
    } catch (error) {
      console.error("Error creating house:", error);
      res.status(400).json({ message: "Invalid house data" });
    }
  });

  // Daily logs routes
  app.get("/api/daily-logs", isAuthenticated, async (req, res) => {
    try {
      const { date, houseId } = req.query;
      const logs = await storage.getDailyLogs(
        date as string,
        houseId ? parseInt(houseId as string) : undefined,
      );
      res.json(logs);
    } catch (error) {
      console.error("Error fetching daily logs:", error);
      res.status(500).json({ message: "Failed to fetch daily logs" });
    }
  });

  app.post("/api/daily-logs", isAuthenticated, async (req: any, res) => {
    try {
      const logData = insertDailyLogSchema.parse({
        ...req.body,
        supervisorId: req.user.claims.sub,
      });

      // Calculate total eggs
      logData.eggsTotal =
        (logData.eggsGradeA || 0) +
        (logData.eggsGradeB || 0) +
        (logData.eggsGradeC || 0);

      const log = await storage.createDailyLog(logData);

      // Calculate daily costs after logging production
      await storage.calculateDailyCost(logData.logDate);

      res.json(log);
    } catch (error) {
      console.error("Error creating daily log:", error);
      res.status(400).json({ message: "Invalid daily log data" });
    }
  });

  // Customers routes
  app.get("/api/customers", isAuthenticated, async (req, res) => {
    try {
      const customers = await storage.getCustomers();
      res.json(customers);
    } catch (error) {
      console.error("Error fetching customers:", error);
      res.status(500).json({ message: "Failed to fetch customers" });
    }
  });

  app.post("/api/customers", isAuthenticated, async (req, res) => {
    try {
      const customerData = insertCustomerSchema.parse(req.body);
      const customer = await storage.createCustomer(customerData);
      res.json(customer);
    } catch (error) {
      console.error("Error creating customer:", error);
      res.status(400).json({ message: "Invalid customer data" });
    }
  });

  app.put("/api/customers/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const customerData = insertCustomerSchema.partial().parse(req.body);
      const customer = await storage.updateCustomer(id, customerData);
      res.json(customer);
    } catch (error) {
      console.error("Error updating customer:", error);
      res.status(400).json({ message: "Invalid customer data" });
    }
  });

  // Sales routes
  app.get("/api/sales", isAuthenticated, async (req, res) => {
    try {
      const { startDate, endDate, customerId } = req.query;
      const sales = await storage.getSales(
        startDate as string,
        endDate as string,
        customerId ? parseInt(customerId as string) : undefined,
      );
      res.json(sales);
    } catch (error) {
      console.error("Error fetching sales:", error);
      res.status(500).json({ message: "Failed to fetch sales" });
    }
  });

  app.post("/api/sales", isAuthenticated, async (req: any, res) => {
    try {
      const saleData = insertSaleSchema.parse({
        ...req.body,
        supervisorId: req.user.claims.sub,
      });

      // Calculate total amount
      const gradeATotal =
        (saleData.gradeAQty || 0) * parseFloat(saleData.gradeAPrice || "0");
      const gradeBTotal =
        (saleData.gradeBQty || 0) * parseFloat(saleData.gradeBPrice || "0");
      const gradeCTotal =
        (saleData.gradeCQty || 0) * parseFloat(saleData.gradeCPrice || "0");
      saleData.totalAmount = (
        gradeATotal +
        gradeBTotal +
        gradeCTotal
      ).toString();

      const sale = await storage.createSale(saleData);
      res.json(sale);
    } catch (error) {
      console.error("Error creating sale:", error);
      res.status(400).json({ message: "Invalid sale data" });
    }
  });

  // Analytics routes
  app.get("/api/analytics/production", isAuthenticated, async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      const stats = await storage.getProductionStats(
        (startDate as string) ||
          new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split("T")[0],
        (endDate as string) || new Date().toISOString().split("T")[0],
      );
      res.json(stats);
    } catch (error) {
      console.error("Error fetching production stats:", error);
      res.status(500).json({ message: "Failed to fetch production stats" });
    }
  });

  app.get("/api/analytics/sales", isAuthenticated, async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      const stats = await storage.getSalesStats(
        (startDate as string) ||
          new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split("T")[0],
        (endDate as string) || new Date().toISOString().split("T")[0],
      );
      res.json(stats);
    } catch (error) {
      console.error("Error fetching sales stats:", error);
      res.status(500).json({ message: "Failed to fetch sales stats" });
    }
  });

  app.get("/api/costs/daily/:date", isAuthenticated, async (req, res) => {
    try {
      const { date } = req.params;
      const cost = await storage.calculateDailyCost(date);
      res.json(cost);
    } catch (error) {
      console.error("Error calculating daily cost:", error);
      res.status(500).json({ message: "Failed to calculate daily cost" });
    }
  });

  // Dashboard stats
  app.get("/api/dashboard/stats", isAuthenticated, async (req, res) => {
    try {
      const today = new Date().toISOString().split("T")[0];
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0];

      // Today's production
      const todayLogs = await storage.getDailyLogs(today);
      const todayProduction = todayLogs.reduce(
        (sum, log) => sum + log.eggsTotal,
        0,
      );

      // Today's sales
      const todaySales = await storage.getSales(today, today);
      const todaySalesAmount = todaySales.reduce(
        (sum, sale) => sum + parseFloat(sale.totalAmount),
        0,
      );

      // Cost per egg
      const costs = await storage.getDailyCosts(today, today);
      const costPerEgg =
        costs.length > 0 ? parseFloat(costs[0].totalCostPerEgg) : 0;

      // Active houses
      const houses = await storage.getHouses();
      const activeHouses = houses.length;

      res.json({
        todayProduction,
        todaySales: todaySalesAmount,
        costPerEgg,
        activeHouses,
        totalHouses: houses.length,
      });
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
