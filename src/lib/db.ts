import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import {
  MAX_PROVISIONED_ACCOUNTS,
  PROVISIONED_ACCOUNTS,
} from "@/features/auth/provisioned-accounts";
import type { StoredAccountRecord } from "@/features/auth/types";
import type { Event } from "@/features/events/types";
import type { MediaAsset } from "@/features/media/types";
import { SEED_ORG_CHART_NODES } from "@/features/orgchart/seed";
import type { OrgChartNode } from "@/features/orgchart/types";
import type {
  Assignment,
  Department,
  Period,
  Person,
} from "@/features/people/types";
import type { Publication } from "@/features/publications/types";
import {
  SEED_ASSIGNMENTS,
  SEED_DEPARTMENTS,
  SEED_EVENTS,
  SEED_MEDIA,
  SEED_PEOPLE,
  SEED_PERIODS,
  SEED_PUBLICATIONS,
} from "./seed-data";

export const SMENET_DATA_CHANGED_EVENT = "smenet:data-changed";

interface SmenetDBSchema extends DBSchema {
  events: {
    key: string;
    value: Event;
    indexes: { "by-slug": string };
  };
  publications: {
    key: string;
    value: Publication;
    indexes: { "by-slug": string };
  };
  media: {
    key: string;
    value: MediaAsset;
  };
  people: {
    key: string;
    value: Person;
  };
  departments: {
    key: string;
    value: Department;
  };
  periods: {
    key: string;
    value: Period;
  };
  assignments: {
    key: string;
    value: Assignment;
  };
  accounts: {
    key: string;
    value: StoredAccountRecord;
    indexes: { "by-username": string };
  };
  orgChartNodes: {
    key: string;
    value: OrgChartNode;
  };
  meta: {
    key: string;
    value: {
      key: string;
      seededAt: string;
      schemaVersion: number;
    };
  };
}

const DB_NAME = "smenet-untirta-demo-db";
const DB_VERSION = 3;

let dbPromise: Promise<IDBPDatabase<SmenetDBSchema>> | null = null;
let seedPromise: Promise<void> | null = null;

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof indexedDB !== "undefined";
}

function buildInitialAccountRecords(): StoredAccountRecord[] {
  const nowIso = "2026-12-09T09:00:00+07:00";
  return PROVISIONED_ACCOUNTS.slice(0, MAX_PROVISIONED_ACCOUNTS).map((seed) => ({
    id: seed.id,
    accountCode: seed.accountCode,
    authEmail: seed.authEmail,
    username: seed.username.toLowerCase(),
    displayName: seed.displayName,
    role: seed.role,
    status: "active",
    credentialChangesCount: 0,
    lastCredentialChangeAt: null,
    bannedAt: null,
    bannedReason: null,
    passwordSalt: seed.passwordSalt,
    passwordHash: seed.passwordHash,
    createdAt: nowIso,
    updatedAt: nowIso,
  }));
}

