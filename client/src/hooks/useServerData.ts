import { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "../store/authStore";
import { errorMessage } from "../utils/errorMessage";

export function useServerData<T>(key: string, load: () => Promise<T>) {
  const userId = useAuthStore((state) => state.user?.id);
  const query = useQuery({ queryKey: [key, userId], queryFn: load });
  const reload = useCallback(async () => {
    await query.refetch();
  }, [query.refetch]);

  return {
    data: query.data ?? null,
    loading: query.isPending,
    error: query.error ? errorMessage(query.error) : null,
    reload,
  };
}
