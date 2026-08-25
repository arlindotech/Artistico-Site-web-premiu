import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, Dispatch, ReactNode, SetStateAction } from "react";
import { fmtDate, uid, parseDur } from "../data";
import type { Album, Brand, Destination, EventItem, GalleryItem, LiveItem, LogEntry, NewsItem, StoreData, Track, Video } from "../data";
import { IMAGE_LIBRARY } from "../data";
import { isIdbRef, nameFromRef, playableUrl, uploadFile } from "../media";
import { useStore } from "../store";
import { IconClose, IconEdit, IconFlame, IconPlus, IconTrash, IconUpload, Modal, useToast } from "./ui";

const PASS = "brasa";
const AUTH_KEY = "brasa_admin_auth";

type TabId = "dash" | "events" | "tracks" | "albums" | "videos" | "tour" | "log" | "news" | "gallery" | "lives" | "brands" | "settings";
const TABS: { id: TabId; label: string }[] = [
  { id: "dash", label: "Visão geral" },
  { id: "events", label: "Eventos" },
  { id: "tracks", label: "Músicas" },
  { id: "albums", label: "Álbuns" },
  { id: "videos", label: "Vídeos" },
  { id: "tour", label: "Destinos" },
  { id: "log", label: "Diário tour" },
  { id: "news", label: "Notícias" },
  { id: "gallery", label: "Galeria" },
  { id: "lives", label: "Lives" },
  { id: "brands", label: "Marcas" },
  { id: "settings", label: "Definições" },
];

type FormProps<T> = { initial?: T; onSave: (v: T) => void; onCancel: () => void };

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="label block mb-1.5">{label}</span>
      {children}
    </label>
  );
}

function FormActions({ onSave, onCancel, saveLabel = "Guardar" }: { onSave: () => void; onCancel: () => void; saveLabel?: string }) {
  return (
    <div className="flex gap-3 pt-2">
      <button onClick={onSave} className="btn btn-coral !py-2.5">{saveLabel}</button>
      <button onClick={onCancel} className="btn btn-ghost !py-2.5">Cancelar</button>
    </div>
  );
}

const set =
  <T,>(setter: Dispatch<SetStateAction<T>>) =>
  <K extends keyof T>(key: K) =>
  (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setter((prev) => ({ ...prev, [key]: e.target.value }));

/* ------------------------------ upload de ficheiros ------------------------------ */

type PickKind = "image" | "audio" | "video";
const ACCEPT: Record<PickKind, string> = { image: "image/*", audio: "audio/*", video: "video/*" };
const KIND_PT: Record<PickKind, string> = { image: "imagem", audio: "áudio", video: "vídeo" };

function FilePicker({ kind, value, onChange }: { kind: PickKind; value?: string; onChange: (v: string) => void }) {
  const { resolveRef } = useStore();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [urlText, setUrlText] = useState("");

  const src = value ? resolveRef(value) : "";
  const ready = playableUrl(src);
  const fname = value && isIdbRef(value) ? nameFromRef(value) : "";

  const handleFile = async (file?: File | null) => {
    if (!file || busy) return;
    if (file.type && !file.type.startsWith(kind + "/")) {
      toast(`Formato inválido — esperado um ficheiro de ${KIND_PT[kind]}.`);
      return;
    }
    if (file.size > 150 * 1024 * 1024) {
      toast("Ficheiro demasiado grande (máx. 150 MB).");
      return;
    }
    setBusy(true);
    try {
      const ref = await uploadFile(file);
      onChange(ref);
      toast(`${KIND_PT[kind].charAt(0).toUpperCase() + KIND_PT[kind].slice(1)} carregado — guardado neste navegador.`);
      if (file.size > 30 * 1024 * 1024) toast("Ficheiro grande: fica apenas neste navegador, nada é enviado a servidores.");
    } catch {
      toast("Não foi possível guardar o ficheiro.");
    }
    setBusy(false);
  };

  return (
    <div className="space-y-2.5">
      {/* pré-visualização do conteúdo atual */}
      {value && (
        <div className="relative border border-line bg-ink p-2">
          {kind === "image" && ready && <img src={src} alt="Pré-visualização" className="w-full max-h-40 object-cover" />}
          {kind === "video" && ready && <video src={src} muted playsInline className="w-full max-h-40 object-cover bg-ink" />}
          {kind === "audio" && ready && (
            <div>
              <audio controls src={src} className="w-full h-9" />
              {fname && <p className="font-mono text-[9.5px] text-ash mt-1.5 truncate">{fname}</p>}
            </div>
          )}
          {value && isIdbRef(value) && !ready && (
            <div className="flex items-center gap-3 px-2 py-3">
              <span className="inline-block w-4 h-4 border-2 border-coral border-t-transparent rounded-full animate-spin shrink-0" />
              <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-ash">A preparar do armazenamento local…</span>
            </div>
          )}
          <button
            onClick={() => onChange("")}
            className="absolute top-1.5 right-1.5 w-8 h-8 grid place-items-center bg-ink/85 border border-line text-ash hover:text-coral hover:border-coral transition-colors cursor-pointer"
            title="Remover conteúdo"
            aria-label="Remover conteúdo"
          >
            <IconClose className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* zona de drag & drop */}
      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); void handleFile(e.dataTransfer.files?.[0]); }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") inputRef.current?.click(); }}
        className={`border border-dashed px-4 py-5 text-center cursor-pointer transition-all ${
          over ? "border-coral bg-coral/10 scale-[1.01]" : "border-line hover:border-coral/60 hover:bg-soot/60"
        }`}
      >
        <input ref={inputRef} type="file" accept={ACCEPT[kind]} className="hidden" onChange={(e) => { void handleFile(e.target.files?.[0]); e.target.value = ""; }} />
        {busy ? (
          <span className="flex items-center justify-center gap-3">
            <span className="inline-block w-4 h-4 border-2 border-coral border-t-transparent rounded-full animate-spin" />
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-coral">A carregar…</span>
          </span>
        ) : (
          <span className="flex flex-col items-center gap-2">
            <IconUpload className={`w-5 h-5 ${over ? "text-coral" : "text-ash"}`} />
            <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-ash">
              Arrasta {KIND_PT[kind]} ou clica para escolher
            </span>
            <span className="font-mono text-[8.5px] tracking-[0.14em] uppercase text-ash/60">
              {kind === "image" ? "JPG · PNG · WEBP · GIF" : kind === "audio" ? "MP3 · WAV · OGG · M4A" : "MP4 · WEBM · MOV"} · máx. 150 MB
            </span>
          </span>
        )}
      </div>

      {/* alternativa por URL */}
      <div className="flex gap-2">
        <input
          className="field !py-2 text-xs"
          placeholder={kind === "image" ? "…ou cola um URL de imagem" : kind === "audio" ? "…ou cola um URL de áudio (mp3)" : "…ou cola um URL de vídeo (mp4)"}
          value={urlText}
          onChange={(e) => setUrlText(e.target.value)}
        />
        <button
          type="button"
          onClick={() => { if (urlText.trim()) { onChange(urlText.trim()); setUrlText(""); toast("URL associado."); } }}
          className="btn btn-ghost !py-2 shrink-0"
        >
          Usar
        </button>
      </div>
    </div>
  );
}

