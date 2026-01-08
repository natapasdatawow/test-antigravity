import type { AuthUser, AuthError } from "../domain/auth";

/**
 * Service to handle Google Authentication using Google Identity Services (GIS)
 * specific for Authorization (Token Model).
 */
export class AuthService {
  private client: google.accounts.oauth2.TokenClient | null = null;
  private accessToken: string | null = null;
  private tokenExpiry: number = 0; // Timestamp when token expires
  private clientId: string;

  constructor() {
    this.clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!this.clientId) {
      console.warn(
        "VITE_GOOGLE_CLIENT_ID is not set in environment variables."
      );
    }
  }

  /**
   * Initialize the Google Token Client.
   * This must be called after the GIS script is loaded.
   */
  init(
    callback: (token: string) => void,
    errorCallback: (error: AuthError) => void
  ): void {
    if (!window.google) {
      errorCallback({
        error: "GIS_NOT_LOADED",
        description: "Google Identity Services script not loaded",
      });
      return;
    }

    this.client = google.accounts.oauth2.initTokenClient({
      client_id: this.clientId,
      scope: "https://www.googleapis.com/auth/drive.file",
      callback: (response: google.accounts.oauth2.TokenResponse) => {
        if (response.error) {
          errorCallback({
            error: response.error,
            description: response.error_description,
          });
          return;
        }

        if (response.access_token) {
          this.accessToken = response.access_token;
          // Calculate expiry time (expires_in is in seconds) - usually 3600s
          // Subtract a small buffer (e.g. 60s) to be safe
          const expiresInSeconds = Number(response.expires_in);
          this.tokenExpiry = Date.now() + (expiresInSeconds - 60) * 1000;

          callback(this.accessToken);
        }
      },
    });
  }

  /**
   * Trigger the Google Sign-In popup to request a token.
   * If a valid token exists, it might just return it (or silently fails if plain access token flow doesn't cache well across reloads without help,
   * but GIS "requestAccessToken" usually forces a prompt or silent verify if allowed).
   *
   * For the Token Model, requestAccessToken() opens the popup.
   */
  signIn(): void {
    if (!this.client) {
      console.error("AuthService not initialized. Call init() first.");
      return;
    }

    // We can use requestAccessToken to get a new token.
    // prompt: '' (default) allows simple approval.
    this.client.requestAccessToken();
  }

  /**
   * Sign out by revoking the token if it exists.
   */
  signOut(): void {
    if (this.accessToken && window.google) {
      google.accounts.oauth2.revoke(this.accessToken, () => {
        console.log("Token revoked");
      });
    }
    this.accessToken = null;
    this.tokenExpiry = 0;
  }

  /**
   * Get the current valid access token.
   * Returns null if no token or token is expired.
   */
  getToken(): string | null {
    if (!this.accessToken) return null;

    if (Date.now() >= this.tokenExpiry) {
      console.warn("Access token expired");
      this.accessToken = null;
      return null;
    }

    return this.accessToken;
  }

  isAuthorized(): boolean {
    return !!this.getToken();
  }
}

// Export a singleton instance
export const authService = new AuthService();
