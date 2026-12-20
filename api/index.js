// server/apiApp.ts
import crypto3 from "node:crypto";
import dotenv from "dotenv";
import express from "express";

// server/authUtils.ts
import crypto from "node:crypto";
function hashPasswordScrypt(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { salt, hash };
}
function verifyPasswordScrypt(password, salt, expectedHashHex) {
  if (!password || !salt || !expectedHashHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHashHex, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}
function timingSafeEqualStrings(candidate, expected) {
  if (!candidate || !expected) return false;
  const candidateDigest = crypto.createHash("sha256").update(candidate, "utf8").digest();
  const expectedDigest = crypto.createHash("sha256").update(expected, "utf8").digest();
  return crypto.timingSafeEqual(candidateDigest, expectedDigest);
}
function signAdminToken(secret, ttlMs = 8 * 60 * 60 * 1e3) {
  const now = Date.now();
  const payload = {
    role: "admin",
    iat: now,
    exp: now + ttlMs
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = crypto.createHmac("sha256", secret).update(payloadB64).digest("base64url");
  return `${payloadB64}.${signature}`;
}
function verifyAdminToken(token, secret) {
  if (!token || !secret) {
    return { valid: false, reason: "missing_token" };
  }
  const parts = token.split(".");
  if (parts.length !== 2) {
    return { valid: false, reason: "malformed_token" };
  }
  const [payloadB64, signatureB64] = parts;
  if (!payloadB64 || !signatureB64) {
    return { valid: false, reason: "malformed_token" };
  }
  const expectedSig = crypto.createHmac("sha256", secret).update(payloadB64).digest("base64url");
  const actualBuf = Buffer.from(signatureB64, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (actualBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(actualBuf, expectedBuf)) {
    return { valid: false, reason: "invalid_signature" };
  }
  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
    if (decoded.role !== "admin") {
      return { valid: false, reason: "invalid_role" };
    }
    if (typeof decoded.exp !== "number" || decoded.exp <= Date.now()) {
      return { valid: false, reason: "expired" };
    }
    return { valid: true };
  } catch {
    return { valid: false, reason: "invalid_payload" };
  }
}

// server/store.ts
import crypto2 from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
function resolveDataDir() {
  const customDir = process.env.DATA_DIR?.trim();
  if (customDir) {
    return path.resolve(customDir);
  }
  const isServerless = process.env.VERCEL === "1" || Boolean(process.env.VERCEL_ENV) || Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME);
  if (isServerless) {
    return path.join(os.tmpdir(), "zakaria-academy-data");
  }
  return path.resolve(process.cwd(), "data");
}
var DATA_DIR = resolveDataDir();
var STORE_PATH = path.resolve(DATA_DIR, "academy-store.json");
function ensureStoreDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}
function readStore() {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      return { adminCredential: null, applications: [], posters: [] };
    }
    const raw = fs.readFileSync(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return {
      adminCredential: parsed.adminCredential && typeof parsed.adminCredential.salt === "string" && typeof parsed.adminCredential.hash === "string" ? parsed.adminCredential : null,
      applications: Array.isArray(parsed.applications) ? parsed.applications : [],
      posters: Array.isArray(parsed.posters) ? parsed.posters : []
    };
  } catch {
    return { adminCredential: null, applications: [], posters: [] };
  }
}
function writeStoreAtomic(data) {
  ensureStoreDir();
  const tmpPath = path.resolve(
    DATA_DIR,
    `academy-store.${process.pid}.${crypto2.randomUUID()}.tmp`
  );
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpPath, STORE_PATH);
}
function getAdminCredential() {
  return readStore().adminCredential;
}
function claimAdminCredential(credential) {
  const store = readStore();
  if (store.adminCredential) {
    return false;
  }
  store.adminCredential = credential;
  writeStoreAtomic(store);
  return true;
}
function listApplications() {
  return readStore().applications;
}
function addApplication(record) {
  const store = readStore();
  store.applications = [record, ...store.applications];
  writeStoreAtomic(store);
  return record;
}
function updateApplication(id, patch) {
  const store = readStore();
  let updated = null;
  store.applications = store.applications.map((item) => {
    if (item.id === id && !item.deletedAtIso) {
      updated = {
        ...item,
        ...patch.status !== void 0 ? { status: patch.status } : {},
        ...patch.adminNote !== void 0 ? { adminNote: patch.adminNote } : {}
      };
      return updated;
    }
    return item;
  });
  if (!updated) return null;
  writeStoreAtomic(store);
  return updated;
}
function softDeleteApplication(id, deletedAtIso) {
  const store = readStore();
  let deletedRecord = null;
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
function restoreApplication(id) {
  const store = readStore();
  let restoredRecord = null;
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
function listPosters() {
  return readStore().posters;
}
function addPoster(record) {
  const store = readStore();
  store.posters = [record, ...store.posters];
  writeStoreAtomic(store);
  return record;
}
function updatePoster(id, config, updatedAtIso) {
  const store = readStore();
  let updated = null;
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
function deletePoster(id) {
  const store = readStore();
  const before = store.posters.length;
  store.posters = store.posters.filter((item) => item.id !== id);
  if (store.posters.length === before) return false;
  writeStoreAtomic(store);
  return true;
}

// src/utils/adminLogic.ts
function sanitizeAdminNote(raw) {
  if (typeof raw !== "string") return "";
  return raw.trim().slice(0, 300);
}
function sanitizeApplicationPayload(raw) {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "\u0985\u09AC\u09C8\u09A7 \u0986\u09AC\u09C7\u09A6\u09A8 \u09A4\u09A5\u09CD\u09AF\u0964" };
  }
  const record = raw;
  const studentName = typeof record.studentName === "string" ? record.studentName.trim() : "";
  const guardianPhoneRaw = typeof record.guardianPhone === "string" ? record.guardianPhone.replace(/[\s-]/g, "") : "";
  const fatherName = typeof record.fatherName === "string" ? record.fatherName.trim() : "";
  const motherName = typeof record.motherName === "string" ? record.motherName.trim() : "";
  if (studentName.length < 2 || studentName.length > 80) {
    return { ok: false, error: "\u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B0\u09CD\u09A5\u09C0\u09B0 \u09A8\u09BE\u09AE \u09E8 \u09A5\u09C7\u0995\u09C7 \u09EE\u09E6 \u0985\u0995\u09CD\u09B7\u09B0\u09C7\u09B0 \u09AE\u09A7\u09CD\u09AF\u09C7 \u09B9\u09A4\u09C7 \u09B9\u09AC\u09C7\u0964" };
  }
  if (!/^01[3-9]\d{8}$/.test(guardianPhoneRaw)) {
    return { ok: false, error: "\u09B8\u09A0\u09BF\u0995 \u09E7\u09E7 \u09A1\u09BF\u099C\u09BF\u099F\u09C7\u09B0 \u09AE\u09CB\u09AC\u09BE\u0987\u09B2 \u09A8\u09AE\u09CD\u09AC\u09B0 \u09A6\u09BF\u09A8 (\u09AF\u09C7\u09AE\u09A8: 01817835353)\u0964" };
  }
  if (fatherName.length < 2 || fatherName.length > 80) {
    return { ok: false, error: "\u09AC\u09BE\u09AC\u09BE\u09B0 \u09A8\u09BE\u09AE \u09E8 \u09A5\u09C7\u0995\u09C7 \u09EE\u09E6 \u0985\u0995\u09CD\u09B7\u09B0\u09C7\u09B0 \u09AE\u09A7\u09CD\u09AF\u09C7 \u09B9\u09A4\u09C7 \u09B9\u09AC\u09C7\u0964" };
  }
  if (motherName.length < 2 || motherName.length > 80) {
    return { ok: false, error: "\u09AE\u09BE\u09AF\u09BC\u09C7\u09B0 \u09A8\u09BE\u09AE \u09E8 \u09A5\u09C7\u0995\u09C7 \u09EE\u09E6 \u0985\u0995\u09CD\u09B7\u09B0\u09C7\u09B0 \u09AE\u09A7\u09CD\u09AF\u09C7 \u09B9\u09A4\u09C7 \u09B9\u09AC\u09C7\u0964" };
  }
  return {
    ok: true,
    data: {
      studentName,
      guardianPhone: guardianPhoneRaw,
      fatherName,
      motherName
    }
  };
}

// src/utils/posterLogic.ts
function createDefaultPosterConfig() {
  return {
    designName: "\u0995\u09CD\u09B2\u09BE\u09B8\u09BF\u0995 \u098F\u0995\u09BE\u09A1\u09C7\u09AE\u09BF \u09AE\u09C2\u09B2 \u09AC\u09BF\u099C\u09CD\u099E\u09BE\u09AA\u09A8",
    templateId: "royal-classic",
    aspectRatio: "portrait",
    paletteId: "royal-gold",
    promoHook: "\u09AD\u09BE\u09B2\u09CB \u09AD\u09AC\u09BF\u09B7\u09CD\u09AF\u09A4\u09C7\u09B0 \u099C\u09A8\u09CD\u09AF \u0986\u099C\u0987 \u09B6\u09C1\u09B0\u09C1...",
    offerBadge: "\u09AC\u09BE\u09B8\u09BE\u09DF \u0993 \u09AC\u09CD\u09AF\u09BE\u099A\u09C7 \u09AA\u09DC\u09BE\u09A8\u09CB \u09B9\u09DF",
    mainHeadline: "\u0995\u09CD\u09B2\u09BE\u09B8 \u09EB \u09A5\u09C7\u0995\u09C7 \u09EE",
    subjectBanner: "\u0997\u09A3\u09BF\u09A4 \u0993 \u0987\u0982\u09B0\u09C7\u099C\u09BF",
    tagline: "\u09B8\u09A0\u09BF\u0995 \u09A6\u09BF\u0995\u09A8\u09BF\u09B0\u09CD\u09A6\u09C7\u09B6\u09A8\u09BE\u09AF\u09BC, \u09A8\u09BF\u09B6\u09CD\u099A\u09BF\u09A4 \u0985\u0997\u09CD\u09B0\u0997\u09A4\u09BF",
    mathTitle: "\u0997\u09A3\u09BF\u09A4 (Mathematics)",
    mathBullets: [
      "\u09AC\u09C7\u09B8\u09BF\u0995 \u09A7\u09BE\u09B0\u09A3\u09BE \u09AA\u09B0\u09BF\u09B7\u09CD\u0995\u09BE\u09B0",
      "\u09A8\u09BF\u09DF\u09AE\u09BF\u09A4 \u0985\u09A8\u09C1\u09B6\u09C0\u09B2\u09A8",
      "\u09B8\u09AE\u09B8\u09CD\u09AF\u09BE \u09B8\u09AE\u09BE\u09A7\u09BE\u09A8 \u0995\u09CC\u09B6\u09B2",
      "\u09AA\u09B0\u09C0\u0995\u09CD\u09B7\u09BE\u09B0 \u09AA\u09C2\u09B0\u09CD\u09A3 \u09AA\u09CD\u09B0\u09B8\u09CD\u09A4\u09C1\u09A4\u09BF"
    ],
    mathMotto: "\u0997\u09A3\u09BF\u09A4\u09C7 \u09AD\u09DF \u09A8\u09DF, \u0986\u09A4\u09CD\u09AE\u09AC\u09BF\u09B6\u09CD\u09AC\u09BE\u09B8!",
    englishTitle: "\u0987\u0982\u09B0\u09C7\u099C\u09BF (English)",
    englishBullets: [
      "Grammar (\u09AC\u09CD\u09AF\u09BE\u0995\u09B0\u09A3)",
      "Vocabulary (\u09B6\u09AC\u09CD\u09A6\u09AD\u09BE\u09A8\u09CD\u09A1\u09BE\u09B0)",
      "Reading (\u09AA\u09BE\u09A0 \u0985\u09A8\u09C1\u09B6\u09C0\u09B2\u09A8)",
      "Writing (\u09B0\u099A\u09A8\u09BE \u0993 \u0985\u09A8\u09C1\u099A\u09CD\u099B\u09C7\u09A6)"
    ],
    englishMotto: "\u0987\u0982\u09B0\u09C7\u099C\u09BF \u09B6\u09BF\u0996\u09C1\u09A8, \u09AC\u09BF\u09B6\u09CD\u09AC\u0995\u09C7 \u099C\u09BE\u09A8\u09C1\u09A8!",
    highlights: ["\u09AC\u09BE\u09B8\u09BE\u09DF \u09AA\u09DC\u09BE\u09A8\u09CB (\u09B8\u09C1\u09AC\u09BF\u09A7\u09BE\u099C\u09A8\u0995 \u09AA\u09B0\u09BF\u09AC\u09C7\u09B6)", "\u099B\u09CB\u099F \u09AC\u09CD\u09AF\u09BE\u099A\u09C7 \u09AC\u09CD\u09AF\u0995\u09CD\u09A4\u09BF\u0997\u09A4 \u09AF\u09A4\u09CD\u09A8", "\u09E9+ \u09AC\u099B\u09B0\u09C7\u09B0 \u09B6\u09BF\u0995\u09CD\u09B7\u0995\u09A4\u09BE\u09B0 \u0985\u09AD\u09BF\u099C\u09CD\u099E\u09A4\u09BE"],
    batchOfferNote: "\u09A8\u09A4\u09C1\u09A8 \u09AC\u09CD\u09AF\u09BE\u099A\u09C7 \u09AD\u09B0\u09CD\u09A4\u09BF \u099A\u09B2\u099B\u09C7 \xB7 \u09B8\u09C0\u09AE\u09BF\u09A4 \u0986\u09B8\u09A8",
    teacherName: "\u0995\u09C7 \u098F\u09AE \u099C\u09BE\u0995\u09BE\u09B0\u09BF\u09AF\u09BC\u09BE",
    teacherRole: "\u09B8\u09B9\u0995\u09BE\u09B0\u09C0 \u09B6\u09BF\u0995\u09CD\u09B7\u0995 (\u09B8\u09B0\u0995\u09BE\u09B0\u09BF \u09AA\u09CD\u09B0\u09BE\u09A5\u09AE\u09BF\u0995 \u09AC\u09BF\u09A6\u09CD\u09AF\u09BE\u09B2\u09AF\u09BC) \xB7 \u09AA\u09CD\u09B0\u09BE\u0995\u09CD\u09A4\u09A8: LGED",
    teacherEducation: "\u099C\u09C7\u09A8\u09C7\u099F\u09BF\u0995 \u0987\u099E\u09CD\u099C\u09BF\u09A8\u09BF\u09AF\u09BC\u09BE\u09B0\u09BF\u0982 \u098F\u09A8\u09CD\u09A1 \u09AC\u09BE\u09AF\u09BC\u09CB\u099F\u09C7\u0995\u09A8\u09CB\u09B2\u099C\u09BF (\u0985\u09A8\u09BE\u09B0\u09CD\u09B8, \u09AE\u09BE\u09B8\u09CD\u099F\u09BE\u09B0\u09CD\u09B8), \u09B0\u09BE\u099C\u09B6\u09BE\u09B9\u09C0 \u09AC\u09BF\u09B6\u09CD\u09AC\u09AC\u09BF\u09A6\u09CD\u09AF\u09BE\u09B2\u09AF\u09BC",
    contactPhone: "01817835353",
    footerCallout: "\u0986\u09AA\u09A8\u09BE\u09B0 \u09B8\u09A8\u09CD\u09A4\u09BE\u09A8\u09C7\u09B0 \u0989\u099C\u09CD\u099C\u09CD\u09AC\u09B2 \u09AD\u09AC\u09BF\u09B7\u09CD\u09AF\u09A4\u09C7\u09B0 \u099C\u09A8\u09CD\u09AF \u0986\u099C\u0987 \u09AF\u09CB\u0997\u09BE\u09AF\u09CB\u0997 \u0995\u09B0\u09C1\u09A8",
    showAcademicCrest: true,
    showQrLinkBadge: true
  };
}
var AD_POSTER_PRESETS = [
  {
    id: "preset-classic",
    nameBn: "\u0995\u09CD\u09B2\u09BE\u09B8\u09BF\u0995 \u098F\u0995\u09BE\u09A1\u09C7\u09AE\u09BF \u09AB\u09CD\u09B2\u09BE\u09DF\u09BE\u09B0",
    descriptionBn: "\u09EA:\u09EB \u09AA\u09CD\u09B0\u09BF\u09A8\u09CD\u099F \u0993 \u09AB\u09C7\u09B8\u09AC\u09C1\u0995 \u09AE\u09C2\u09B2 \u09AA\u09CB\u09B8\u09CD\u099F\u09BE\u09B0",
    config: createDefaultPosterConfig()
  },
  {
    id: "preset-urgent-batch",
    nameBn: "\u09A8\u09A4\u09C1\u09A8 \u09AC\u09CD\u09AF\u09BE\u099A \u09AD\u09B0\u09CD\u09A4\u09BF \u0985\u09CD\u09AF\u09BE\u09B2\u09BE\u09B0\u09CD\u099F",
    descriptionBn: "\u09E7:\u09E7 \u09B8\u09CD\u0995\u09DF\u09BE\u09B0 \u09AD\u09B0\u09CD\u09A4\u09BF \u0998\u09CB\u09B7\u09A3\u09BE \u09AC\u09BF\u099C\u09CD\u099E\u09BE\u09AA\u09A8",
    config: {
      ...createDefaultPosterConfig(),
      designName: "\u09A8\u09A4\u09C1\u09A8 \u09AC\u09CD\u09AF\u09BE\u099A \u09AD\u09B0\u09CD\u09A4\u09BF \u0985\u09CD\u09AF\u09BE\u09B2\u09BE\u09B0\u09CD\u099F (\u09B8\u09CD\u0995\u09DF\u09BE\u09B0)",
      templateId: "urgent-batch",
      aspectRatio: "square",
      paletteId: "crimson-slate",
      promoHook: "\u09AD\u09B0\u09CD\u09A4\u09BF \u099A\u09B2\u099B\u09C7 \xB7 \u09B8\u09C0\u09AE\u09BF\u09A4 \u09B8\u0982\u0996\u09CD\u09AF\u0995 \u0986\u09B8\u09A8!",
      offerBadge: "\u09A8\u09A4\u09C1\u09A8 \u09AC\u09CD\u09AF\u09BE\u099A \u09B6\u09C1\u09B0\u09C1",
      mainHeadline: "\u0995\u09CD\u09B2\u09BE\u09B8 \u09EB\u2013\u09EE \u09B8\u09CD\u09AA\u09C7\u09B6\u09BE\u09B2 \u09AC\u09CD\u09AF\u09BE\u099A",
      subjectBanner: "\u0997\u09A3\u09BF\u09A4 \u0993 \u0987\u0982\u09B0\u09C7\u099C\u09BF \u0995\u09C7\u09DF\u09BE\u09B0",
      tagline: "\u09A6\u09C1\u09B0\u09CD\u09AC\u09B2\u09A4\u09BE \u0995\u09BE\u099F\u09BF\u09DF\u09C7 \u09AC\u09CB\u09B0\u09CD\u09A1 \u09AA\u09B0\u09C0\u0995\u09CD\u09B7\u09BE\u09DF \u09B8\u09C7\u09B0\u09BE \u09AA\u09CD\u09B0\u09B8\u09CD\u09A4\u09C1\u09A4\u09BF",
      batchOfferNote: "\u09AA\u09CD\u09B0\u09A5\u09AE \u09E8\u099F\u09BF \u0995\u09CD\u09B2\u09BE\u09B8 \u09B8\u09AE\u09CD\u09AA\u09C2\u09B0\u09CD\u09A3 \u09AB\u09CD\u09B0\u09BF \u099F\u09CD\u09B0\u09BE\u09DF\u09BE\u09B2!"
    }
  },
  {
    id: "preset-midnight",
    nameBn: "\u09AE\u09BF\u09A1\u09A8\u09BE\u0987\u099F \u0997\u09CB\u09B2\u09CD\u09A1 \u09AA\u09CD\u09B0\u09BF\u09AE\u09BF\u09DF\u09BE\u09AE",
    descriptionBn: "\u09A1\u09BE\u09B0\u09CD\u0995 \u098F\u09A1\u09BF\u099F\u09CB\u09B0\u09BF\u09DF\u09BE\u09B2 \u09AB\u09CD\u09B0\u09BF \u099F\u09CD\u09B0\u09BE\u09DF\u09BE\u09B2 \u0985\u09CD\u09AF\u09BE\u09A1",
    config: {
      ...createDefaultPosterConfig(),
      designName: "\u09AB\u09CD\u09B0\u09BF \u099F\u09CD\u09B0\u09BE\u09DF\u09BE\u09B2 \u0995\u09CD\u09B2\u09BE\u09B8 (\u09AE\u09BF\u09A1\u09A8\u09BE\u0987\u099F \u0997\u09CB\u09B2\u09CD\u09A1)",
      templateId: "midnight-prestige",
      aspectRatio: "portrait",
      paletteId: "midnight-amber",
      promoHook: "\u09AB\u09CD\u09B0\u09BF \u099F\u09CD\u09B0\u09BE\u09DF\u09BE\u09B2 \u0995\u09CD\u09B2\u09BE\u09B8\u09C7\u09B0 \u09B8\u09C1\u09AF\u09CB\u0997!",
      offerBadge: "\u09B9\u09CB\u09AE \u099F\u09BF\u0989\u09B6\u09A8 \u0993 \u09AC\u09CD\u09AF\u09BE\u099A",
      mainHeadline: "\u09B6\u09CD\u09B0\u09C7\u09A3\u09BF \u09EB\u09AE \u09A5\u09C7\u0995\u09C7 \u09EE\u09AE",
      subjectBanner: "\u0997\u09A3\u09BF\u09A4 \u0993 \u0987\u0982\u09B0\u09C7\u099C\u09BF \u09AE\u09C7\u09A8\u09CD\u099F\u09B0\u09B6\u09BF\u09AA",
      tagline: "\u098F\u09A8\u09B8\u09BF\u099F\u09BF\u09AC\u09BF \u09AA\u09BE\u09A0\u09CD\u09AF\u0995\u09CD\u09B0\u09AE \u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u09A8\u09BF\u09AC\u09BF\u09DC \u09A4\u09A4\u09CD\u09A4\u09CD\u09AC\u09BE\u09AC\u09A7\u09BE\u09A8",
      batchOfferNote: "\u0986\u0997\u09C7 \u09AF\u09BE\u099A\u09BE\u0987 \u0995\u09B0\u09C1\u09A8 \xB7 \u09A4\u09BE\u09B0\u09AA\u09B0 \u09AD\u09B0\u09CD\u09A4\u09BF \u09B9\u09CB\u09A8"
    }
  },
  {
    id: "preset-story",
    nameBn: "\u09B9\u09CB\u09DF\u09BE\u099F\u09B8\u0985\u09CD\u09AF\u09BE\u09AA / \u09B8\u09CD\u099F\u09CB\u09B0\u09BF \u0985\u09CD\u09AF\u09BE\u09A1",
    descriptionBn: "\u09EF:\u09E7\u09EC \u09AE\u09CB\u09AC\u09BE\u0987\u09B2 \u09B8\u09CD\u099F\u09CD\u09AF\u09BE\u099F\u09BE\u09B8 \u0993 \u09B0\u09BF\u09B2\u09B8 \u09AA\u09CB\u09B8\u09CD\u099F\u09BE\u09B0",
    config: {
      ...createDefaultPosterConfig(),
      designName: "\u09B9\u09CB\u09DF\u09BE\u099F\u09B8\u0985\u09CD\u09AF\u09BE\u09AA \u09B8\u09CD\u099F\u09CB\u09B0\u09BF (\u098F\u09AE\u09BE\u09B0\u09C7\u09B2\u09CD\u09A1)",
      templateId: "emerald-modern",
      aspectRatio: "story",
      paletteId: "emerald-mint",
      promoHook: "\u09B8\u09A8\u09CD\u09A4\u09BE\u09A8\u09C7\u09B0 \u09AA\u09DC\u09BE\u09B6\u09CB\u09A8\u09BE\u09DF \u0986\u09B8\u09CD\u09A5\u09BE\u09B0 \u09A0\u09BF\u0995\u09BE\u09A8\u09BE",
      offerBadge: "\u09AC\u09BE\u09B8\u09BE\u09DF \u0993 \u09AC\u09CD\u09AF\u09BE\u099A\u09C7 \u09AA\u09DC\u09BE\u09A8\u09CB \u09B9\u09DF",
      mainHeadline: "\u0995\u09CD\u09B2\u09BE\u09B8 \u09EB \u09A5\u09C7\u0995\u09C7 \u09EE",
      subjectBanner: "\u0997\u09A3\u09BF\u09A4 \u0993 \u0987\u0982\u09B0\u09C7\u099C\u09BF",
      tagline: "\u09AC\u09C7\u09B8\u09BF\u0995 \u09B6\u0995\u09CD\u09A4\u09BF\u09B6\u09BE\u09B2\u09C0 \u0995\u09B0\u09C7 \u09AA\u09B0\u09C0\u0995\u09CD\u09B7\u09BE\u09DF \u09A8\u09BF\u09B6\u09CD\u099A\u09BF\u09A4 \u09B8\u09BE\u09AB\u09B2\u09CD\u09AF",
      batchOfferNote: "\u09B8\u0995\u09BE\u09B2 \u0993 \u09AC\u09BF\u0995\u09BE\u09B2 \u09B6\u09BF\u09AB\u099F\u09C7 \u09A8\u09A4\u09C1\u09A8 \u09AC\u09CD\u09AF\u09BE\u099A"
    }
  }
];
function sanitizePosterPayload(raw) {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "\u0985\u09AC\u09C8\u09A7 \u09AA\u09CB\u09B8\u09CD\u099F\u09BE\u09B0 \u09A1\u09BE\u099F\u09BE\u0964" };
  }
  const defaults = createDefaultPosterConfig();
  const obj = raw;
  const cleanStr = (val, fallback, maxLen = 120) => {
    if (typeof val !== "string") return fallback;
    const trimmed = val.trim();
    return trimmed.length > 0 ? trimmed.slice(0, maxLen) : fallback;
  };
  const cleanList = (val, fallback, count, maxLen = 70) => {
    if (!Array.isArray(val)) return fallback;
    const result = [];
    for (let i = 0; i < count; i += 1) {
      const item = val[i];
      result.push(typeof item === "string" && item.trim() ? item.trim().slice(0, maxLen) : fallback[i] || "");
    }
    return result;
  };
  const allowedTemplates = [
    "royal-classic",
    "midnight-prestige",
    "emerald-modern",
    "urgent-batch"
  ];
  const allowedRatios = ["portrait", "square", "story"];
  const allowedPalettes = [
    "royal-gold",
    "midnight-amber",
    "emerald-mint",
    "crimson-slate"
  ];
  const templateId = allowedTemplates.includes(obj.templateId) ? obj.templateId : defaults.templateId;
  const aspectRatio = allowedRatios.includes(obj.aspectRatio) ? obj.aspectRatio : defaults.aspectRatio;
  const paletteId = allowedPalettes.includes(obj.paletteId) ? obj.paletteId : defaults.paletteId;
  const designName = cleanStr(obj.designName, "", 80);
  if (designName.length < 2) {
    return { ok: false, error: "\u09AA\u09CB\u09B8\u09CD\u099F\u09BE\u09B0\u09C7\u09B0 \u09A8\u09BE\u09AE \u0995\u09AE\u09AA\u0995\u09CD\u09B7\u09C7 \u09E8 \u0985\u0995\u09CD\u09B7\u09B0\u09C7\u09B0 \u09B9\u09A4\u09C7 \u09B9\u09AC\u09C7\u0964" };
  }
  return {
    ok: true,
    data: {
      designName,
      templateId,
      aspectRatio,
      paletteId,
      promoHook: cleanStr(obj.promoHook, defaults.promoHook, 90),
      offerBadge: cleanStr(obj.offerBadge, defaults.offerBadge, 60),
      mainHeadline: cleanStr(obj.mainHeadline, defaults.mainHeadline, 70),
      subjectBanner: cleanStr(obj.subjectBanner, defaults.subjectBanner, 70),
      tagline: cleanStr(obj.tagline, defaults.tagline, 100),
      mathTitle: cleanStr(obj.mathTitle, defaults.mathTitle, 50),
      mathBullets: cleanList(obj.mathBullets, defaults.mathBullets, 4, 55),
      mathMotto: cleanStr(obj.mathMotto, defaults.mathMotto, 60),
      englishTitle: cleanStr(obj.englishTitle, defaults.englishTitle, 50),
      englishBullets: cleanList(obj.englishBullets, defaults.englishBullets, 4, 55),
      englishMotto: cleanStr(obj.englishMotto, defaults.englishMotto, 60),
      highlights: cleanList(obj.highlights, defaults.highlights, 3, 60),
      batchOfferNote: cleanStr(obj.batchOfferNote, defaults.batchOfferNote, 90),
      teacherName: cleanStr(obj.teacherName, defaults.teacherName, 60),
      teacherRole: cleanStr(obj.teacherRole, defaults.teacherRole, 120),
      teacherEducation: cleanStr(obj.teacherEducation, defaults.teacherEducation, 140),
      contactPhone: cleanStr(obj.contactPhone, defaults.contactPhone, 30),
      footerCallout: cleanStr(obj.footerCallout, defaults.footerCallout, 110),
      showAcademicCrest: typeof obj.showAcademicCrest === "boolean" ? obj.showAcademicCrest : defaults.showAcademicCrest,
      showQrLinkBadge: typeof obj.showQrLinkBadge === "boolean" ? obj.showQrLinkBadge : defaults.showQrLinkBadge
    }
  };
}