async function openSmenetDb(): Promise<IDBPDatabase<SmenetDBSchema>> {
  if (!isBrowser()) {
    throw new Error("Penyimpanan lokal hanya tersedia di browser.");
  }
  if (!dbPromise) {
    dbPromise = openDB<SmenetDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("events")) {
          const eventStore = db.createObjectStore("events", { keyPath: "id" });
          eventStore.createIndex("by-slug", "slug", { unique: true });
        }
        if (!db.objectStoreNames.contains("publications")) {
          const pubStore = db.createObjectStore("publications", {
            keyPath: "id",
          });
          pubStore.createIndex("by-slug", "slug", { unique: true });
        }
        if (!db.objectStoreNames.contains("media")) {
          db.createObjectStore("media", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("people")) {
          db.createObjectStore("people", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("departments")) {
          db.createObjectStore("departments", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("periods")) {
          db.createObjectStore("periods", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("assignments")) {
          db.createObjectStore("assignments", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("accounts")) {
          const accStore = db.createObjectStore("accounts", { keyPath: "id" });
          accStore.createIndex("by-username", "username", { unique: true });
        }
        if (!db.objectStoreNames.contains("orgChartNodes")) {
          db.createObjectStore("orgChartNodes", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("meta")) {
          db.createObjectStore("meta", { keyPath: "key" });
        }
      },
    });
  }
  return dbPromise;
}

async function seedIfEmpty(db: IDBPDatabase<SmenetDBSchema>): Promise<void> {
  // 1. Ensure the 40 fixed accounts exist (never overwrites user changes or bans)
  const accountCount = await db.count("accounts");
  if (accountCount === 0) {
    const accTx = db.transaction("accounts", "readwrite");
    for (const acc of buildInitialAccountRecords()) {
      await accTx.objectStore("accounts").put(acc);
    }
    await accTx.done;
  }

  // 1b. Ensure org chart flowchart nodes exist once when empty
  const orgNodeCount = await db.count("orgChartNodes");
  if (orgNodeCount === 0) {
    const orgTx = db.transaction("orgChartNodes", "readwrite");
    for (const node of SEED_ORG_CHART_NODES) {
      await orgTx.objectStore("orgChartNodes").put(node);
    }
    await orgTx.done;
  }

  // 2. Ensure editorial fixtures exist once when content stores are empty
  const existingMeta = await db.get("meta", "seed-status");
  if (existingMeta) return;

  const [eventCount, pubCount, mediaCount] = await Promise.all([
    db.count("events"),
    db.count("publications"),
    db.count("media"),
  ]);

  if (eventCount > 0 || pubCount > 0 || mediaCount > 0) {
    await db.put("meta", {
      key: "seed-status",
      seededAt: new Date().toISOString(),
      schemaVersion: DB_VERSION,
    });
    return;
  }

  const tx = db.transaction(
    [
      "events",
      "publications",
      "media",
      "people",
      "departments",
      "periods",
      "assignments",
      "meta",
    ],
    "readwrite",
  );

  for (const item of SEED_MEDIA) await tx.objectStore("media").put(item);
  for (const item of SEED_EVENTS) await tx.objectStore("events").put(item);
  for (const item of SEED_PUBLICATIONS)
    await tx.objectStore("publications").put(item);
  for (const item of SEED_PEOPLE) await tx.objectStore("people").put(item);
  for (const item of SEED_DEPARTMENTS)
    await tx.objectStore("departments").put(item);
  for (const item of SEED_PERIODS) await tx.objectStore("periods").put(item);
  for (const item of SEED_ASSIGNMENTS)
    await tx.objectStore("assignments").put(item);

  await tx.objectStore("meta").put({
    key: "seed-status",
    seededAt: new Date().toISOString(),
    schemaVersion: DB_VERSION,
  });

  await tx.done;
}

export async function getDb(): Promise<IDBPDatabase<SmenetDBSchema>> {
  const db = await openSmenetDb();
  if (!seedPromise) {
    seedPromise = seedIfEmpty(db).catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  await seedPromise;
  return db;
}

export function notifyDataChanged(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(SMENET_DATA_CHANGED_EVENT));
  }
}

/**
 * Resets demo editorial content (events, publications, media, people fixtures)
 * WITHOUT wiping the 40 provisioned accounts or their credential/ban states.
 */
export async function resetDemoDatabase(): Promise<void> {
  const db = await openSmenetDb();
  const tx = db.transaction(
    [
      "events",
      "publications",
      "media",
      "people",
      "departments",
      "periods",
      "assignments",
      "meta",
    ],
    "readwrite",
  );

  await Promise.all([
    tx.objectStore("events").clear(),
    tx.objectStore("publications").clear(),
    tx.objectStore("media").clear(),
    tx.objectStore("people").clear(),
    tx.objectStore("departments").clear(),
    tx.objectStore("periods").clear(),
    tx.objectStore("assignments").clear(),
    tx.objectStore("meta").clear(),
  ]);

  for (const item of SEED_MEDIA) await tx.objectStore("media").put(item);
  for (const item of SEED_EVENTS) await tx.objectStore("events").put(item);
  for (const item of SEED_PUBLICATIONS)
    await tx.objectStore("publications").put(item);
  for (const item of SEED_PEOPLE) await tx.objectStore("people").put(item);
  for (const item of SEED_DEPARTMENTS)
    await tx.objectStore("departments").put(item);
  for (const item of SEED_PERIODS) await tx.objectStore("periods").put(item);
  for (const item of SEED_ASSIGNMENTS)
    await tx.objectStore("assignments").put(item);

  await tx.objectStore("meta").put({
    key: "seed-status",
    seededAt: new Date().toISOString(),
    schemaVersion: DB_VERSION,
  });

  await tx.done;
  seedPromise = Promise.resolve();
  notifyDataChanged();
}

export function formatStorageError(error: unknown): string {
  if (error instanceof DOMException && error.name === "QuotaExceededError") {
    return "Ruang penyimpanan lokal browser penuh. Hapus media yang tidak dipakai lalu coba simpan kembali.";
  }
  if (error instanceof Error && error.message) {
    return `Gagal menyimpan ke penyimpanan lokal: ${error.message}`;
  }
  return "Gagal mengakses penyimpanan lokal browser. Pastikan mode peramban tidak memblokir IndexedDB.";
}
