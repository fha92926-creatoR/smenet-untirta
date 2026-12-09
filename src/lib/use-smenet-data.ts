"use client";

import { useCallback, useEffect, useState } from "react";
import { SMENET_DATA_CHANGED_EVENT } from "./db";

export interface AsyncDataState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

export function useSmenetQuery<T>(
  fetcher: () => Promise<T>,
): AsyncDataState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const result = await fetcher();
      setData(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal memuat data dari penyimpanan lokal.",
      );
    } finally {
      setLoading(false);
    }
  }, [fetcher]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      try {
        setError(null);
        const result = await fetcher();
        if (active) {
          setData(result);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Gagal memuat data dari penyimpanan lokal.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void run();

    const handleChange = () => {
      void run();
    };

    window.addEventListener(SMENET_DATA_CHANGED_EVENT, handleChange);
    return () => {
      active = false;
      window.removeEventListener(SMENET_DATA_CHANGED_EVENT, handleChange);
    };
  }, [fetcher]);

  return { data, loading, error, reload: load };
}
