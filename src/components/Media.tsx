import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import { fmtSec, parseDur } from "../data";
import type { Video } from "../data";
import { playableUrl } from "../media";
import { usePlayer, useStore } from "../store";
import { IconClose, IconFlame, IconPause, IconPlay, IconYouTube, Modal, Reveal, SectionHead, useToast } from "./ui";

const IconWave = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
    <path d="M3 10v4M7 7v10M11 4v16M15 8v8M19 11v2" />
  </svg>
);

/* ------------------------------ secção de músicas ------------------------------ */

export function Tracks() {
  const { data } = useStore();
  const { current, playing, play } = usePlayer();
  const album = current ? data.albums.find((a) => a.title === current.album) : undefined;

  return (
    <section id="musica" className="py-24 md:py-32">
      <div className="max-w-[1500px] mx-auto px-5 md:px-10">
        <SectionHead
          no="03"
          kicker="Em rotação"
          title="Músicas"
          right={<p className="text-sm text-ash leading-relaxed">Escolhe uma faixa e deixa arder. O leitor fica contigo enquanto navegas pelo site.</p>}
        />
        <div className="grid lg:grid-cols-12 gap-10">
          {/* painel a tocar */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28 border border-line bg-coal p-6 corner relative">
              <p className="label mb-4 flex items-center gap-2">
                <span className={`w-1.5 h-1.5 ${playing ? "bg-coral blink" : "bg-ash/50"}`} /> A tocar agora
              </p>
              {current ? (
                <>
                  <div className="overflow-hidden border border-line">
                    <img src={album?.cover} alt={current.album} className="w-full aspect-square object-cover" />
                  </div>
                  <h3 className="font-display uppercase text-3xl mt-5">{current.title}</h3>
                  <p className="font-mono text-[10.5px] tracking-[0.2em] uppercase text-ash mt-1.5">
                    {current.album} · {current.year}
                  </p>
                  <div className={`eq text-coral mt-5 h-6 ${playing ? "" : "paused"}`}>
                    <i /><i /><i /><i /><i />
                  </div>
                  <button onClick={() => play(current.id)} className="btn btn-coral w-full mt-6">
                    {playing ? <IconPause className="w-4 h-4" /> : <IconPlay className="w-4 h-4" />}
                    {playing ? "Pausar" : "Reproduzir"}
                  </button>
                </>
              ) : (
                <div className="border border-dashed border-line py-16 grid place-items-center text-center px-6">
                  <IconFlame className="w-8 h-8 text-coral mb-4" />
                  <p className="font-display uppercase text-2xl text-bone/85">Nada a arder</p>
                  <p className="text-sm text-ash mt-2">Toca numa faixa da lista para começar a sessão.</p>
                </div>
              )}
            </div>
          </div>

          {/* lista de faixas */}
          <div className="lg:col-span-8">
            <div className="hidden md:grid grid-cols-[2.5rem_1fr_11rem_6rem_4.5rem] gap-4 px-4 pb-3 font-mono text-[9.5px] tracking-[0.22em] uppercase text-ash border-b border-line">
              <span>N.º</span><span>Faixa</span><span>Álbum</span><span>Streams</span><span className="text-right">Duração</span>
            </div>
            {data.tracks.map((t, i) => {
              const isCur = current?.id === t.id;
              return (
                <Reveal key={t.id} delay={Math.min(i * 40, 320)}>
                  <button
                    onClick={() => play(t.id)}
                    className={`w-full grid grid-cols-[2.5rem_1fr_4.5rem] md:grid-cols-[2.5rem_1fr_11rem_6rem_4.5rem] items-center gap-4 px-4 py-3.5 border-b border-line/60 text-left group transition-colors cursor-pointer ${
                      isCur ? "bg-soot" : "hover:bg-soot/60"
                    }`}
                  >
                    <span className="font-mono text-[11px] text-ash">
                      {isCur ? (
                        <span className={`eq text-coral ${playing ? "" : "paused"}`}><i /><i /><i /><i /><i /></span>
                      ) : (
                        <span className="group-hover:hidden">{String(i + 1).padStart(2, "0")}</span>
                      )}
                      {!isCur && <IconPlay className="w-3.5 h-3.5 hidden group-hover:block text-coral" />}
                    </span>
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className={`font-medium truncate ${isCur ? "text-coral" : "group-hover:text-coral transition-colors"}`}>{t.title}</span>
                      {t.hot && <IconFlame className="w-3.5 h-3.5 text-ember shrink-0" />}
                      {t.audio && (
                        <span title="Áudio carregado — reprodução real no site" className="flex items-center gap-1 font-mono text-[8.5px] tracking-[0.14em] uppercase text-ice border border-ice/40 px-1.5 py-0.5 shrink-0">
                          <IconWave className="w-3 h-3" /> áudio
                        </span>
                      )}
                    </span>
                    <span className="hidden md:block text-sm text-ash truncate">{t.album}</span>
                    <span className="hidden md:block font-mono text-[11px] text-ash">{t.plays}</span>
                    <span className="font-mono text-[11px] text-ash text-right">{t.duration}</span>
                  </button>
                </Reveal>
              );
            })}
            <p className="mt-5 font-mono text-[10px] tracking-[0.18em] uppercase text-ash/70">
              Faixas com ficheiro carregado no painel de gestão tocam aqui no site · restante catálogo no Spotify, Apple Music e YouTube.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ barra "agora a tocar" ------------------------------ */

export function NowPlayingBar() {
  const { data } = useStore();
  const { current, playing, play, toggle, stop } = usePlayer();
  const [elapsed, setElapsed] = useState(0);
  const [aDur, setADur] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasAudio = playableUrl(current?.audio);
  const dur = hasAudio && aDur > 0 ? aDur : current ? parseDur(current.duration) : 0;

  useEffect(() => {
    setElapsed(0);
    setADur(0);
  }, [current?.id, current?.audio]);

  const advance = useCallback(() => {
    if (!current) return;
    const idx = data.tracks.findIndex((t) => t.id === current.id);
    const next = data.tracks[(idx + 1) % data.tracks.length];
    if (next) play(next.id);
  }, [current, data.tracks, play]);

  /* áudio real (ficheiro carregado) */
  useEffect(() => {
    const a = audioRef.current;
    if (!a || !hasAudio) return;
    if (playing) {
      a.play().catch(() => {});
    } else {
      a.pause();
    }
  }, [playing, hasAudio, current?.id]);

  /* progresso simulado quando não há ficheiro */
  useEffect(() => {
    if (!playing || !current || hasAudio) return;
    const total = parseDur(current.duration);
    const iv = window.setInterval(() => {
      setElapsed((e) => {
        if (e + 1 >= total) {
          advance();
          return 0;
        }
        return e + 1;
      });
    }, 1000);
    return () => window.clearInterval(iv);
  }, [playing, current, hasAudio, advance]);

  if (!current) return null;
  const pct = dur > 0 ? Math.min(100, (elapsed / dur) * 100) : 0;
  const album = data.albums.find((a) => a.title === current.album);

  const seek = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (dur <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    if (hasAudio && audioRef.current) audioRef.current.currentTime = f * dur;
    setElapsed(f * dur);
  };

  return (
    <div className="fixed bottom-0 inset-x-0 z-[75] slide-up">
      <div className="bg-coal/95 backdrop-blur-md border-t border-line">
        <div className="h-[3px] bg-line cursor-pointer" onClick={seek} title="Saltar">
          <div className="h-full bg-coral transition-[width] duration-500" style={{ width: `${pct}%` }} />
        </div>
        <div className="max-w-[1500px] mx-auto px-4 md:px-10 py-3 flex items-center gap-4">
          {hasAudio && (
            <audio
              ref={audioRef}
              src={current.audio}
              onTimeUpdate={() => setElapsed(audioRef.current?.currentTime ?? 0)}
              onLoadedMetadata={() => {
                const d = audioRef.current?.duration ?? 0;
                setADur(Number.isFinite(d) ? d : 0);
              }}
              onEnded={advance}
            />
          )}
          <img src={album?.cover} alt="" className="w-11 h-11 object-cover border border-line shrink-0" />
          <div className="min-w-0 flex-1 sm:flex-none sm:w-56">
            <p className="font-medium text-sm truncate flex items-center gap-2">
              {current.title}
              {hasAudio && <IconWave className="w-3.5 h-3.5 text-ice shrink-0" />}
            </p>
            <p className="font-mono text-[9.5px] tracking-[0.18em] uppercase text-ash truncate">{current.album} · {current.year}</p>
          </div>
          <div className="hidden md:flex items-center gap-3 font-mono text-[10px] text-ash flex-1">
            <span>{fmtSec(elapsed)}</span>
            <div className="h-[3px] bg-line flex-1 relative cursor-pointer" onClick={seek}>
              <div className="absolute inset-y-0 left-0 bg-coral/80" style={{ width: `${pct}%` }} />
            </div>
            <span>{hasAudio && aDur > 0 ? fmtSec(aDur) : current.duration}</span>
          </div>
          <span className={`eq text-coral hidden sm:flex ${playing ? "" : "paused"}`}><i /><i /><i /><i /><i /></span>
          <button onClick={toggle} className="w-10 h-10 grid place-items-center bg-coral text-ink hover:bg-ember transition-colors cursor-pointer" aria-label={playing ? "Pausar" : "Reproduzir"}>
            {playing ? <IconPause className="w-4 h-4" /> : <IconPlay className="w-4 h-4" />}
          </button>
          <button onClick={stop} className="w-10 h-10 grid place-items-center border border-line text-ash hover:text-coral hover:border-coral transition-colors cursor-pointer" aria-label="Fechar leitor">
            <IconClose className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ videoclipes ------------------------------ */

export function Videos() {
  const { data } = useStore();
  const toast = useToast();
  const [vid, setVid] = useState<Video | null>(null);
  const [vp, setVp] = useState(false);
  const [vt, setVt] = useState(0);

  useEffect(() => {
    setVp(false);
    setVt(0);
  }, [vid?.id]);

  useEffect(() => {
    if (!vp || !vid) return;
    const dur = parseDur(vid.duration);
    const iv = window.setInterval(() => setVt((t) => (t + 1 >= dur ? dur : t + 1)), 1000);
    return () => window.clearInterval(iv);
  }, [vp, vid]);

  const playableVideo = playableUrl(vid?.video);

  return (
    <section id="videos" className="py-24 md:py-32 bg-coal border-y border-line">
      <div className="max-w-[1500px] mx-auto px-5 md:px-10">
        <SectionHead
          no="04"
          kicker="Imagem em movimento"
          title="Videoclipes & sessões"
          right={<p className="text-sm text-ash leading-relaxed">Clipes oficiais, sessões ao vivo e visualizers — tudo o que arde em imagem.</p>}
        />
        <div className="grid md:grid-cols-2 gap-6">
          {data.videos.map((v, i) => (
            <Reveal key={v.id} delay={i * 80} className={i === 0 ? "md:col-span-2" : ""}>
              <button onClick={() => setVid(v)} className="group relative w-full overflow-hidden border border-line text-left cursor-pointer">
                <img src={v.cover} alt={v.title} className={`w-full object-cover group-hover:scale-[1.05] transition-transform duration-700 ease-out ${i === 0 ? "aspect-[16/8] md:aspect-[21/8]" : "aspect-video"}`} />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/10 to-transparent" />
                <span className="absolute top-4 left-4 font-mono text-[9.5px] tracking-[0.22em] uppercase bg-ink/85 border border-line px-2.5 py-1.5">{v.kind}</span>
                <span className="absolute top-4 right-4 flex items-center gap-2 font-mono text-[10px] tracking-widest text-bone/85 bg-ink/70 px-2 py-1">
                  {playableUrl(v.video) && <span className="text-ice">● ficheiro</span>}
                  {v.duration}
                </span>
                <span className="absolute inset-0 grid place-items-center">
                  <span className="w-16 h-16 md:w-20 md:h-20 rounded-full border border-bone/60 grid place-items-center text-bone bg-ink/40 backdrop-blur-[2px] group-hover:bg-coral group-hover:border-coral group-hover:text-ink group-hover:scale-110 transition-all duration-500">
                    <IconPlay className="w-6 h-6 md:w-7 md:h-7 translate-x-0.5" />
                  </span>
                </span>
                <span className="absolute bottom-0 inset-x-0 p-5 md:p-6 flex flex-wrap items-end justify-between gap-3">
                  <span>
                    <span className="block font-display uppercase text-xl md:text-2xl leading-tight group-hover:text-coral transition-colors">{v.title}</span>
                    <span className="block font-mono text-[10px] tracking-[0.18em] uppercase text-ash mt-1.5">{v.views} visualizações · {v.year}</span>
                  </span>
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      {/* leitor de vídeo */}
      <Modal open={!!vid} onClose={() => setVid(null)} wide>
        {vid && (
          <div>
            <div className={`relative aspect-video bg-ink overflow-hidden ${playableVideo ? "" : "scanlines"}`}>
              {playableVideo ? (
                <video key={vid.id} src={vid.video} controls autoPlay playsInline className="w-full h-full object-contain" />
              ) : (
                <>
                  <img src={vid.cover} alt={vid.title} className={`w-full h-full object-cover transition-all duration-700 ${vp ? "scale-[1.03] opacity-90" : "opacity-60"}`} />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-ink/30" />
                  <button
                    onClick={() => (vt >= parseDur(vid.duration) ? setVt(0) : setVp((p) => !p))}
                    className="absolute inset-0 grid place-items-center cursor-pointer"
                    aria-label={vp ? "Pausar vídeo" : "Reproduzir vídeo"}
                  >
                    <span className={`w-20 h-20 rounded-full border border-bone/70 grid place-items-center bg-ink/50 backdrop-blur-[2px] text-bone hover:bg-coral hover:text-ink hover:border-coral transition-all duration-300 ${vp ? "opacity-0 hover:opacity-100 scale-90 hover:scale-100" : ""}`}>
                      {vp && vt < parseDur(vid.duration) ? <IconPause className="w-7 h-7" /> : <IconPlay className="w-7 h-7 translate-x-0.5" />}
                    </span>
                  </button>
                  <div className="absolute bottom-0 inset-x-0 px-5 pb-4">
                    <div className="h-[3px] bg-bone/20">
                      <div className="h-full bg-coral transition-[width] duration-500" style={{ width: `${(vt / parseDur(vid.duration)) * 100}%` }} />
                    </div>
                    <div className="flex justify-between font-mono text-[10px] text-bone/80 mt-2">
                      <span>{fmtSec(vt)}</span>
                      <span>{vid.duration}</span>
                    </div>
                  </div>
                </>
              )}
            </div>
            <div className="p-5 md:p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-display uppercase text-2xl">{vid.title}</h3>
                <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-ash mt-1">{vid.kind} · {vid.views} visualizações · {vid.year}</p>
              </div>
              <div className="flex gap-3">
                {!playableVideo && (
                  <button onClick={() => toast("Disponível em breve no canal oficial.")} className="btn btn-ghost !py-2.5">
                    <IconYouTube className="w-4 h-4" /> Abrir no YouTube
                  </button>
                )}
                <button onClick={() => setVid(null)} className="btn btn-coral !py-2.5">Fechar</button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
