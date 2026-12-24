// C2-PS-INNEN-W1 · 22.12.2026 — le monde INVENTÉ des bancs des sept domaines (KW 51/2026, « heute » = mercredi 16.12.2026).
// Aucun vrai nom. Pièges : motif d'absence, montant, contenu, adresse : aucun ne doit sortir.
import { expect } from "vitest";
import { quelleName } from "../_w1.js";
import { MOEBEL, vertragFehler } from "../../_vertrag.js";
const PFLICHT = ["art", "bedingungen", "frist", "fuenf", "gesten", "grund", "id", "innen", "links", "name", "stufe", "stunden", "tuer", "verantwortlich", "zustand"], DAZU = ["antwortFehlt", "auskunft", "bild", "hand", "kurz", "titel", "unter", "weg"];
export const HEUTE = "2026-12-16", MO = "2026-12-14", VORHER = "2026-12-07";
export const BUERO_SICHTEN = ["plan", "ln", "berichte", "projekte", "unbest", "durchfuehrung", "material", "unterkunft", "fahrgemeinschaft", "fzliste", "antr", "fuel", "msgs", "bestaetigungen", "wa"];
const leer7 = (f) => Array.from({ length: 7 }, (_, d) => f(d));
/** p(["m1", "150 SA", { extra }]) : une ligne du Kasten, la même personne chaque jour de `tage`. */
const zeile = (maId, name, funktion, tage, extra = {}) => ({ perDay: leer7((d) => (tage.includes(d) ? { gemeldet: name, maId, funktion, abgerechnet: "", abMaId: "", auto: "", ...extra } : { gemeldet: "", maId: "", funktion: "" })) });
const kasten = (titel, tage, { uhr = "07:00-15:30", pers = [], je = () => ({}), ...rest } = {}) => ({
  titles: leer7((d) => (tage.includes(d) ? titel : "")), days: leer7((d) => ({ uhrzeit: tage.includes(d) ? uhr : "", status: "", ln: "", anr: "", pnr: "", tp: "Treffpunkt Tor 7", ap: "Frau Kontakt · 0170 7770000 · kontakt@example.org", ...(tage.includes(d) ? je(d) : {}) })), pers, ...rest });

