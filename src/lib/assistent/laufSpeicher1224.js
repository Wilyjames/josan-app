// S2 24.12 — CE QU'UN ORDRE EXÉCUTÉ A FAIT, gardé pour l'onglet « Aufträge » de Wily : le livre (auftraege.js) garde le titre et l'état, pas les étapes à
// défaire ; après un rechargement, « Rückgängig » n'était plus possible. Les étapes restent dans CETTE fenêtre (sessionStorage), sous le nom de la
// personne : elles survivent au rechargement, partent avec la fenêtre, et ne vont ni sur le serveur ni sur un autre appareil.
export const LAEUFE_KEY = "josan:assistent:laeufe", LAEUFE_MAX = 30;
const txt = (v) => (v == null ? "" : String(v)).trim();
let nur = [];   // sans sessionStorage : la mémoire de la page
const lager = () => { try { return typeof window !== "undefined" ? window.sessionStorage : null; } catch { return null; } };
const lesen = () => { const l = lager(); if (!l) return nur; try { const v = JSON.parse(l.getItem(LAEUFE_KEY) || "[]"); return Array.isArray(v) ? v : []; } catch { return nur; } };
const schreiben = (v) => { nur = v; const l = lager(); if (!l) return; try { l.setItem(LAEUFE_KEY, JSON.stringify(v)); } catch { /* plein : la mémoire de la page garde */ } };

/** `{ id, person, rueckgaengig }` après un ordre qui a écrit quelque chose. */
export function laufGemerkt({ id, person, rueckgaengig }) {
  if (!txt(id) || !txt(person) || !Array.isArray(rueckgaengig) || !rueckgaengig.length) return;
  try { schreiben([{ id: txt(id), person: txt(person), rueckgaengig: JSON.parse(JSON.stringify(rueckgaengig)) }, ...lesen().filter((x) => x && x.id !== txt(id))].slice(0, LAEUFE_MAX)); } catch { /* une réponse qui ne se range pas : l'ordre est fait, seul son retour dans l'onglet manque */ }
}
export const laufFinden = (id, person) => lesen().find((x) => x && x.id === txt(id) && (person == null || x.person === txt(person))) || null;
/** Après un retour : les étapes défaites partent ; quand il ne reste rien, l'ordre est « zurückgenommen ». */
export function laufZurueck(id, rest) {
  schreiben(lesen().map((x) => (x && x.id === txt(id) ? { ...x, rueckgaengig: rest, ...(rest.length ? {} : { zurueck: true }) } : x)));
}
export const laeufeVergessen = () => schreiben([]);
