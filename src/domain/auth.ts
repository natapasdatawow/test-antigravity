export interface AuthUser {
  name: string;
  email: string;
  picture: string;
}

export type AuthError = {
  error: string;
  description?: string;
};
