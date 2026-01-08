declare namespace google {
  namespace accounts {
    namespace oauth2 {
      function initTokenClient(config: TokenClientConfig): TokenClient;
      function revoke(accessToken: string, done: () => void): void;

      interface TokenClientConfig {
        client_id: string;
        scope: string;
        callback: (response: TokenResponse) => void;
      }

      interface TokenClient {
        requestAccessToken(overrideConfig?: any): void;
      }

      interface TokenResponse {
        access_token: string;
        expires_in: string; // seconds as string
        error?: string;
        error_description?: string;
        // ... other fields
      }
    }
  }
}
