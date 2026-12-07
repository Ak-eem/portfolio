import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger, setLenis } from './lib/scroll';
import Header from './components/Header';
import Hero from './components/Hero';
import Brief from './components/Brief';
import Work from './components/Work';
import Lab from './components/Lab';
import Procedure from './components/Procedure';
import Security from './components/Security';
import Contact from './components/Contact';
import Security from './components/Security';
import Footer from './components/Footer';

export default function App() {
  useEffect(() => {
    // Smooth wheel scrolling on mouse/trackpad only. Touch keeps the phone's own native,
    // momentum scrolling, which is always the smoothest option on mobile.
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(pointer: fine)').matches;
    let lenis: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;

    if (!reduce && fine) {
      lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1 });
      setLenis(lenis);
      lenis.on('scroll', ScrollTrigger.update);
      tick = (time: number) => lenis!.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    // Phones: don't recalculate every trigger when the URL bar shows/hides.
    ScrollTrigger.config({ ignoreMobileResize: true });

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    document.fonts?.ready.then(refresh);

    return () => {
      window.removeEventListener('load', refresh);
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      setLenis(null);
    };
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <Hero />
        <Brief />
        <Work />
        <Lab />
        <Procedure />
        <Security />
        <Contact />
        <Security />
      </main>
      <Footer />
    </>
  );
}