/* ------------------------------ formulários ------------------------------ */

function EventForm({ initial, onSave, onCancel }: FormProps<EventItem>) {
  const [f, setF] = useState({
    id: "", date: "2026-08-01", city: "", country: "Portugal", countryCode: "PT", venue: "", region: "Portugal",
    status: "disponivel", kind: "show", note: "",
    ...(initial ?? {}),
  });
  const S = set(setF);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Data *"><input type="date" className="field" value={f.date} onChange={S("date")} /></Field>
        <Field label="Tipo">
          <select className="field" value={f.kind} onChange={S("kind")}>
            <option value="show">Concerto</option>
            <option value="live">Live stream</option>
          </select>
        </Field>
        <Field label="Cidade *"><input className="field" value={f.city} onChange={S("city")} /></Field>
        <Field label="País"><input className="field" value={f.country} onChange={S("country")} /></Field>
        <Field label="Código país"><input className="field" value={f.countryCode} onChange={S("countryCode")} /></Field>
        <Field label="Região (filtro)"><input className="field" value={f.region} onChange={S("region")} /></Field>
      </div>
      <Field label="Sala / local *"><input className="field" value={f.venue} onChange={S("venue")} /></Field>
      <Field label="Estado dos bilhetes">
        <select className="field" value={f.status} onChange={S("status")}>
          <option value="disponivel">Bilhetes disponíveis</option>
          <option value="ultimos">Últimos bilhetes</option>
          <option value="esgotado">Esgotado</option>
          <option value="breve">Venda em breve</option>
        </select>
      </Field>
      <Field label="Nota (opcional)"><input className="field" value={f.note} onChange={S("note")} /></Field>
      <FormActions onCancel={onCancel} onSave={() => onSave({ ...(f as unknown as EventItem), id: f.id || uid() })} />
    </div>
  );
}

function TrackForm({ initial, onSave, onCancel }: FormProps<Track>) {
  const { toRef } = useStore();
  const [f, setF] = useState({
    id: "", title: "", album: "", year: String(new Date().getFullYear()), duration: "3:30", plays: "0", hot: false, audio: "",
    ...(initial ? { ...initial, year: String(initial.year), audio: initial.audio ?? "" } : {}),
  });
  const S = set(setF);
  return (
    <div className="space-y-3">
      <Field label="Título *"><input className="field" value={f.title} onChange={S("title")} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Álbum"><input className="field" value={f.album} onChange={S("album")} /></Field>
        <Field label="Ano"><input type="number" className="field" value={f.year} onChange={S("year")} /></Field>
        <Field label="Duração (m:ss)"><input className="field" value={f.duration} onChange={S("duration")} /></Field>
        <Field label="Streams (ex.: 12.4M)"><input className="field" value={f.plays} onChange={S("plays")} /></Field>
      </div>
      <Field label="Ficheiro de áudio (reprodução real no site)">
        <FilePicker kind="audio" value={f.audio} onChange={(v) => setF((p) => ({ ...p, audio: v }))} />
      </Field>
      <label className="flex items-center gap-2.5 text-xs text-bone/80 cursor-pointer">
        <input type="checkbox" checked={!!f.hot} onChange={(e) => setF((p) => ({ ...p, hot: e.target.checked }))} className="accent-[#ff4e2a] w-4 h-4" />
        Faixa em destaque (mostra chama)
      </label>
      <FormActions onCancel={onCancel} onSave={() => onSave({ id: f.id || uid(), title: f.title, album: f.album, year: Number(f.year) || new Date().getFullYear(), duration: f.duration || "3:00", plays: f.plays || "0", hot: f.hot, audio: toRef(f.audio) || undefined })} />
    </div>
  );
}

