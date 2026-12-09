"use client";

import { useSyncExternalStore } from "react";
import {
  formatCompactLiveClockWib,
  formatLiveClockWib,
} from "@/lib/demo-clock";

let currentTimestamp = 0;
let timerId: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<() => void>();

function emitTick() {
  currentTimestamp = Date.now();
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void): () => void {
  if (listeners.size === 0) {
    if (currentTimestamp === 0) {
      currentTimestamp = Date.now();
    }
    timerId = setInterval(emitTick, 1000);
  }
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timerId !== null) {
      clearInterval(timerId);
      timerId = null;
      currentTimestamp = 0;
    }
  };
}

function getClientSnapshot(): number {
  if (currentTimestamp === 0) {
    currentTimestamp = Date.now();
  }
  return currentTimestamp;
}

function getServerSnapshot(): number | null {
  return null;
}

export interface LiveWibClock {
  now: Date | null;
  isReady: boolean;
  fullLabel: string;
  compactLabel: string;
}

export function useLiveWibClock(): LiveWibClock {
  const timestamp = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

  if (timestamp === null) {
    return {
      now: null,
      isReady: false,
      fullLabel: "Memuat waktu WIB...",
      compactLabel: "Memuat WIB...",
    };
  }

  const now = new Date(timestamp);
  return {
    now,
    isReady: true,
    fullLabel: formatLiveClockWib(now),
    compactLabel: formatCompactLiveClockWib(now),
  };
}
