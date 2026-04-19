export interface LoginRequest {
  email: string;
  role: string;
}

export interface LoginResponse {
  userId: number;
  name: string;
  email: string;
  role: string;
}