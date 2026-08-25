/* ------------------------------------------------------------------ */
/*  BRASA — modelo de dados e conteúdo de demonstração                  */
/* ------------------------------------------------------------------ */

export const IMG = {
  hero: "https://image.qwenlm.ai/generated-images/f8f02bf1-a00d-4da0-931f-5b176254a2fc/_result.png",
  bio: "https://image.qwenlm.ai/generated-images/e1f1dd18-b2fb-4e4f-ae33-891cfd8c6868/_result.png",
  sal: "https://image.qwenlm.ai/generated-images/07b578c6-9b06-45ca-ac9c-bb134164a52a/_result.png",
  neon: "https://image.qwenlm.ai/generated-images/f1b15da9-ca75-4a77-927e-2b22711935e2/_result.png",
  mare: "https://image.qwenlm.ai/generated-images/9464eda4-3f5e-4109-8012-bab63af9e172/_result.png",
  cinza: "https://image.qwenlm.ai/generated-images/a342e706-5d9d-476e-90bf-5496238d73d8/_result.png",
  stage: "https://image.qwenlm.ai/generated-images/ecfb6d41-459c-4599-8b06-4cec883fff4d/_result.png",
  backstage: "https://image.qwenlm.ai/generated-images/7c11a657-1d4d-4ed6-95fa-0b69f96f3952/_result.png",
  studio: "https://image.qwenlm.ai/generated-images/47c8be38-7a2e-4460-86c4-bf162167e605/_result.png",
  still: "https://image.qwenlm.ai/generated-images/682b85a2-505a-4446-b136-e68b9b9b596e/_result.png",
};

export const IMAGE_LIBRARY: { url: string; label: string }[] = [
  { url: IMG.hero, label: "Retrato editorial (fumo)" },
  { url: IMG.bio, label: "Retrato à janela" },
  { url: IMG.sal, label: "Capa — Sal & Brasa" },
  { url: IMG.neon, label: "Capa — Néon Triste" },
  { url: IMG.mare, label: "Capa — Maré Alta" },
  { url: IMG.cinza, label: "Capa — Cinza" },
  { url: IMG.stage, label: "Palco / concerto" },
  { url: IMG.backstage, label: "Bastidores" },
  { url: IMG.studio, label: "Estúdio" },
  { url: IMG.still, label: "Still de videoclipe" },
];

export type EventStatus = "disponivel" | "ultimos" | "esgotado" | "breve";
export type EventItem = {
  id: string;
  date: string;
  city: string;
  country: string;
  countryCode: string;
  venue: string;
  region: string;
  status: EventStatus;
  kind?: "show" | "live";
  note?: string;
};
export type Track = { id: string; title: string; album: string; year: number; duration: string; plays: string; hot?: boolean; audio?: string };
export type Album = { id: string; title: string; year: number; type: string; cover: string; tracks: number };
export type Video = { id: string; title: string; kind: string; duration: string; views: string; year: number; cover: string; video?: string };
export type Destination = {
  id: string;
  city: string;
  country: string;
  countryCode: string;
  venue: string;
  date: string;
  leg: string;
  status: "concluido" | "proximo" | "confirmado" | "negociacao";
};
export type LogEntry = { id: string; date: string; place: string; text: string; img: string };
export type NewsItem = { id: string; date: string; tag: string; title: string; excerpt: string; img: string };
export type GalleryItem = { id: string; img: string; caption: string; cat: string; wide?: boolean };
export type Brand = { id: string; name: string; tagline: string; tier: string; variant: number };
export type LiveItem = { id: string; title: string; date: string; platform: string; viewers?: string; status: "agendada" | "arquivo" };
export type Settings = {
  heroTitle: string;
  heroSub: string;
  heroImg?: string;
  ticker: string[];
  bookingEmail: string;
  pressEmail: string;
  phone: string;
  socials: { name: string; url: string; handle: string }[];
};
export type StoreData = {
  events: EventItem[];
  tracks: Track[];
  albums: Album[];
  videos: Video[];
  destinations: Destination[];
  log: LogEntry[];
  news: NewsItem[];
  gallery: GalleryItem[];
  brands: Brand[];
  lives: LiveItem[];
  settings: Settings;
};