function AlbumForm({ initial, onSave, onCancel }: FormProps<Album>) {
  const { toRef } = useStore();
  const [f, setF] = useState({
    id: "", title: "", year: String(new Date().getFullYear()), type: "Álbum", cover: "", tracks: "10",
    ...(initial ? { ...initial, year: String(initial.year), tracks: String(initial.tracks) } : {}),
  });
  const S = set(setF);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Título *"><input className="field" value={f.title} onChange={S("title")} /></Field>
        <Field label="Tipo">
          <select className="field" value={f.type} onChange={S("type")}>
            <option>Álbum</option><option>EP</option><option>Single</option><option>Ao vivo</option>
          </select>
        </Field>
        <Field label="Ano"><input type="number" className="field" value={f.year} onChange={S("year")} /></Field>
        <Field label="N.º de faixas"><input type="number" className="field" value={f.tracks} onChange={S("tracks")} /></Field>
      </div>
      <Field label="Capa do disco">
        <FilePicker kind="image" value={f.cover} onChange={(v) => setF((p) => ({ ...p, cover: v }))} />
      </Field>
      <FormActions onCancel={onCancel} onSave={() => onSave({ id: f.id || uid(), title: f.title, year: Number(f.year) || new Date().getFullYear(), type: f.type, cover: toRef(f.cover), tracks: Number(f.tracks) || 1 })} />
    </div>
  );
}

function VideoForm({ initial, onSave, onCancel }: FormProps<Video>) {
  const { toRef } = useStore();
  const [f, setF] = useState({
    id: "", title: "", kind: "Videoclipe", duration: "3:30", views: "0", year: String(new Date().getFullYear()), cover: "", video: "",
    ...(initial ? { ...initial, year: String(initial.year), video: initial.video ?? "" } : {}),
  });
  const S = set(setF);
  return (
    <div className="space-y-3">
      <Field label="Título *"><input className="field" value={f.title} onChange={S("title")} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Tipo">
          <select className="field" value={f.kind} onChange={S("kind")}>
            <option>Videoclipe</option><option>Live Session</option><option>Visualizer</option><option>Sessão</option><option>Documentário</option>
          </select>
        </Field>
        <Field label="Ano"><input type="number" className="field" value={f.year} onChange={S("year")} /></Field>
        <Field label="Duração (m:ss)"><input className="field" value={f.duration} onChange={S("duration")} /></Field>
        <Field label="Visualizações (ex.: 6.2M)"><input className="field" value={f.views} onChange={S("views")} /></Field>
      </div>
      <Field label="Capa / thumbnail">
        <FilePicker kind="image" value={f.cover} onChange={(v) => setF((p) => ({ ...p, cover: v }))} />
      </Field>
      <Field label="Ficheiro de vídeo (reprodução real no site)">
        <FilePicker kind="video" value={f.video} onChange={(v) => setF((p) => ({ ...p, video: v }))} />
      </Field>
      <FormActions onCancel={onCancel} onSave={() => onSave({ id: f.id || uid(), title: f.title, kind: f.kind, duration: f.duration || "3:00", views: f.views || "0", year: Number(f.year) || new Date().getFullYear(), cover: toRef(f.cover), video: toRef(f.video) || undefined })} />
    </div>
  );
}

function DestForm({ initial, onSave, onCancel }: FormProps<Destination>) {
  const [f, setF] = useState({
    id: "", city: "", country: "Portugal", countryCode: "PT", venue: "", date: "2026-08-01", leg: "I · Portugal", status: "confirmado",
    ...(initial ?? {}),
  });
  const S = set(setF);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Cidade *"><input className="field" value={f.city} onChange={S("city")} /></Field>
        <Field label="País"><input className="field" value={f.country} onChange={S("country")} /></Field>
        <Field label="Código país"><input className="field" value={f.countryCode} onChange={S("countryCode")} /></Field>
        <Field label="Data"><input type="date" className="field" value={f.date} onChange={S("date")} /></Field>
      </div>
      <Field label="Sala / local"><input className="field" value={f.venue} onChange={S("venue")} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Etapa da tour">
          <select className="field" value={f.leg} onChange={S("leg")}>
            <option>I · Portugal</option><option>II · América do Sul</option><option>III · África</option><option>IV · Europa</option>
          </select>
        </Field>
        <Field label="Estado">
          <select className="field" value={f.status} onChange={S("status")}>
            <option value="concluido">Concluído</option><option value="proximo">A caminho</option>
            <option value="confirmado">Confirmado</option><option value="negociacao">Em negociação</option>
          </select>
        </Field>
      </div>
      <FormActions onCancel={onCancel} onSave={() => onSave({ ...(f as unknown as Destination), id: f.id || uid() })} />
    </div>
  );
}

