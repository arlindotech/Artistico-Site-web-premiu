import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { NAV_LINKS } from "../data";
import { useStore } from "../store";
import { IconCheck, IconFlame, IconMail, IconPhone, Marquee, Reveal, SectionHead, SOCIAL_ICONS, useToast } from "./ui";

export function Booking() {
  const { data } = useStore();
  const toast = useToast();
  const s = data.settings;
  const [form, setForm] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const F = (k: string) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.name?.trim()) errs.name = "O nome é obrigatório.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email ?? "")) errs.email = "Indica um email válido.";
    if (!form.type) errs.type = "Escolhe o tipo de evento.";
    if (!form.msg?.trim() || form.msg.trim().length < 12) errs.msg = "Conta-nos mais (mín. 12 caracteres).";
    setErrors(errs);
    if (Object.keys(errs).length === 0) {
      setSent(true);
      toast("Pedido de booking enviado — resposta em 48h úteis.");
    }
  };

  return (
    <section id="booking" className="py-24 md:py-32">
      <div className="max-w-[1500px] mx-auto px-5 md:px-10">
        <SectionHead no="11" kicker="Trabalha connosco" title="Booking & contratação" />
        <div className="grid lg:grid-cols-12 gap-12">
          {/* contactos diretos */}
          <div className="lg:col-span-5 space-y-6">
            <Reveal>
              <div className="relative corner border border-line bg-coal p-6 md:p-8">
                <p className="label mb-5">Management</p>
                <p className="font-display uppercase text-3xl">Valentina Management</p>
                <p className="text-sm text-ash mt-2 leading-relaxed">Concertos, festivais, eventos privados, live streams e sincronização para cinema e publicidade.</p>
                <div className="mt-7 space-y-4">
                  <a href={`mailto:${s.bookingEmail}`} className="flex items-center gap-3.5 group">
                    <span className="w-10 h-10 grid place-items-center border border-line text-ash group-hover:text-coral group-hover:border-coral transition-colors"><IconMail className="w-4 h-4" /></span>
                    <span>
                      <span className="block font-mono text-[9px] tracking-[0.22em] uppercase text-ash">Booking</span>
                      <span className="block text-sm u-line">{s.bookingEmail}</span>
                    </span>
                  </a>
                  <a href={`mailto:${s.pressEmail}`} className="flex items-center gap-3.5 group">
                    <span className="w-10 h-10 grid place-items-center border border-line text-ash group-hover:text-coral group-hover:border-coral transition-colors"><IconFlame className="w-4 h-4" /></span>
                    <span>
                      <span className="block font-mono text-[9px] tracking-[0.22em] uppercase text-ash">Imprensa</span>
                      <span className="block text-sm u-line">{s.pressEmail}</span>
                    </span>
                  </a>
                  <a href={`tel:${s.phone.replace(/\s/g, "")}`} className="flex items-center gap-3.5 group">
                    <span className="w-10 h-10 grid place-items-center border border-line text-ash group-hover:text-coral group-hover:border-coral transition-colors"><IconPhone className="w-4 h-4" /></span>
                    <span>
                      <span className="block font-mono text-[9px] tracking-[0.22em] uppercase text-ash">Telefone</span>
                      <span className="block text-sm u-line">{s.phone}</span>
                    </span>
                  </a>
                </div>
                <p className="font-mono text-[9.5px] tracking-[0.18em] uppercase text-ash/70 mt-7 pt-5 border-t border-line">Cais do Sodré, Lisboa · GMT+0</p>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="border border-line p-6 md:p-8">
                <p className="label mb-5">Redes oficiais</p>
                <div className="grid grid-cols-2 gap-3">
                  {s.socials.map((so) => {
                    const Ic = SOCIAL_ICONS[so.name];
                    return Ic ? (
                      <a key={so.name} href={so.url} target="_blank" rel="noreferrer" className="flex items-center gap-3 border border-line px-3.5 py-3 hover:border-coral hover:bg-soot transition-colors group">
                        <Ic className="w-4 h-4 text-ash group-hover:text-coral transition-colors" />
                        <span className="min-w-0">
                          <span className="block text-xs font-medium">{so.name}</span>
                          <span className="block font-mono text-[9px] text-ash truncate">{so.handle}</span>
                        </span>
                      </a>
                    ) : null;
                  })}
                </div>
              </div>
            </Reveal>
          </div>

          {/* formulário */}
          <div className="lg:col-span-7">
            <Reveal delay={80}>
              {sent ? (
                <div className="border border-line bg-soot/50 p-10 md:p-14 text-center h-full grid content-center">
                  <span className="w-16 h-16 mx-auto grid place-items-center border border-coral text-coral"><IconCheck className="w-7 h-7" /></span>
                  <h3 className="font-display uppercase text-3xl mt-7">Pedido recebido</h3>
                  <p className="text-ash mt-3 max-w-md mx-auto leading-relaxed">
                    Obrigado{form.name ? `, ${form.name}` : ""}. A equipa de booking analisa todos os pedidos e responde em 48 horas úteis para <span className="text-bone">{form.email}</span>.
                  </p>
                  <button onClick={() => { setSent(false); setForm({}); }} className="btn btn-ghost mx-auto mt-8">Enviar novo pedido</button>
                </div>
              ) : (
                <form onSubmit={submit} className="border border-line bg-soot/40 p-6 md:p-9" noValidate>
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="label block mb-2" htmlFor="bk-name">Nome *</label>
                      <input id="bk-name" className="field" placeholder="O teu nome" value={form.name ?? ""} onChange={F("name")} />
                      {errors.name && <p className="text-coral text-xs mt-1.5">{errors.name}</p>}
                    </div>
                    <div>
                      <label className="label block mb-2" htmlFor="bk-email">Email *</label>
                      <input id="bk-email" type="email" className="field" placeholder="nome@promotora.pt" value={form.email ?? ""} onChange={F("email")} />
                      {errors.email && <p className="text-coral text-xs mt-1.5">{errors.email}</p>}
                    </div>
                    <div>
                      <label className="label block mb-2" htmlFor="bk-company">Empresa / promotora</label>
                      <input id="bk-company" className="field" placeholder="Opcional" value={form.company ?? ""} onChange={F("company")} />
                    </div>
                    <div>
                      <label className="label block mb-2" htmlFor="bk-city">Cidade / país do evento</label>
                      <input id="bk-city" className="field" placeholder="Ex.: Porto, Portugal" value={form.city ?? ""} onChange={F("city")} />
                    </div>
                    <div>
                      <label className="label block mb-2" htmlFor="bk-type">Tipo de evento *</label>
                      <select id="bk-type" className="field" value={form.type ?? ""} onChange={F("type")}>
                        <option value="">Selecionar…</option>
                        <option>Concerto em sala</option>
                        <option>Festival</option>
                        <option>Evento privado / corporativo</option>
                        <option>Live stream</option>
                        <option>Sincronização (cinema / publicidade)</option>
                        <option>Outro</option>
                      </select>
                      {errors.type && <p className="text-coral text-xs mt-1.5">{errors.type}</p>}
                    </div>
                    <div>
                      <label className="label block mb-2" htmlFor="bk-date">Data pretendida</label>
                      <input id="bk-date" type="date" className="field" value={form.date ?? ""} onChange={F("date")} />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="label block mb-2" htmlFor="bk-budget">Orçamento estimado</label>
                      <div className="flex flex-wrap gap-2">
                        {["< 5 000 €", "5 – 15 000 €", "15 – 50 000 €", "> 50 000 €", "A definir"].map((b) => (
                          <button type="button" key={b} onClick={() => setForm((f) => ({ ...f, budget: b }))} className={`chip ${form.budget === b ? "chip-on" : ""}`}>
                            {b}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="label block mb-2" htmlFor="bk-msg">Mensagem *</label>
                      <textarea id="bk-msg" rows={5} className="field resize-none" placeholder="Conta-nos o essencial: evento, data, sala, condições…" value={form.msg ?? ""} onChange={F("msg")} />
                      {errors.msg && <p className="text-coral text-xs mt-1.5">{errors.msg}</p>}
                    </div>
                  </div>
                  <div className="mt-7 flex flex-wrap items-center gap-5">
                    <button type="submit" className="btn btn-coral">Enviar pedido de booking</button>
                    <p className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-ash/70">Resposta garantida em 48h úteis</p>
                  </div>
                </form>
              )}
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer({ onAdmin }: { onAdmin: () => void }) {
  const { data } = useStore();
  const toast = useToast();
  const [nl, setNl] = useState("");
  const s = data.settings;

  return (
    <footer className="bg-coal border-t border-line">
      <Marquee
        items={["BRASA", "SAL & BRASA", "TOUR 26/27", "LISBOA"]}
        duration={46}
        className="py-6 border-b border-line text-outline-coral text-bone/10 font-display text-[clamp(3rem,8vw,6.5rem)] leading-none uppercase"
        itemClassName="mr-4"
      />
      <div className="max-w-[1500px] mx-auto px-5 md:px-10 py-14 grid gap-12 md:grid-cols-12">
        <div className="md:col-span-4">
          <p className="font-display text-3xl">BRASA<span className="text-coral">.</span></p>
          <p className="text-sm text-ash leading-relaxed mt-4 max-w-xs">Soul alternativo feito em Portugal. Sal na pele, fogo na voz — desde 2020.</p>
          <div className="flex items-center gap-2.5 mt-6">
            {s.socials.map((so) => {
              const Ic = SOCIAL_ICONS[so.name];
              return Ic ? (
                <a key={so.name} href={so.url} target="_blank" rel="noreferrer" aria-label={so.name} className="w-10 h-10 grid place-items-center border border-line text-bone/80 hover:text-ink hover:bg-coral hover:border-coral transition-colors">
                  <Ic className="w-4 h-4" />
                </a>
              ) : null;
            })}
          </div>
        </div>
        <div className="md:col-span-3">
          <p className="label mb-5">Navegação</p>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5">
            {NAV_LINKS.map((l) => (
              <li key={l.id}>
                <a href={`#${l.id}`} className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-ash hover:text-coral u-line transition-colors">{l.label}</a>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-2">
          <p className="label mb-5">Plataformas</p>
          <ul className="space-y-2.5">
            {s.socials.map((so) => (
              <li key={so.name}>
                <a href={so.url} target="_blank" rel="noreferrer" className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-ash hover:text-coral u-line transition-colors">{so.name}</a>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-3">
          <p className="label mb-5">Newsletter da brasa</p>
          <p className="text-sm text-ash leading-relaxed">Datas novas, bilhetes em pré-venda e cartas do caderno de bordo. Zero spam.</p>
          <form
            className="mt-5 flex"
            onSubmit={(e) => {
              e.preventDefault();
              if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nl)) {
                toast("Esse email não parece válido — tenta outra vez.");
                return;
              }
              setNl("");
              toast("Subscrito! Bem-vindo ao clube da brasa.");
            }}
          >
            <input value={nl} onChange={(e) => setNl(e.target.value)} type="email" placeholder="o-teu@email.pt" className="field !border-r-0" aria-label="Email para newsletter" />
            <button type="submit" className="btn btn-coral shrink-0">Juntar</button>
          </form>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="max-w-[1500px] mx-auto px-5 md:px-10 py-5 flex flex-wrap items-center gap-x-8 gap-y-3 font-mono text-[9.5px] tracking-[0.18em] uppercase text-ash/70">
          <span>© 2026 BRASA — Valentina Management</span>
          <span className="hidden sm:inline">Feito com fogo em Lisboa</span>
          <a href="#inicio" className="u-line hover:text-bone ml-auto transition-colors">Voltar ao topo ↑</a>
          <button onClick={onAdmin} className="u-line hover:text-coral transition-colors cursor-pointer">Painel de gestão</button>
        </div>
      </div>
    </footer>
  );
}
