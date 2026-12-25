// 08.11.2026 · LAUF 4 · B2 — les icônes des sous-écrans Team MA, au trait de la palette
// (.maapp :where(svg.mx-i) : stroke currentColor, fill none). Dessinées ici, aucune copiée du prototype.
const P = {
  zurueck: <path d="M15 5 8 12l7 7" />,
  gruppe: <><circle cx="9" cy="8" r="3.2" /><path d="M3.5 19c.6-3 2.8-4.6 5.5-4.6s4.9 1.6 5.5 4.6" /><circle cx="17" cy="9" r="2.4" /><path d="M16 14.6c2.2.2 3.8 1.6 4.4 4.4" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 7.6v.01" /></>,
  schloss: <><rect x="5" y="10.5" width="14" height="9.5" rx="2" /><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /></>,
  haken: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  karte: <><rect x="4" y="4" width="16" height="16" rx="3" /><path d="m8.5 12 2.5 2.5 4.5-5" /></>,
  pin: <path d="M9 4h6l-1 5 3 3H7l3-3zM12 12v8" />,
  klammer: <path d="M17 7.5 9.8 14.7a2 2 0 0 0 2.8 2.8l7-7a4 4 0 0 0-5.7-5.7l-7.3 7.3a6 6 0 0 0 8.5 8.5l5.4-5.4" />,
  senden: <path d="M4 12 20 4l-6 16-3-7z" />,
  zu: <path d="M6 6l12 12M18 6 6 18" />,
  brett: <><path d="M4 10v4h3l6 4V6L7 10z" /><path d="M16.5 9.5a3.5 3.5 0 0 1 0 5" /></>,
  ort: <path d="M12 21s-6-5.6-6-10.5a6 6 0 0 1 12 0C18 15.4 12 21 12 21zM12 12.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />,
  zurueckziehen: <path d="M9 7 5 11l4 4M5 11h9a5 5 0 0 1 0 10h-2" />,
};

export function TeamB2Icon({ id }) {
  return <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">{P[id] || null}</svg>;
}