function LogForm({ initial, onSave, onCancel }: FormProps<LogEntry>) {
  const { toRef } = useStore();
  const [f, setF] = useState({ id: "", date: new Date().toISOString().slice(0, 10), place: "", text: "", img: "", ...(initial ?? {}) });
  const S = set(setF);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Data"><input type="date" className="field" value={f.date} onChange={S("date")} /></Field>
        <Field label="Local *"><input className="field" value={f.place} onChange={S("place")} /></Field>
      </div>
      <Field label="Nota do diário *"><textarea rows={3} className="field resize-none" value={f.text} onChange={S("text")} /></Field>
      <Field label="Fotografia">
        <FilePicker kind="image" value={f.img} onChange={(v) => setF((p) => ({ ...p, img: v }))} />
      </Field>
      <FormActions onCancel={onCancel} onSave={() => onSave({ id: f.id || uid(), date: f.date, place: f.place, text: f.text, img: toRef(f.img) })} />
    </div>
  );
}

function NewsForm({ initial, onSave, onCancel }: FormProps<NewsItem>) {
  const { toRef } = useStore();
  const [f, setF] = useState({ id: "", date: new Date().toISOString().slice(0, 10), tag: "Lançamento", title: "", excerpt: "", img: "", ...(initial ?? {}) });
  const S = set(setF);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Data"><input type="date" className="field" value={f.date} onChange={S("date")} /></Field>
        <Field label="Categoria">
          <select className="field" value={f.tag} onChange={S("tag")}>
            <option>Lançamento</option><option>Tour</option><option>Prémios</option><option>Media</option><option>Parcerias</option>
          </select>
        </Field>
      </div>
      <Field label="Título *"><input className="field" value={f.title} onChange={S("title")} /></Field>
      <Field label="Resumo / corpo *"><textarea rows={4} className="field resize-none" value={f.excerpt} onChange={S("excerpt")} /></Field>
      <Field label="Imagem">
        <FilePicker kind="image" value={f.img} onChange={(v) => setF((p) => ({ ...p, img: v }))} />
      </Field>
      <FormActions onCancel={onCancel} onSave={() => onSave({ id: f.id || uid(), date: f.date, tag: f.tag, title: f.title, excerpt: f.excerpt, img: toRef(f.img) })} />
    </div>
  );
}

