"use client";

import { useCallback, useEffect, useState } from "react";

import { ApiClientError, healthService } from "@/services/api";
import type { HealthResponse } from "@/types/api";

type HealthState = {
  data: HealthResponse | null;
  error: string | null;
  isLoading: boolean;
  refetch: () => Promise<void>;
};

/**
 * Example shared hook hitting the versioned health endpoint.
 * Demonstrates the services → hooks pattern without product features.
 */
export function useHealthCheck(enabled = true): HealthState {
  const [data, setData] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const refetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await healthService.check();
      setData(result);
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Failed to reach API";
      setError(message);
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (enabled) {
      void refetch();
    }
  }, [enabled, refetch]);

  return { data, error, isLoading, refetch };
}
