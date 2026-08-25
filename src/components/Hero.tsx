import { IMG, fmtDate } from "../data";
import { useStore, usePlayer } from "../store";
import { IconPlay, IconPause, IconArrow, IconFlame, Marquee, Scramble } from "./ui";

export default function Hero() {
  const { data } = useStore();
  const { current, playing, play } = usePlayer();
  const s = data.settings;
  const lead = data.tracks[0];
  const next = [...data.events].sort((a, b) => a.date.localeCompare(b.date))[0];
  const heroAlbum = data.albums[0];
  const isLead = current?.id === lead?.id;

  return (
    <>
      <section id="inicio" className="relative min-h-[100svh] flex flex-col overflow-hidden">
        {/* fundo com respiração Ken Burns */}
        <div className="absolute inset-0">
          <img src={s.heroImg || IMG.hero} alt="BRASA — retrato editorial" className="ken w-full h-full object-cover object-[70%_20%]" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-ink/60" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-transparent to-ink/30" />
          <div className="absolute -bottom-32 -left-32 w-[42rem] h-[42rem] bg-coral/12 blur-[120px] rounded-full" />
        </div>

        {/* coordenadas verticais */}
        <p className="hidden lg:block absolute right-7 top-1/2 -translate-y-1/2 font-mono text-[10px] tracking-[0.3em] text-bone/45 uppercase" style={{ writingMode: "vertical-rl" }}>
          Lisboa · 38.72° N — 9.14° W · est. 2020
        </p>

        <div className="relative flex-1 w-full max-w-[1500px] mx-auto px-5 md:px-10 pt-32 pb-12 flex flex-col justify-end">
          <div className="flex items-center gap-3 mb-5">
            <span className="w-2 h-2 bg-coral blink" />
            <span className="font-mono text-[11px] md:text-xs tracking-[0.28em] uppercase text-bone/85">
              Novo álbum — «{s.heroTitle}» · 2026
            </span>
          </div>

          <h1 className="relative font-display uppercase leading-[0.86] text-[clamp(4.2rem,17vw,15rem)] tracking-tight select-none">
            <span aria-hidden className="absolute inset-0 text-outline-coral translate-x-[0.04em] translate-y-[0.04em]">BRASA</span>
            <Scramble text="BRASA" />
          </h1>

          <div className="mt-8 flex flex-col lg:flex-row lg:items-end gap-8 lg:gap-14">
            <div className="max-w-xl">
              <p className="text-bone/80 text-base md:text-lg leading-relaxed font-light">{s.heroSub}</p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                {lead && (
                  <button onClick={() => play(lead.id)} className="btn btn-coral group">
                    {isLead && playing ? <IconPause className="w-4 h-4" /> : <IconPlay className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />}
                    {isLead && playing ? "Pausar" : "Ouvir «Fogo Lento»"}
                  </button>
                )}
                <a href="#agenda" className="btn btn-ghost group">
                  Ver agenda <IconArrow className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </a>
              </div>
            </div>

            {/* selo giratório */}
            <div className="hidden xl:block relative w-32 h-32 shrink-0 lg:ml-auto">
              <svg viewBox="0 0 120 120" className="w-full h-full spin-slow text-bone/70">
                <defs>
                  <path id="circ" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
                </defs>
                <text className="font-mono" fontSize="9.5" letterSpacing="2.5" fill="currentColor">
                  <textPath href="#circ">BRASA MUNDIAL TOUR • 26/27 • BRASA MUNDIAL TOUR •</textPath>
                </text>
              </svg>
              <span className="absolute inset-0 grid place-items-center text-coral">
                <IconFlame className="w-6 h-6" />
              </span>
            </div>
          </div>

          {/* meta + último lançamento */}
          <div className="mt-12 border-t border-bone/15 pt-5 flex flex-wrap items-center gap-x-10 gap-y-4">
            <div className="flex flex-wrap gap-x-10 gap-y-2 font-mono text-[10.5px] tracking-[0.18em] uppercase text-bone/60">
              {next && (
                <span>
                  Próximo show — <span className="text-bone">{next.city} · {fmtDate(next.date)}</span>
                </span>
              )}
              <span>
                Streams — <span className="text-coral">48M+</span>
              </span>
              <span>
                Tour — <span className="text-ice">4 etapas · 16 datas</span>
              </span>
            </div>
            {heroAlbum && (
              <a href="#musica" className="group ml-auto flex items-center gap-3 hover:opacity-80 transition-opacity">
                <img src={heroAlbum.cover} alt={heroAlbum.title} className="w-11 h-11 object-cover border border-bone/20 group-hover:border-coral transition-colors" />
                <span className="text-left">
                  <span className="block font-mono text-[9px] tracking-[0.22em] uppercase text-ash">Último lançamento</span>
                  <span className="block text-sm font-medium">{heroAlbum.title} · {heroAlbum.year}</span>
                </span>
              </a>
            )}
          </div>
        </div>
      </section>

      {/* ticker */}
      <Marquee
        items={s.ticker}
        duration={30}
        className="bg-coral text-ink border-y border-ink/20 py-2.5 font-mono text-[11px] tracking-[0.22em] uppercase"
      />
    </>
  );
}
