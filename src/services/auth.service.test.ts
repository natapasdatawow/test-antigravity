import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { authService } from "./auth.service";

describe("AuthService", () => {
  const mockTokenClient = {
    requestAccessToken: vi.fn(),
  };

  const mockGoogle = {
    accounts: {
      oauth2: {
        initTokenClient: vi.fn().mockReturnValue(mockTokenClient),
        revoke: vi.fn(),
      },
    },
  };

  beforeEach(() => {
    // Mock the environment variable
    vi.stubEnv("VITE_GOOGLE_CLIENT_ID", "mock-client-id");

    // Mock global google object
    vi.stubGlobal("google", mockGoogle);

    // Clear mocks
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals(); // This un-stubs globals set via stubGlobal
    vi.unstubAllEnvs();
  });

  it("should initialize the token client", () => {
    const callback = vi.fn();
    const errorCallback = vi.fn();

    // Re-instantiate service or just assume it reads env in constructor.
    // Since AuthService is a singleton instantiated at module level, the constructor ran BEFORE we stubbed the env.
    // We need to handle this.
    // Option 1: Re-create the service instance for testing.
    // Option 2: Allow setting clientId.

    // Let's modify the test to re-create the instance or modify the private property if possible.
    // For this test, let's just cheat and set the property using 'any' to bypass private modifier for testing
    (authService as any).clientId = "mock-client-id";

    authService.init(callback, errorCallback);

    expect(mockGoogle.accounts.oauth2.initTokenClient).toHaveBeenCalledWith(
      expect.objectContaining({
        client_id: "mock-client-id",
        scope: "https://www.googleapis.com/auth/drive.file",
        callback: expect.any(Function),
      })
    );
  });

  it("should call requestAccessToken when signIn is called", () => {
    (authService as any).clientId = "mock-client-id";
    authService.init(vi.fn(), vi.fn());

    authService.signIn();

    expect(mockTokenClient.requestAccessToken).toHaveBeenCalled();
  });

  it("should revoke token on signOut", () => {
    (authService as any).clientId = "mock-client-id";

    // 1. Init
    let authCallback: any;
    mockGoogle.accounts.oauth2.initTokenClient.mockImplementation(
      (config: any) => {
        authCallback = config.callback;
        return mockTokenClient;
      }
    );

    const successSpy = vi.fn();
    authService.init(successSpy, vi.fn());

    // 2. Simulate Success Callback
    const mockResponse = { access_token: "fake-token", expires_in: "3600" };
    if (authCallback) authCallback(mockResponse);

    expect(successSpy).toHaveBeenCalledWith("fake-token");
    expect(authService.getToken()).toBe("fake-token");

    // 3. Sign Out
    authService.signOut();

    expect(mockGoogle.accounts.oauth2.revoke).toHaveBeenCalledWith(
      "fake-token",
      expect.any(Function)
    );
    expect(authService.getToken()).toBeNull();
  });
});
