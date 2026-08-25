import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { seed } from "./data";
import type { StoreData, Track } from "./data";
import { delMedia, getMedia, isIdbRef } from "./media";

/* ------------------------------------------------------------------ */
/*  Cache de URLs de objeto: chave IndexedDB → blob: URL                */
/* ------------------------------------------------------------------ */
const urlCache = new Map<string, string>();
const reverseMap = new Map<string, string>(); // blob: URL → referência idb

function collectRefs(node: unknown, out: Set<string>) {
  if (typeof node === "string") {
    if (isIdbRef(node)) out.add(node.slice(4));
    return;
  }
  if (Array.isArray(node)) {
    node.forEach((n) => collectRefs(n, out));
    return;
  }
  if (node && typeof node === "object") {
    for (const v of Object.values(node as Record<string, unknown>)) collectRefs(v, out);
  }
}

function substitute<T>(node: T): T {
  if (typeof node === "string") {
    if (isIdbRef(node)) {
      const k = node.slice(4);
      const u = urlCache.get(k);
      if (u) {
        reverseMap.set(u, node);
        return u as unknown as T;
      }
    }
    return node;
  }
  if (Array.isArray(node)) return node.map((n) => substitute(n)) as unknown as T;
  if (node && typeof node === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(node as Record<string, unknown>)) out[k] = substitute(v);
    return out as unknown as T;
  }
  return node;
}

/* ------------------------------ site store ------------------------------ */

type StoreApi = {
  data: StoreData;
  update: (fn: (d: StoreData) => StoreData) => void;
  reset: () => void;
  /** resolve uma referência `idb:` (ou URL) para um URL exibível */
  resolveRef: (v?: string) => string;
  /** converte um URL resolvido de volta à referência `idb:` antes de guardar */
  toRef: (v?: string) => string;
};

const StoreCtx = createContext<StoreApi | null>(null);
const LS_KEY = "brasa_site_v1";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [raw, setRaw] = useState<StoreData>(() => {
    try {
      const stored = localStorage.getItem(LS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<StoreData>;
        return { ...seed(), ...parsed };
      }
    } catch {
      /* dados corrompidos → seed */
    }
    return seed();
  });
  const [data, setData] = useState<StoreData>(raw);
  const [tick, setTick] = useState(0);

  /* persistência dos dados "crus" (com referências idb:) */
  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(raw));
    } catch {
      /* quota */
    }
  }, [raw]);

  /* resolve referências idb: → blob: URLs e limpa conteúdos órfãos */
  useEffect(() => {
    let cancelled = false;
    const refs = new Set<string>();
    collectRefs(raw, refs);

    for (const k of Array.from(urlCache.keys())) {
      if (!refs.has(k)) {
        const u = urlCache.get(k)!;
        URL.revokeObjectURL(u);
        urlCache.delete(k);
        for (const [url, ref] of Array.from(reverseMap.entries())) {
          if (ref === `idb:${k}`) reverseMap.delete(url);
        }
        void delMedia(k);
      }
    }

    const missing = Array.from(refs).filter((k) => !urlCache.has(k));
    const finish = () => {
      if (!cancelled) setData(substitute(raw));
    };
    if (missing.length === 0) {
      finish();
    } else {
      Promise.all(
        missing.map(async (k) => {
          const b = await getMedia(k);
          if (b && !urlCache.has(k)) urlCache.set(k, URL.createObjectURL(b));
        })
      )
        .then(finish)
        .catch(finish);
    }
    return () => {
      cancelled = true;
    };
  }, [raw]);

  const update = useCallback((fn: (d: StoreData) => StoreData) => setRaw((d) => fn(d)), []);
  const reset = useCallback(() => {
    localStorage.removeItem(LS_KEY);
    setRaw(seed());
  }, []);

  const resolveRef = useCallback((v?: string) => {
    if (!v) return "";
    if (!isIdbRef(v)) return v;
    const k = v.slice(4);
    const hit = urlCache.get(k);
    if (hit) return hit;
    void getMedia(k).then((b) => {
      if (b && !urlCache.has(k)) {
        const u = URL.createObjectURL(b);
        urlCache.set(k, u);
        reverseMap.set(u, v);
        setTick((t) => t + 1);
      }
    });
    return v;
  }, []);

  const toRef = useCallback((v?: string) => {
    if (!v) return "";
    if (isIdbRef(v)) return v;
    return reverseMap.get(v) ?? v;
  }, []);

  const api = useMemo(
    () => ({ data, update, reset, resolveRef, toRef }),
    [data, update, reset, resolveRef, toRef, tick]
  );
  return <StoreCtx.Provider value={api}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error("useStore fora do StoreProvider");
  return ctx;
}

/* ------------------------------ audio player ------------------------------ */

type PlayerApi = {
  current: Track | null;
  playing: boolean;
  play: (id: string) => void;
  toggle: () => void;
  stop: () => void;
};

const PlayerCtx = createContext<PlayerApi | null>(null);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const { data } = useStore();
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);

  const current = useMemo(() => data.tracks.find((t) => t.id === currentId) ?? null, [data.tracks, currentId]);

  const play = useCallback((id: string) => {
    setCurrentId((prev) => {
      if (prev === id) {
        setPlaying((p) => !p);
        return prev;
      }
      setPlaying(true);
      return id;
    });
  }, []);

  const toggle = useCallback(() => setPlaying((p) => !p), []);
  const stop = useCallback(() => {
    setCurrentId(null);
    setPlaying(false);
  }, []);

  const api = useMemo(() => ({ current, playing, play, toggle, stop }), [current, playing, play, toggle, stop]);
  return <PlayerCtx.Provider value={api}>{children}</PlayerCtx.Provider>;
}

export function usePlayer() {
  const ctx = useContext(PlayerCtx);
  if (!ctx) throw new Error("usePlayer fora do PlayerProvider");
  return ctx;
}
