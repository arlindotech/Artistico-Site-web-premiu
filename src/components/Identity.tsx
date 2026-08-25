import { BIO, IMG } from "../data";
import { useStore } from "../store";
import { Counter, IconSpotify, Reveal, SectionHead } from "./ui";

export function Bio() {
  return (
    <section id="bio" className="py-24 md:py-32">
      <div className="max-w-[1500px] mx-auto px-5 md:px-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16">
          {/* retrato sticky */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <Reveal>
                <figure className="relative corner border border-line bg-coal p-2.5">
                  <div className="overflow-hidden">
                    <img src={IMG.bio} alt="BRASA — retrato à janela, Margem Sul" className="w-full aspect-[4/5] object-cover hover:scale-[1.04] transition-transform duration-[1.6s] ease-out" />
                  </div>
                  <figcaption className="flex items-center justify-between px-1.5 pt-3 pb-1 font-mono text-[9.5px] tracking-[0.22em] uppercase text-ash">
                    <span>Marta Vasconcelos</span>
                    <span>Almada, PT · 1997</span>
                  </figcaption>
                </figure>
                <div className="mt-6 flex items-center gap-4 font-mono text-[10px] tracking-[0.2em] uppercase text-ash">
                  <span className="h-px flex-1 bg-line" />
                  <span>«Canto para quem arde devagar»</span>
                  <span className="h-px flex-1 bg-line" />
                </div>
              </Reveal>
            </div>
          </div>

          {/* texto */}
          <div className="lg:col-span-7">
            <SectionHead no="01" kicker="Biografia" title="A artista por trás do fogo" />
            <div className="space-y-6 text-bone/80 leading-relaxed">
              {BIO.paragraphs.map((p, i) => (
                <Reveal key={i} delay={i * 90}>
                  <p className={i === 0 ? "text-lg md:text-xl font-light text-bone" : ""}>{p}</p>
                </Reveal>
              ))}
            </div>

            {/* cronologia */}
            <div className="mt-14">
              <p className="label mb-6">Cronologia</p>
              <ol className="border-l border-line">
                {BIO.timeline.map((t, i) => (
                  <Reveal key={t.year} delay={i * 70}>
                    <li className="relative pl-7 pb-8 last:pb-0 group">
                      <span className="absolute -left-[5px] top-2 w-[9px] h-[9px] bg-ink border-2 border-coral group-hover:bg-coral transition-colors" />
                      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                        <span className="font-display text-2xl text-coral">{t.year}</span>
                        <span className="font-semibold">{t.title}</span>
                      </div>
                      <p className="text-sm text-ash mt-1.5 max-w-xl leading-relaxed">{t.text}</p>
                    </li>
                  </Reveal>
                ))}
              </ol>
            </div>

            {/* números */}
            <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-px bg-line border border-line">
              {BIO.stats.map((st, i) => (
                <Reveal key={st.label} delay={i * 80} className="bg-ink">
                  <div className="p-5 md:p-6 hover:bg-soot transition-colors h-full">
                    <Counter to={st.value} suffix={st.suffix} className="font-display text-3xl md:text-4xl text-bone" />
                    <p className="font-mono text-[9.5px] tracking-[0.18em] uppercase text-ash mt-2">{st.label}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Discography() {
  const { data } = useStore();
  const spotify = data.settings.socials.find((s) => s.name === "Spotify");
  return (
    <section id="discografia" className="py-24 md:py-32 bg-coal border-y border-line">
      <div className="max-w-[1500px] mx-auto px-5 md:px-10">
        <SectionHead
          no="02"
          kicker="Discografia"
          title="Do «Cinza» ao «Sal & Brasa»"
          right={<p className="text-sm text-ash leading-relaxed">Quatro capítulos, uma linha de fogo. Cada disco gravado à mão, misturado em fita, editado sem pressa.</p>}
        />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {data.albums.map((a, i) => (
            <Reveal key={a.id} delay={i * 90}>
              <article className="group">
                <div className="relative overflow-hidden border border-line bg-ink">
                  <img src={a.cover} alt={`Capa — ${a.title}`} className="w-full aspect-square object-cover group-hover:scale-[1.06] transition-transform duration-700 ease-out" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <span className="absolute top-3 right-3 font-mono text-[10px] tracking-widest bg-ink/85 border border-line px-2 py-1">{a.year}</span>
                  <span className="absolute bottom-3 left-3 font-mono text-[10px] tracking-[0.2em] uppercase text-bone/90 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-500">
                    {a.tracks} faixas
                  </span>
                </div>
                <div className="pt-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-coral">{a.type}</p>
                    <h3 className="font-display uppercase text-2xl leading-tight mt-1 group-hover:text-coral transition-colors">{a.title}</h3>
                  </div>
                  <a
                    href={spotify?.url ?? "#musica"}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Ouvir ${a.title} no Spotify`}
                    className="mt-1 w-9 h-9 shrink-0 grid place-items-center border border-line text-ash hover:text-ink hover:bg-ice hover:border-ice transition-colors"
                  >
                    <IconSpotify className="w-4 h-4" />
                  </a>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
