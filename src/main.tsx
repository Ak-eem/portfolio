import { StrictMode, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import 'lenis/dist/lenis.css';
import './switch.css';
import DesignSwitch, { pickDesign } from './DesignSwitch';

/* Two designs: Light (the minimal one, Minimal.tsx + minimal.css) and Dark (the drawing set, App.tsx + styles.css).
   Only the chosen design's stylesheet is loaded, so the two never clash. */
const design = pickDesign();

async function start() {
  let Page: ComponentType;
  if (design === 'dark') {
    await import('./styles.css');
    Page = (await import('./App')).default;
  } else {
    await import('./minimal.css');
    Page = (await import('./Minimal')).default;
  }
  document.documentElement.dataset.design = design;
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Page />
      <DesignSwitch current={design} />
    </StrictMode>,
  );
}
start();
