// ============================================================
//  PLANSPIEL · PLAN 1222 · LEBEN — LES QUATRE MODES DE LA VILLE (audit du Chef §3 bis). Contrat commun : docs/plan-1217/compte2/CONTRAT-MODI-1222.md.
//  Un seul mode à la fois. « Jetzt » est le repos : personne ne le démarre, on y revient. Sans import, sans horloge, sans DOM.
//  Le mode dit CE QUE VEUT DIRE un mouvement ; celui qui démarre un mode dessine ses mouvements avec `linie` et `zeichen` de MODI.
// ============================================================
export const MODI = Object.freeze({
  jetzt: Object.freeze({ id: "jetzt", name: "Jetzt", zeichen: "●", linie: "voll", satz: "So steht es jetzt.", legende: "Eine Bewegung ist eine neue Änderung. Sie läuft einmal." }),
  verlauf: Object.freeze({ id: "verlauf", name: "Verlauf", zeichen: "↶", linie: "hohl", satz: "Das ist schon geschehen.", legende: "Hohle Punkte wiederholen, was geschehen ist, zur Uhrzeit oben." }),
  simulation: Object.freeze({ id: "simulation", name: "Simulation", zeichen: "◇", linie: "gestrichelt", satz: "Nur eine Probe. Nichts ist gespeichert.", legende: "Gestrichelt ist die Probe. Durchgezogen ist, wie es wirklich ist." }),
  vorschau: Object.freeze({ id: "vorschau", name: "Vorschau", zeichen: "↷", linie: "gepunktet", satz: "Erwartet, noch nicht geschehen.", legende: "Gepunktet ist erwartet. Datum und Sicherheit stehen dabei." }),
});
/** stroke-dasharray de chaque `linie` (null = trait plein) ; le point de « hohl » est un cercle sans remplissage. */
export const LINIE = Object.freeze({ voll: null, hohl: null, gestrichelt: "9 7", gepunktet: "1.5 7" });

let AN = null, ZEIT = null, LAGE = null;
const HOERER = new Set();
const txt = (v) => (v == null || String(v).trim() === "" ? null : String(v).trim());
const lage = (id, d = {}) => Object.freeze({ ...MODI[id], ruhe: id === "jetzt", titel: txt(d.titel), uhr: txt(d.uhr), stand: txt(d.stand), kannBeenden: typeof d.beenden === "function", quelle: d.quelle || null });
function melden() {
  LAGE = AN ? lage(AN.id, AN.d) : ZEIT ? lage(ZEIT.id, ZEIT.d) : lage("jetzt");
  for (const f of [...HOERER]) { try { f(LAGE); } catch (e) { console.error(e); } }
}

/** Le mode affiché : { id, name, zeichen, linie, satz, legende, ruhe, titel, uhr, stand, kannBeenden }. `ruhe` = « Jetzt ». Le même objet tant que rien ne change. */
export const modusLage = () => LAGE || (LAGE = lage("jetzt"));

/** Suivre le mode ; appelé à chaque changement. → fonction pour arrêter. */
export function modusHoeren(f) { HOERER.add(f); return () => { HOERER.delete(f); }; }

/**
 * Démarrer « verlauf », « simulation » ou « vorschau ». Le mode d'avant est quitté (son `beenden` est appelé).
 * @param d { titel, uhr, stand, beenden } : titel = « Fall A » ; uhr = l'heure MONTRÉE, déjà écrite (« 21.12., 05:41 ») ; stand = l'heure des données du
 *          point de départ ; beenden = ce que l'hôte range quand on quitte (tracés, calque, cadrage).
 * → { aendern(teil), beenden(), an() } ; après la fin, aendern et beenden ne font plus rien.
 */
export function modusStarten(id, d = {}) {
  if (!MODI[id] || id === "jetzt") throw new TypeError(`modusStarten: ${id}`);
  modusBeenden();
  const ich = { id, d: { ...d } }; AN = ich; melden();
  return {
    an: () => AN === ich,
    aendern(teil) { if (AN !== ich) return; const n = { ...ich.d, ...teil }; if (Object.keys(n).every((k) => n[k] === ich.d[k])) return; ich.d = n; melden(); },
    beenden() { if (AN === ich) modusBeenden(); },
  };
}

/** Revenir à « Jetzt » (ou à la semaine choisie dans l'en-tête). */
export function modusBeenden() {
  const alt = AN; if (!alt) return false;
  AN = null;
  try { if (typeof alt.d.beenden === "function") alt.d.beenden(); } catch (e) { console.error(e); }
  if (!AN) melden();
  return true;
}

/** La semaine choisie dans l'en-tête (app.zeit) : une semaine passée = « Verlauf », à venir = « Vorschau ». Posé par leben/ seulement. */
export function modusZeit(z, zurueck = null) {
  const id = z && z.jetzt === false ? (z.art === "vergangenheit" ? "verlauf" : "vorschau") : null;
  if ((ZEIT && ZEIT.id) === id && (!id || ZEIT.d.titel === z.kw)) return;
  ZEIT = id ? { id, d: { titel: z.kw, beenden: zurueck, quelle: "woche" } } : null;
  if (!AN) melden();
}
/** Le bouton « Zurück zu Jetzt » : quitte le mode, puis la semaine. */
export function zurueckZuJetzt() {
  modusBeenden();
  if (ZEIT && typeof ZEIT.d.beenden === "function") ZEIT.d.beenden();
}
/** Bancs seulement. */
export function _modusLeer() { AN = null; ZEIT = null; LAGE = null; HOERER.clear(); }
