/* ------------------------------------------------------------------ */
/*  Armazenamento de conteúdos carregados (IndexedDB + fallback)        */
/* ------------------------------------------------------------------ */
import { uid } from "./data";

const DB_NAME = "brasa_media";
const STORE = "files";

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB indisponível"));
      return;
    }
    const rq = indexedDB.open(DB_NAME, 1);
    rq.onupgradeneeded = () => {
      if (!rq.result.objectStoreNames.contains(STORE)) rq.result.createObjectStore(STORE);
    };
    rq.onsuccess = () => resolve(rq.result);
    rq.onerror = () => reject(rq.error);
  });
  return dbPromise;
}

/* fallback em memória (sessão) quando o IndexedDB falha */
const memFallback = new Map<string, Blob>();

export async function putMedia(key: string, blob: Blob): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(blob, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    memFallback.set(key, blob);
  }
}

export async function getMedia(key: string): Promise<Blob | null> {
  try {
    const db = await openDb();
    return await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const rq = tx.objectStore(STORE).get(key);
      rq.onsuccess = () => resolve((rq.result as Blob) ?? memFallback.get(key) ?? null);
      rq.onerror = () => reject(rq.error);
    });
  } catch {
    return memFallback.get(key) ?? null;
  }
}

export async function delMedia(key: string): Promise<void> {
  memFallback.delete(key);
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    /* sem IndexedDB — o fallback em memória já foi limpo */
  }
}

export const isIdbRef = (v: string) => v.startsWith("idb:");

export const playableUrl = (v?: string) => !!v && /^(blob:|https?:)/.test(v);

/**
 * Guarda o ficheiro e devolve uma referência `idb:chave`
 * que o StoreProvider resolve para um URL utilizável.
 */
export async function uploadFile(file: File): Promise<string> {
  const safe = file.name.replace(/[^\w.\-]+/g, "_").slice(-42);
  const key = `m_${uid()}_${safe}`;
  await putMedia(key, file);
  return `idb:${key}`;
}

/** Nome legível extraído de uma referência idb. */
export function nameFromRef(ref: string): string {
  if (!isIdbRef(ref)) return "";
  return ref.replace(/^idb:m_[a-z0-9]+_/, "").replace(/_/g, " ");
}
