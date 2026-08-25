import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { IMG, fmtDate } from "../data";
import type { GalleryItem } from "../data";
import { useStore } from "../store";
import { Counter, IconArrow, IconCalendar, IconPlay, Marquee, Modal, Reveal, SectionHead, SOCIAL_ICONS, useToast } from "./ui";

/* ------------------------------ live streams ------------------------------ */

const pad = (n: number) => String(Math.max(0, n)).padStart(2, "0");

function useCountdown(target?: string) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const iv = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(iv);
  }, []);
  if (!target) return null;
  const diff = new Date(target).getTime() - now;
  if (diff <= 0) return { live: true as const, d: 0, h: 0, m: 0, s: 0 };
  return {
    live: false as const,
    d: Math.floor(diff / 86400000),
    h: Math.floor(diff / 3600000) % 24,
    m: Math.floor(diff / 60000) % 60,
    s: Math.floor(diff / 1000) % 60,
  };
}

export function Live() {
  const { data } = useStore();
  const toast = useToast();
  const next = data.lives.find((l) => l.status === "agendada");
  const archive = data.lives.filter((l) => l.status === "arquivo");
  const cd = useCountdown(next?.date);
  const yt = data.settings.socials.find((s) => s.name === "YouTube");

  return (
    <section id="live" className="py-24 md:py-32 relative overflow-hidden">
      <div className="absolute -top-20 right-0 w-[30rem] h-[30rem] bg-coral/8 blur-[110px] rounded-full pointer-events-none" />
      <div className="max-w-[1500px] mx-auto px-5 md:px-10 relative">
        <SectionHead
          no="07"
          kicker="Direto do estúdio"
          title="Transmissões ao vivo"
          right={<p className="text-sm text-ash leading-relaxed">Sessões, listening parties e conversas sem filtro — diretamente do Estúdio Valentina.</p>}
        />
        <div className="grid lg:grid-cols-12 gap-8">
          {/* próximo live */}
          <Reveal className="lg:col-span-7">
            <div className="relative corner border border-line bg-coal scanlines overflow-hidden h-full">
              <img src={IMG.studio} alt="Estúdio Valentina" className="absolute inset-0 w-full h-full object-cover opacity-35 ken" />
              <div className="absolute inset-0 bg-gradient-to-t from-coal via-coal/40 to-transparent" />
              <div className="relative p-7 md:p-10 flex flex-col h-full min-h-[430px]">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.24em] uppercase text-coral border border-coral/60 bg-ink/70 px-3 py-1.5">
                    <span className="w-2 h-2 bg-coral blink" /> {cd?.live ? "Em direto" : "Próximo live"}
                  </span>
                  {next && <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-ash">{next.platform}</span>}
                </div>
                {next ? (
                  <>
                    <h3 className="font-display uppercase text-3xl md:text-5xl leading-[0.95] mt-6 max-w-lg">{next.title}</h3>
                    <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-bone/70 mt-4 flex items-center gap-2">
                      <IconCalendar className="w-4 h-4 text-ice" /> {fmtDate(next.date)} · 21:00 (Lisboa)
                    </p>
                    {cd && !cd.live && (
                      <div className="flex gap-3 md:gap-4 mt-8">
                        {[
                          [cd.d, "dias"],
                          [cd.h, "horas"],
                          [cd.m, "min"],
                          [cd.s, "seg"],
                        ].map(([v, l]) => (
                          <div key={l as string} className="flex-1 max-w-[110px] border border-line bg-ink/80 px-2 py-4 text-center">
                            <span className="font-display text-3xl md:text-4xl text-bone tabular-nums">{pad(v as number)}</span>
                            <span className="block font-mono text-[9px] tracking-[0.24em] uppercase text-ash mt-1.5">{l}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="mt-auto pt-9 flex flex-wrap gap-4">
                      <button
                        onClick={() => {
                          if (cd?.live) toast("A transmissão está no ar — abre o canal oficial.");
                          else toast("Lembrete criado! Avisamos-te 15 minutos antes.");
                        }}
                        className="btn btn-coral"
                      >
                        {cd?.live ? <IconPlay className="w-4 h-4" /> : <IconCalendar className="w-4 h-4" />}
                        {cd?.live ? "Assistir agora" : "Criar lembrete"}
                      </button>
                      <a href={yt?.url} target="_blank" rel="noreferrer" className="btn btn-ghost">Canal oficial</a>
                    </div>
                  </>
                ) : (
                  <p className="font-display uppercase text-3xl mt-8 text-bone/80">Sem lives agendados — volta já.</p>
                )}
              </div>
            </div>
          </Reveal>

          {/* arquivo */}
          <div className="lg:col-span-5">
            <p className="label mb-5">Arquivo de transmissões</p>
            <div className="space-y-3">
              {archive.map((l, i) => (
                <Reveal key={l.id} delay={i * 80}>
                  <button
                    onClick={() => toast("Disponível em breve no canal oficial.")}
                    className="w-full flex items-center gap-4 border border-line bg-soot/40 px-4 py-4 text-left hover:border-coral/60 hover:bg-soot transition-colors group cursor-pointer"
                  >
                    <span className="w-11 h-11 shrink-0 grid place-items-center border border-line text-ash group-hover:text-coral group-hover:border-coral transition-colors">
                      <IconPlay className="w-4 h-4" />
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block font-medium truncate group-hover:text-coral transition-colors">{l.title}</span>
                      <span className="block font-mono text-[9.5px] tracking-[0.16em] uppercase text-ash mt-1">
                        {fmtDate(l.date)} · {l.platform}
                      </span>
                    </span>
                    <span className="font-mono text-[10.5px] text-ash shrink-0">{l.viewers}</span>
                  </button>
                </Reveal>
              ))}
            </div>
            <div className="mt-8 border border-line p-5 flex items-center gap-4">
              <span className="eq text-coral"><i /><i /><i /><i /><i /></span>
              <p className="text-xs text-ash leading-relaxed">Os lives ficam gravados no canal — ativa o sino para não perderes nenhum.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ notícias ------------------------------ */

export function News() {
  const { data } = useStore();
  const [openId, setOpenId] = useState<string | null>(null);
  const open = data.news.find((n) => n.id === openId) ?? null;
  return (
    <section id="news" className="py-24 md:py-32 bg-coal border-y border-line">
      <div className="max-w-[1500px] mx-auto px-5 md:px-10">
        <SectionHead
          no="08"
          kicker="Sala de imprensa"
          title="Notícias & bastidores"
          right={<p className="text-sm text-ash leading-relaxed">Lançamentos, tour, prémios e tudo o que acontece à volta do fogo.</p>}
        />
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.news.map((n, i) => (
            <Reveal key={n.id} delay={i * 70}>
              <article className="group border border-line bg-ink hover:border-coral/50 transition-colors h-full flex flex-col">
                <button onClick={() => setOpenId(n.id)} className="text-left flex flex-col h-full cursor-pointer">
                  <div className="relative overflow-hidden">
                    <img src={n.img} alt="" className="w-full aspect-[16/9] object-cover group-hover:scale-[1.05] transition-transform duration-700" />
                    <span className="absolute top-3 left-3 font-mono text-[9.5px] tracking-[0.2em] uppercase bg-ink/85 border border-coral/50 text-coral px-2 py-1">
                      {n.tag}
                    </span>
                  </div>
                  <div className="p-5 flex flex-col flex-1">
                    <p className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-ash">{fmtDate(n.date)}</p>
                    <h3 className="font-display uppercase text-xl leading-tight mt-2 group-hover:text-coral transition-colors">{n.title}</h3>
                    <p className="text-sm text-ash leading-relaxed mt-2.5 line-clamp-2">{n.excerpt}</p>
                    <span className="mt-4 pt-3 border-t border-line/60 flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] uppercase text-bone/70 group-hover:text-coral transition-colors">
                      Ler notícia <IconArrow className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </button>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
      <Modal open={!!open} onClose={() => setOpenId(null)} wide>
        {open && (
          <div>
            <img src={open.img} alt="" className="w-full aspect-[16/7] object-cover" />
            <div className="p-6 md:p-9">
              <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] tracking-[0.2em] uppercase">
                <span className="text-coral border border-coral/50 px-2 py-1">{open.tag}</span>
                <span className="text-ash">{fmtDate(open.date)}</span>
              </div>
              <h3 className="font-display uppercase text-2xl md:text-4xl leading-[1.02] mt-4">{open.title}</h3>
              <p className="text-bone/80 leading-relaxed mt-5">{open.excerpt}</p>
              <p className="text-sm text-ash leading-relaxed mt-4">
                Mais detalhes no comunicado oficial disponível para imprensa — pedidos via {`press@brasa.pt`}.
              </p>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}

/* ------------------------------ galeria ------------------------------ */

const CATS = ["Todas", "Palco", "Bastidores", "Estúdio", "Viagem"];

export function Gallery() {
  const { data } = useStore();
  const [cat, setCat] = useState("Todas");
  const [idx, setIdx] = useState<number | null>(null);
  const items = useMemo(() => data.gallery.filter((g) => cat === "Todas" || g.cat === cat), [data.gallery, cat]);

  useEffect(() => {
    if (idx === null) return;
    const fn = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setIdx((i) => (i === null ? null : (i + 1) % items.length));
      if (e.key === "ArrowLeft") setIdx((i) => (i === null ? null : (i - 1 + items.length) % items.length));
      if (e.key === "Escape") setIdx(null);
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [idx, items.length]);

  const cur = idx !== null ? items[idx] : null;

  return (
    <section id="galeria" className="py-24 md:py-32">
      <div className="max-w-[1500px] mx-auto px-5 md:px-10">
        <SectionHead
          no="09"
          kicker="Em película"
          title="Galeria"
          right={<p className="text-sm text-ash leading-relaxed">Palco, bastidores, estúdio e estrada — fotografias de {new Date().getFullYear()}.</p>}
        />
        <div className="flex flex-wrap gap-2 mb-9">
          {CATS.map((c) => (
            <button key={c} onClick={() => { setCat(c); setIdx(null); }} className={`chip ${cat === c ? "chip-on" : ""}`}>
              {c}
            </button>
          ))}
        </div>
        <div className="columns-2 lg:columns-3 gap-5 [column-fill:_balance]">
          {items.map((g, i) => (
            <Reveal key={g.id} delay={Math.min(i * 60, 300)} className="mb-5 break-inside-avoid">
              <button onClick={() => setIdx(i)} className="group relative w-full overflow-hidden border border-line cursor-pointer block">
                <img
                  src={g.img}
                  alt={g.caption}
                  loading="lazy"
                  className={`w-full object-cover group-hover:scale-[1.05] transition-transform duration-700 ease-out ${g.wide ? "aspect-[16/9]" : i % 3 === 0 ? "aspect-[3/4]" : "aspect-square"}`}
                />
                <span className="absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <span className="absolute bottom-0 inset-x-0 p-4 text-left translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                  <span className="block font-mono text-[9px] tracking-[0.22em] uppercase text-coral">{g.cat}</span>
                  <span className="block text-sm text-bone mt-1">{g.caption}</span>
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      {/* lightbox */}
      {cur && (
        <div className="fixed inset-0 z-[90] bg-ink/95 backdrop-blur-sm grid place-items-center p-4 md:p-10" onClick={() => setIdx(null)}>
          <div className="pop-in relative max-w-5xl w-full" onClick={(e) => e.stopPropagation()}>
            <img src={cur.img} alt={cur.caption} className="w-full max-h-[78vh] object-contain border border-line" />
            <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
              <div>
                <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-coral">{cur.cat}</p>
                <p className="text-sm text-bone mt-1">{cur.caption}</p>
              </div>
              <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.2em] uppercase text-ash">
                <button
                  onClick={() => setIdx((i) => (i === null ? null : (i - 1 + items.length) % items.length))}
                  className="w-10 h-10 grid place-items-center border border-line hover:border-coral hover:text-coral transition-colors cursor-pointer"
                  aria-label="Anterior"
                >
                  <IconArrow className="w-4 h-4 rotate-180" />
                </button>
                <span>{(idx ?? 0) + 1} / {items.length}</span>
                <button
                  onClick={() => setIdx((i) => (i === null ? null : (i + 1) % items.length))}
                  className="w-10 h-10 grid place-items-center border border-line hover:border-coral hover:text-coral transition-colors cursor-pointer"
                  aria-label="Seguinte"
                >
                  <IconArrow className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/* ------------------------------ marcas parceiras ------------------------------ */

const MARKS: Record<number, ReactNode> = {
  0: <path d="M4 17L12 4l8 13-8-4z" />,
  1: <circle cx="12" cy="12" r="8" />,
  2: <path d="M3 12h18M12 3v18M6 6l12 12M18 6L6 18" />,
  3: <rect x="5" y="5" width="14" height="14" transform="rotate(45 12 12)" />,
  4: <path d="M12 3a9 9 0 1 0 9 9" />,
  5: <path d="M4 18c3-8 6-11 8-11s5 3 8 11" />,
  6: <path d="M5 19V8l7-4 7 4v11" />,
};

export function Brands() {
  const { data } = useStore();
  const toast = useToast();
  const officials = data.brands.filter((b) => b.tier === "Parceiro Oficial");
  const others = data.brands.filter((b) => b.tier !== "Parceiro Oficial");

  return (
    <section id="marcas" className="py-24 md:py-32 bg-coal border-y border-line">
      <div className="max-w-[1500px] mx-auto px-5 md:px-10">
        <SectionHead
          no="10"
          kicker="Parcerias"
          title="Marcas que ardem connosco"
          right={<p className="text-sm text-ash leading-relaxed">Parcerias de longo prazo com marcas que partilham o mesmo fogo. Propostas: <span className="text-bone">{data.settings.bookingEmail}</span></p>}
        />
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {officials.map((b, i) => (
            <Reveal key={b.id} delay={i * 100}>
              <article className="group relative border border-line bg-ink p-7 md:p-9 overflow-hidden h-full">
                <span className="absolute top-5 right-5 font-mono text-[9px] tracking-[0.22em] uppercase text-coral border border-coral/50 px-2 py-1">{b.tier}</span>
                <svg viewBox="0 0 24 24" className="w-12 h-12 text-coral mb-6 group-hover:rotate-90 transition-transform duration-700" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
                  {MARKS[b.variant % 7]}
                </svg>
                <h3 className="font-display uppercase text-3xl md:text-4xl tracking-wide">{b.name}</h3>
                <p className="text-sm text-ash leading-relaxed mt-3 max-w-md">{b.tagline}</p>
                <button onClick={() => toast(`A saber mais sobre a parceria com ${b.name}…`)} className="mt-6 font-mono text-[10px] tracking-[0.22em] uppercase u-line text-bone/80 hover:text-coral transition-colors cursor-pointer">
                  Conhecer a parceria
                </button>
                <span className="pointer-events-none absolute -right-6 -bottom-10 font-display text-[9rem] leading-none text-bone/[0.03] select-none">{b.name.charAt(0)}</span>
              </article>
            </Reveal>
          ))}
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-line border border-line">
          {others.map((b, i) => (
            <Reveal key={b.id} delay={i * 60} className="bg-coal">
              <div className="group p-6 hover:bg-soot transition-colors h-full flex items-center gap-5">
                <svg viewBox="0 0 24 24" className="w-9 h-9 shrink-0 text-ash group-hover:text-coral transition-colors duration-500" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
                  {MARKS[b.variant % 7]}
                </svg>
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <p className="font-display uppercase text-lg tracking-wide">{b.name}</p>
                    <span className="font-mono text-[8.5px] tracking-[0.18em] uppercase text-ash border border-line px-1.5 py-0.5">{b.tier}</span>
                  </div>
                  <p className="text-xs text-ash mt-1 leading-relaxed">{b.tagline}</p>
                </div>
              </div>
            </Reveal>
          ))}
          <Reveal className="bg-coal">
            <a href="#booking" className="group p-6 h-full flex items-center gap-5 hover:bg-soot transition-colors">
              <span className="w-9 h-9 shrink-0 grid place-items-center border border-dashed border-line text-ash group-hover:border-coral group-hover:text-coral transition-colors">
                <IconArrow className="w-4 h-4 -rotate-45" />
              </span>
              <div>
                <p className="font-display uppercase text-lg tracking-wide group-hover:text-coral transition-colors">A tua marca aqui?</p>
                <p className="text-xs text-ash mt-1">Fala connosco — pacotes de tour, palco e digital.</p>
              </div>
            </a>
          </Reveal>
        </div>
      </div>
      <Marquee
        items={data.brands.map((b) => b.name)}
        duration={38}
        className="mt-16 border-y border-line py-4 font-display text-2xl uppercase tracking-wide text-bone/25"
      />
    </section>
  );
}
