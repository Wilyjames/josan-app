// ============================================================
//  PROJEKTIERUNG · UNE NOUVELLE ÉDITION DU SICHERUNGSPLAN RECONTRÔLE LA PLANIFICATION (calcul pur)
//
//  Concept d'optimisation, Baustein 6 (« Go » du propriétaire, 17.11.2026) :
//  quand le même Sicherungsplan est lu une seconde fois (nouvelle édition du
//  PDF), les Schichten déjà planifiées ont été posées d'après l'ancienne. Le
//  module les recontrôle aussitôt contre la nouvelle et dit lesquelles ne lui
//  correspondent plus — avant que quelqu'un ne le découvre dans la voie.
//
//  Rien n'est jugé ici : les deux verdicts viennent de `planKontrolle()` (le
//  même contrôle que partout dans le module), une fois sur l'ancienne lecture,
//  une fois sur la nouvelle. Ce fichier ne fait que la différence, Schicht par
//  Schicht : les écarts APPARUS avec la nouvelle édition, ceux qui restent,
//  ceux qu'elle lève. Les Schichten passées ou annulées ne sont pas comptées.
//  Ce que la nouvelle édition change dans le plan lu : `lesungVergleich()`.
//
//  Banc : __tests__/neueFassung.test.js
// ============================================================
import { STUFE, planKontrolle } from "./planKontrolle.js";
import { kontrolleSatz } from "./hinweisTextKontrolle.js";
import { lesungVergleich } from "./dossierVergleich.js";
import { ZUSTAND } from "./dossier.js";

export const FASSUNG_STAND = Object.freeze({ NEU_ABWEICHEND: "neu_abweichend", WEITER_ABWEICHEND: "weiter_abweichend", ENTSPRICHT: "entspricht", OFFEN: "offen" });
const RANG = [FASSUNG_STAND.NEU_ABWEICHEND, FASSUNG_STAND.WEITER_ABWEICHEND, FASSUNG_STAND.OFFEN, FASSUNG_STAND.ENTSPRICHT];

/**
 * Les écarts d'une Schicht, en phrases (une par ligne du contrôle, sans doublon). Le thème « zustand »
 * n'en fait pas partie : une lecture neuve est toujours un Entwurf, cela se dit UNE fois (`ungeprueft`),
 * pas sur chaque Schicht comme si la planification s'était écartée du plan.
 */
const abweichungen = (s) => [...new Set(((s && s.themen) || []).filter((t) => t.thema !== "zustand").flatMap((t) => t.zeilen.filter((z) => z.stufe === STUFE.ABWEICHUNG).map(kontrolleSatz)).filter(Boolean))];

/**
 * @param {object} p
 * @param {object} p.alt    l'ancienne lecture du plan (le dossier d'avant)
 * @param {object} p.neu    la nouvelle (le dossier ouvert)
 * @param {Array}  p.weeks  `data.weeks`
 * @param {Array|null} [p.qualis]  le registre des titres ; null = non lu
 * @param {object} [p.stammdaten]  @param {object} [p.haus]  @param {string} p.heute
 * @returns {null|{nummer:string|null, ungeprueft:boolean, geaendert:number, aenderungen:string[], schichten:Array<{schluessel:string, datum:string, uhrzeit:string,
 *   baustelle:string, ziel:object|null, stand:string, neu:string[], bleibt:string[], behoben:string[]}>,
 *   zaehler:{geprueft:number, neuAbweichend:number, weiterAbweichend:number, entspricht:number, offen:number}}}
 */
export function neueFassungPruefung({ alt, neu, weeks = [], qualis = null, stammdaten = null, haus = undefined, heute = null } = {}) {
  if (!alt || !neu || !alt.modell || !neu.modell) return null;
  const gemeinsam = { weeks, qualis, stammdaten, haus, heute };
  const vorher = planKontrolle({ dossier: alt, ...gemeinsam });
  const nachher = planKontrolle({ dossier: neu, ...gemeinsam });
  const jeSchluessel = new Map((vorher.schichten || []).map((s) => [s.schluessel, s]));
  const schichten = [];
  for (const s of nachher.schichten || []) {
    if (s.vergangen || s.entfaellt) continue;
    const jetzt = abweichungen(s);
    const frueher = new Set(abweichungen(jeSchluessel.get(s.schluessel)));
    const erschienen = jetzt.filter((t) => !frueher.has(t));
    const stand = erschienen.length ? FASSUNG_STAND.NEU_ABWEICHEND : jetzt.length ? FASSUNG_STAND.WEITER_ABWEICHEND : (s.offen || []).length ? FASSUNG_STAND.OFFEN : FASSUNG_STAND.ENTSPRICHT;
    schichten.push({
      schluessel: s.schluessel, datum: s.datum, uhrzeit: s.uhrzeit || "", baustelle: s.baustelle || "", ziel: s.ziel || null, stand,
      neu: erschienen, bleibt: jetzt.filter((t) => frueher.has(t)), behoben: [...frueher].filter((t) => !jetzt.includes(t)),
    });
  }
  schichten.sort((a, b) => RANG.indexOf(a.stand) - RANG.indexOf(b.stand) || String(a.datum).localeCompare(String(b.datum)) || String(a.schluessel).localeCompare(String(b.schluessel)));
  const zahl = (k) => schichten.filter((s) => s.stand === k).length;
  const v = lesungVergleich(alt.modell, neu.modell);
  return {
    nummer: nachher.nummer || null,
    // La nouvelle lecture n'est pas encore contrôlée : elle doit passer la Planprüfung avant la prochaine Schicht.
    ungeprueft: neu.zustand !== ZUSTAND.GEPRUEFT && neu.zustand !== ZUSTAND.EXPORTIERT,
    geaendert: v.fehler ? 0 : v.anzahl,
    aenderungen: v.fehler ? [] : v.zeilen.map((z) => z.text).filter(Boolean),
    schichten,
    zaehler: { geprueft: schichten.length, neuAbweichend: zahl(FASSUNG_STAND.NEU_ABWEICHEND), weiterAbweichend: zahl(FASSUNG_STAND.WEITER_ABWEICHEND), entspricht: zahl(FASSUNG_STAND.ENTSPRICHT), offen: zahl(FASSUNG_STAND.OFFEN) },
  };
}

/** Le verdict d'ensemble, en une phrase. */
export function fassungSatz(z) {
  if (!z || !z.geprueft) return "Keine kommende Schicht im Wochenplan nennt diesen Sicherungsplan.";
  if (z.neuAbweichend === 1) return "1 geplante Schicht entspricht der neuen Fassung nicht mehr.";
  if (z.neuAbweichend > 1) return `${z.neuAbweichend} geplante Schichten entsprechen der neuen Fassung nicht mehr.`;
  if (z.weiterAbweichend) return "Die neue Fassung bringt keine neue Abweichung. Die bisherigen Abweichungen bleiben.";
  if (z.offen) return "Die neue Fassung bringt keine Abweichung. Nicht jede Schicht ist vollständig prüfbar.";
  return z.geprueft === 1 ? "Die geplante Schicht entspricht auch der neuen Fassung." : `Alle ${z.geprueft} geplanten Schichten entsprechen auch der neuen Fassung.`;
}
