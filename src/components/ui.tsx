import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { ComponentType, CSSProperties, ReactNode } from "react";

/* ------------------------------ ícones SVG próprios ------------------------------ */

type IcProps = { className?: string };
const S = (p: IcProps & { children: ReactNode; fill?: boolean }) => (
  <svg
    viewBox="0 0 24 24"
    className={p.className}
    fill={p.fill ? "currentColor" : "none"}
    stroke={p.fill ? "none" : "currentColor"}
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    {p.children}
  </svg>
);

export const IconPlay = (p: IcProps) => <S {...p} fill><path d="M8 5.5v13l11-6.5z" /></S>;
export const IconPause = (p: IcProps) => <S {...p} fill><path d="M7 5h3.4v14H7zM13.6 5H17v14h-3.4z" /></S>;
export const IconClose = (p: IcProps) => <S {...p}><path d="M6 6l12 12M18 6L6 18" /></S>;
export const IconMenu = (p: IcProps) => <S {...p}><path d="M4 7h16M4 12h16M4 17h10" /></S>;
export const IconArrow = (p: IcProps) => <S {...p}><path d="M4 12h15M13 6l6 6-6 6" /></S>;
export const IconPlus = (p: IcProps) => <S {...p}><path d="M12 5v14M5 12h14" /></S>;
export const IconCheck = (p: IcProps) => <S {...p}><path d="M4.5 12.5l5 5L19.5 7" /></S>;
export const IconTrash = (p: IcProps) => <S {...p}><path d="M4 7h16M9.5 7V5h5v2M6.5 7l1 13h9l1-13M10 11v6M14 11v6" /></S>;
export const IconEdit = (p: IcProps) => <S {...p}><path d="M14.5 5.5l4 4L8 20H4v-4zM12.5 7.5l4 4" /></S>;
export const IconPin = (p: IcProps) => <S {...p}><path d="M12 21s-6.5-5.6-6.5-10.2A6.5 6.5 0 0 1 12 4.3a6.5 6.5 0 0 1 6.5 6.5C18.5 15.4 12 21 12 21z" /><circle cx="12" cy="10.8" r="2.2" /></S>;
export const IconTicket = (p: IcProps) => <S {...p}><path d="M4 8a2 2 0 0 0 2-2h12a2 2 0 0 0 2 2v2.5a1.8 1.8 0 0 0 0 3V16a2 2 0 0 0-2 2H6a2 2 0 0 0-2-2v-2.5a1.8 1.8 0 0 0 0-3z" /><path d="M14 6v2.2M14 11v2M14 15.8V18" /></S>;
export const IconFlame = (p: IcProps) => <S {...p} fill><path d="M12 2c.5 3-1.5 4.5-2.6 6C8 9.8 7 11.5 7 14a5 5 0 0 0 10 0c0-1.6-.6-2.9-1.4-4.1-.4 1-1 1.7-1.9 2.2.5-3.4-.5-7.4-1.7-10.1z" /></S>;
export const IconGear = (p: IcProps) => <S {...p}><circle cx="12" cy="12" r="3.2" /><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.2 5.2l1.9 1.9M16.9 16.9l1.9 1.9M18.8 5.2l-1.9 1.9M7.1 16.9l-1.9 1.9" /></S>;
export const IconMail = (p: IcProps) => <S {...p}><rect x="3.5" y="5.5" width="17" height="13" /><path d="M4 7l8 6 8-6" /></S>;
export const IconPhone = (p: IcProps) => <S {...p}><path d="M6.5 4h3l1.5 4-2 1.5a12 12 0 0 0 5.5 5.5L16 13l4 1.5v3a2 2 0 0 1-2.2 2A15.5 15.5 0 0 1 4.5 6.2 2 2 0 0 1 6.5 4z" /></S>;
export const IconCalendar = (p: IcProps) => <S {...p}><rect x="4" y="5.5" width="16" height="15" /><path d="M4 10h16M8 3.5v4M16 3.5v4" /></S>;
export const IconUpload = (p: IcProps) => <S {...p}><path d="M12 15V4m0 0 4 4m-4-4L8 8" /><path d="M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" /></S>;

export const IconYouTube = (p: IcProps) => <S {...p} fill><path d="M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15.2V8.8L15.5 12z" /></S>;
export const IconSpotify = (p: IcProps) => <S {...p} fill><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.4 14.5a.7.7 0 0 1-1 .23c-2.7-1.65-6.1-2-10.1-1.1a.7.7 0 1 1-.3-1.37c4.4-1 8.2-.55 11.2 1.28a.7.7 0 0 1 .2.96zm1.2-2.9a.9.9 0 0 1-1.2.3c-3.1-1.9-7.8-2.45-11.4-1.36a.9.9 0 1 1-.53-1.72c4.15-1.26 9.3-.64 12.85 1.55a.9.9 0 0 1 .28 1.23zm.1-3a1 1 0 0 1-1.4.35C12.8 8.9 7.3 8.7 4.1 9.7a1.05 1.05 0 1 1-.6-2c3.7-1.13 9.8-.9 13.9 1.5a1 1 0 0 1 .35 1.4z" /></S>;
export const IconInstagram = (p: IcProps) => <S {...p}><rect x="3.5" y="3.5" width="17" height="17" rx="4.5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" /></S>;
export const IconFacebook = (p: IcProps) => <S {...p} fill><path d="M13.5 21v-7h2.6l.5-3h-3.1V9.1c0-.9.3-1.6 1.7-1.6h1.5V4.8c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8V11H8v3h2.8v7z" /></S>;
export const IconTikTok = (p: IcProps) => <S {...p} fill><path d="M16.6 3c.4 2.1 1.8 3.6 4 3.9v2.7c-1.5 0-2.9-.5-4-1.3v5.9a5.9 5.9 0 1 1-5.9-5.9c.3 0 .7 0 1 .1v2.8a3.15 3.15 0 1 0 2.2 3V3z" /></S>;

