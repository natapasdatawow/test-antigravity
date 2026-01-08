/**
 * Domain Layer - Core Business Entities
 *
 * This file contains the fundamental data structures for the Money Tracker application.
 * These types are framework-agnostic and represent pure business logic.
 */

/**
 * Represents a financial transaction in the system.
 *
 * @property id - Unique identifier (UUID)
 * @property date - ISO date string (YYYY-MM-DD)
 * @property amount - Transaction amount (positive for expenses, negative for income)
 * @property categoryId - Reference to the associated category
 * @property description - User-provided description of the transaction
 * @property isSynced - Dirty flag indicating whether this transaction has been synced to Google Sheets
 * @property updatedAt - Unix timestamp (milliseconds) for conflict resolution during sync
 */
export type Transaction = {
  id: string;
  date: string;
  amount: number;
  categoryId: string;
  description: string;
  isSynced: boolean;
  updatedAt: number;
};

/**
 * Represents a category for organizing transactions.
 * Supports a 2-level hierarchy (Parent → Children).
 *
 * @property id - Unique identifier (UUID)
 * @property parentId - Reference to parent category (null if this is a parent category)
 * @property name - Display name of the category
 * @property icon - Optional emoji or icon identifier
 */
export type Category = {
  id: string;
  parentId: string | null;
  name: string;
  icon?: string;
};
