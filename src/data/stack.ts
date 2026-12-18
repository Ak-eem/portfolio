import {
  siTypescript, siJavascript, siReact, siNextdotjs, siNodedotjs, siTailwindcss, siVite, siHtml5, siCss,
  siSupabase, siPostgresql, siFirebase, siVercel, siGithubpages, siGit, siGithub,
  siPython, siFlask, siSocketdotio, siGooglegemini, siWhatsapp, siScikitlearn, siPandas, siNumpy,
  siJupyter, siGooglecolab, siKalilinux,
} from 'simple-icons';

/**
 * Technologies used across the projects in this portfolio (Mira, Vanta, Sentinel, MB Luxé, the Lab
 * pieces and the portfolio itself), plus Kali Linux for security testing. Icons are Simple Icons (CC0); tools without one get a monogram.
 */
export interface Tech { name: string; path?: string }

const t = (name: string, icon?: { path: string }): Tech => ({ name, path: icon?.path });

export const toolchain: Tech[][] = [
  [
    t('TypeScript', siTypescript), t('React', siReact), t('Next.js', siNextdotjs), t('Node.js', siNodedotjs),
    t('Tailwind CSS', siTailwindcss), t('Supabase', siSupabase), t('PostgreSQL', siPostgresql), t('Firebase', siFirebase),
    t('Vite', siVite), t('GSAP'), t('JavaScript', siJavascript), t('HTML', siHtml5), t('CSS', siCss),
    t('Vercel', siVercel), t('GitHub Pages', siGithubpages), t('Git', siGit), t('GitHub', siGithub),
  ],
  [
    t('Python', siPython), t('Flask', siFlask), t('Socket.IO', siSocketdotio), t('Playwright'),
    t('Groq'), t('Gemini', siGooglegemini), t('OpenRouter'), t('WhatsApp Cloud API', siWhatsapp), t('Paystack'),
    t('scikit-learn', siScikitlearn), t('pandas', siPandas), t('NumPy', siNumpy), t('Jupyter', siJupyter),
    t('Google Colab', siGooglecolab), t('MetaTrader 5'), t('Kali Linux', siKalilinux),
  ],
];
