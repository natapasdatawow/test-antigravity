import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Category, Transaction } from "../domain/types";

interface MoneyTrackerDB extends DBSchema {
  transactions: {
    key: string;
    value: Transaction;
    indexes: {
      "by-date": string;
      "by-category": string;
      "sync-status": string;
    };
  };
  categories: {
    key: string;
    value: Category;
  };
}

const DB_NAME = "money-tracker-db";
const DB_VERSION = 1;

export class IndexedDBService {
  private db: IDBPDatabase<MoneyTrackerDB> | null = null;

  async initialize(): Promise<void> {
    this.db = await openDB<MoneyTrackerDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("transactions")) {
          const txStore = db.createObjectStore("transactions", {
            keyPath: "id",
          });
          txStore.createIndex("by-date", "date");
          txStore.createIndex("by-category", "categoryId");
          txStore.createIndex("sync-status", "isSynced");
        }

        if (!db.objectStoreNames.contains("categories")) {
          db.createObjectStore("categories", { keyPath: "id" });
        }
      },
    });
  }

  private getDb(): IDBPDatabase<MoneyTrackerDB> {
    if (!this.db) {
      throw new Error("Database not initialized. Call initialize() first.");
    }
    return this.db;
  }

  close(): void {
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }

  // --- Transactions ---

  async addTransaction(transaction: Transaction): Promise<void> {
    await this.getDb().put("transactions", transaction);
  }

  async getAllTransactions(): Promise<Transaction[]> {
    return await this.getDb().getAll("transactions");
  }

  async getTransactionsByDateRange(
    startDate: string,
    endDate: string
  ): Promise<Transaction[]> {
    const range = IDBKeyRange.bound(startDate, endDate);
    return await this.getDb().getAllFromIndex("transactions", "by-date", range);
  }

  async markTransactionSynced(id: string): Promise<void> {
    const db = this.getDb();
    const tx = await db.get("transactions", id);
    if (tx) {
      tx.isSynced = true;
      tx.updatedAt = Date.now();
      await db.put("transactions", tx);
    }
  }

  // --- Categories ---

  async addCategory(category: Category): Promise<void> {
    await this.getDb().put("categories", category);
  }

  async getAllCategories(): Promise<Category[]> {
    return await this.getDb().getAll("categories");
  }
}
