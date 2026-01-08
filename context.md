# Project Context: Offline-First Money Tracker PWA (Google Sheets Sync)

## 1. Project Overview

We are building a **Money Tracker Progressive Web App (PWA)** that functions primarily offline. The application tracks daily financial transactions and synchronizes data to a personal Google Sheet when an internet connection is available.

**Core Philosophy:**

- **Offline-First:** The app must be fully functional without internet.
- **User Ownership:** Data resides in the user's own Google Drive (via Google Sheets), not a proprietary backend.
- **Clean Architecture:** Strict separation of concerns (UI, Domain Logic, Data Access).

## 2. Tech Stack & Tooling

- **Package Manager:** Yarn (Use `yarn` for running commands and managing dependencies)
- **Framework:** [Svelte](https://svelte.dev) (Latest version, utilizing Svelte 5 runes if stable, otherwise Svelte 4)
- **Language:** TypeScript (Strict mode)
- **State Management:** Svelte Stores / Runes
- **Local Database:** IndexedDB (via a lightweight wrapper like `idb`)
- **Testing:** Vitest (Unit Testing), Testing Library (Component Testing)
  - Run tests with: `CI=true yarn test` (prevents watch mode)
- **Build Tool:** Vite
- **PWA:** Vite PWA Plugin or SvelteKit Adapter Static with Service Workers

## 3. Architecture & Code Quality Guidelines

Align code with _Clean Code_, _Clean Architecture_, and _Philosophy of Software Design_.

### Architectural Layers

1.  **Domain Layer (Core):**
    - Contains business logic, entities (Transaction, Category), and interfaces.
    - **NO** dependencies on UI frameworks or external APIs.
2.  **Data/Adapter Layer:**
    - **Repositories:** Implement interfaces defined in the Domain.
    - **Services:** `GoogleSheetService`, `IndexedDBService`.
    - **SyncManager:** Handles the logic of merging local IDB data with Google Sheets.
3.  **Presentation Layer:**
    - Svelte Components (UI).
    - Stores (View Models).

### Conventions

- **Dependency Injection:** Pass services into functions/stores rather than importing singletons directly where possible to facilitate testing.
- **TDD:** Write unit tests for business logic (Sync logic, calculations) before implementation.
- **Naming:** Verb-noun for functions (`addTransaction`, `fetchCategories`).

## 4. Feature Specifications

### A. Authentication & Onboarding

- **First Load:** Check if a Google Access Token exists in LocalStorage.
- **No Token:** Show "Connect to Google Drive" button.
  - Request Scope: `https://www.googleapis.com/auth/drive.file` (or specific Sheets scope).
- **Has Token:** Redirect immediately to the `Add Transaction` page.

### B. Data Models

**Transaction:**

```typescript
type Transaction = {
  id: string; // UUID
  date: string; // ISO Date
  amount: number;
  categoryId: string;
  description: string;
  isSynced: boolean; // Dirty flag for sync
  updatedAt: number; // Timestamp for conflict resolution
};
```

**Category:**

```typescript
type Category = {
  id: string; // UUID
  parentId: string | null; // If null, it is a Parent
  name: string;
  icon?: string;
};
```

### C. Category Management

- **Structure:** 2-Level Hierarchy (Parent → Children)
- **Example:** Parent: "Fun Money" → Children: "Gaming", "Toys"
- **CRUD:** User can Create, Read, Update, and Delete categories

### D. Transaction Handling

- **Add Transaction:** Default page with inputs:
  - Date (default: today)
  - Amount
  - Category (Select Parent first, then Child)
  - Description
- **Storage:** Save immediately to IndexedDB
- **Trigger:** Attempt to sync to Google Sheet immediately after save

### E. Dashboard & Visualization

- **List View:** Display transactions
- **Filtering:** Group by Date (default), Month, Year, or Category
- **Summary:** Show total expenses based on the current filter

### F. Synchronization Logic (Crucial)

- **Source of Truth:** The Application (IndexedDB) acts as the primary source for the UI
- **Sync Trigger:** On app load (online), on data change, or manual "Sync" button

**Process:**

1. Check for internet
2. **If offline:** Queue changes (mark `isSynced: false`)
3. **If online:**
   - Fetch rows from Google Sheet
   - Compare with local IndexedDB
   - Push unsynced local changes to Sheet
   - Update local IndexedDB with any new rows from Sheet (if multi-device support is needed in future)
   - Mark items as `isSynced: true`

---

## 5. Step-by-Step Implementation Plan

> [!NOTE]
> After completing each phase, add a summary of progress to `progress.md`.

### Phase 1: Infrastructure & Core

1.  **Project Setup:** Initialize Svelte + TypeScript + Vitest
2.  **Domain Entities:** Define TypeScript interfaces for `Transaction` and `Category`
3.  **Local Database:** Implement `IndexedDBService` wrapper to read/write these entities
4.  **Unit Tests:** Write tests for the IDB wrapper

### Phase 2: Google Integration (The "Backend")

1.  **Auth Service:** Implement Google OAuth flow (Client-side PKCE or implicit flow)
2.  **Sheet Service:** Implement functions to:
    - Find/Create a specific spreadsheet named `MoneyTracker_DB`
    - Read/Write rows
3.  **Sync Logic:** Implement `SyncManager` class
4.  **Test Case:** Mock the API and test offline queuing logic

### Phase 3: Category Feature

1.  **Category Store:** Create Svelte store for managing category state
2.  **Category UI:** Create Manage Categories page (List, Add, Edit)
3.  **Hierarchy Logic:** Implement logic where selecting Parent filters the Child list

### Phase 4: Transaction Feature

1.  **Transaction UI:** Create Add Transaction form
2.  **Integration:** Connect Form → Store → IndexedDB → SyncManager

### Phase 5: Dashboard & PWA

1.  **Dashboard Logic:** Create helper functions to group/filter transactions (e.g., `groupByDate(transactions)`)
2.  **Dashboard UI:** Build the list view and filter controls
3.  **PWA Config:** Configure `manifest.json`, Service Workers for offline caching of assets (HTML/CSS/JS)

### Phase 6: Refactoring & Polish

1.  **Code Review:** Audit against Clean Architecture principles
2.  **Edge Cases:** Handle expired Google tokens (auto-refresh or prompt user)
