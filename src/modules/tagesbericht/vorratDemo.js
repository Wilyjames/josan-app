// ============================================================
//  TAGESBERICHT · C1 — LA RÉSERVE DE LA KW EN DÉMO (données de démo SEULEMENT).
//
//  ① La table signal → fonction → tâche VALIDÉE (bus ayfw) n'est plus ici : c'est VORRAT_STANDARD de vorrat.js,
//    jumelle de public.tagesbericht_vorrat_standard() (20261125210000). La démo la rejoue comme le serveur.
//  ② DEMO_VORRAT_SIGNALE — des lignes « posées par la GF » sur les trois fonctions de la démo (disposition,
//    abrechnung, verwaltung) : elles l'emportent sur la table validée, comme au serveur.
//  ③ demoVorratAuf — tagesbericht_vorrat_lesen() rejoué sur le magasin de démo : qui porte quoi cette KW (logique
//    simplifiée de D1 : titulaire présent ; remplaçant les jours où tous les titulaires sont absents), les signaux
//    (lignes de la démo, puis la table validée pour une fonction de la démo qui porte le même id, tâche par titre exact).
//  ④ demoVorratWelt — un petit monde de la file des décisions (mêmes noms de sources que la coque) : quelques
//    faits nommés, un compte, et des sources muettes (« nicht gemessen »).
//  Rien n'est écrit, rien ne part au serveur. Le banc : __tests__/wochen-vorrat.test.jsx (⑤).
// ============================================================

import { VORRAT_STANDARD } from "./vorrat.js";

/** Non mappées dans la table validée (T2 §4.3) : les tâches des autres, la GF, la Lage, et la paie (P3, exclue). */
export const VORRAT_NICHT_GEMAPPT = Object.freeze(["aufgabe_ueberfaellig", "aufgabe_blockiert", "bericht_kritisch", "kette_schritt_wartet"]);

/** La démo de « Mein Tagesbericht » : [typ, fonction de la démo, titre d'une tâche de la démo | null]. */
export const DEMO_VORRAT_SIGNALE = Object.freeze([
  ["schicht_problem", "disposition", "Einsatzplanung der Woche"],
  ["schicht_unbestaetigt", "disposition", "Einsatzplanung der Woche"],
  ["fahrt_nach_planaenderung", "disposition", "Fahrzeuge und Material"],
  ["material_nicht_bereit", "disposition", "Fahrzeuge und Material"],
  ["einweisung_fehlt", "disposition", null],
  ["ln_fehlt", "abrechnung", "Leistungsnachweise prüfen"],
  ["ln_abgelehnt", "abrechnung", "Leistungsnachweise prüfen"],
  ["nachweis_laeuft_ab", "verwaltung", null],
].map(([typ, funktion_id, titel]) => Object.freeze({ typ, funktion_id, titel })));

/** Le profil de démo dont la file est lue (il atteint tous les écrans : la porte des droits ne retire rien). */
export const DEMO_VORRAT_PROFIL = "master";

const plus = (d, n) => { const x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const montag = (d) => { const w = new Date(d + "T12:00:00Z").getUTCDay(); return plus(d, -((w + 6) % 7)); };
const gilt = (z, d) => z.gueltig_ab <= d && (z.gueltig_bis == null || z.gueltig_bis >= d);
const ABWESEND = ["urlaub", "krank", "frei"];

/** tagesbericht_vorrat_lesen() rejoué sur le magasin de démo `s` pour `ich`, KW de `heute`. */
export function demoVorratAuf(s, ich, heute) {
  const von = montag(heute);
  const aktiv = new Set(s.funktionen.filter((f) => !f.archiviert_am).map((f) => f.id));
  const abwesend = (profil, d) => s.tage.some((g) => g.profil_id === profil && g.datum === d && !g.archiviert_am && ABWESEND.includes(g.status));
  const traeger = [];
  for (let i = 0; i < 7; i++) {
    const d = plus(von, i);
    const meine = s.zuordnungen.filter((z) => z.profil_id === ich && !z.archiviert_am && aktiv.has(z.funktion_id) && gilt(z, d));
    for (const z of meine) {
      const werktag = ![0, 6].includes(new Date(d + "T12:00:00Z").getUTCDay());
      const traegt = z.art === "haupt" ? (!werktag || !abwesend(ich, d)) : werktag && !abwesend(ich, d) && !s.zuordnungen.some((h) => h.funktion_id === z.funktion_id && h.art === "haupt" && !h.archiviert_am
        && h.profil_id !== ich && gilt(h, d) && !abwesend(h.profil_id, d));
      if (traegt && !traeger.some((t) => t.funktion_id === z.funktion_id && t.datum === d && t.art === z.art)) traeger.push({ funktion_id: z.funktion_id, datum: d, art: z.art, rang: z.rang ?? null });
    }
  }
  traeger.sort((a, b) => (a.datum < b.datum ? -1 : a.datum > b.datum ? 1 : a.funktion_id < b.funktion_id ? -1 : a.funktion_id > b.funktion_id ? 1 : 0));
  const getragen = new Set(traeger.map((t) => t.funktion_id));
  const aktiv2 = new Set(s.funktionen.filter((f) => !f.archiviert_am).map((f) => f.id));
  const gesetzt = new Set(DEMO_VORRAT_SIGNALE.map((x) => x.typ));
  const zeilen = [...DEMO_VORRAT_SIGNALE.map((x) => ({ ...x, standard: false })),
    ...VORRAT_STANDARD.filter((x) => !gesetzt.has(x.typ)).map((x) => ({ typ: x.typ, funktion_id: x.funktion_id, titel: x.aufgabe, standard: true }))];
  const signale = zeilen
    .filter((x) => getragen.has(x.funktion_id) && aktiv2.has(x.funktion_id))
    .map((x) => {
      const t = x.titel ? s.themen.find((th) => th.funktion_id === x.funktion_id && th.titel === x.titel && !th.archiviert_am) : null;
      return { typ: x.typ, funktion_id: x.funktion_id, thema_id: t ? t.id : null, standard: x.standard };
    })
    .sort((a, b) => (a.funktion_id < b.funktion_id ? -1 : a.funktion_id > b.funktion_id ? 1 : a.typ < b.typ ? -1 : 1));
  return { von, bis: plus(von, 6), heute, traeger, signale };
}

/** Un petit monde de la file (mêmes noms de sources que la coque, App.jsx menueWeltBau). Données inventées. */
export function demoVorratWelt(heute) {
  return {
    jetzt: heute + "T08:00:00.000Z",
    problemSchichten: [{ sid: "demo-s-1", title: "Baustelle Nord", tag: heute }, { sid: "demo-s-2", title: "Baustelle Süd", tag: plus(heute, 1) }],
    bestaetigungOffen: 4,
    einweisungFehlt: [],
    lnFehlt: 3,
    lnAbgelehnt2x: [{ id: "demo-ln-7", title: "Baustelle Ost" }],
    nachweisLaeuftAb: [{ id: "demo-n-1", name: "Nachweis Arbeitsschutz", frist: plus(heute, 5) }],
    // fahrtNachPlanaenderung, nichtErhaltenGemeldet / materialNichtBereit : absentes → « nicht gemessen »
  };
}
