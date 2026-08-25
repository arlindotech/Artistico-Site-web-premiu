import { useEffect, useState } from "react";
import { NAV_LINKS, fmtDate } from "../data";
import { useStore, usePlayer } from "../store";
import { IconMenu, IconClose, IconGear, IconTicket, SOCIAL_ICONS, IconFlame } from "./ui";

export default function Nav({ onAdmin }: { onAdmin: () => void }) {
  const { data } = useStore();
  const { current, playing } = usePlayer();
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    const fn = () => {
      setScrolled(window.scrollY > 40);
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(h > 0 ? window.scrollY / h : 0);
    };
    fn();
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    const ids = NAV_LINKS.map((l) => l.id);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-38% 0px -55% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const nextEvent = [...data.events].sort((a, b) => a.date.localeCompare(b.date))[0];

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-[70] transition-all duration-500 ${
          scrolled ? "bg-ink/90 backdrop-blur-md border-b border-line" : "bg-transparent border-b border-transparent"
        }`}
      >
        {/* barra de progresso de leitura */}
        <div className="absolute top-0 left-0 h-[2px] bg-coral transition-[width] duration-150" style={{ width: `${progress * 100}%` }} />
        <div className="max-w-[1500px] mx-auto px-5 md:px-10 h-[72px] flex items-center justify-between gap-6">
          <a href="#inicio" className="flex items-baseline gap-2 group" onClick={() => setOpen(false)}>
            <span className="font-display text-2xl tracking-wide group-hover:text-coral transition-colors">BRASA</span>
            <span className="w-1.5 h-1.5 bg-coral inline-block group-hover:bg-ice transition-colors" />
          </a>

          <nav className="hidden lg:flex items-center gap-6">
            {NAV_LINKS.slice(0, 8).map((l) => (
              <a key={l.id} href={`#${l.id}`} className={`u-line font-mono text-[10.5px] tracking-[0.2em] uppercase transition-colors ${active === l.id ? "text-coral active" : "text-bone/75 hover:text-bone"}`}>
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {current && (
              <span className="hidden md:flex items-center gap-2 text-ice font-mono text-[10px] tracking-widest uppercase pr-1">
                <span className={`eq ${playing ? "" : "paused"} text-ice`}>
                  <i /><i /><i /><i /><i />
                </span>
                {current.title}
              </span>
            )}
            <button onClick={onAdmin} title="Painel de gestão" className="w-9 h-9 grid place-items-center border border-line text-ash hover:text-coral hover:border-coral transition-colors cursor-pointer">
              <IconGear className="w-4 h-4" />
            </button>
            <a href="#booking" className="btn btn-coral hidden sm:inline-flex !py-2.5">
              <IconTicket className="w-4 h-4" /> Booking
            </a>
            <button onClick={() => setOpen(true)} className="lg:hidden w-9 h-9 grid place-items-center border border-line text-bone cursor-pointer" aria-label="Abrir menu">
              <IconMenu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* menu mobile full-screen */}
      {open && (
        <div className="fixed inset-0 z-[80] bg-ink/97 backdrop-blur-lg flex flex-col">
          <div className="h-[72px] px-5 flex items-center justify-between border-b border-line">
            <span className="font-display text-2xl">BRASA<span className="text-coral">.</span></span>
            <button onClick={() => setOpen(false)} className="w-9 h-9 grid place-items-center border border-line text-bone cursor-pointer" aria-label="Fechar menu">
              <IconClose className="w-5 h-5" />
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto px-6 py-8 grid content-start gap-1">
            {NAV_LINKS.map((l, i) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                onClick={() => setOpen(false)}
                className="pop-in font-display uppercase text-4xl py-2.5 flex items-center justify-between border-b border-line/50 hover:text-coral hover:pl-3 transition-all"
                style={{ animationDelay: `${i * 45}ms` }}
              >
                {l.label}
                <span className="font-mono text-[10px] text-ash">0{i + 1}</span>
              </a>
            ))}
          </nav>
          <div className="px-6 py-6 border-t border-line">
            {nextEvent && (
              <p className="font-mono text-[10.5px] text-ash tracking-widest uppercase mb-4">
                Próximo show — {nextEvent.city} · {fmtDate(nextEvent.date)}
              </p>
            )}
            <div className="flex items-center gap-3">
              {data.settings.socials.map((s) => {
                const Ic = SOCIAL_ICONS[s.name];
                return Ic ? (
                  <a key={s.name} href={s.url} target="_blank" rel="noreferrer" className="w-10 h-10 grid place-items-center border border-line text-bone/80 hover:text-coral hover:border-coral transition-colors" aria-label={s.name}>
                    <Ic className="w-4.5 h-4.5" />
                  </a>
                ) : null;
              })}
              <button onClick={() => { setOpen(false); onAdmin(); }} className="ml-auto flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] uppercase text-ash hover:text-coral transition-colors cursor-pointer">
                <IconFlame className="w-3.5 h-3.5" /> Gestão
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
