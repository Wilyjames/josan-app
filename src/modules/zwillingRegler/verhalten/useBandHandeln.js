// ============================================================
//  Z1 · Fähigkeit 9 « Handeln » (13.12.2026) — le raccord de ./bandHandeln.js à la bande (etape5/ZwillingModulBand.jsx).
//  Clé zwilling:band_handeln_1213. AUS : rien n'est lu, rien n'est appelé, `null` — la bande d'hier à l'octet.
//  ON : le portail est d'abord jugé SANS réseau (pas d'écriture du module enregistrée pour ce fait → rien, aucun appel) ;
//  la seule main (eineHandLesen) n'est lue que pour un fait qui a une écriture et un inverse ; puis l'action part une fois,
//  au Verlauf, avec « Rückgängig ». Übung / démo / harnais : jamais.
// ============================================================
import { useEffect, useState, useSyncExternalStore } from "react"; import { useAutomatikDarf } from "../../../lib/automatikTor.js";
import { bandKontextAbonnieren, bandKontextStand } from "./bandKontext.js";
import { schalterAn } from "../../../data/backendFlag.js";
import { DEMO, istGlobalDemo } from "../../../lib/storage.js";
import { harnischOhneNetz, demoWeltOhneNetz } from "../../../lib/demoWeltNetz.js";
import { eineHandLesen } from "../../../lib/ketten/eineHand.js";
import { logEreignis, verlaufListeGezielt } from "../../../lib/verlauf.js";
import { verlaufAkteur } from "../../../lib/akteurKarte.js";
import { BAND_HANDELN_SCHALTER, BAND_HANDELN_VERLAUF, BAND_HANDLUNGEN, bandHandelnPruefen, bandHandelnAusfuehren } from "./bandHandeln.js";

export function bandHandelnAn() {
  try { return schalterAn(BAND_HANDELN_SCHALTER) === true; } catch { return false; }
}

/** Übung, démo de la maison, monde de démo ou harnais : vrai (rien ne part). Dans le doute : vrai. */
export function bandHandelnUebung() {
  try { return !!DEMO || istGlobalDemo() || harnischOhneNetz() || demoWeltOhneNetz(); } catch { return true; }
}

/** Le Verlauf dit-il que cette action est déjà partie ? Lecture incomplète : exception (« nicht geprüft »). */
async function verlaufHat(schluessel) {
  const l = await verlaufListeGezielt({ aktionen: [BAND_HANDELN_VERLAUF.gehandelt] });
  if (l && l.unvollstaendig) throw new Error("Verlauf unvollständig");
  return (Array.isArray(l) ? l : []).some((e) => e && e.details && e.details.schluessel === schluessel);
}

/**
 * Le geste entier, hors React (le banc le joue). → null | { text, rueckgaengig, pruefung }
 * Pas d'écriture du module pour ce fait, domaine interdit, Übung, clé éteinte : null SANS aucun appel (ni seule main, ni Verlauf).
 */
export async function bandHandelnLauf({ an = bandHandelnAn(), bandAn = false, uebung = bandHandelnUebung(), view = "", schutz = null,
  fakt = null, profil = "", handlungen = BAND_HANDLUNGEN, lesen = eineHandLesen, verlauf = logEreignis, hat = verlaufHat, person = () => (verlaufAkteur() || {}).name || "", ctx = {} } = {}) {
  if (!an || !bandAn || !fakt) return null;
  const basis = { an, bandAn, uebung, view, schutz, fakt, handlungen };
  const vorab = bandHandelnPruefen({ ...basis, hand: { an: true, kette: {} } });
  if (!vorab.darf && vorab.grund !== "ohne_zeile" && vorab.grund !== "stufe") return null;   // aucun appel
  let hand;
  try { hand = await lesen(); } catch { hand = null; }
  const p = bandHandelnPruefen({ ...basis, hand });
  if (!p.darf) return null;
  const r = await bandHandelnAusfuehren(p, { view, fakt, verlauf, verlaufHat: hat, person, rolle: profil, ctx });
  return r.lief ? { text: (p.handlung && p.handlung.text) || fakt.text || "", grenze: (p.handlung && p.handlung.grenze) || "", rueckgaengig: r.rueckgaengig, pruefung: p, schluessel: r.schluessel } : null;
}

/** → null | { text, rueckgaengig } (seulement quand une action est partie seule sur cet écran). AUS : null, aucun effet. */
export function useBandHandeln({ bandAn = false, view = "", schutz = null, fakt = null, profil = "" } = {}) {
  const automatik = useAutomatikDarf(); const an = bandHandelnAn() && automatik;
  const [erg, setErg] = useState(null);
  const id = fakt && fakt.id;
  const kontext = useSyncExternalStore(bandKontextAbonnieren, bandKontextStand, bandKontextStand);   // l'écran du module inscrit ses entrées : on rejuge
  useEffect(() => {
    if (!an || !bandAn || !fakt) return undefined;
    let lebt = true;
    bandHandelnLauf({ an, bandAn, view, schutz, fakt, profil }).then((r) => { if (lebt && r) setErg(r); }).catch(() => {});
    return () => { lebt = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [an, bandAn, view, schutz, id, profil, kontext]);
  return an ? erg : null;
}
