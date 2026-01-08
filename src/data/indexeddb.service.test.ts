import { describe, it, expect, beforeEach, afterEach } from "vitest";

import { IndexedDBService } from "./indexeddb.service";
import type { Transaction, Category } from "../domain/types";
import "fake-indexeddb/auto";

describe("IndexedDBService", () => {
  let service: IndexedDBService;

  const deleteDB = async () => {
    await new Promise<void>((resolve, reject) => {
      const req = indexedDB.deleteDatabase("money-tracker-db");
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
      req.onblocked = () => {
        // Warning: DB blocked, but we proceed hoping previous close() worked.
        // In a real browser this waits, but here we might resolve to avoid timeout if it's just flaky.
        // However, better to rely on close().
        console.warn("DB Delete Blocked");
        resolve();
      };
    });
  };

  beforeEach(async () => {
    // Ensure clean state
    await deleteDB();
    service = new IndexedDBService();
    await service.initialize();
  });

  afterEach(() => {
    if (service) {
      service.close();
    }
  });

  it("should initialize the database", async () => {
    expect(service).toBeDefined();
  });

  describe("Transactions", () => {
    const mockTransaction: Transaction = {
      id: "tx-1",
      date: "2023-10-27",
      amount: 100,
      categoryId: "cat-1",
      description: "Groceries",
      isSynced: false,
      updatedAt: Date.now(),
    };

    it("should add and retrieve a transaction", async () => {
      await service.addTransaction(mockTransaction);
      const transactions = await service.getAllTransactions();
      expect(transactions).toHaveLength(1);
      expect(transactions[0]).toEqual(mockTransaction);
    });

    it("should get transactions by date range", async () => {
      const tx1 = { ...mockTransaction, id: "tx-1", date: "2023-10-01" };
      const tx2 = { ...mockTransaction, id: "tx-2", date: "2023-10-15" };
      const tx3 = { ...mockTransaction, id: "tx-3", date: "2023-10-31" };

      await service.addTransaction(tx1);
      await service.addTransaction(tx2);
      await service.addTransaction(tx3);

      const results = await service.getTransactionsByDateRange(
        "2023-10-01",
        "2023-10-20"
      );
      expect(results).toHaveLength(2);
      expect(results.map((t) => t.id)).toContain("tx-1");
      expect(results.map((t) => t.id)).toContain("tx-2");
      expect(results.map((t) => t.id)).not.toContain("tx-3");
    });

    it("should mark transaction as synced", async () => {
      await service.addTransaction(mockTransaction);
      await service.markTransactionSynced("tx-1");

      const transactions = await service.getAllTransactions();
      expect(transactions[0].isSynced).toBe(true);
    });
  });

  describe("Categories", () => {
    const mockCategory: Category = {
      id: "cat-1",
      parentId: null,
      name: "Food",
      icon: "🍔",
    };

    it("should add and retrieve a category", async () => {
      await service.addCategory(mockCategory);
      const categories = await service.getAllCategories();
      expect(categories).toHaveLength(1);
      expect(categories[0]).toEqual(mockCategory);
    });
  });
});
