// Données INVENTÉES pour les modules K1 : une semaine en cours, la suivante, huit personnes « Test ». Aucune vraie donnée.
import { emptyBlock, weekEinsaetze } from "../../../../../../lib/woche.js";
import { leereZeile } from "../../../../../einsatzsteuerung/logic.js";
import { weekTagFor } from "../../../../../../lib/dates.js";
import { schnappschuss, fingerprint, sKey } from "../../../../../../lib/schichtKern.js";
import { wKey } from "../../../../../bestaetigung/logic.js";

export const HEUTE = "2026-12-23";   // mercredi
export const JETZT = "2026-12-23T09:00:00Z";
export const PERS = ["Alba Test", "Bruno Test", "Cleo Test", "Dario Test", "Elif Test", "Falk Test", "Gesa Test", "Hanno Test"].map((name, i) => ({ id: `t${i + 1}`, name, funktion: i < 2 ? "150 SA" : "100 SI" }));
export const montag = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d); };
function woche(iso, baustelle, team, tage) {
  const b = emptyBlock(); b.pers = [];
  for (const [fn, i] of team) { const z = leereZeile(); for (const d of tage) z.perDay[d] = { ...z.perDay[d], funktion: fn, gemeldet: PERS[i].name, maId: PERS[i].id }; b.pers.push(z); }
  for (const d of tage) { b.titles[d] = baustelle; Object.assign(b.days[d], { uhrzeit: "07:00-15:00", kunde: "Kunde Test", sid: `s-${iso}-${d}` }); }
  return { tag: weekTagFor(montag(iso)), monday: montag(iso), blocks: [b] };
}
export function welt() {
  const w0 = woche("2026-12-21", "Musterstadt Gbf", [["150 SA", 0], ["100 SI", 2], ["100 SI", 3]], [0, 1, 2, 3]);
  const w1 = woche("2026-12-28", "Beispielhausen Bf", [["150 SA", 1], ["100 SI", 2], ["100 SI", 4]], [0, 1, 2]);
  const conf2 = {};
  for (const w of [w0, w1]) for (const e of weekEinsaetze(w)) {
    if (w === w1 && e.maId === "t5") continue;                        // Elif : sans réponse la semaine prochaine
    const s = schnappschuss(e, w.monday), k = (conf2[wKey(w.tag, e.name)] ||= { ts: "2026-12-18T08:00:00Z", schichten: {} });
    k.schichten[sKey(e)] = w === w1 && e.maId === "t2" && e.tag === 0 ? { st: "abgelehnt", ts: "2026-12-22T08:00:00Z", grund: "Termin" } : { st: "bestaetigt", ts: "2026-12-18T08:00:00Z", v: fingerprint(s), snap: s };
  }
  const nachweise = [{ id: "d1", mitarbeiterId: "t3", typId: "eh", ablaufAm: "2026-12-27", status: "gueltig", pruefStatus: "geprueft" }];
  return {
    weeks: [w0, w1], conf: {}, conf2, wa: Object.fromEntries(PERS.map((p) => [wKey(w1.tag, p.name), "2026-12-18T07:00:00Z"])), erinner: {}, durchfuehrung: {}, ist: {}, anwesen: {}, ln: {}, qualis: [], verf: {},
    stammdaten: { mitarbeiter: PERS, preis: 1.7 },
    antraege: [
      { id: "a1", typ: "urlaub", maId: "t3", name: "Cleo Test", von: "2026-12-29", bis: "2026-12-30", status: "offen", createdAt: "2026-12-20T09:00:00Z" },
      { id: "a2", typ: "krank", maId: "t4", name: "Dario Test", von: "2026-12-23", bis: "2026-12-24", status: "genehmigt", grund: "GEHEIMER-GRUND", createdAt: "2026-12-23T05:00:00Z" },
      { id: "a3", typ: "nachmeldung", maId: "t1", name: "Alba Test", von: "2026-12-21", gemeldetMin: 600, status: "offen", createdAt: "2026-12-22T05:00:00Z" },
    ],
    sonstige: { antraege: [{ id: "x1", typ: "vorschuss", mitarbeiterId: "t2", name: "Bruno Test", betrag: 4711, status: "offen", createdAt: "2026-12-22T09:00:00Z" }], checkins: {} },
    msgs: [{ id: "m1", maId: "t3", from: "ma", ts: "2026-12-22T18:00:00Z", topic: "problem", text: "GEHEIMER-TEXT" }],
    verwaltung: { maDokumente: nachweise, dokumentTypen: [{ id: "eh", name: "Erste Hilfe", kategorie: "nachweis", pflicht: true, voraussetzungFuerFunktionen: ["100 SI"], warnungTage: 30 }], schulungen: [], maFunktionen: { t1: ["150 SA"], t2: ["150 SA"], t3: ["100 SI"], t4: ["100 SI"], t5: ["100 SI"], t6: ["100 SI"], t7: ["100 SI"] } },
    freigaben: [], fahrgemeinschaften: [{ id: "f1", datum: "2026-12-24", baustelle: "Musterstadt Gbf", status: "Bestätigt", fahrer: { maId: "t1", name: "Alba Test" }, mitfahrer: [{ maId: "t3", name: "Cleo Test" }], absagen: { t3: { name: "Cleo Test" } } }], fgVorschlaege: [], unterkuenfte: [],
    kraftstoff: { anfragen: [] }, fahrzeuge: [], distanzen: {}, verbrauchRegeln: { schwelleProzent: 10 },
    anforderungen: { anforderungen: [{ id: "n1", typ: "checkliste", gesamt: 2, erledigt: 1, ueberfaellig: 1, faelligkeit: { etikett: "seit gestern" }, empfaenger: [{ name: "Alba Test", status: "ueberfaellig" }, { name: "Cleo Test", status: "erledigt" }] }] },
    anschlaege: { items: [] }, lesungen: {}, unterweisungenOffen: [{ mitarbeiter_id: "t3", offen: 1 }],
    unfaelle: [{ id: "u1", aktion: "arbeitsunfall_gemeldet", ts: "2026-12-22T10:00:00Z", details: "Baustelle: Musterstadt Gbf" }],
    bautagebuch: [{ id: "b1", tag: "2026-12-22", baustelle: "Musterstadt Gbf", behinderungen: [{ id: "z", art: "sperrpause_verkuerzt", text: "30 Minuten kürzer" }] }],
  };
}
/** Les portes d'un banc : tout vient du monde inventé ; `faellt` : les lectures qui tombent. */
export function bankPorten(w = welt(), { faellt = [] } = {}) {
  const lese = (k, v) => async () => { if (faellt.includes(k)) throw new Error(`${k}: gefallen`); return v; };
  return Object.fromEntries([...Object.keys(w).filter((k) => k !== "weeks").map((k) => [k, lese(k, w[k])]), ["wochen", lese("wochen", w.weeks)], ["vergessen", () => {}]]);
}