export const MITARBEITER = [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bert Beispiel" }, { id: "m3", name: "Cem Celik" }, { id: "m4", name: "Dora Demo" }, { id: "m5", name: "Emil Erfunden" }];
export const WEEKS = [
  { tag: "w50", monday: "07.12.2026", blocks: [
    kasten("Gleis Nord", [0, 1], { pers: [zeile("m1", "Anna Muster", "150 SA", [0, 1]), zeile("m2", "Bert Beispiel", "100 SI", [0, 1])], je: () => ({ anr: "A-100" }) }),
  ] },
  { tag: "w51", monday: "14.12.2026", blocks: [
    // 0 : Gleis Nord, lundi à vendredi ; Anna Sakra, Bert ; Soll 1 SA + 2 SI → il manque 1 SI
    kasten("Gleis Nord", [0, 1, 2, 3], { pers: [zeile("m1", "Anna Muster", "150 SA", [0, 1, 2, 3], { auto: "X" }), zeile("m2", "Bert Beispiel", "100 SI", [0, 1, 2, 3])],
      mat: [{ tag: 3, name: "Warnleuchte", menge: "12", einheit: "Stück", status: "nicht geliefert", preis: 777 }, { tag: 2, name: "Rotte", menge: "1", einheit: "", status: "reserviert" }], je: (d) => ({ anr: "A-100", z: d === 2 ? { einweisung: { pflicht: true, status: "geplant" }, bemerkung: "geheimer Text" } : undefined }) }),
    // 1 : Brücke Süd, jeudi : personne
    kasten("Brücke Süd", [3], { uhr: "20:00-04:00" }),
    // 2 : Weiche West, jeudi : Cem (abwesend) et Bert (en même temps que Gleis Nord), sans Sakra
    kasten("Weiche West", [3], { uhr: "08:00-12:00", pers: [zeile("m3", "Cem Celik", "100 SI", [3]), zeile("m2", "Bert Beispiel", "100 SI", [3])], je: () => ({ anr: "A-999" }) }),
    // 3 : Tunnel Ost, vendredi : storniert ; samedi complet et confirmé
    kasten("Tunnel Ost", [4, 5], { pers: [zeile("m4", "Dora Demo", "150 SA", [4, 5])], je: (d) => ({ status: d === 4 ? "Storniert" : "", pnr: "P-7" }) }),
  ] },
];
const best = (montag, bi, d, pi, st) => ({ montag, bi, d, pi, st });
export const BESTAETIGUNGEN = [
  ...[0, 1].flatMap((d) => [best(VORHER, 0, d, 0, "bestaetigt"), best(VORHER, 0, d, 1, "bestaetigt")]),
  ...[0, 1, 2, 3].map((d) => best(MO, 0, d, 0, "bestaetigt")), best(MO, 0, 0, 1, "bestaetigt"), best(MO, 0, 1, 1, "bestaetigt"), best(MO, 0, 2, 1, "geaendert"), best(MO, 0, 3, 1, "offen"),
  best(MO, 2, 3, 0, "abgelehnt"), best(MO, 2, 3, 1, "offen"), best(MO, 3, 5, 0, "bestaetigt"),
];
export const GELESEN = {
  weeks: WEEKS, mitarbeiter: MITARBEITER, baustellen: [{ id: "nord", name: "Gleis Nord" }, { id: "sued", name: "Brücke Süd" }, { id: "west", name: "Weiche West" }, { id: "ost", name: "Tunnel Ost" }],
  bestaetigungen: BESTAETIGUNGEN, sperren: [{ maId: "m3", datum: "2026-12-17", grund: "Grippe" }, { maId: "m5", datum: "2026-12-15", grund: "Grippe" }],
  durchfuehrung: [{ montag: MO, bi: 0, d: 0, pi: 0, st: "durchgefuehrt" }, { montag: MO, bi: 0, d: 0, pi: 1, st: "durchgefuehrt" }],
  lnStaende: [{ montag: MO, bi: 0, d: 0, st: "hochgeladen", am: "2026-12-14T17:00:00Z" }, { montag: VORHER, bi: 0, d: 0, st: "abgelehnt", motiv: "Unterschrift unleserlich", am: "2026-12-08" }],
  lnDigital: [],
  fotos: [{ id: "foto:f1", montag: MO, bi: 0, titel: null, am: "2026-12-14", datei: true, stand: "neu", urteil: null }, { id: "foto:f2", montag: MO, bi: 0, titel: null, am: "2026-12-15", datei: true, stand: "bearbeitet", urteil: null }, { id: "foto:f3", montag: VORHER, bi: 0, titel: null, am: "2026-12-08", datei: true, stand: "neu", urteil: null }, { id: "foto:f4", montag: MO, bi: 1, titel: null, am: "2026-12-15", datei: true, stand: "neu", urteil: null }],
  rechnungsdateien: [{ id: "re:1", montag: VORHER, bi: 0, titel: "RE-7", am: "2026-12-11", datei: true, stand: "bearbeitet", urteil: null }],
  unterschriftsdokumente: [{ id: "ausgangsdokument:1", montag: MO, bi: 0, titel: "Arbeitsauftrag", am: "2026-12-15", datei: true, stand: "neu", urteil: "offen", wartet: "unterschrift" }],
  fahrzeuge: [{ baustelle: "nord", datum: "2026-12-16", kasten: 0, fahrzeug: "XX-AB 12" }],
  unterkunft: [{ ma: "m1", baustelle: "nord", von: "2026-12-13", bis: "2026-12-16", ort: "Pension Geheim" }],
  tagesberichte: [{ baustelle: "nord", ma: "m1", datum: "2026-12-14", status: "einsatz" }, { baustelle: "nord", ma: "m2", datum: "2026-12-14", status: null }, { ma: "m3", baustelle: "west", datum: "2026-12-15", status: "krank" }],
  fahrgemeinschaft: [{ ma: "m1", datum: "2026-12-14", rolle: "fahrer" }, { ma: "m1", datum: "2026-12-19", rolle: "mitfahrer" }],
  antraege: [{ ma: "m1", art: "Urlaub", status: "beantragt", datum: "2026-12-10" }, { ma: "m1", art: "Vorschuss", status: "beantragt", datum: "2026-12-15", betrag: 777 }, { ma: "m1", art: "Material", status: "genehmigt", datum: "2026-12-15" }],
  tankanfragen: [{ ma: "m1", datum: "2026-12-14", status: "ausgezahlt" }, { ma: "m1", datum: "2026-12-16", status: "eingereicht" }],
  nachrichten: [{ ma: "m1", profil: "lnb", datum: "2026-12-15", richtung: "von" }],
  tbStand: { personen: [{ profil_id: "k1", soll: 20, erfasst: 18, offen: ["2026-12-15", "2026-12-01"], letzter_tag: "2026-12-14", email: "geheim@example.org" }, { profil_id: "k2", soll: 20, erfasst: 20, offen: [], letzter_tag: "2026-12-15" }] },
  kontoMa: [{ konto: "k1", ma: "m4" }],
  projekte: [
    { id: "p1", titel: "Gleiserneuerung", kunde: "Kunde Muster", pnr: "", anrs: ["A-100"], zeitraum: { von: "2026-11-01", bis: "2026-12-31" }, sollStunden: { 150: "20", 100: "20" }, budget: 777777 },
    { id: "p2", titel: "Tunnel", pnr: "P-7", anrs: [], zeitraum: { von: "2026-12-01", bis: "2026-12-18" }, sollStunden: {} },
    { id: "p3", titel: "Neuer Auftrag", pnr: "", anrs: [], zeitraum: {}, sollStunden: {} },
    { id: "p4", titel: "Altes Projekt", pnr: "P-1", archiviert: true, zeitraum: { von: "2026-01-01", bis: "2026-12-31" } },
  ],
  nachtraege: [{ id: "n1", projektId: "p2", nr: "N-001", typ: "ausfall", status: "eingereicht", updatedAt: "2026-12-06T10:00:00Z", betrag: 777, betreff: "geheimer Betreff" }, { id: "n2", projektId: "p1", nr: "N-002", typ: "frei", status: "abgelehnt" }],
};
export const opt = (extra = {}) => ({ gelesen: GELESEN, heute: HEUTE, kw: null, rechte: BUERO_SICHTEN, profil: "chefin", ...extra });
export const ohne = (...namen) => Object.fromEntries(Object.entries(GELESEN).filter(([k]) => !namen.includes(k)));
const ARTEN = ["person", "schicht", "baustelle", "fahrzeug", "bett", "material", "beleg", "dokument", "antrag", "nachricht", "rechnung", "signal", "pruefung", "projekt"];
const ZU = ["ok", "offen", "blockiert", "ohne"];

/** Le contrat, sur chaque objet : forme, cause, geste possible, mots simples, dates allemandes, rien d'interdit. */
export function vertragPruefen(M) {
  expect(M.frage).toMatch(/\?$/);
  expect(["zeit", "ort", "fluss", "zustand"]).toContain(M.achse.art);
  const stufen = new Set(M.achse.stufen.map((s) => s.id));
  expect(stufen.size).toBe(M.achse.stufen.length);
  expect(new Set(M.objekte.map((o) => o.id)).size, "ids doubles").toBe(M.objekte.length);
  for (const o of M.objekte) {
    expect(ARTEN, o.id).toContain(o.art); expect(ZU, o.id).toContain(o.zustand); expect(stufen.has(o.stufe), `${o.id} → ${o.stufe}`).toBe(true);
    expect(Object.keys(o).filter((k) => !DAZU.includes(k)).sort(), o.id).toEqual(PFLICHT); if (o.innen) expect(o.innen.ziel).toMatch(/^(baustelle|mitarbeiter):/);
    if (o.art === "schicht") { expect(o.unter && o.kurz && o.weg.length && o.bild.leute.length, o.id).toBeTruthy(); for (const w of o.weg) expect(["ja", "offen", "nein", "ng", "entfaellt"]).toContain(w.zustand); }
    if (o.zustand === "blockiert" || o.zustand === "offen") { expect(o.grund, `${o.id} : la cause`).toBeTruthy(); expect(o.verantwortlich, `${o.id} : le responsable`).toBeTruthy(); }
    if (o.zustand === "ok") expect(o.bedingungen.some((b) => b.zustand === "blockiert"), `${o.id} : ok avec une condition bloquée`).toBe(false);
    expect(o.stunden === null || (typeof o.stunden === "number" && o.stunden > 0), o.id).toBe(true);
    if (o.frist) expect(o.frist).toMatch(/^\d{2}\.\d{2}\.\d{4}$/);
    for (const b of o.bedingungen) { expect(ZU).toContain(b.zustand); expect(b.name).toBeTruthy(); }
    for (const k of ["geplant", "getan", "beweise", "fehlt", "geste"]) expect(o.fuenf[k], `${o.id}.${k}`).toBeTruthy();
    for (const g of o.gesten) { expect(g.ziel, o.id).toMatch(/^\/\?ort=%2F/); expect(g.name).toBeTruthy(); }
    expect(o.fuenf.geste).toBe(o.gesten.length ? o.gesten[0].name : "Nichts zu tun.");
  }
  expect(vertragFehler(M)).toEqual([]);   // le contrôle du socle
  // le bâtiment : des pièces dans l'ordre, meublées, reliées ; une pièce vide dit pourquoi ; un objet bloqué est devant une porte fermée
  if (!M.verweigert) {
    expect(M.achse.art).toBe("fluss"); expect(M.achse.stufen.length).toBeGreaterThan(1);
    const da = new Set(M.objekte.map((o) => o.stufe)), ids = M.achse.stufen.map((s) => s.id);
    for (const s of M.achse.stufen) { expect(s.raum.name && s.raum.moebel, s.id).toBeTruthy(); expect(!!s.leer, `${s.id} : vide ⇔ une phrase`).toBe(!da.has(s.id)); }
    expect(M.achse.gaenge.filter((g) => g.art === "weiter").map((g) => [g.von, g.nach])).toEqual(ids.slice(1).map((id, i) => [ids[i], id]));
    for (const g of M.achse.gaenge) expect(ids.includes(g.von) && ids.includes(g.nach)).toBe(true);
    for (const x of [M.eingang, M.ausgang]) { expect(x.domaene).toMatch(/^[a-z]+$/); expect(x.name).toBeTruthy(); }
    for (const s of M.achse.stufen) { expect(MOEBEL, s.id).toContain(s.moebel); expect(s.text, s.id).toBeTruthy(); }
    for (const i of M.inhalte) expect(ids, i.id).toContain(i.stufe);
    for (const o of M.objekte) { if (o.zustand !== "blockiert") expect(o.tuer, o.id).toBeNull(); else { expect(o.tuer, o.id).toMatchObject({ grund: o.grund, wer: o.verantwortlich }); expect(o.tuer.name, o.id).toMatch(/^(Tür|Ausgang) zu ./); expect([...ids, null]).toContain(o.tuer.nach); } }
  }
  const sicht = [M.frage, M.antwort, M.leer, M.titel, ...M.achse.stufen.flatMap((s) => [s.name, s.leer, s.raum && s.raum.wort]), ...M.nichtGelesen, ...M.achse.stufen.map((s) => s.text), ...M.objekte.flatMap((o) => [...(o.auskunft || []).map((x) => x.text), o.name, o.titel, o.unter, o.kurz, o.innen && o.innen.titel, ...(o.weg || []).map((w) => w.text), o.grund, o.verantwortlich, ...o.bedingungen.map((b) => b.name), ...Object.values(o.fuenf), ...o.gesten.map((g) => g.name)])].filter(Boolean).join("\n");
  expect(sicht).not.toMatch(/undefined|NaN|\bnull\b|\[object|\d{4}-\d{2}-\d{2}/);
  expect(sicht, "un mot de code à l'écran").not.toMatch(/bestaetigt|geaendert|hochgeladen|akzeptiert|abgeleitet|durchgefuehrt|lnStaende|weeks|tbStand|_/);
  expect(sicht, "un piège est sorti").not.toMatch(/Grippe|krank|Pension|geheim|777|Vorschuss|example\.org|Urlaub/i);
  return sicht;
}
export const obj = (M, id) => { const o = M.objekte.find((x) => x.id === id); expect(o, `${id} dans ${M.objekte.map((x) => x.id).join(", ")}`).toBeTruthy(); return o; };
export const bed = (o, id) => o.bedingungen.find((b) => b.id === id);
export const gesten = (o) => o.gesten.map((g) => g.id);
/** Une source qui manque : jamais « ok » sur ce qu'elle porte, et elle est nommée. */
export function ohneQuelle(modell, namen, extra = {}) {
  for (const n of namen) { const M = modell(opt({ gelesen: ohne(n), ...extra })); vertragPruefen(M); expect(M.nichtGelesen, n).toContain(quelleName(n)); }
  const M = modell({ gelesen: null, heute: HEUTE, rechte: BUERO_SICHTEN, ...extra }); vertragPruefen(M); expect(M.objekte).toEqual([]); expect(M.leer).toMatch(/nicht gelesen/);
  const N = modell({ ...extra }); expect(N.verweigert).toBe(true); expect(N.objekte).toEqual([]);
}
