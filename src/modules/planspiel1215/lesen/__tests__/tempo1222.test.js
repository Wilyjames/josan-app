// ============================================================
//  PLANSPIEL · TEMPO 1222 (planspiel:tempo_1222) — le lecteur pur (ABNAHME-PLAN G.4 quatre vitesses + boucle du mois, G.6 curseur).
//  DONNÉES INVENTÉES, aucun nom de personne, aucun montant.
// ============================================================
import { describe, it, expect } from "vitest";
import { TAKTE, erwartung, letzterGemessen, wochenBand, wocheAbspielen, projekteDerKette, vierTakte, offeneSchichten, monatsSchleife, zeilenOhneLohn } from "../tempo1222.js";

const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const MO = "2026-12-21", HEUTE = "2026-12-23";
/** Une semaine de l'historique : 100 Std. commandées, `a` arrivées au Bahnhof 5 (et `bis` Bahnhöfe mesurés). */
const woche = (montag, a, bis = 5) => [100, 98, 95, 92, a, a - 1, a - 2].slice(0, bis).map((stunden, i) => ({ montag, glied: i + 1, stunden }));
const historie = (n, a = (i) => 80 + (i % 5), bis = 5) => Array.from({ length: n }, (_, i) => woche(plus(MO, -7 * (n - i)), a(i), bis)).flat();
const felder = Array.from({ length: 17 }, (_, i) => i - 12).map((n) => ({ n, wert: n === 0 ? "woche" : `w:${n}`, montag: plus(MO, 7 * n), kw: `KW ${n}`, art: n < 0 ? "vergangenheit" : n === 0 ? "jetzt" : "vorschau" }));
const S = (iso, stufen, o = {}) => ({ iso, stunden: 8, baustelle: "Nordring (erfunden)", geplant: stufen[2] !== false, stufen: { 2: true, 3: true, 4: true, 5: true, ...stufen }, e: { uhrzeit: "07:00-15:30", unbestaetigt: stufen[3] === false, name: "Anna Muster" }, ...o });

describe("G.6 · la frise des semaines", () => {
  it("dix-sept semaines ; close = arrivé contre ce qu'on pouvait attendre AVANT elle ; à venir = une fourchette, jamais un Ist", () => {
    const B = wochenBand({ zeilen: historie(20), felder, planFuer: () => ({ auftrag: 200, geplant: 190, bestaetigt: 150 }), montag: plus(MO, -14) });
    expect(B.wochen).toHaveLength(17); expect(B.bis).toBe(5); expect(B.bisLabel).toBe("Nachgewiesen");
    const v = B.wochen.find((w) => w.n === -2);
    expect(v.gewaehlt).toBe(true); expect(v.auftrag).toBe(100); expect(v.ist).toBe(80 + (18 % 5)); expect(v.erwartet.wochen).toBe(12); expect(v.datum).toBe("07.12.2026");
    const z = B.wochen.find((w) => w.n === 2);
    expect(z.ist).toBe(null); expect(z.bestaetigt).toBe(150); expect(z.erwartet.tief).toBeGreaterThanOrEqual(160); expect(z.erwartet.hoch).toBeLessThanOrEqual(168); expect(z.urteil).toBe(null);
  });
  it("la prévision d'une semaine close ne connaît ni cette semaine ni les suivantes", () => {
    const Z = historie(20, (i) => (i < 18 ? 80 : 20)), B = wochenBand({ zeilen: Z, felder });
    const w = B.wochen.find((x) => x.n === -2);   // la première des deux mauvaises semaines
    expect([w.ist, w.erwartet.tief, w.erwartet.hoch, w.urteil]).toEqual([20, 80, 80, "unter"]);
  });
  it("moins de quatre semaines : aucune fourchette ; semaine non lue : null, jamais 0", () => {
    expect(erwartung([0.8, 0.9, 0.7])).toBe(null);
    const B = wochenBand({ zeilen: historie(2), felder });
    expect(B.wochen.find((w) => w.n === -1).erwartet).toBe(null);
    expect(B.wochen.find((w) => w.n === -9)).toMatchObject({ gelesen: false, auftrag: null, ist: null });
    expect(B.wochen.find((w) => w.n === 1)).toMatchObject({ gelesen: false, auftrag: null, erwartet: null });
  });
  it("Bahnhof 6 (Lohn) et 7 ne sont jamais le bout de la frise", () => {
    expect(letzterGemessen([{ glieder: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1 } }])).toBe(5);
    expect(letzterGemessen([{ glieder: { 1: 1, 2: 1, 4: 1 } }])).toBe(4);
    expect(letzterGemessen([])).toBe(null);
  });
});