export const SOCIAL_ICONS: Record<string, ComponentType<IcProps>> = {
  YouTube: IconYouTube,
  Spotify: IconSpotify,
  Instagram: IconInstagram,
  Facebook: IconFacebook,
  TikTok: IconTikTok,
};

/* ------------------------------ movimento & feedback ------------------------------ */

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const fn = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);
  return reduced;
}

export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add("in");
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

export function Scramble({ text, className = "" }: { text: string; className?: string }) {
  const reduced = useReducedMotion();
  const [out, setOut] = useState(text);
  const chars = "▓▒░BRASA#%&";
  useEffect(() => {
    if (reduced) {
      setOut(text);
      return;
    }
    let frame = 0;
    const total = 26;
    const iv = window.setInterval(() => {
      frame++;
      const prog = frame / total;
      setOut(
        text
          .split("")
          .map((c, i) => {
            if (i / text.length < prog) return c;
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join("")
      );
      if (frame >= total) window.clearInterval(iv);
    }, 42);
    return () => window.clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, reduced]);
  return <span className={className}>{out}</span>;
}

export function Marquee({
  items,
  duration = 32,
  className = "",
  itemClassName = "",
}: {
  items: string[];
  duration?: number;
  className?: string;
  itemClassName?: string;
}) {
  const row = (ariaHidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={ariaHidden}>
      {items.map((t, i) => (
        <span key={i} className={`flex items-center whitespace-nowrap ${itemClassName}`}>
          <span className="px-5">{t}</span>
          <IconFlame className="w-[0.85em] h-[0.85em] text-current opacity-80" />
        </span>
      ))}
    </div>
  );
  return (
    <div className={`marquee ${className}`} style={{ "--marquee-dur": `${duration}s` } as CSSProperties}>
      <div className="marquee-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

export function Counter({ to, suffix = "", className = "" }: { to: number; suffix?: string; className?: string }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const [val, setVal] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced) {
      setVal(to);
      return;
    }
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const dur = 1400;
        const step = (t: number) => {
          const p = Math.min(1, (t - t0) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          setVal(Math.round(to * eased));
          if (p < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, reduced]);
  return (
    <span ref={ref} className={className}>
      {val.toLocaleString("pt-PT")}
      {suffix}
    </span>
  );
}

/* ------------------------------ toasts ------------------------------ */

type Toast = { id: number; msg: string };
const ToastCtx = createContext<(msg: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((msg: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-3), { id, msg }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[95] flex flex-col items-center gap-2 px-4 pointer-events-none">
        {toasts.map((t) => (
          <div key={t.id} className="toast-in flex items-center gap-3 bg-coal border border-coral/60 px-5 py-3 shadow-[0_10px_40px_rgba(0,0,0,0.5)] max-w-[92vw]">
            <IconFlame className="w-4 h-4 text-coral shrink-0" />
            <span className="text-sm text-bone">{t.msg}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ------------------------------ modal ------------------------------ */

export function Modal({
  open,
  onClose,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const fn = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", fn);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", fn);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center p-4 md:p-8" role="dialog" aria-modal>
      <div className="absolute inset-0 bg-ink/85 backdrop-blur-sm" onClick={onClose} />
      <div className={`pop-in relative w-full ${wide ? "max-w-4xl" : "max-w-xl"} max-h-[90vh] overflow-y-auto bg-coal border border-line shadow-[0_30px_80px_rgba(0,0,0,0.6)]`}>
        <button onClick={onClose} className="absolute top-3 right-3 z-10 w-9 h-9 grid place-items-center border border-line bg-ink/70 text-ash hover:text-coral hover:border-coral transition-colors cursor-pointer" aria-label="Fechar">
          <IconClose className="w-4 h-4" />
        </button>
        {children}
      </div>
    </div>
  );
}

/* ------------------------------ cabeçalho de secção ------------------------------ */

export function SectionHead({
  no,
  kicker,
  title,
  right,
}: {
  no: string;
  kicker: string;
  title: string;
  right?: ReactNode;
}) {
  return (
    <Reveal className="mb-12 md:mb-16">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="font-mono text-[11px] tracking-[0.28em] uppercase text-coral mb-4">
            <span className="text-ash">{no} /</span> {kicker}
          </p>
          <h2 className="font-display uppercase text-[clamp(2.4rem,6vw,4.6rem)] leading-[0.95]">{title}</h2>
        </div>
        {right && <div className="max-w-sm pb-1">{right}</div>}
      </div>
      <div className="mt-6 h-px w-full bg-line relative">
        <span className="absolute left-0 top-0 h-px w-24 bg-coral" />
      </div>
    </Reveal>
  );
}