// server/apiApp.ts
dotenv.config();
var FALLBACK_SESSION_SECRET = crypto3.randomBytes(32).toString("hex");
var LOGIN_WINDOW_MS = 10 * 60 * 1e3;
var MAX_LOGIN_FAILURES = 10;
var loginFailures = /* @__PURE__ */ new Map();
function getSessionSecret() {
  return process.env.SESSION_SECRET?.trim() || FALLBACK_SESSION_SECRET;
}
function getConfiguredEnvPassword() {
  const raw = process.env.ADMIN_PASSWORD?.trim();
  if (!raw || raw === "MY_ADMIN_PASSWORD") {
    return null;
  }
  return raw;
}
function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || "unknown";
}
function isRateLimited(ip) {
  const now = Date.now();
  const entry = loginFailures.get(ip);
  if (!entry) return false;
  if (now - entry.windowStart > LOGIN_WINDOW_MS) {
    loginFailures.delete(ip);
    return false;
  }
  return entry.count >= MAX_LOGIN_FAILURES;
}
function recordLoginFailure(ip) {
  const now = Date.now();
  const entry = loginFailures.get(ip);
  if (!entry || now - entry.windowStart > LOGIN_WINDOW_MS) {
    loginFailures.set(ip, { count: 1, windowStart: now });
  } else {
    entry.count += 1;
  }
}
function clearLoginFailures(ip) {
  loginFailures.delete(ip);
}
function requireAdminAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "\u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8 \u0985\u09A8\u09C1\u09AE\u09CB\u09A6\u09A8 \u09AA\u09CD\u09B0\u09DF\u09CB\u099C\u09A8\u0964" });
    return;
  }
  const token = authHeader.slice("Bearer ".length).trim();
  const verification = verifyAdminToken(token, getSessionSecret());
  if (!verification.valid) {
    res.status(401).json({ error: "\u09B8\u09C7\u09B6\u09A8 \u09AE\u09C7\u09DF\u09BE\u09A6 \u09B6\u09C7\u09B7 \u09AC\u09BE \u0985\u09AC\u09C8\u09A7\u0964 \u0986\u09AC\u09BE\u09B0 \u09B2\u0997\u0987\u09A8 \u0995\u09B0\u09C1\u09A8\u0964" });
    return;
  }
  next();
}
function createApiApp() {
  const app2 = express();
  app2.set("trust proxy", true);
  app2.disable("x-powered-by");
  app2.use(express.json({ limit: "64kb" }));
  app2.use((err, _req, res, next) => {
    if (err && typeof err === "object" && "type" in err && err.type === "entity.parse.failed") {
      res.status(400).json({ error: "\u0985\u09AC\u09C8\u09A7 JSON \u09A1\u09C7\u099F\u09BE \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB \u09B9\u09DF\u09C7\u099B\u09C7\u0964" });
      return;
    }
    if (err && typeof err === "object" && "type" in err && err.type === "entity.too.large") {
      res.status(413).json({ error: "\u0985\u09A8\u09C1\u09B0\u09CB\u09A7\u09C7\u09B0 \u0986\u0995\u09BE\u09B0 \u0996\u09C1\u09AC \u09AC\u09DC (\u09B8\u09B0\u09CD\u09AC\u09CB\u099A\u09CD\u099A \u09EC\u09EAKB)\u0964" });
      return;
    }
    next(err);
  });
  app2.get("/api/admin/status", (_req, res) => {
    const envPassword = getConfiguredEnvPassword();
    const storedCredential = getAdminCredential();
    const configured = Boolean(envPassword || storedCredential);
    res.json({
      configured,
      needsSetup: !configured,
      usingEnvSecret: Boolean(envPassword)
    });
  });
  app2.post("/api/admin/setup", (req, res) => {
    if (getConfiguredEnvPassword() || getAdminCredential()) {
      res.status(409).json({
        error: "\u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8 \u09AA\u09BE\u09B8\u0993\u09DF\u09BE\u09B0\u09CD\u09A1 \u0987\u09A4\u09BF\u09AE\u09A7\u09CD\u09AF\u09C7\u0987 \u09A8\u09BF\u09B0\u09CD\u09A7\u09BE\u09B0\u09BF\u09A4 \u0986\u099B\u09C7\u0964 \u09B2\u0997\u0987\u09A8 \u09AB\u09B0\u09CD\u09AE \u09AC\u09CD\u09AF\u09AC\u09B9\u09BE\u09B0 \u0995\u09B0\u09C1\u09A8\u0964"
      });
      return;
    }
    const password = req.body && typeof req.body.password === "string" ? req.body.password : "";
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({
        error: "\u09AA\u09BE\u09B8\u0993\u09DF\u09BE\u09B0\u09CD\u09A1 \u0995\u09AE\u09AA\u0995\u09CD\u09B7\u09C7 \u09EE \u0985\u0995\u09CD\u09B7\u09B0\u09C7\u09B0 (\u09B8\u09B0\u09CD\u09AC\u09CB\u099A\u09CD\u099A \u09E7\u09E8\u09EE) \u09B9\u09A4\u09C7 \u09B9\u09AC\u09C7\u0964"
      });
      return;
    }
    const { salt, hash } = hashPasswordScrypt(password);
    const claimed = claimAdminCredential({
      salt,
      hash,
      claimedAtIso: (/* @__PURE__ */ new Date()).toISOString()
    });
    if (!claimed) {
      res.status(409).json({
        error: "\u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8 \u09AA\u09BE\u09B8\u0993\u09DF\u09BE\u09B0\u09CD\u09A1 \u0987\u09A4\u09BF\u09AE\u09A7\u09CD\u09AF\u09C7\u0987 \u09A8\u09BF\u09B0\u09CD\u09A7\u09BE\u09B0\u09BF\u09A4 \u09B9\u09DF\u09C7 \u0997\u09C7\u099B\u09C7\u0964"
      });
      return;
    }
    const token = signAdminToken(getSessionSecret());
    res.status(201).json({ token });
  });
  app2.post("/api/admin/login", (req, res) => {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      res.status(429).json({
        error: "\u0985\u09A8\u09C7\u0995\u09AC\u09BE\u09B0 \u09AD\u09C1\u09B2 \u09AA\u09BE\u09B8\u0993\u09DF\u09BE\u09B0\u09CD\u09A1 \u09A6\u09C7\u0993\u09DF\u09BE \u09B9\u09DF\u09C7\u099B\u09C7\u0964 \u09E7\u09E6 \u09AE\u09BF\u09A8\u09BF\u099F \u09AA\u09B0 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964"
      });
      return;
    }
    const password = req.body && typeof req.body.password === "string" ? req.body.password : "";
    if (!password) {
      res.status(400).json({ error: "\u09AA\u09BE\u09B8\u0993\u09DF\u09BE\u09B0\u09CD\u09A1 \u09B2\u09BF\u0996\u09C1\u09A8\u0964" });
      return;
    }
    const envPassword = getConfiguredEnvPassword();
    if (envPassword) {
      if (!timingSafeEqualStrings(password, envPassword)) {
        recordLoginFailure(ip);
        res.status(401).json({ error: "\u09AD\u09C1\u09B2 \u09AA\u09BE\u09B8\u0993\u09DF\u09BE\u09B0\u09CD\u09A1 \u09A6\u09BF\u09DF\u09C7\u099B\u09C7\u09A8\u0964 \u09B8\u09A0\u09BF\u0995 \u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8 \u09AA\u09BE\u09B8\u0993\u09DF\u09BE\u09B0\u09CD\u09A1 \u09A6\u09BF\u09A8\u0964" });
        return;
      }
      clearLoginFailures(ip);
      const token2 = signAdminToken(getSessionSecret());
      res.json({ token: token2 });
      return;
    }
    const storedCredential = getAdminCredential();
    if (!storedCredential) {
      res.status(409).json({
        error: "\u098F\u0996\u09A8\u09CB \u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8 \u09AA\u09BE\u09B8\u0993\u09DF\u09BE\u09B0\u09CD\u09A1 \u09B8\u09C7\u099F \u0995\u09B0\u09BE \u09B9\u09DF\u09A8\u09BF\u0964 \u09AA\u09CD\u09B0\u09A5\u09AE\u09AC\u09BE\u09B0 \u09B8\u09C7\u099F\u0986\u09AA \u09B8\u09AE\u09CD\u09AA\u09A8\u09CD\u09A8 \u0995\u09B0\u09C1\u09A8\u0964"
      });
      return;
    }
    if (!verifyPasswordScrypt(password, storedCredential.salt, storedCredential.hash)) {
      recordLoginFailure(ip);
      res.status(401).json({ error: "\u09AD\u09C1\u09B2 \u09AA\u09BE\u09B8\u0993\u09DF\u09BE\u09B0\u09CD\u09A1 \u09A6\u09BF\u09DF\u09C7\u099B\u09C7\u09A8\u0964 \u09B8\u09A0\u09BF\u0995 \u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8 \u09AA\u09BE\u09B8\u0993\u09DF\u09BE\u09B0\u09CD\u09A1 \u09A6\u09BF\u09A8\u0964" });
      return;
    }
    clearLoginFailures(ip);
    const token = signAdminToken(getSessionSecret());
    res.json({ token });
  });
  app2.post("/api/applications", (req, res) => {
    const parsed = sanitizeApplicationPayload(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }
    const record = {
      ...parsed.data,
      id: `app-${crypto3.randomUUID()}`,
      submittedAtIso: (/* @__PURE__ */ new Date()).toISOString(),
      status: "pending",
      deletedAtIso: null
    };
    const saved = addApplication(record);
    res.status(201).json({ application: saved });
  });
  app2.get("/api/admin/applications", requireAdminAuth, (_req, res) => {
    const applications = listApplications();
    res.json({ applications });
  });
  app2.patch("/api/admin/applications/:id", requireAdminAuth, (req, res) => {
    const id = typeof req.params.id === "string" ? req.params.id.trim() : "";
    if (!id || !req.body || typeof req.body !== "object") {
      res.status(400).json({ error: "\u0985\u09AC\u09C8\u09A7 \u0986\u09AC\u09C7\u09A6\u09A8 \u09A4\u09A5\u09CD\u09AF\u0964" });
      return;
    }
    const body = req.body;
    const allowedStatuses = ["pending", "contacted", "enrolled"];
    const patch = {};
    if (body.status !== void 0) {
      if (typeof body.status !== "string" || !allowedStatuses.includes(body.status)) {
        res.status(400).json({ error: "\u0985\u09AC\u09C8\u09A7 \u09B8\u09CD\u099F\u09CD\u09AF\u09BE\u099F\u09BE\u09B8\u0964" });
        return;
      }
      patch.status = body.status;
    }
    if (body.adminNote !== void 0) {
      if (typeof body.adminNote !== "string") {
        res.status(400).json({ error: "\u0985\u09AC\u09C8\u09A7 \u09A8\u09CB\u099F \u09A4\u09A5\u09CD\u09AF\u0964" });
        return;
      }
      patch.adminNote = sanitizeAdminNote(body.adminNote);
    }
    if (patch.status === void 0 && patch.adminNote === void 0) {
      res.status(400).json({ error: "\u0986\u09AA\u09A1\u09C7\u099F \u0995\u09B0\u09BE\u09B0 \u09AE\u09A4\u09CB \u0995\u09CB\u09A8\u09CB \u09A4\u09A5\u09CD\u09AF \u09A8\u09C7\u0987\u0964" });
      return;
    }
    const updated = updateApplication(id, patch);
    if (!updated) {
      res.status(404).json({ error: "\u0986\u09AC\u09C7\u09A6\u09A8\u099F\u09BF \u09AA\u09BE\u0993\u09DF\u09BE \u09AF\u09BE\u09DF\u09A8\u09BF \u09AC\u09BE \u09A1\u09BF\u09B2\u09BF\u099F \u0995\u09B0\u09BE \u09B9\u09DF\u09C7\u099B\u09C7\u0964" });
      return;
    }
    res.json({ application: updated });
  });
  app2.delete("/api/admin/applications/:id", requireAdminAuth, (req, res) => {
    const id = typeof req.params.id === "string" ? req.params.id.trim() : "";
    if (!id) {
      res.status(400).json({ error: "\u0985\u09AC\u09C8\u09A7 \u0986\u09AC\u09C7\u09A6\u09A8 \u0986\u0987\u09A1\u09BF\u0964" });
      return;
    }
    const deleted = softDeleteApplication(id, (/* @__PURE__ */ new Date()).toISOString());
    if (!deleted) {
      res.status(404).json({ error: "\u0986\u09AC\u09C7\u09A6\u09A8\u099F\u09BF \u09AA\u09BE\u0993\u09DF\u09BE \u09AF\u09BE\u09DF\u09A8\u09BF \u09AC\u09BE \u0987\u09A4\u09BF\u09AE\u09A7\u09CD\u09AF\u09C7\u0987 \u09A1\u09BF\u09B2\u09BF\u099F \u0995\u09B0\u09BE \u09B9\u09DF\u09C7\u099B\u09C7\u0964" });
      return;
    }
    res.json({ ok: true, application: deleted });
  });
  app2.post("/api/admin/applications/:id/restore", requireAdminAuth, (req, res) => {
    const id = typeof req.params.id === "string" ? req.params.id.trim() : "";
    if (!id) {
      res.status(400).json({ error: "\u0985\u09AC\u09C8\u09A7 \u0986\u09AC\u09C7\u09A6\u09A8 \u0986\u0987\u09A1\u09BF\u0964" });
      return;
    }
    const restored = restoreApplication(id);
    if (!restored) {
      res.status(404).json({ error: "\u09A1\u09BF\u09B2\u09BF\u099F \u0995\u09B0\u09BE \u0986\u09AC\u09C7\u09A6\u09A8\u099F\u09BF \u09AA\u09BE\u0993\u09DF\u09BE \u09AF\u09BE\u09DF\u09A8\u09BF\u0964" });
      return;
    }
    res.json({ ok: true, application: restored });
  });
  app2.get("/api/admin/posters", requireAdminAuth, (_req, res) => {
    const posters = listPosters();
    res.json({ posters });
  });
  app2.post("/api/admin/posters", requireAdminAuth, (req, res) => {
    const parsed = sanitizePosterPayload(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }
    const record = {
      id: `poster-${crypto3.randomUUID()}`,
      updatedAtIso: (/* @__PURE__ */ new Date()).toISOString(),
      config: parsed.data
    };
    const saved = addPoster(record);
    res.status(201).json({ poster: saved });
  });
  app2.patch("/api/admin/posters/:id", requireAdminAuth, (req, res) => {
    const id = typeof req.params.id === "string" ? req.params.id.trim() : "";
    const parsed = sanitizePosterPayload(req.body);
    if (!id || !parsed.ok) {
      res.status(400).json({ error: parsed.ok ? "\u0985\u09AC\u09C8\u09A7 \u09AA\u09CB\u09B8\u09CD\u099F\u09BE\u09B0 \u0986\u0987\u09A1\u09BF\u0964" : parsed.error });
      return;
    }
    const updated = updatePoster(id, parsed.data, (/* @__PURE__ */ new Date()).toISOString());
    if (!updated) {
      res.status(404).json({ error: "\u09AA\u09CB\u09B8\u09CD\u099F\u09BE\u09B0 \u09A1\u09BF\u099C\u09BE\u0987\u09A8\u099F\u09BF \u09AA\u09BE\u0993\u09DF\u09BE \u09AF\u09BE\u09DF\u09A8\u09BF\u0964" });
      return;
    }
    res.json({ poster: updated });
  });
  app2.delete("/api/admin/posters/:id", requireAdminAuth, (req, res) => {
    const id = typeof req.params.id === "string" ? req.params.id.trim() : "";
    if (!id) {
      res.status(400).json({ error: "\u0985\u09AC\u09C8\u09A7 \u09AA\u09CB\u09B8\u09CD\u099F\u09BE\u09B0 \u0986\u0987\u09A1\u09BF\u0964" });
      return;
    }
    const deleted = deletePoster(id);
    if (!deleted) {
      res.status(404).json({ error: "\u09AA\u09CB\u09B8\u09CD\u099F\u09BE\u09B0 \u09A1\u09BF\u099C\u09BE\u0987\u09A8\u099F\u09BF \u09AA\u09BE\u0993\u09DF\u09BE \u09AF\u09BE\u09DF\u09A8\u09BF\u0964" });
      return;
    }
    res.json({ ok: true });
  });
  app2.use("/api", (_req, res) => {
    res.status(404).json({ error: "API endpoint \u09AA\u09BE\u0993\u09DF\u09BE \u09AF\u09BE\u09DF\u09A8\u09BF\u0964" });
  });
  return app2;
}

// server/vercelEntry.ts
var app = createApiApp();
var vercelEntry_default = app;
export {
  vercelEntry_default as default
};
