import axios from "axios";

interface ApiError {
  error?: string;
}

export function errorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiError>(error)) {
    return error.response?.data.error ?? "The request failed. Please try again.";
  }
  return "Something went wrong. Please try again.";
}
