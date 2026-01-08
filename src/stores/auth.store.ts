import { writable, derived } from "svelte/store";
import { authService } from "../services/auth.service";
import type { AuthUser } from "../domain/auth";

// State Interfaces
interface AuthState {
  isInitialized: boolean;
  isAuthenticated: boolean;
  token: string | null;
  user: AuthUser | null;
  error: string | null;
}

const initialState: AuthState = {
  isInitialized: false,
  isAuthenticated: false,
  token: null,
  user: null, // We might fetch this from Google UserInfo API later if needed
  error: null,
};

function createAuthStore() {
  const { subscribe, update, set } = writable<AuthState>(initialState);

  return {
    subscribe,

    /**
     * Initialize the Auth Service and restore state if possible
     */
    init: () => {
      // In a real app, we might check localStorage for an existing "session" hint,
      // but with OAuth2 implicit flow (Token model), we usually need to re-auth or rely on the SDK.
      // For now, we just prepare the SDK.

      // Wait for GIS to load (simple poll or window check)
      const checkGis = setInterval(() => {
        if (typeof google !== "undefined" && google.accounts) {
          clearInterval(checkGis);

          authService.init(
            (token) => {
              // Success callback
              update((s) => ({
                ...s,
                isAuthenticated: true,
                token: token,
                error: null,
              }));

              // Optionally fetch user info here using the token
              // fetchUserInfo(token);
            },
            (error) => {
              // Error callback
              update((s) => ({
                ...s,
                error: error.description || error.error,
              }));
            }
          );

          update((s) => ({ ...s, isInitialized: true }));
        }
      }, 100);
    },

    signIn: () => {
      authService.signIn();
    },

    signOut: () => {
      authService.signOut();
      set({ ...initialState, isInitialized: true });
    },
  };
}

export const authStore = createAuthStore();

// Derived store for easy consumption
export const isAuthenticated = derived(
  authStore,
  ($auth) => $auth.isAuthenticated
);
export const authError = derived(authStore, ($auth) => $auth.error);
export const authToken = derived(authStore, ($auth) => $auth.token);