function GalleryForm({ initial, onSave, onCancel }: FormProps<GalleryItem>) {
  const { toRef } = useStore();
  const toast = useToast();
  const [f, setF] = useState({ id: "", img: "", caption: "", cat: "Palco", wide: false, ...(initial ?? {}) });
  const S = set(setF);
  const [lib, setLib] = useState(false);
  return (
    <div className="space-y-3">
      <Field label="Fotografia *">
        <FilePicker kind="image" value={f.img} onChange={(v) => setF((p) => ({ ...p, img: v }))} />
      </Field>
      <button type="button" onClick={() => setLib(true)} className="btn btn-ghost !py-2 w-full">Escolher da biblioteca de imagens</button>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Legenda *"><input className="field" value={f.caption} onChange={S("caption")} /></Field>
        <Field label="Categoria">
          <select className="field" value={f.cat} onChange={S("cat")}>
            <option>Palco</option><option>Bastidores</option><option>Estúdio</option><option>Viagem</option>
          </select>
        </Field>
      </div>
      <label className="flex items-center gap-2.5 text-xs text-bone/80 cursor-pointer">
        <input type="checkbox" checked={!!f.wide} onChange={(e) => setF((p) => ({ ...p, wide: e.target.checked }))} className="accent-[#ff4e2a] w-4 h-4" />
        Formato panorâmico na grelha
      </label>
      <FormActions onCancel={onCancel} onSave={() => onSave({ id: f.id || uid(), img: toRef(f.img), caption: f.caption, cat: f.cat, wide: f.wide })} />
      <Modal open={lib} onClose={() => setLib(false)} wide>
        <div className="p-6">
          <p className="label mb-4">Biblioteca de imagens</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {IMAGE_LIBRARY.map((im) => (
              <button
                key={im.url}
                onClick={() => { setF((p) => ({ ...p, img: im.url })); setLib(false); toast("Imagem da biblioteca selecionada."); }}
                className="group border border-line hover:border-coral transition-colors cursor-pointer text-left"
              >
                <img src={im.url} alt={im.label} className="w-full aspect-video object-cover group-hover:opacity-80 transition-opacity" />
                <span className="block px-2.5 py-2 text-[11px] text-ash group-hover:text-bone transition-colors">{im.label}</span>
              </button>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
}

function LiveForm({ initial, onSave, onCancel }: FormProps<LiveItem>) {
  const [f, setF] = useState({
    id: "", title: "", date: new Date().toISOString().slice(0, 16), platform: "YouTube", viewers: "", status: "agendada",
    ...(initial ?? {}),
  });
  const S = set(setF);
  return (
    <div className="space-y-3">
      <Field label="Título *"><input className="field" value={f.title} onChange={S("title")} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Data e hora"><input type="datetime-local" className="field" value={f.date} onChange={S("date")} /></Field>
        <Field label="Plataforma"><input className="field" value={f.platform} onChange={S("platform")} /></Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Estado">
          <select className="field" value={f.status} onChange={S("status")}>
            <option value="agendada">Agendada</option><option value="arquivo">Arquivo (já emitida)</option>
          </select>
        </Field>
        <Field label="Espectadores (arquivo)"><input className="field" value={f.viewers} onChange={S("viewers")} /></Field>
      </div>
      <FormActions onCancel={onCancel} onSave={() => onSave({ id: f.id || uid(), title: f.title, date: f.date, platform: f.platform, viewers: f.viewers || undefined, status: f.status as LiveItem["status"] })} />
    </div>
  );
}

function BrandForm({ initial, onSave, onCancel }: FormProps<Brand>) {
  const [f, setF] = useState({ id: "", name: "", tagline: "", tier: "Apoio", variant: "0", ...(initial ? { ...initial, variant: String(initial.variant) } : {}) });
  const S = set(setF);
  return (
    <div className="space-y-3">
      <Field label="Nome da marca *"><input className="field" value={f.name} onChange={S("name")} /></Field>
      <Field label="Descrição da parceria"><textarea rows={2} className="field resize-none" value={f.tagline} onChange={S("tagline")} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Nível">
          <select className="field" value={f.tier} onChange={S("tier")}>
            <option>Parceiro Oficial</option><option>Media Partner</option><option>Apoio</option>
          </select>
        </Field>
        <Field label="Símbolo">
          <select className="field" value={f.variant} onChange={S("variant")}>
            {[0, 1, 2, 3, 4, 5, 6].map((v) => <option key={v} value={v}>Símbolo {v + 1}</option>)}
          </select>
        </Field>
      </div>
      <FormActions onCancel={onCancel} onSave={() => onSave({ id: f.id || uid(), name: f.name, tagline: f.tagline, tier: f.tier, variant: Number(f.variant) || 0 })} />
    </div>
  );
}

function SettingsForm({ onSave }: { onSave: (s: StoreData["settings"]) => void }) {
  const { data, toRef } = useStore();
  const [f, setF] = useState({ ...data.settings, heroImg: data.settings.heroImg ?? "", tickerText: data.settings.ticker.join("\n") });
  const S = set(setF);
  const social = (i: number, k: "name" | "url" | "handle") => (e: ChangeEvent<HTMLInputElement>) =>
    setF((p) => ({ ...p, socials: p.socials.map((s2, j) => (j === i ? { ...s2, [k]: e.target.value } : s2)) }));
  return (
    <div className="space-y-4 max-w-2xl">
      <div className="grid sm:grid-cols-2 gap-3">
        <Field label="Nome do álbum em destaque"><input className="field" value={f.heroTitle} onChange={S("heroTitle")} /></Field>
        <Field label="Telefone"><input className="field" value={f.phone} onChange={S("phone")} /></Field>
      </div>
      <Field label="Subtítulo do herói"><textarea rows={2} className="field resize-none" value={f.heroSub} onChange={S("heroSub")} /></Field>
      <Field label="Imagem de fundo do herói (upload)">
        <FilePicker kind="image" value={f.heroImg} onChange={(v) => setF((p) => ({ ...p, heroImg: v }))} />
      </Field>
      <Field label="Ticker (uma frase por linha)"><textarea rows={4} className="field resize-none" value={f.tickerText} onChange={S("tickerText")} /></Field>
      <div className="grid sm:grid-cols-2 gap-3">
        <Field label="Email de booking"><input className="field" value={f.bookingEmail} onChange={S("bookingEmail")} /></Field>
        <Field label="Email de imprensa"><input className="field" value={f.pressEmail} onChange={S("pressEmail")} /></Field>
      </div>
      <div>
        <p className="label mb-2">Redes sociais</p>
        <div className="space-y-2">
          {f.socials.map((s2, i) => (
            <div key={i} className="grid grid-cols-[6rem_1fr_1fr] gap-2">
              <input className="field !py-2 text-xs" value={s2.name} onChange={social(i, "name")} />
              <input className="field !py-2 text-xs" value={s2.handle} onChange={social(i, "handle")} />
              <input className="field !py-2 text-xs" value={s2.url} onChange={social(i, "url")} />
            </div>
          ))}
        </div>
      </div>
      <button
        className="btn btn-coral"
        onClick={() =>
          onSave({
            heroTitle: f.heroTitle,
            heroSub: f.heroSub,
            heroImg: toRef(f.heroImg) || undefined,
            ticker: f.tickerText.split("\n").map((t) => t.trim()).filter(Boolean),
            bookingEmail: f.bookingEmail,
            pressEmail: f.pressEmail,
            phone: f.phone,
            socials: f.socials,
          })
        }
      >
        Guardar definições
      </button>
    </div>
  );
}

/* ------------------------------ listas CRUD ------------------------------ */

function Crud<T extends { id: string }>({
  items, addLabel, onAdd, onEdit, onDelete, render,
}: {
  items: T[];
  addLabel: string;
  onAdd: () => void;
  onEdit: (it: T) => void;
  onDelete: (id: string) => void;
  render: (it: T) => ReactNode;
}) {
  return (
    <div>
      <button onClick={onAdd} className="btn btn-coral mb-5"><IconPlus className="w-4 h-4" /> {addLabel}</button>
      <div className="space-y-2">
        {items.map((it) => (
          <div key={it.id} className="flex items-center gap-3 border border-line bg-soot/40 px-4 py-3 hover:border-coral/40 transition-colors">
            <div className="flex-1 min-w-0">{render(it)}</div>
            <button onClick={() => onEdit(it)} className="w-8 h-8 shrink-0 grid place-items-center border border-line text-ash hover:text-coral hover:border-coral transition-colors cursor-pointer" aria-label="Editar">
              <IconEdit className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => onDelete(it.id)} className="w-8 h-8 shrink-0 grid place-items-center border border-line text-ash hover:text-coral hover:border-coral transition-colors cursor-pointer" aria-label="Eliminar">
              <IconTrash className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
        {items.length === 0 && <p className="text-ash text-sm py-6 font-mono text-[11px] tracking-[0.18em] uppercase">Ainda não há registos.</p>}
      </div>
    </div>
  );
}

/* ------------------------------ painel ------------------------------ */

export default function Admin({ onClose }: { onClose: () => void }) {
  const { data, update, reset } = useStore();
  const toast = useToast();
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(AUTH_KEY) === "1");
  const [pw, setPw] = useState("");
  const [tab, setTab] = useState<TabId>("dash");
  const [editing, setEditing] = useState<{ kind: TabId; item?: unknown } | null>(null);

  useEffect(() => {
    const fn = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", fn);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", fn);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const login = () => {
    if (pw === PASS) {
      sessionStorage.setItem(AUTH_KEY, "1");
      setAuthed(true);
      toast("Sessão de gestão iniciada.");
    } else {
      toast("Palavra-passe incorreta.");
      setPw("");
    }
  };

  const openForm = (kind: TabId, item?: unknown) => setEditing({ kind, item });
  const closeForm = () => setEditing(null);

  const save = (list: keyof StoreData) => (item: { id: string }) => {
    update((d) => {
      const arr = d[list] as { id: string }[];
      const exists = arr.some((x) => x.id === item.id);
      return { ...d, [list]: exists ? arr.map((x) => (x.id === item.id ? item : x)) : [...arr, item] };
    });
    toast("Guardado com sucesso.");
    closeForm();
  };
  const remove = (list: keyof StoreData, items: { id: string }[], id: string, label: string) => {
    update((d) => ({ ...d, [list]: items.filter((x) => x.id !== id) }));
    toast(`${label} removido.`);
  };

  const totalSecs = data.tracks.reduce((a, t) => a + parseDur(t.duration), 0);

  const stats = [
    { v: String(data.events.length), l: "Eventos" },
    { v: String(data.tracks.length), l: "Faixas" },
    { v: `${Math.floor(totalSecs / 60)} min`, l: "Duração total" },
    { v: String(data.destinations.length), l: "Destinos" },
    { v: String(data.news.length), l: "Notícias" },
    { v: String(data.gallery.length), l: "Fotografias" },
  ];

  const formModal = editing && (
    <Modal open onClose={closeForm} wide={["gallery", "news", "videos"].includes(editing.kind)}>
      <div className="p-6 md:p-8">
        <p className="label mb-4">{editing.item ? "Editar" : "Novo registo"}</p>
        {editing.kind === "events" && <EventForm initial={editing.item as EventItem | undefined} onSave={save("events")} onCancel={closeForm} />}
        {editing.kind === "tracks" && <TrackForm initial={editing.item as Track | undefined} onSave={save("tracks")} onCancel={closeForm} />}
        {editing.kind === "albums" && <AlbumForm initial={editing.item as Album | undefined} onSave={save("albums")} onCancel={closeForm} />}
        {editing.kind === "videos" && <VideoForm initial={editing.item as Video | undefined} onSave={save("videos")} onCancel={closeForm} />}
        {editing.kind === "tour" && <DestForm initial={editing.item as Destination | undefined} onSave={save("destinations")} onCancel={closeForm} />}
        {editing.kind === "log" && <LogForm initial={editing.item as LogEntry | undefined} onSave={save("log")} onCancel={closeForm} />}
        {editing.kind === "news" && <NewsForm initial={editing.item as NewsItem | undefined} onSave={save("news")} onCancel={closeForm} />}
        {editing.kind === "gallery" && <GalleryForm initial={editing.item as GalleryItem | undefined} onSave={save("gallery")} onCancel={closeForm} />}
        {editing.kind === "lives" && <LiveForm initial={editing.item as LiveItem | undefined} onSave={save("lives")} onCancel={closeForm} />}
        {editing.kind === "brands" && <BrandForm initial={editing.item as Brand | undefined} onSave={save("brands")} onCancel={closeForm} />}
      </div>
    </Modal>
  );

  return (
    <div className="fixed inset-0 z-[85] bg-ink text-bone overflow-hidden flex flex-col">
      {!authed ? (
        <div className="flex-1 grid place-items-center p-6">
          <div className="pop-in w-full max-w-sm border border-line bg-coal p-8 corner relative">
            <IconFlame className="w-8 h-8 text-coral mb-5" />
            <h2 className="font-display uppercase text-3xl">Painel de gestão</h2>
            <p className="text-sm text-ash mt-2">Área reservada à artista e à equipa Valentina.</p>
            <form
              className="mt-6 space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                login();
              }}
            >
              <input
                type="password"
                className="field"
                placeholder="Palavra-passe"
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                autoFocus
              />
              <button type="submit" className="btn btn-coral w-full">Entrar</button>
            </form>
            <p className="mt-4 font-mono text-[10px] text-ash/70 tracking-wider">Demo: palavra-passe «brasa»</p>
            <button onClick={onClose} className="absolute top-3 right-3 w-9 h-9 grid place-items-center border border-line text-ash hover:text-coral hover:border-coral transition-colors cursor-pointer" aria-label="Fechar painel">
              <IconClose className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <>
          <header className="h-16 shrink-0 border-b border-line bg-coal flex items-center gap-4 px-5">
            <span className="font-display text-xl">BRASA<span className="text-coral">/</span>GESTÃO</span>
            <span className="hidden md:flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] uppercase text-ash">
              <span className="w-1.5 h-1.5 bg-ice blink" /> sessão ativa
            </span>
            <div className="ml-auto flex items-center gap-3">
              <button
                onClick={() => {
                  if (window.confirm("Repor todos os dados de demonstração? As alterações e conteúdos carregados serão removidos.")) {
                    reset();
                    toast("Dados repostos.");
                  }
                }}
                className="btn btn-ghost !py-2 hidden sm:inline-flex"
              >
                Repor demo
              </button>
              <button
                onClick={() => {
                  sessionStorage.removeItem(AUTH_KEY);
                  onClose();
                }}
                className="btn btn-ghost !py-2"
              >
                Sair
              </button>
              <button onClick={onClose} className="w-9 h-9 grid place-items-center border border-line text-ash hover:text-coral hover:border-coral transition-colors cursor-pointer" aria-label="Fechar painel">
                <IconClose className="w-4 h-4" />
              </button>
            </div>
          </header>
          <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
            <aside className="md:w-52 shrink-0 border-b md:border-b-0 md:border-r border-line bg-coal overflow-x-auto md:overflow-y-auto">
              <nav className="flex md:flex-col">
                {TABS.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id)}
                    className={`px-4 py-3 font-mono text-[10.5px] tracking-[0.16em] uppercase whitespace-nowrap text-left transition-colors cursor-pointer border-b-2 md:border-b-0 md:border-l-2 ${
                      tab === t.id ? "border-coral text-coral bg-soot" : "border-transparent text-ash hover:text-bone"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </nav>
            </aside>
            <main className="flex-1 overflow-y-auto p-5 md:p-8">
              {tab === "dash" && (
                <div>
                  <h2 className="font-display uppercase text-3xl mb-1">Visão geral</h2>
                  <p className="text-sm text-ash">Tudo o que o público vê, gerido aqui — alterações refletem-se no site em tempo real.</p>
                  <p className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-ash/70 mt-2">
                    Imagens, áudios e vídeos carregados ficam guardados neste navegador (IndexedDB) — nada é enviado para servidores.
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-line border border-line mt-7">
                    {stats.map((s2) => (
                      <div key={s2.l} className="bg-ink p-5 hover:bg-soot transition-colors">
                        <p className="font-display text-2xl">{s2.v}</p>
                        <p className="font-mono text-[9px] tracking-[0.18em] uppercase text-ash mt-1.5">{s2.l}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-7 grid lg:grid-cols-2 gap-6">
                    <div className="border border-line p-5">
                      <p className="label mb-4">Próximos eventos</p>
                      {[...data.events].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5).map((e) => (
                        <div key={e.id} className="flex items-center justify-between py-2 border-b border-line/50 last:border-0 text-sm">
                          <span>{e.city} — {e.venue}</span>
                          <span className="font-mono text-[10.5px] text-ash">{fmtDate(e.date)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="border border-line p-5">
                      <p className="label mb-4">Últimas notícias</p>
                      {data.news.slice(0, 5).map((n) => (
                        <div key={n.id} className="flex items-center justify-between gap-4 py-2 border-b border-line/50 last:border-0 text-sm">
                          <span className="truncate">{n.title}</span>
                          <span className="font-mono text-[10.5px] text-ash shrink-0">{fmtDate(n.date)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {tab === "events" && (
                <Crud
                  items={[...data.events].sort((a, b) => a.date.localeCompare(b.date))}
                  addLabel="Novo evento"
                  onAdd={() => openForm("events")}
                  onEdit={(it) => openForm("events", it)}
                  onDelete={(id) => remove("events", data.events, id, "Evento")}
                  render={(e) => (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="font-mono text-[11px] text-coral shrink-0">{fmtDate(e.date)}</span>
                      <span className="font-medium">{e.city} — {e.venue}</span>
                      <span className="font-mono text-[9px] tracking-[0.14em] uppercase border border-line px-1.5 py-0.5 text-ash">{e.status}</span>
                    </div>
                  )}
                />
              )}

              {tab === "tracks" && (
                <Crud
                  items={data.tracks}
                  addLabel="Nova faixa"
                  onAdd={() => openForm("tracks")}
                  onEdit={(it) => openForm("tracks", it)}
                  onDelete={(id) => remove("tracks", data.tracks, id, "Faixa")}
                  render={(t) => (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="font-medium">{t.title}</span>
                      <span className="text-xs text-ash">{t.album} · {t.year}</span>
                      {t.audio && <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-ice border border-ice/40 px-1.5 py-0.5">áudio</span>}
                      <span className="font-mono text-[10px] text-ash ml-auto">{t.duration} · {t.plays}</span>
                    </div>
                  )}
                />
              )}

              {tab === "albums" && (
                <Crud
                  items={data.albums}
                  addLabel="Novo álbum"
                  onAdd={() => openForm("albums")}
                  onEdit={(it) => openForm("albums", it)}
                  onDelete={(id) => remove("albums", data.albums, id, "Álbum")}
                  render={(a) => (
                    <div className="flex items-center gap-3">
                      <img src={a.cover} alt="" className="w-9 h-9 object-cover border border-line shrink-0" />
                      <span className="font-medium">{a.title}</span>
                      <span className="text-xs text-ash">{a.type} · {a.year} · {a.tracks} faixas</span>
                    </div>
                  )}
                />
              )}

              {tab === "videos" && (
                <Crud
                  items={data.videos}
                  addLabel="Novo vídeo"
                  onAdd={() => openForm("videos")}
                  onEdit={(it) => openForm("videos", it)}
                  onDelete={(id) => remove("videos", data.videos, id, "Vídeo")}
                  render={(v) => (
                    <div className="flex items-center gap-3">
                      <img src={v.cover} alt="" className="w-12 h-8 object-cover border border-line shrink-0" />
                      <span className="font-medium truncate">{v.title}</span>
                      {v.video && <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-ice border border-ice/40 px-1.5 py-0.5 shrink-0">ficheiro</span>}
                      <span className="font-mono text-[10px] text-ash ml-auto shrink-0">{v.kind} · {v.views}</span>
                    </div>
                  )}
                />
              )}

              {tab === "tour" && (
                <Crud
                  items={[...data.destinations].sort((a, b) => a.date.localeCompare(b.date))}
                  addLabel="Novo destino"
                  onAdd={() => openForm("tour")}
                  onEdit={(it) => openForm("tour", it)}
                  onDelete={(id) => remove("destinations", data.destinations, id, "Destino")}
                  render={(d) => (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="font-mono text-[11px] text-coral shrink-0">{fmtDate(d.date)}</span>
                      <span className="font-medium">{d.city}, {d.country}</span>
                      <span className="font-mono text-[9px] tracking-[0.14em] uppercase border border-line px-1.5 py-0.5 text-ash">{d.status}</span>
                    </div>
                  )}
                />
              )}

              {tab === "log" && (
                <Crud
                  items={data.log}
                  addLabel="Nova nota"
                  onAdd={() => openForm("log")}
                  onEdit={(it) => openForm("log", it)}
                  onDelete={(id) => remove("log", data.log, id, "Nota")}
                  render={(l) => (
                    <div className="flex items-center gap-3">
                      <img src={l.img} alt="" className="w-9 h-9 object-cover border border-line shrink-0" />
                      <span className="font-mono text-[11px] text-coral shrink-0">{fmtDate(l.date)}</span>
                      <span className="text-sm truncate">{l.place} — {l.text}</span>
                    </div>
                  )}
                />
              )}

              {tab === "news" && (
                <Crud
                  items={data.news}
                  addLabel="Nova notícia"
                  onAdd={() => openForm("news")}
                  onEdit={(it) => openForm("news", it)}
                  onDelete={(id) => remove("news", data.news, id, "Notícia")}
                  render={(n) => (
                    <div className="flex items-center gap-3">
                      <img src={n.img} alt="" className="w-12 h-8 object-cover border border-line shrink-0" />
                      <span className="font-medium truncate">{n.title}</span>
                      <span className="font-mono text-[10px] text-ash ml-auto shrink-0">{n.tag} · {fmtDate(n.date)}</span>
                    </div>
                  )}
                />
              )}

              {tab === "gallery" && (
                <Crud
                  items={data.gallery}
                  addLabel="Nova fotografia"
                  onAdd={() => openForm("gallery")}
                  onEdit={(it) => openForm("gallery", it)}
                  onDelete={(id) => remove("gallery", data.gallery, id, "Fotografia")}
                  render={(g) => (
                    <div className="flex items-center gap-3">
                      <img src={g.img} alt="" className="w-12 h-8 object-cover border border-line shrink-0" />
                      <span className="text-sm truncate">{g.caption}</span>
                      <span className="font-mono text-[9px] tracking-[0.14em] uppercase border border-line px-1.5 py-0.5 text-ash shrink-0">{g.cat}</span>
                    </div>
                  )}
                />
              )}

              {tab === "lives" && (
                <Crud
                  items={data.lives}
                  addLabel="Novo live"
                  onAdd={() => openForm("lives")}
                  onEdit={(it) => openForm("lives", it)}
                  onDelete={(id) => remove("lives", data.lives, id, "Live")}
                  render={(l) => (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="font-medium">{l.title}</span>
                      <span className="font-mono text-[10px] text-ash">{fmtDate(l.date)} · {l.platform}</span>
                      <span className={`font-mono text-[9px] tracking-[0.14em] uppercase px-1.5 py-0.5 border ${l.status === "agendada" ? "text-coral border-coral/50" : "text-ash border-line"}`}>{l.status}</span>
                    </div>
                  )}
                />
              )}

              {tab === "brands" && (
                <Crud
                  items={data.brands}
                  addLabel="Nova marca"
                  onAdd={() => openForm("brands")}
                  onEdit={(it) => openForm("brands", it)}
                  onDelete={(id) => remove("brands", data.brands, id, "Marca")}
                  render={(b) => (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="font-display uppercase tracking-wide">{b.name}</span>
                      <span className="font-mono text-[9px] tracking-[0.14em] uppercase border border-line px-1.5 py-0.5 text-ash">{b.tier}</span>
                      <span className="text-xs text-ash truncate">{b.tagline}</span>
                    </div>
                  )}
                />
              )}

              {tab === "settings" && <SettingsForm onSave={(s2) => { update((d) => ({ ...d, settings: s2 })); toast("Definições guardadas."); }} />}
            </main>
          </div>
          {formModal}
        </>
      )}
    </div>
  );
}
