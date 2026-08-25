import { useMemo, useState } from "react";
import { TICKET_TIERS, TOUR_LEGS, TOUR_STATS, dayOf, fmtDate, monYear } from "../data";
import type { EventItem } from "../data";
import { useStore } from "../store";
import { Counter, IconPin, IconTicket, Modal, Reveal, SectionHead, useToast } from "./ui";

const STATUS_UI: Record<EventItem["status"], { label: string; cls: string }> = {
  disponivel: { label: "Bilhetes", cls: "bg-coral text-ink hover:bg-ember" },
  ultimos: { label: "Últimos bilhetes", cls: "bg-ember text-ink hover:bg-coral" },
  esgotado: { label: "Esgotado", cls: "border border-line text-ash cursor-not-allowed" },
  breve: { label: "Em breve", cls: "border border-ice/40 text-ice" },
};

/* ------------------------------ agenda ------------------------------ */

export function Agenda() {
  const { data } = useStore();
  const toast = useToast();
  const [region, setRegion] = useState("Todos");
  const [ticketEvt, setTicketEvt] = useState<EventItem | null>(null);

  const regions = useMemo(() => ["Todos", ...Array.from(new Set(data.events.map((e) => e.region)))], [data.events]);
  const events = useMemo(
    () => data.events.filter((e) => region === "Todos" || e.region === region).sort((a, b) => a.date.localeCompare(b.date)),
    [data.events, region]
  );

  return (
    <section id="agenda" className="py-24 md:py-32">
      <div className="max-w-[1500px] mx-auto px-5 md:px-10">
        <SectionHead
          no="05"
          kicker="Na estrada"
          title="Agenda de concertos"
          right={
            <p className="text-sm text-ash leading-relaxed">
              Todas as datas confirmadas da temporada 26/27. Bilhetes apenas nos canais oficiais — desconfia da revenda.
            </p>
          }
        />

        <div className="flex flex-wrap gap-2 mb-10">
          {regions.map((r) => (
            <button key={r} onClick={() => setRegion(r)} className={`chip ${region === r ? "chip-on" : ""}`}>
              {r}
            </button>
          ))}
        </div>

        <div>
          {events.map((e, i) => {
            const st = STATUS_UI[e.status];
            const buyable = e.status === "disponivel" || e.status === "ultimos";
            return (
              <Reveal key={e.id} delay={Math.min(i * 40, 280)}>
                <div className="group grid grid-cols-[4.5rem_1fr] md:grid-cols-[7rem_1fr_auto] gap-x-5 md:gap-x-10 items-center border-b border-line/70 py-5 md:py-6 px-2 hover:bg-soot/50 transition-colors">
                  <div className="text-coral">
                    <p className="font-display text-3xl md:text-4xl leading-none">{dayOf(e.date)}</p>
                    <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-ash mt-1">{monYear(e.date)}</p>
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-display uppercase text-xl md:text-2xl group-hover:text-coral transition-colors">{e.city}</h3>
                      <span className="font-mono text-[9px] tracking-[0.2em] border border-line px-1.5 py-0.5 text-ash">{e.countryCode}</span>
                      {e.kind === "live" && (
                        <span className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.2em] uppercase text-coral border border-coral/50 px-1.5 py-0.5">
                          <span className="w-1.5 h-1.5 bg-coral blink" /> Live
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-ash mt-1 flex items-center gap-1.5">
                      <IconPin className="w-3.5 h-3.5 shrink-0" /> {e.venue} · {e.country}
                      {e.note && <span className="hidden sm:inline text-ash/70">— {e.note}</span>}
                    </p>
                  </div>
                  <div className="col-span-2 md:col-span-1 pt-3 md:pt-0 md:justify-self-end">
                    {buyable ? (
                      <button onClick={() => setTicketEvt(e)} className={`btn ${st.cls} !py-2.5`}>
                        <IconTicket className="w-4 h-4" /> {st.label}
                      </button>
                    ) : (
                      <span
                        className={`btn !py-2.5 ${st.cls}`}
                        onClick={() => e.status === "breve" && toast("A venda abre em breve — subscreve a newsletter para seres avisado.")}
                      >
                        {st.label}
                      </span>
                    )}
                  </div>
                </div>
              </Reveal>
            );
          })}
          {events.length === 0 && (
            <p className="py-14 text-center font-mono text-xs tracking-[0.2em] uppercase text-ash">Sem datas nesta região — por agora.</p>
          )}
        </div>
      </div>

      {/* modal de bilhetes */}
      <Modal open={!!ticketEvt} onClose={() => setTicketEvt(null)}>
        {ticketEvt && (
          <div className="p-6 md:p-8">
            <p className="label mb-2">Bilhetes oficiais</p>
            <h3 className="font-display uppercase text-3xl leading-tight">
              {ticketEvt.city} <span className="text-coral">·</span> {fmtDate(ticketEvt.date)}
            </h3>
            <p className="text-sm text-ash mt-1.5">{ticketEvt.venue} — {ticketEvt.country}</p>
            <div className="mt-6 space-y-3">
              {TICKET_TIERS.map((t) => (
                <button
                  key={t.name}
                  onClick={() => {
                    toast(`Reserva registada — ${t.name} · ${ticketEvt.city}. Confirmação enviada por email.`);
                    setTicketEvt(null);
                  }}
                  className="w-full flex items-center justify-between gap-4 border border-line px-4 py-3.5 text-left hover:border-coral hover:bg-soot transition-colors cursor-pointer group"
                >
                  <span>
                    <span className="block font-medium group-hover:text-coral transition-colors">{t.name}</span>
                    <span className="block text-xs text-ash mt-0.5">{t.desc}</span>
                  </span>
                  <span className="font-display text-2xl text-coral">{t.price}</span>
                </button>
              ))}
            </div>
            <p className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-ash/70 mt-6">
              Demonstração — nenhum pagamento é processado. Bilheteira oficial abre na bilheteira online.
            </p>
          </div>
        )}
      </Modal>
    </section>
  );
}

/* ------------------------------ tour & viagens ------------------------------ */

const DEST_DOT: Record<string, string> = {
  concluido: "bg-ash/60",
  proximo: "bg-coral blink",
  confirmado: "bg-ice",
  negociacao: "border border-ember bg-transparent",
};
const DEST_LABEL: Record<string, string> = {
  concluido: "Concluído",
  proximo: "A caminho",
  confirmado: "Confirmado",
  negociacao: "Em negociação",
};

export function Tour() {
  const { data } = useStore();
  const [leg, setLeg] = useState("Todas");
  const legs = ["Todas", ...TOUR_LEGS];
  const dests = data.destinations
    .filter((d) => leg === "Todas" || d.leg === leg)
    .sort((a, b) => a.date.localeCompare(b.date));

  return (
    <section id="tour" className="py-24 md:py-32 bg-coal border-y border-line">
      <div className="max-w-[1500px] mx-auto px-5 md:px-10">
        <SectionHead
          no="06"
          kicker="Brasa Mundial Tour 26/27"
          title="Viagens & destinos"
          right={<p className="text-sm text-ash leading-relaxed">Segue a tour cidade a cidade: o que já ardeu, o que está a caminho e o que ainda se negoceia.</p>}
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-line border border-line mb-12">
          {TOUR_STATS.map((s, i) => (
            <Reveal key={s.label} delay={i * 80} className="bg-coal">
              <div className="p-6 md:p-8 hover:bg-soot transition-colors h-full">
                <Counter to={s.value} suffix={s.suffix} className="font-display text-3xl md:text-5xl" />
                <p className="font-mono text-[9.5px] tracking-[0.18em] uppercase text-ash mt-2.5">{s.label}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="grid lg:grid-cols-12 gap-12">
          {/* destinos */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap gap-2 mb-7">
              {legs.map((l) => (
                <button key={l} onClick={() => setLeg(l)} className={`chip ${leg === l ? "chip-on" : ""}`}>
                  Etapa {l}
                </button>
              ))}
            </div>
            {dests.map((d, i) => (
              <Reveal key={d.id} delay={Math.min(i * 40, 280)}>
                <div className="flex items-center gap-4 md:gap-6 py-3.5 border-b border-line/60 group hover:pl-2 transition-all">
                  <span className={`w-2.5 h-2.5 shrink-0 ${DEST_DOT[d.status]}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className={`font-medium text-lg ${d.status === "concluido" ? "text-ash line-through decoration-coral/60" : "group-hover:text-coral transition-colors"}`}>
                        {d.city}
                      </span>
                      <span className="font-mono text-[9px] tracking-[0.2em] border border-line px-1.5 py-0.5 text-ash">{d.countryCode}</span>
                    </div>
                    <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-ash mt-0.5 truncate">{d.venue} · {d.country}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-[10.5px] text-bone/80">{fmtDate(d.date)}</p>
                    <p className="font-mono text-[9px] tracking-[0.16em] uppercase text-ash mt-0.5">{DEST_LABEL[d.status]}</p>
                  </div>
                </div>
              </Reveal>
            ))}
            <div className="flex flex-wrap gap-x-6 gap-y-2 mt-6">
              {Object.entries(DEST_LABEL).map(([k, v]) => (
                <span key={k} className="flex items-center gap-2 font-mono text-[9.5px] tracking-[0.16em] uppercase text-ash">
                  <span className={`w-2 h-2 ${DEST_DOT[k]}`} /> {v}
                </span>
              ))}
            </div>
          </div>

          {/* caderno de bordo */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-4 mb-7">
              <p className="label">Caderno de bordo</p>
              <span className="h-px flex-1 bg-line" />
            </div>
            <div className="space-y-6">
              {data.log.map((l, i) => (
                <Reveal key={l.id} delay={i * 90}>
                  <article className="group border border-line bg-ink hover:border-coral/50 transition-colors">
                    <div className="overflow-hidden">
                      <img src={l.img} alt={l.place} className="w-full h-44 object-cover group-hover:scale-[1.05] transition-transform duration-700" />
                    </div>
                    <div className="p-5">
                      <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-coral">{fmtDate(l.date)} · {l.place}</p>
                      <p className="text-sm text-bone/80 leading-relaxed mt-2.5 italic">“{l.text}”</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
