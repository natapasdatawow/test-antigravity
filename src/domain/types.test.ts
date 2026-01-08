import { describe, it, expect } from "vitest";
import type { Transaction, Category } from "./types";

describe("Domain Types", () => {
  describe("Transaction", () => {
    it("should create a valid transaction object", () => {
      const transaction: Transaction = {
        id: "test-id-123",
        date: "2026-01-08",
        amount: 150.5,
        categoryId: "category-id-456",
        description: "Coffee at Starbucks",
        isSynced: false,
        updatedAt: Date.now(),
      };

      expect(transaction.id).toBe("test-id-123");
      expect(transaction.amount).toBe(150.5);
      expect(transaction.isSynced).toBe(false);
    });

    it("should allow negative amounts for income", () => {
      const income: Transaction = {
        id: "income-id",
        date: "2026-01-08",
        amount: -1000,
        categoryId: "salary-category",
        description: "Monthly salary",
        isSynced: true,
        updatedAt: Date.now(),
      };

      expect(income.amount).toBeLessThan(0);
    });

    it("should have updatedAt as a number timestamp", () => {
      const transaction: Transaction = {
        id: "test-id",
        date: "2026-01-08",
        amount: 100,
        categoryId: "cat-id",
        description: "Test",
        isSynced: false,
        updatedAt: 1704729600000,
      };

      expect(typeof transaction.updatedAt).toBe("number");
    });
  });

  describe("Category", () => {
    it("should create a parent category with null parentId", () => {
      const parentCategory: Category = {
        id: "parent-id",
        parentId: null,
        name: "Fun Money",
        icon: "🎮",
      };

      expect(parentCategory.parentId).toBeNull();
      expect(parentCategory.name).toBe("Fun Money");
      expect(parentCategory.icon).toBe("🎮");
    });

    it("should create a child category with parentId reference", () => {
      const childCategory: Category = {
        id: "child-id",
        parentId: "parent-id",
        name: "Gaming",
        icon: "🎯",
      };

      expect(childCategory.parentId).toBe("parent-id");
      expect(childCategory.name).toBe("Gaming");
    });

    it("should allow category without icon", () => {
      const category: Category = {
        id: "no-icon-id",
        parentId: null,
        name: "Miscellaneous",
      };

      expect(category.icon).toBeUndefined();
    });

    it("should support 2-level hierarchy", () => {
      const parent: Category = {
        id: "parent-1",
        parentId: null,
        name: "Transportation",
      };

      const child1: Category = {
        id: "child-1",
        parentId: "parent-1",
        name: "Gas",
      };

      const child2: Category = {
        id: "child-2",
        parentId: "parent-1",
        name: "Public Transit",
      };

      expect(parent.parentId).toBeNull();
      expect(child1.parentId).toBe(parent.id);
      expect(child2.parentId).toBe(parent.id);
    });
  });
});
