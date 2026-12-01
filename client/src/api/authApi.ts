import { apiClient } from "./client";
import type { AuthResponse } from "../types/auth";
import type { LoginFormValues, SignupFormValues } from "../features/auth/schemas";

export async function login(credentials: LoginFormValues): Promise<AuthResponse> {
  const response = await apiClient.post<AuthResponse>("/auth/login", credentials);
  return response.data;
}

export async function signup(values: SignupFormValues): Promise<AuthResponse> {
  const response = await apiClient.post<AuthResponse>("/auth/signup", values);
  return response.data;
}
