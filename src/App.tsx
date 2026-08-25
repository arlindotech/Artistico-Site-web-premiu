import { useState } from "react";
import { PlayerProvider, StoreProvider } from "./store";
import { ToastProvider } from "./components/ui";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import { Bio, Discography } from "./components/Identity";
import { NowPlayingBar, Tracks, Videos } from "./components/Media";
import { Agenda, Tour } from "./components/LiveTour";
import { Brands, Gallery, Live, News } from "./components/Community";
import { Booking, Footer } from "./components/Booking";
import Admin from "./components/Admin";

function Site({ onAdmin }: { onAdmin: () => void }) {
  return (
    <div className="relative min-h-screen bg-ink text-bone">
      <div className="grain" aria-hidden />
      <Nav onAdmin={onAdmin} />
      <main>
        <Hero />
        <Bio />
        <Discography />
        <Tracks />
        <Videos />
        <Agenda />
        <Tour />
        <Live />
        <News />
        <Gallery />
        <Brands />
        <Booking />
      </main>
      <Footer onAdmin={onAdmin} />
      <NowPlayingBar />
    </div>
  );
}

function Inner() {
  const [admin, setAdmin] = useState(false);
  return (
    <>
      <Site onAdmin={() => setAdmin(true)} />
      {admin && <Admin onClose={() => setAdmin(false)} />}
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <PlayerProvider>
        <ToastProvider>
          <Inner />
        </ToastProvider>
      </PlayerProvider>
    </StoreProvider>
  );
}