describe("G.6 · la semaine rejouée jour par jour", () => {
  const E = [S(MO, {}), S(MO, { 4: false }), S("2026-12-22", { 3: false }), S("2026-12-24", { 4: false, 5: false }), S("2026-12-24", { 3: false, 4: false, 5: false })];
  it("les heures s'additionnent depuis lundi ; une heure perdue à un Bahnhof ne reparaît pas au suivant", () => {
    const r = wocheAbspielen({ einsaetze: E, gemessen: new Set([1, 2, 3, 4, 5]), montag: MO, heute: "2027-01-10" });
    expect(r.tage.map((t) => t.schichten)).toEqual([2, 1, 0, 2, 0, 0, 0]);
    expect(r.tage[0].bisher).toEqual({ 1: 16, 2: 16, 3: 16, 4: 8, 5: 8 });   // la 2e : pas durchgeführt → pas nachgewiesen non plus, même marquée
    expect(r.tage[1].bisher).toEqual({ 1: 24, 2: 24, 3: 16, 4: 8, 5: 8 });   // sans Bestätigung : rien après
    expect(r.tage[6].bisher).toEqual({ 1: 40, 2: 40, 3: 24, 4: 8, 5: 8 });
  });
  it("semaine en cours : après le dernier jour clos, seuls Plan et Bestätigung se comptent", () => {
    const r = wocheAbspielen({ einsaetze: E, gemessen: new Set([1, 2, 3, 4, 5]), montag: MO, heute: HEUTE, bis: "2026-12-22" });
    expect(r.tage.map((t) => t.stand)).toEqual(["da", "da", "heute", "kommt", "kommt", "kommt", "kommt"]);
    expect(r.tage[2].je).toEqual({ 1: 0, 2: 0, 3: 0, 4: null, 5: null });
    expect(r.tage[3].je).toEqual({ 1: 16, 2: 16, 3: 8, 4: null, 5: null });
  });
  it("Bahnhof non mesuré : null, pas 0 ; Vorschau : rien au-delà de Bestätigt ; Lohn absent ; lundi illisible : null", () => {
    const r = wocheAbspielen({ einsaetze: E, gemessen: new Set([1, 2, 3, 5]), montag: MO, heute: "2027-01-10" });
    expect(r.tage[6].bisher[4]).toBe(null); expect(r.glieder.map((g) => g.nr)).toEqual([1, 2, 3, 4, 5]);
    expect(wocheAbspielen({ einsaetze: E, gemessen: new Set([1, 2, 3, 4, 5]), montag: MO, vorschau: true }).tage[0].bisher).toMatchObject({ 3: 16, 4: null, 5: null });
    expect(wocheAbspielen({ einsaetze: E, montag: "" })).toBe(null);
  });
});