/* ------------------------------ helpers ------------------------------ */

export const uid = () => Math.random().toString(36).slice(2, 9);

export const MONTHS_PT = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];

export function fmtDate(iso: string) {
  const d = new Date(iso.slice(0, 10) + "T12:00:00");
  return `${String(d.getDate()).padStart(2, "0")} ${MONTHS_PT[d.getMonth()]} ${d.getFullYear()}`;
}
export function dayOf(iso: string) {
  return String(new Date(iso.slice(0, 10) + "T12:00:00").getDate()).padStart(2, "0");
}
export function monYear(iso: string) {
  const d = new Date(iso.slice(0, 10) + "T12:00:00");
  return `${MONTHS_PT[d.getMonth()]} ${d.getFullYear()}`;
}
export function parseDur(d: string) {
  const [m, s] = d.split(":").map(Number);
  return (m || 0) * 60 + (s || 0);
}
export function fmtSec(total: number) {
  const m = Math.floor(total / 60);
  const s = Math.floor(total % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export const NAV_LINKS = [
  { id: "bio", label: "Bio" },
  { id: "musica", label: "Música" },
  { id: "videos", label: "Vídeos" },
  { id: "agenda", label: "Agenda" },
  { id: "tour", label: "Tour" },
  { id: "live", label: "Live" },
  { id: "news", label: "News" },
  { id: "galeria", label: "Galeria" },
  { id: "marcas", label: "Marcas" },
  { id: "booking", label: "Booking" },
];

export const BIO = {
  paragraphs: [
    "Marta Vasconcelos nasceu em Almada em 1997, com o Tejo à frente e uma aparelhagem a estalar na sala dos pais. Cresceu entre o fado da avó, as cassetes de soul do tio e as noites electrónicas da Margem Sul — e foi dessa fricção que nasceu BRASA: canções que ardem devagar, com sal na pele e néon nos olhos.",
    "Depois de anos a escrever para outros nomes da cena lisboeta, estreou-se em 2020 com o EP «Cinza», gravado num quarto com um microfone emprestado. O boca-a-boca fez o resto: «Maré Alta» (2022) trouxe as primeiras salas esgotadas, e «Néon Triste» (2024) valeu-lhe uma nomeação para Artista Revelação e uma tour por sete países.",
    "Em 2026 regressa com «Sal & Brasa», o disco mais ambicioso da sua carreira — doze canções gravadas entre Lisboa e uma casa à beira-Atlântico, misturadas ao vivo em fita, e levadas agora para a estrada na maior tour da sua vida: a Brasa Mundial Tour 26/27.",
  ],
  timeline: [
    { year: "2020", title: "EP «Cinza»", text: "Estreia independente. O single «Cinza» ultrapassa 1M de streams em três meses." },
    { year: "2022", title: "Álbum «Maré Alta»", text: "Primeiro disco de estúdio. Esgota o Capitólio e entra no top 5 nacional." },
    { year: "2024", title: "Álbum «Néon Triste»", text: "Nomeação para Artista Revelação. Tour europeia por 7 países e 3 continentes." },
    { year: "2025", title: "Coliseu de Lisboa", text: "Primeiro Coliseu em nome próprio — esgotado em 72 horas. Registo ao vivo editado." },
    { year: "2026", title: "«Sal & Brasa» + Tour Mundial", text: "Novo álbum n.º 1 e a maior tour de sempre: Portugal, Brasil, África e Europa." },
  ],
  stats: [
    { value: 48, suffix: "M", label: "Streams acumulados" },
    { value: 120, suffix: "+", label: "Concertos realizados" },
    { value: 7, suffix: "", label: "Países na tour 26/27" },
    { value: 4, suffix: "", label: "Discos editados" },
  ],
};

export const TOUR_STATS = [
  { value: 7, suffix: "", label: "Países confirmados" },
  { value: 14, suffix: "", label: "Cidades" },
  { value: 16, suffix: "", label: "Datas anunciadas" },
  { value: 118400, suffix: " km", label: "De viagem prevista" },
];

export const TOUR_LEGS = ["I · Portugal", "II · América do Sul", "III · África", "IV · Europa"];

export const TICKET_TIERS = [
  { name: "Plateia em pé", price: "35 €", desc: "Acesso geral à plateia" },
  { name: "Balcão sentado", price: "45 €", desc: "Lugar marcado, vista frontal" },
  { name: "Meet & Greet", price: "120 €", desc: "Encontro + foto + bilhete plateia" },
];

/* ------------------------------ seed ------------------------------ */

export function seed(): StoreData {
  return {
    settings: {
      heroTitle: "Sal & Brasa",
      heroSub:
        "O novo álbum já cá está. Sal na pele, fogo na voz — doze canções gravadas entre Lisboa e o Atlântico.",
      ticker: [
        "Novo álbum «Sal & Brasa» — já disponível",
        "Brasa Mundial Tour 26/27",
        "Coliseu de Lisboa esgotado — 2.ª data aberta",
        "Videoclipe «Fogo Lento» no ar",
        "Live no estúdio — 18 JUL, gratuito",
      ],
      bookingEmail: "booking@brasa.pt",
      pressEmail: "press@brasa.pt",
      phone: "+351 21 555 0140",
      socials: [
        { name: "YouTube", url: "https://youtube.com/@brasaoficial", handle: "@brasaoficial" },
        { name: "Spotify", url: "https://open.spotify.com/artist/brasa", handle: "BRASA" },
        { name: "Instagram", url: "https://instagram.com/brasa.oficial", handle: "@brasa.oficial" },
        { name: "Facebook", url: "https://facebook.com/brasaoficial", handle: "/brasaoficial" },
        { name: "TikTok", url: "https://tiktok.com/@brasa.oficial", handle: "@brasa.oficial" },
      ],
    },
    albums: [
      { id: "a1", title: "Sal & Brasa", year: 2026, type: "Álbum", cover: IMG.sal, tracks: 12 },
      { id: "a2", title: "Néon Triste", year: 2024, type: "Álbum", cover: IMG.neon, tracks: 10 },
      { id: "a3", title: "Maré Alta", year: 2022, type: "Álbum", cover: IMG.mare, tracks: 9 },
      { id: "a4", title: "Cinza", year: 2020, type: "EP", cover: IMG.cinza, tracks: 5 },
    ],
    tracks: [
      { id: "t1", title: "Fogo Lento", album: "Sal & Brasa", year: 2026, duration: "3:42", plays: "12.4M", hot: true },
      { id: "t2", title: "Sal na Pele", album: "Sal & Brasa", year: 2026, duration: "3:18", plays: "8.1M" },
      { id: "t3", title: "Cidade Acesa", album: "Sal & Brasa", year: 2026, duration: "4:05", plays: "6.7M" },
      { id: "t4", title: "Véspera", album: "Sal & Brasa", year: 2026, duration: "3:50", plays: "4.2M" },
      { id: "t5", title: "Brasa", album: "Sal & Brasa", year: 2026, duration: "2:58", plays: "5.5M" },
      { id: "t6", title: "Néon Triste", album: "Néon Triste", year: 2024, duration: "3:26", plays: "18.9M", hot: true },
      { id: "t7", title: "Madrugada Azul", album: "Néon Triste", year: 2024, duration: "4:12", plays: "9.3M" },
      { id: "t8", title: "Fantasma", album: "Néon Triste", year: 2024, duration: "3:05", plays: "7.8M" },
      { id: "t9", title: "Maré Alta", album: "Maré Alta", year: 2022, duration: "3:44", plays: "21.6M", hot: true },
      { id: "t10", title: "Espuma", album: "Maré Alta", year: 2022, duration: "3:10", plays: "6.1M" },
      { id: "t11", title: "Cinza", album: "Cinza", year: 2020, duration: "3:37", plays: "11.2M" },
      { id: "t12", title: "Âmbar", album: "Cinza", year: 2020, duration: "3:21", plays: "3.9M" },
    ],
    videos: [
      { id: "v1", title: "Fogo Lento — Videoclipe Oficial", kind: "Videoclipe", duration: "4:02", views: "6.2M", year: 2026, cover: IMG.still },
      { id: "v2", title: "Maré Alta — Ao vivo no Coliseu", kind: "Live Session", duration: "5:18", views: "2.8M", year: 2025, cover: IMG.stage },
      { id: "v3", title: "Néon Triste — Videoclipe", kind: "Videoclipe", duration: "3:40", views: "9.4M", year: 2024, cover: IMG.hero },
      { id: "v4", title: "Cidade Acesa — Visualizer", kind: "Visualizer", duration: "3:12", views: "1.1M", year: 2026, cover: IMG.studio },
      { id: "v5", title: "Acústico no Estúdio Valentina", kind: "Sessão", duration: "22:47", views: "890K", year: 2025, cover: IMG.backstage },
    ],
    events: [
      { id: "e1", date: "2026-06-12", city: "Lisboa", country: "Portugal", countryCode: "PT", venue: "Coliseu dos Recreios", region: "Portugal", status: "esgotado", note: "Esgotado em 48h" },
      { id: "e2", date: "2026-06-13", city: "Lisboa", country: "Portugal", countryCode: "PT", venue: "Coliseu dos Recreios", region: "Portugal", status: "ultimos", note: "2.ª data — últimos bilhetes" },
      { id: "e3", date: "2026-06-20", city: "Porto", country: "Portugal", countryCode: "PT", venue: "Super Bock Arena", region: "Portugal", status: "disponivel" },
      { id: "e4", date: "2026-06-27", city: "Braga", country: "Portugal", countryCode: "PT", venue: "Theatro Circo", region: "Portugal", status: "disponivel" },
      { id: "e5", date: "2026-07-04", city: "Algés", country: "Portugal", countryCode: "PT", venue: "NOS Alive — Palco Principal", region: "Portugal", status: "ultimos" },
      { id: "e6", date: "2026-07-18", city: "Global", country: "Online", countryCode: "ON", venue: "Live stream — Estúdio Valentina", region: "Global", status: "breve", kind: "live", note: "Gratuito · YouTube" },
      { id: "e7", date: "2026-08-08", city: "São Paulo", country: "Brasil", countryCode: "BR", venue: "Espaço Unimed", region: "América do Sul", status: "disponivel" },
      { id: "e8", date: "2026-08-15", city: "Rio de Janeiro", country: "Brasil", countryCode: "BR", venue: "Qualistage", region: "América do Sul", status: "disponivel" },
      { id: "e9", date: "2026-09-05", city: "Luanda", country: "Angola", countryCode: "AO", venue: "Pavilhão da Cidadela", region: "África", status: "breve", note: "Venda abre em breve" },
      { id: "e10", date: "2026-09-12", city: "Maputo", country: "Moçambique", countryCode: "MZ", venue: "Centro Cultural Universitário", region: "África", status: "breve" },
      { id: "e11", date: "2026-10-10", city: "Paris", country: "França", countryCode: "FR", venue: "Le Trianon", region: "Europa", status: "disponivel" },
      { id: "e12", date: "2026-10-17", city: "Londres", country: "Reino Unido", countryCode: "UK", venue: "O2 Shepherd's Bush Empire", region: "Europa", status: "disponivel" },
      { id: "e13", date: "2026-10-31", city: "Madrid", country: "Espanha", countryCode: "ES", venue: "Sala La Riviera", region: "Europa", status: "disponivel" },
      { id: "e14", date: "2026-11-14", city: "Barcelona", country: "Espanha", countryCode: "ES", venue: "Razzmatazz", region: "Europa", status: "disponivel" },
      { id: "e15", date: "2026-11-28", city: "Coimbra", country: "Portugal", countryCode: "PT", venue: "Convento São Francisco", region: "Portugal", status: "disponivel" },
      { id: "e16", date: "2026-12-12", city: "Faro", country: "Portugal", countryCode: "PT", venue: "Teatro das Figuras", region: "Portugal", status: "disponivel" },
    ],
    destinations: [
      { id: "d1", city: "Braga", country: "Portugal", countryCode: "PT", venue: "Theatro Circo", date: "2026-05-09", leg: "I · Portugal", status: "concluido" },
      { id: "d2", city: "Guimarães", country: "Portugal", countryCode: "PT", venue: "CCVF", date: "2026-05-16", leg: "I · Portugal", status: "concluido" },
      { id: "d3", city: "Évora", country: "Portugal", countryCode: "PT", venue: "Arena d'Évora", date: "2026-05-23", leg: "I · Portugal", status: "concluido" },
      { id: "d4", city: "Lisboa", country: "Portugal", countryCode: "PT", venue: "Coliseu dos Recreios", date: "2026-06-12", leg: "I · Portugal", status: "proximo" },
      { id: "d5", city: "Porto", country: "Portugal", countryCode: "PT", venue: "Super Bock Arena", date: "2026-06-20", leg: "I · Portugal", status: "confirmado" },
      { id: "d6", city: "São Paulo", country: "Brasil", countryCode: "BR", venue: "Espaço Unimed", date: "2026-08-08", leg: "II · América do Sul", status: "confirmado" },
      { id: "d7", city: "Rio de Janeiro", country: "Brasil", countryCode: "BR", venue: "Qualistage", date: "2026-08-15", leg: "II · América do Sul", status: "confirmado" },
      { id: "d8", city: "Luanda", country: "Angola", countryCode: "AO", venue: "Pavilhão da Cidadela", date: "2026-09-05", leg: "III · África", status: "negociacao" },
      { id: "d9", city: "Maputo", country: "Moçambique", countryCode: "MZ", venue: "Centro Cultural", date: "2026-09-12", leg: "III · África", status: "negociacao" },
      { id: "d10", city: "Paris", country: "França", countryCode: "FR", venue: "Le Trianon", date: "2026-10-10", leg: "IV · Europa", status: "confirmado" },
      { id: "d11", city: "Londres", country: "Reino Unido", countryCode: "UK", venue: "O2 Shepherd's Bush", date: "2026-10-17", leg: "IV · Europa", status: "confirmado" },
      { id: "d12", city: "Madrid", country: "Espanha", countryCode: "ES", venue: "La Riviera", date: "2026-10-31", leg: "IV · Europa", status: "confirmado" },
      { id: "d13", city: "Barcelona", country: "Espanha", countryCode: "ES", venue: "Razzmatazz", date: "2026-11-14", leg: "IV · Europa", status: "confirmado" },
    ],
    log: [
      { id: "l1", date: "2026-06-02", place: "Lisboa, PT", text: "Ensaio geral no Coliseu. A sala ainda cheira a tinta e já cheira a vitória. O novo arranjo de «Véspera» fez a equipa parar.", img: IMG.stage },
      { id: "l2", date: "2026-05-28", place: "Almada, PT", text: "Última noite no quarto-estúdio onde tudo começou. Levei a cassete da avó para a master — ela entra no disco, literalmente.", img: IMG.studio },
      { id: "l3", date: "2026-05-23", place: "Évora, PT", text: "Terceira data, terceira sala cheia. Alguém na primeira fila sabia a letra de «Âmbar» melhor do que eu. Fiquei a dever-lhe um café.", img: IMG.backstage },
      { id: "l4", date: "2026-05-09", place: "Braga, PT", text: "Abertura da tour. Sala cheia, coração cheio. A banda ofereceu-me um isqueiro gravado: «para o que der e vier».", img: IMG.hero },
    ],
    news: [
      { id: "n1", date: "2026-06-01", tag: "Lançamento", title: "«Sal & Brasa» entra directo para o n.º 1 do top nacional", excerpt: "O quarto disco de BRASA estreou no primeiro lugar da tabela de álbuns, com o single «Fogo Lento» a somar mais de 2 milhões de streams na primeira semana. «Fiz este disco com sal do Atlântico e fogo de casa. Ver chegar assim às pessoas é indescritível», reagiu a artista.", img: IMG.sal },
      { id: "n2", date: "2026-05-22", tag: "Tour", title: "Coliseu de Lisboa esgota em 48 horas — segunda data anunciada", excerpt: "Os bilhetes para o concerto de 12 de Junho voaram em dois dias, obrigando a promotora a abrir uma data extra a 13 de Junho. A Brasa Mundial Tour 26/27 passa ainda por Porto, Brasil, Angola, Moçambique e sete cidades europeias.", img: IMG.stage },
      { id: "n3", date: "2026-05-10", tag: "Prémios", title: "BRASA nomeada em três categorias nos Play — Prémios da Música", excerpt: "Melhor Artista Feminina, Melhor Álbum («Néon Triste») e Melhor Canção («Maré Alta») são as nomeações deste ano. A cerimónia realiza-se no Outono, em Lisboa.", img: IMG.hero },
      { id: "n4", date: "2026-04-28", tag: "Media", title: "«Gravei com o mar à porta»: a entrevista sobre o novo disco", excerpt: "Numa conversa de uma hora, BRASA abriu as portas do processo criativo de «Sal & Brasa» — das gravações em fita às participações surpresa que só serão reveladas na tour.", img: IMG.bio },
      { id: "n5", date: "2026-04-15", tag: "Parcerias", title: "BRASA é a nova embaixadora da VULCANO Áudio", excerpt: "A marca portuguesa de áudio anunciou a artista como rosto da nova linha de auscultadores de estúdio, com uma edição limitada «Brasa» a chegar às lojas no Verão.", img: IMG.still },
      { id: "n6", date: "2026-04-02", tag: "Lançamento", title: "«Fogo Lento» é o novo single — videoclipe filmado em Alfama", excerpt: "O primeiro avanço de «Sal & Brasa» chegou com um videoclipe nocturno realizado nas vielas de Alfama, entre néon, chuva e uma dança que já está a ser replicada no TikTok.", img: IMG.still },
    ],
    gallery: [
      { id: "g1", img: IMG.stage, caption: "Ensaio geral — Coliseu dos Recreios", cat: "Palco", wide: true },
      { id: "g2", img: IMG.backstage, caption: "Corredor dos camarins, Braga", cat: "Bastidores" },
      { id: "g3", img: IMG.studio, caption: "Mistura de «Sal & Brasa» em fita", cat: "Estúdio" },
      { id: "g4", img: IMG.still, caption: "Rodagem do videoclipe «Fogo Lento», Alfama", cat: "Viagem" },
      { id: "g5", img: IMG.hero, caption: "Retrato para a imprensa — Lisboa", cat: "Palco" },
      { id: "g6", img: IMG.bio, caption: "Manhã de chuva na Margem Sul", cat: "Bastidores" },
      { id: "g7", img: IMG.sal, caption: "Sessão fotográfica da capa «Sal & Brasa»", cat: "Estúdio" },
      { id: "g8", img: IMG.mare, caption: "Atlântico — a casa onde o disco nasceu", cat: "Viagem" },
      { id: "g9", img: IMG.neon, caption: "Elétrico 28, noite de estreia da tour", cat: "Viagem" },
    ],
    brands: [
      { id: "b1", name: "VULCANO", tagline: "O som oficial da tour — auscultadores de estúdio feitos em Portugal.", tier: "Parceiro Oficial", variant: 0 },
      { id: "b2", name: "KRIOLA Air", tagline: "Transportadora oficial da Brasa Mundial Tour 26/27.", tier: "Parceiro Oficial", variant: 2 },
      { id: "b3", name: "TEJO Watches", tagline: "O tempo, em tournée. Edição limitada gravada a laser.", tier: "Apoio", variant: 1 },
      { id: "b4", name: "NORTE Brewing", tagline: "A cerveja artesanal dos bastidores.", tier: "Apoio", variant: 3 },
      { id: "b5", name: "AURORA Beauty", tagline: "O look oficial de palco e videoclipe.", tier: "Apoio", variant: 4 },
      { id: "b6", name: "CAFÉ LUSO", tagline: "Combustível oficial de estúdio desde 2020.", tier: "Apoio", variant: 5 },
      { id: "b7", name: "BRISA FM", tagline: "Rádio oficial — a tocar BRASA em 40 frequências.", tier: "Media Partner", variant: 6 },
    ],
    lives: [
      { id: "lv1", title: "Estúdio Valentina — Sessão ao vivo", date: "2026-07-18T21:00:00", platform: "YouTube + Instagram", status: "agendada" },
      { id: "lv2", title: "Listening Party «Sal & Brasa»", date: "2026-05-22T21:30:00", platform: "YouTube", viewers: "505K", status: "arquivo" },
      { id: "lv3", title: "Q&A + Unplugged", date: "2026-03-14T21:00:00", platform: "Instagram", viewers: "210K", status: "arquivo" },
      { id: "lv4", title: "Acústico de Natal", date: "2025-12-20T21:30:00", platform: "YouTube", viewers: "340K", status: "arquivo" },
    ],
  };
}
