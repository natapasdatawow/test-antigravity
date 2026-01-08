/**
 * @vitest-environment jsdom
 */
import { render, screen } from "@testing-library/svelte";
import { describe, it, expect, vi, beforeEach } from "vitest";
import App from "./App.svelte";
import { isAuthenticated } from "./stores/auth.store";
import { writable } from "svelte/store";

// No component mocks needed as we mock the store logic

// Mock the auth store module
vi.mock("./stores/auth.store", async () => {
  const { writable } = await import("svelte/store");

  const initialState = {
    isInitialized: true, // Default to true for tests to avoid "Loading..." state
    isAuthenticated: false,
    token: null,
    user: null,
    error: null,
  };

  const store = writable(initialState);

  return {
    isAuthenticated: {
      subscribe: (run: any) => {
        return store.subscribe((s) => run(s.isAuthenticated));
      },
    },
    authStore: {
      subscribe: store.subscribe,
      set: store.set,
      update: store.update,
      init: vi.fn(),
      signIn: vi.fn(),
      signOut: vi.fn(),
    },
    // We expose the raw store to the test so we can manipulate it
    __rawStore: store,
  };
});

// Import the mocked module to access __rawStore.
// Note: In Vitest, safe to import the module we are mocking if we want to access the mock impl if attached.
// But we can't easily access the internal variable `store` from here without exporting it from the mock factory.
// A common pattern is to just re-import the store and cast it if checking state, but to SET state, we need the writer.
// Since we added set/update to authStore mock above, we can use that!

import { authStore } from "./stores/auth.store";

describe("App", () => {
  beforeEach(() => {
    // Reset store
    (authStore as any).set({
      isInitialized: true,
      isAuthenticated: false,
      token: null,
      user: null,
      error: null,
    });
  });

  it("shows login screen when not authenticated", () => {
    render(App);

    expect(screen.getByText("Money Tracker")).toBeTruthy();
    // Look for text from real LoginButton
    expect(screen.getByText("Connect to Google Drive")).toBeTruthy();
    expect(screen.queryByText("Add Transaction")).toBeNull();
  });

  it("shows transaction form when authenticated", async () => {
    // Simulate authenticated state
    (authStore as any).set({
      isInitialized: true,
      isAuthenticated: true,
      token: "fake-token",
      user: null,
      error: null,
    });

    render(App);

    expect(screen.queryByText("Money Tracker")).toBeNull();
    // Look for text from real TransactionForm
    expect(screen.getByText("Add Transaction")).toBeTruthy();
    // LoginButton is also present in the authenticated view (as Sign Out)
    expect(screen.getByText("Sign Out")).toBeTruthy();
  });
});