describe("G.4 · les quatre vitesses", () => {
  const kette = { projekte: [
    { projekt: "Nordring (erfunden)", glieder: [{ nr: 1, gemessen: true, stunden: 100, wirksam: 100 }, { nr: 2, gemessen: true, wirksam: 100 }, { nr: 3, gemessen: true, wirksam: 70 }, { nr: 4, gemessen: false }, { nr: 5, gemessen: false }, { nr: 6, gemessen: true, wirksam: 1 }, { nr: 7, gemessen: false }] },
    { projekt: "Westhafen (erfunden)", glieder: [{ nr: 1, gemessen: true, stunden: 50, wirksam: 50 }, { nr: 2, gemessen: true, wirksam: 50 }, { nr: 3, gemessen: true, wirksam: 50 }, { nr: 4, gemessen: false }, { nr: 5, gemessen: false }, { nr: 6, gemessen: false }, { nr: 7, gemessen: false }] }] };
  const E = [S(HEUTE, {}), S(HEUTE, { 3: false }), S(HEUTE, { 3: false }, { baustelle: "Westhafen (erfunden)" }), S(HEUTE, {})];
  const spiel = wocheAbspielen({ einsaetze: E, gemessen: new Set([1, 2, 3]), montag: MO, heute: HEUTE });
  const soll = { 2: { wert: 0.98, quelle: "start" }, 3: { wert: 0.95, quelle: "start" }, 4: { wert: 0.93, quelle: "start" } };
  const r = vierTakte({ zeilen: historie(20), gesamt: { wert: 0.9, quelle: "leitung" }, soll, kette, einsaetze: E, spiel, montag: MO, tag: HEUTE, heute: HEUTE, profilName: (p) => p.toUpperCase() });
  it("dans l'ordre du concept, chacune avec son rythme, son levier et son effet", () => {
    expect(r.takte.map((t) => [t.key, t.rhythmus])).toEqual([["unternehmen", "je Monat"], ["projekt", "je Woche"], ["profil", "je Tag"], ["schicht", "je Stunde"]]);
    expect(TAKTE.every((t) => t.hebel && t.wirkt)).toBe(true);
  });
  it("le Soll du haut descend : le même part pour chaque chantier, puis les Schichten du jour", () => {
    const [u, p, , s] = r.takte;
    expect(u.soll).toBe(Math.round(u.soll * 10) / 10); expect(u.zeitraum).toBe("Dezember 2026"); expect(u.zustand).toBe("unter");
    expect([p.soll, p.ist, p.zustand]).toEqual([135, 120, "unter"]);
    expect(p.zeilen[0]).toMatchObject({ name: "Nordring (erfunden)", soll: 90, ist: 70, fehlt: 20 });   // le plus gros manque d'abord ; Bahnhof 6 ignoré
    expect([s.soll, s.ist, s.zustand, s.einheit]).toEqual([4, 2, "unter", "Schichten"]);
  });
  it("Profil / Tag : la tête montre ce qui manque le plus ; un Bahnhof non lu est dit", () => {
    const t = r.takte[2]; expect(t.gilt).toContain("Bestätigt"); expect([t.soll, t.ist]).toEqual([30.4, 16]);
    expect(t.zeilen.find((z) => z.nr === 4)).toMatchObject({ ist: null, wort: "nicht gelesen" }); expect(t.zeilen.some((z) => z.nr === 6)).toBe(false);
  });
  it("les Schichten ouvertes : Baustelle et heure, jamais le nom de la personne", () => {
    expect(offeneSchichten(E, HEUTE)).toEqual([{ name: "Nordring (erfunden)", uhrzeit: "07:00-15:30", anzahl: 1 }, { name: "Westhafen (erfunden)", uhrzeit: "07:00-15:30", anzahl: 1 }]);
    expect(JSON.stringify(r)).not.toContain("Muster");
  });
  it("sans Gesamt-Soll ni Soll déduit : quatre vitesses « nicht gelesen », aucun chiffre ; sans chaîne : pas un 0", () => {
    const leer = vierTakte({ heute: HEUTE, montag: MO, tag: HEUTE });
    expect(leer.takte).toHaveLength(4); expect(leer.takte.every((t) => t.soll === null && t.ist === null && t.zustand === "offen")).toBe(true);
    expect(projekteDerKette(null, 0.9)).toBe(null);
    const ohne = vierTakte({ gesamt: { wert: 0.9 }, heute: HEUTE, montag: MO, tag: HEUTE, spiel: wocheAbspielen({ einsaetze: [], montag: MO, heute: HEUTE }) });
    expect(ohne.takte.map((t) => [t.soll, t.ist])).toEqual([[null, null], [null, null], [null, null], [null, null]]);
  });
});

describe("G.4 · la boucle du mois", () => {
  it("prévision contre réel ; la proposition seulement pour qui règle", () => {
    const Z = historie(20, () => 80), l = monatsSchleife({ zeilen: Z, gesamt: { wert: 0.95 }, heute: HEUTE, leitung: true });
    expect(l.monate.length).toBeLessThanOrEqual(3); expect(l.vorschlag).toMatchObject({ art: "zuruecknehmen", wert: 0.8 }); expect(l.treffer).toBe(l.geprueft);
    expect(monatsSchleife({ zeilen: Z, gesamt: { wert: 0.95 }, heute: HEUTE }).vorschlag).toBe(null);
    expect(monatsSchleife({ zeilen: [], heute: HEUTE })).toBe(null);
  });
  it("si le dernier Bahnhof mesuré est le 6 (Lohn), le mois compte ici jusqu'au 5 ; sinon les lignes telles quelles", () => {
    const Z6 = historie(20, () => 80, 6), Z7 = historie(20, () => 80, 7);
    expect(zeilenOhneLohn(Z6, HEUTE).every((z) => z.glied <= 5)).toBe(true); expect(zeilenOhneLohn(Z7, HEUTE)).toBe(Z7);
    expect(monatsSchleife({ zeilen: Z6, heute: HEUTE }).bis).toBe(5);
  });
});
