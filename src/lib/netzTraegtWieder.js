// ============================================================
//  MA-TELEFON 23.12.2026 (vu par MA-RECETTE) — LE RÉSEAU REVIENT SANS QUE LE TÉLÉPHONE LE DISE.
//  Dans un tunnel, le téléphone se croit souvent en ligne : tout appel tombe, puis tout passe de nouveau, et l'événement
//  `online` ne vient jamais. La file principale (storage.js) et celle des photos (files.js) réessaient seules ; les autres listes
//  attendaient `online` ou la réouverture de l'app : la Krankmeldung était au bureau, sa cloche non.
//  Ici : tant qu'une de ces listes garde quelque chose, une petite demande toutes les TAKT_MS (la même que netzWiederLesen.js).
//  Elle passe après une panne, ou pour un contenu pas encore annoncé : UN `online` pour toute l'app, le signal que chaque liste
//  écoute déjà. Une ligne que le serveur refuse ne fait donc pas tourner l'app en rond. Rien n'attend : aucune demande.
//  24.12 (J3 de MA-RECETTE) : la réponse d'une écriture se perd, mais les lectures passent. La petite demande réussissait, le signal
//  partait, l'envoi tombait encore, et ce contenu « déjà annoncé » n'était plus jamais essayé. Il l'est de nouveau après 1, 2, 4, 8,
//  puis toutes les 15 minutes : chaque liste peut être envoyée deux fois sans rien changer (le serveur garde le premier geste).
// ============================================================
export const TAKT_MS = 15000, FRIST_MS = 6000, WIEDER_MS = 60000, WIEDER_MAX_MS = 900000;
/** Ce qui attend sur l'appareil sans file qui réessaie seule. */
export const ORTE = Object.freeze([":warten:", "josan.glocke.warteschlange", "josan.glocke.gesten", "josan:ma:status_wartet", "material:rueckgaben:ausstand", "bautagebuch:ausstehend"]);

/** L'empreinte de ce qui attend ; "" = rien. */
export function wasWartet(lager) {
  try {
    return Array.from({ length: lager.length }, (_, i) => String(lager.key(i))).filter((k) => ORTE.some((o) => (o.startsWith(":") ? k.startsWith("josan:") && k.includes(o) : k === o || k.startsWith(o + ":"))))
      .map((k) => [k, lager.getItem(k)]).filter(([, v]) => v && v !== "[]" && v !== "{}").map(([k, v]) => k + "=" + v).sort().join("\n");
  } catch { return ""; }
}

/** Rend { tour, ab }. `tour` : un passage (pour les bancs). */
export function netzTraegtWieder({ fenster = window, lager = localStorage, takt = TAKT_MS, frist = FRIST_MS, probe = () => fenster.storage.aenderungenSeit(new Date().toISOString()), jetzt = Date.now } = {}) {
  let tot = false, gemeldet = "", laeuft = false, pause = 0, wieder = 0;
  const passt = () => { let uhr; return Promise.race([Promise.resolve().then(probe).then(() => true, () => false), new Promise((ok) => { uhr = setTimeout(() => ok(false), frist); })]).finally(() => clearTimeout(uhr)); };
  const tour = async () => {
    if (laeuft || (fenster.navigator && fenster.navigator.onLine === false) || (fenster.document && fenster.document.visibilityState === "hidden") || !fenster.storage || typeof fenster.storage.aenderungenSeit !== "function") return;
    const da = wasWartet(lager); if (!da) { tot = false; gemeldet = ""; return; }
    if (!tot && da === gemeldet && jetzt() < wieder) return;   // déjà annoncé : on n'insiste pas, on réessaie de plus en plus rarement
    laeuft = true;
    try { if (!(await passt())) { tot = true; return; } tot = false; pause = da === gemeldet ? Math.min(pause * 2, WIEDER_MAX_MS) : WIEDER_MS; wieder = jetzt() + pause; gemeldet = da; fenster.dispatchEvent(new Event("online")); } finally { laeuft = false; }
  };
  const uhr = setInterval(tour, takt);
  return { tour, ab: () => clearInterval(uhr) };
}
