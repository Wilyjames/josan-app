// ============================================================
//  Z1 · Q2 (13.12.2026) — concept ch. 5, capacité 7 « Simuler » : « Et si un cinquième chantier commence ? »
//  (clé zwilling:q2_konzept_1213). Pur, rien n'est écrit.
//  Sur le plan de la semaine prochaine (copie lue, jamais touchée) : une Baustelle de plus demande `personen` personnes
//  pendant `tage` jours ouvrés de `stundenJeTag` heures. Rendu dans la forme du simulateur commun (leitstand/simulator.js)
//  pour se comparer côte à côte à « Personal fällt aus » ou « Baustelle fällt aus » :
//   · Beauftragt monte du besoin neuf ; Geplant et Bestätigt ne bougent pas (personne n'est encore affecté) ;
//   · « Schichten ohne Person » = le besoin en Schichten ;
//   · « Aus freien Tagen deckbar » = combien de ces Schichten les personnes déjà au plan pourraient tenir sur leurs jours
//     ouvrés encore libres (même fonction si une fonction est demandée). Une estimation de capacité, jamais une affectation.
//  Aucun nom de personne dans le résultat ; aucune paie.
// ============================================================
import { ketteVoll } from "../leitstand/kette.js"; import { paarAn, teamFenster } from "./neueBaustellePaar.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const R1 = (x) => Math.round(x * 10) / 10;
const ganz = (v, min, max, def) => { const n = Math.trunc(Number(v)); return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : def; };

export const NEUE_BAUSTELLE = Object.freeze({
  key: "neue_baustelle", label: "Neue Baustelle",
  satz: "Eine weitere Baustelle beginnt nächste Woche — wie viel Bedarf entsteht, und wie viel tragen freie Tage im Plan?",
});

/** Les jours ouvrés (0..4) libres de chaque personne au plan : { frei, jePerson: Map(name → jours libres) }. */
export function freieTage(einsaetze = [], funktion = "") {
  const tage = new Map();
  const fn = new Map();
  for (const x of einsaetze) {
    if (!x || !x.geplant || !x.e) continue;
    const name = txt(x.e.name);
    if (!name) continue;
    if (!tage.has(name)) tage.set(name, new Set());
    const t = Number(x.e.tag);
    if (Number.isInteger(t)) tage.get(name).add(t);
    const f = txt(x.e.funktion);
    if (f) { const m = fn.get(name) || new Map(); m.set(f, (m.get(f) || 0) + 1); fn.set(name, m); }
  }
  const haupt = (name) => { const m = fn.get(name); return m ? [...m].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0][0] : ""; };
  let frei = 0;
  for (const [name, belegt] of tage) {
    if (funktion && haupt(name) !== funktion) continue;
    for (let d = 0; d < 5; d += 1) if (!belegt.has(d)) frei += 1;
  }
  return { frei, personen: tage.size };
}

/**
 * @param eingaben { personen (1..20), tage (1..5), stundenJeTag (1..12, 8 par défaut), funktion? }
 * @param ctx      { week, opt }
 * @returns { art, zeilen, betroffen, bedarf: { schichten, stunden } } | { art, fehler, zeilen: [] }
 */
export function neueBaustelleSimulieren(eingaben = {}, ctx = {}) {
  const art = NEUE_BAUSTELLE.key;
  if (!ctx.week) return { art, fehler: "plan_fehlt", zeilen: [] };
  const personen = ganz(eingaben.personen, 1, 20, 1);
  const tage = ganz(eingaben.tage, 1, 5, 5);
  const stundenJeTag = ganz(eingaben.stundenJeTag, 1, 12, 8);
  const funktion = txt(eingaben.funktion);
  const vor = ketteVoll([ctx.week], { ...(ctx.opt || {}), vorschau: true });
  const g = (nr) => (vor.kette.glieder[nr - 1].gemessen ? vor.kette.glieder[nr - 1].wirksam : null);
  const schichten = personen * tage;
  const stunden = R1(schichten * stundenJeTag);
  const mitPerson = vor.einsaetze.filter((x) => x.geplant).length;
  const { frei } = freieTage(vor.einsaetze, funktion); const paar = paarAn() ? teamFenster(vor.einsaetze, { funktion, personen, tage, monday: ctx.week.monday }) : null;
  const deckbar = paar ? paar.deckbar : Math.min(schichten, frei);
  const zeilen = [
    { key: "glied:1", label: "Beauftragt", einheit: "h", heute: g(1), simuliert: g(1) == null ? stunden : R1(g(1) + stunden), hoeherBesser: true },
    { key: "glied:2", label: "Geplant", einheit: "h", heute: g(2), simuliert: g(2), hoeherBesser: true },
    { key: "glied:3", label: "Bestätigt", einheit: "h", heute: g(3), simuliert: g(3), hoeherBesser: true },
    { key: "schichten", label: "Schichten mit Person", einheit: "", heute: mitPerson, simuliert: mitPerson, hoeherBesser: true },
    { key: "offen", label: "Schichten ohne Person", einheit: "", heute: 0, simuliert: schichten, hoeherBesser: false },
    { key: "deckbar", label: paar ? "Gemeinsam deckbar (ganzes Team am selben Tag)" : "Aus freien Tagen deckbar", einheit: "", heute: 0, simuliert: deckbar, hoeherBesser: true }, ...(paar ? [{ key: "gemeinsame_tage", label: "Tage, an denen das ganze Team frei ist", einheit: "", heute: 0, simuliert: paar.gemeinsam.length, hoeherBesser: true }, { key: "personentage", label: "Freie Personentage (einzeln, nicht gemeinsam)", einheit: "", heute: 0, simuliert: paar.personentage, hoeherBesser: null }] : []),
  ];
  return { art, zeilen, betroffen: [], bedarf: { schichten, stunden, deckbar, rest: schichten - deckbar }, ...(paar ? { paar } : {}) };
}
