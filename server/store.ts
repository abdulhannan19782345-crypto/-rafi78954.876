import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type {
  ApplicationRecord,
  ApplicationStatus,
  PosterDesignConfig,
  SavedPosterRecord,
} from '../src/types/academy.ts';

export interface StoredAdminCredential {
  salt: string;
  hash: string;
  claimedAtIso: string;
}

interface StoreShape {
  adminCredential: StoredAdminCredential | null;
  applications: ApplicationRecord[];
  posters: SavedPosterRecord[];
}

function resolveDataDir(): string {
  const customDir = process.env.DATA_DIR?.trim();
  if (customDir) {
    return path.resolve(customDir);
  }
  const isServerless =
    process.env.VERCEL === '1' ||
    Boolean(process.env.VERCEL_ENV) ||
    Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME);
  if (isServerless) {
    return path.join(os.tmpdir(), 'zakaria-academy-data');
  }
  return path.resolve(process.cwd(), 'data');
}

const DATA_DIR = resolveDataDir();
const STORE_PATH = path.resolve(DATA_DIR, 'academy-store.json');

function ensureStoreDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readStore(): StoreShape {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      return { adminCredential: null, applications: [], posters: [] };
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreShape>;
    return {
      adminCredential:
        parsed.adminCredential &&
        typeof parsed.adminCredential.salt === 'string' &&
        typeof parsed.adminCredential.hash === 'string'
          ? parsed.adminCredential
          : null,
      applications: Array.isArray(parsed.applications) ? parsed.applications : [],
      posters: Array.isArray(parsed.posters) ? parsed.posters : [],
    };
  } catch {
    return { adminCredential: null, applications: [], posters: [] };
  }
}

function writeStoreAtomic(data: StoreShape): void {
  ensureStoreDir();
  const tmpPath = path.resolve(
    DATA_DIR,
    `academy-store.${process.pid}.${crypto.randomUUID()}.tmp`,
  );
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

export function getAdminCredential(): StoredAdminCredential | null {
  return readStore().adminCredential;
}

export function claimAdminCredential(credential: StoredAdminCredential): boolean {
  const store = readStore();
  if (store.adminCredential) {
    return false;
  }
  store.adminCredential = credential;
  writeStoreAtomic(store);
  return true;
}

export function listApplications(): ApplicationRecord[] {
  return readStore().applications;
}

export function addApplication(record: ApplicationRecord): ApplicationRecord {
  const store = readStore();
  store.applications = [record, ...store.applications];
  writeStoreAtomic(store);
  return record;
}

export function updateApplication(
  id: string,
  patch: { status?: ApplicationStatus; adminNote?: string },
): ApplicationRecord | null {
  const store = readStore();
  let updated: ApplicationRecord | null = null;
  store.applications = store.applications.map((item) => {
    if (item.id === id && !item.deletedAtIso) {
      updated = {
        ...item,
        ...(patch.status !== undefined ? { status: patch.status } : {}),
        ...(patch.adminNote !== undefined ? { adminNote: patch.adminNote } : {}),
      };
      return updated;
    }
    return item;
  });
  if (!updated) return null;
  writeStoreAtomic(store);
  return updated;
}

export function softDeleteApplication(
  id: string,
  deletedAtIso: string,
): ApplicationRecord | null {
  const store = readStore();
  let deletedRecord: ApplicationRecord | null = null;
  store.applications = store.applications.map((item) => {
    if (item.id === id && !item.deletedAtIso) {
      deletedRecord = { ...item, deletedAtIso };
      return deletedRecord;
    }
    return item;
  });
  if (!deletedRecord) return null;
  writeStoreAtomic(store);
  return deletedRecord;
}

export function restoreApplication(id: string): ApplicationRecord | null {
  const store = readStore();
  let restoredRecord: ApplicationRecord | null = null;
  store.applications = store.applications.map((item) => {
    if (item.id === id && item.deletedAtIso) {
      restoredRecord = { ...item, deletedAtIso: null };
      return restoredRecord;
    }
    return item;
  });
  if (!restoredRecord) return null;
  writeStoreAtomic(store);
  return restoredRecord;
}

export function listPosters(): SavedPosterRecord[] {
  return readStore().posters;
}

export function addPoster(record: SavedPosterRecord): SavedPosterRecord {
  const store = readStore();
  store.posters = [record, ...store.posters];
  writeStoreAtomic(store);
  return record;
}

export function updatePoster(
  id: string,
  config: PosterDesignConfig,
  updatedAtIso: string,
): SavedPosterRecord | null {
  const store = readStore();
  let updated: SavedPosterRecord | null = null;
  store.posters = store.posters.map((item) => {
    if (item.id === id) {
      updated = { ...item, config, updatedAtIso };
      return updated;
    }
    return item;
  });
  if (!updated) return null;
  writeStoreAtomic(store);
  return updated;
}

export function deletePoster(id: string): boolean {
  const store = readStore();
  const before = store.posters.length;
  store.posters = store.posters.filter((item) => item.id !== id);
  if (store.posters.length === before) return false;
  writeStoreAtomic(store);
  return true;
}
