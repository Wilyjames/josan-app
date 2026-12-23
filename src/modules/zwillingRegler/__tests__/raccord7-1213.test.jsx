// ============================================================
//  Z1 · RACCORDEMENT 7 (13.12.2026) — BANC « UNE SEULE VOIX » (clé zwilling:raccord_7_1213).
//   ① AUS = hier : la Lage, la voix, l'aperçu, la bande du MA ne rendent RIEN ; la Lage d'hier au caractère près
//   ② le poids du profil : chaque fait une fois, la part ne dépasse jamais 100 %, monde absent = « nicht gelesen »
//   ③ la voix sur un écran sans bande : la file entière du profil, triée par effet, sa meilleure action
//   ④ la bande du MA : sa Schicht, ses tâches, ce qui le vise ; jamais un montant, jamais une Krankmeldung
//   ⑤ l'aperçu d'impact des deux formulaires d'App.jsx : heures du plan, profils de l'app, rien d'inventé
//   ⑥ le rendu : allemand, aucun <select>, aucun champ date, aucun texte technique ; App.jsx : quatre lignes, aucune ajoutée
//  Données INVENTÉES, aucune personne réelle.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const WURZEL = path.resolve(__dirname, "../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const AN = { "zwilling:raccord_7_1213": "an" };
const JETZT = "2026-12-13T08:00:00.000Z";

async function lade(karte, { faelle = null } = {}) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  if (faelle) {
    vi.doMock("../../../lib/entscheidungen.js", async (orig) => {
      const echt = await orig();
      return { ...echt, entscheidungen: () => faelle.alle, entscheidungenFuerOhneVeroeffentlichung: (p) => faelle.je[p] || [] };
    });
  }
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
afterEach(() => { vi.doUnmock("../../../lib/entscheidungen.js"); vi.unstubAllGlobals(); vi.resetModules(); });

const fall = (id, regel, extra = {}) => ({ id, regel, text: `Fall ${id}`, schwere: "orange", ziel: "plan", anker: null, ...extra });
async function lageHtml(karte) {
  await lade(karte);
  const Lage = (await import("../../smart/components/Lage.jsx")).default;
  const { lageFuer } = await import("../../../lib/smart/lage.js");
  const basis = lageFuer("einsatzleiter", { jetzt: JETZT }, { jetzt: JETZT, aufschuebe: [], erlaubt: ["lage"], quellen: {} });
  const lage = { ...basis, kompass: { ...(basis.kompass || {}), gelesen: true, aufgaben: [fall("a1", "schicht_problem")], stumm: [] } };
  return r(h(Lage, { drole: "einsatzleiter", jetzt: JETZT, name: "", lage, radarLaden: async () => null, relaisLaden: async () => null }));
}

describe("① AUS = hier", () => {
  it("la Lage : aucun bloc AUS ; AN, le bloc retiré = la Lage d'hier au caractère près", async () => {
    const aus = await lageHtml({});
    expect(aus).not.toContain("zwilling.accueil");
    const an = await lageHtml(AN);
    expect(an).toContain('data-anker="zwilling.accueil"');
    const Z = (await import("../raccord7/ZwillingAccueil.jsx")).default;
    const block = r(h(Z, { drole: "einsatzleiter", kompass: { gelesen: true, aufgaben: [fall("a1", "schicht_problem")], stumm: [] }, onGehZu: null }));
    expect(an.includes(block)).toBe(true);
    expect(an.replace(block, "")).toBe(aus);
  });
  it("la source de la Lage : deux lignes de plus, rien d'autre (la base de la fusion, lignes retirées)", () => {
    const s = lies("src/modules/smart/components/Lage.jsx");
    const z = s.split("\n").filter((l) => /ZwillingAccueil|raccord7An/.test(l));
    expect(z.length).toBe(2);
    // l'import en bas : les lignes du haut citées par numéro ne bougent pas (fusion fix2 13.12 : la ligne d'import du Leitstand vient après, en bas aussi)
    const fin = s.trimEnd().split("\n").filter((l) => !/^import (Leitstand|ProfilZieleVoll) from /.test(l));
    expect(fin.at(-1)).toMatch(/^import ZwillingAccueil from /);
  });
  it("la voix, l'aperçu, la bande du MA : rien sans la clé", async () => {
    await lade({});
    const ZwillingStimme = (await import("../etape5/ZwillingStimme.jsx")).default;
    const ImpaktVorschau = (await import("../etape5/ImpaktVorschau.jsx")).default;
    const MaZwilling = (await import("../raccord7/MaZwilling.jsx")).default;
    expect(r(h(ZwillingStimme, { stand: { profil: "chefin", view: "lage", welt: {}, band: null } }))).toBe("");
    expect(r(h(ImpaktVorschau, { geste: "schicht_besetzung", schicht: { baustelle: "Baustelle Nord", datum: "2026-12-14", uhrzeit: "07:00-15:30", personen: 2 }, welt: {}, profil: "einsatzleiter", lektionen: [] }))).toBe("");
    expect(r(h(ImpaktVorschau, { geste: "urlaub", antrag: { id: "u1", typ: "urlaub", name: "Testperson A", von: "2026-12-14", bis: "2026-12-15" }, einsaetze: [], welt: {}, profil: "verwaltung", lektionen: [] }))).toBe("");
    expect(r(h(MaZwilling, { daten: { weeks: [] }, me: { id: "m1" }, name: "Testperson A" }))).toBe("");
    // la clé de l'étape 5 seule n'allume pas les gestes du raccordement 7
    await lade({ "zwilling:modul_band_1213": "an" });
    const IV = (await import("../etape5/ImpaktVorschau.jsx")).default;
    expect(r(h(IV, { geste: "urlaub", antrag: { id: "u1", typ: "urlaub", name: "x", von: "2026-12-14" }, einsaetze: [], welt: {}, profil: "verwaltung", lektionen: [] }))).toBe("");
  });
  it("MeinZwilling : sans `eingebettet`, le titre et les réglages d'hier ; la vue reste au menu", () => {
    const s = lies("src/modules/tagesbericht/components/MeinZwilling.jsx");
    expect(s).toMatch(/eingebettet = false/);
    expect(s).toMatch(/const titelMz = eingebettet \? MZ_TITEL_LAGE : MZ_TITEL, satzMz = eingebettet \? MZ_SATZ_LAGE : MZ_SATZ;/);
  });
});

describe("② le poids du profil dans la boucle générale", () => {
  it("chaque fait une fois, heures « geschätzt » à 8 h par Schicht, part bornée à 100 %", async () => {
    const a = fall("f1", "schicht_problem"), b = fall("f2", "einweisung_fehlt"), c = fall("f3", "ln_fehlt", { stunden: 16 }), d = fall("f4", "kraftstoff_offen");
    await lade(AN, { faelle: { alle: [a, b, c, d, { ...a }], je: { einsatzleiter: [a, b, fall("f9", "schicht_unbestaetigt")] } } });
    const { profilGewicht, schleifenLast } = await import("../raccord7/stimme.js");
    expect(schleifenLast([a, a, b])).toMatchObject({ stunden: 16, geschaetzt: true, faelle: 2 });
    expect(schleifenLast([c])).toMatchObject({ stunden: 16, geschaetzt: false, faelle: 1 });
    expect(schleifenLast([d])).toMatchObject({ stunden: null, faelle: 1 });
    const g = profilGewicht({ profil: "einsatzleiter", welt: {} });
    expect(g.gelesen).toBe(true);
    expect(g.mein).toMatchObject({ stunden: 24, faelle: 3 });
    expect(g.gesamt).toMatchObject({ stunden: 40, faelle: 5 });   // union : f9 n'était que dans la file du profil
    expect(g.anteil).toBe(60);
    expect(g.anteilFaelle).toBe(60);
    expect(g.glied).toBe("2. Geplant · 3. Bestätigt · 4. Durchgeführt");
  });
  it("23.12 : une semaine n'est pas lue : aucune part d'un total incomplet ; elle revient : la part revient", async () => {
    await lade(AN, { faelle: { alle: [fall("a", "kraftstoff_offen")], je: { lnb: [] } } });
    const { profilGewicht } = await import("../raccord7/stimme.js"), { wocheUngelesenMelden, _planUngelesenVergessen } = await import("../../../lib/planUngelesen.js");
    expect(profilGewicht({ profil: "lnb", welt: {} })).toMatchObject({ gelesen: true, anteilFaelle: 0 });   // un vrai zéro reste zéro
    wocheUngelesenMelden("2026-12-21");
    try { expect(profilGewicht({ profil: "lnb", welt: {} })).toMatchObject({ gelesen: false }); } finally { _planUngelesenVergessen(); }
    expect(profilGewicht({ profil: "lnb", welt: {} })).toMatchObject({ gelesen: true, anteilFaelle: 0 });
  });
  it("monde absent : « nicht gelesen », jamais zéro ; aucun fait : 0 h, part inconnue", async () => {
    await lade(AN, { faelle: { alle: [], je: {} } });
    const { profilGewicht } = await import("../raccord7/stimme.js");
    expect(profilGewicht({ profil: "lnb", welt: null })).toMatchObject({ gelesen: false });
    const g = profilGewicht({ profil: "lnb", welt: {} });
    expect(g).toMatchObject({ gelesen: true, anteil: null, anteilFaelle: null });
    const { GewichtKarte } = await import("../raccord7/ZwillingAccueil.jsx");
    expect(r(h(GewichtKarte, { drole: "lnb", g: { gelesen: false, glied: "5. Nachgewiesen" } }))).toContain("noch nicht gelesen");
    expect(r(h(GewichtKarte, { drole: "lnb", g }))).toContain("nichts blockiert");
  });
});

describe("③ la voix sur un écran sans bande (raccordement 7)", () => {
  it("le Josan-Knopf dit la file entière du profil, sa meilleure action et sa part", async () => {
    const a = fall("f1", "schicht_problem", { text: "Schicht ohne Besetzung", ursache: "Für die Schicht ist niemand eingetragen.", ziel: "plan", anker: "plan.x", stunden: 8 });
    const b = fall("f2", "einweisung_fehlt", { text: "Einweisung fehlt" });
    await lade(AN, { faelle: { alle: [a, b], je: { einsatzleiter: [b, a] } } });
    const ZwillingStimme = (await import("../etape5/ZwillingStimme.jsx")).default;
    const html = r(h(ZwillingStimme, { stand: { profil: "einsatzleiter", view: "lage", welt: {}, band: null }, onGehZu: () => {} }));
    expect(html).toContain("Zwilling · deine ganze Liste");
    expect(html).toContain("2 Punkte warten auf dich · 8 Std. im Spiel");
    expect(html).toContain("Zuerst: Schicht ohne Besetzung");
    expect(html).toContain("niemand eingetragen");
    expect(html).toContain("Dein Anteil an der Gesamtschleife: <b>100 %</b>");
    expect(html).not.toMatch(/undefined|null|NaN|<select|type="date"/);
    // un écran AVEC bande : la voix de l'étape 5b, inchangée
    await lade({ ...AN, "zwilling:modul_band_1213": "an" });
    const ZS = (await import("../etape5/ZwillingStimme.jsx")).default;
    const mit = r(h(ZS, { stand: { profil: "einsatzleiter", view: "plan", welt: {}, band: { anzahl: 1, stunden: null, ungemessen: 0, modul: "Wochenplan", satz: "x", beste: null } } }));
    expect(mit).toContain("Zwilling auf diesem Schirm");
    expect(mit).not.toContain("deine ganze Liste");
  });
  it("la bande dépose le monde aussi sous la seule clé du raccordement 7 (band: null)", () => {
    const s = lies("src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx");
    expect(s).toMatch(/const melden = ein \|\| raccord7An\(\);/);
    expect(s).toMatch(/zwillingMelden\(\{ profil: drole, view, welt, ansichten, band: s \}\)/);
  });
});

describe("④ la bande du Mitarbeiter", () => {
  const kette = { bereiche: [
    { bereich: "schichten", titel: "Schichten", lesbar: true, faeden: [
      { id: "schicht:1", bereich: "schichten", titel: "Schicht bestätigen", detail: "15.12.2026 · Baustelle Nord", zustand: "zu bestätigen", ton: "orange", am: "ma", wer: "Du", seit: "2026-12-12" },
      { id: "schicht-ok", bereich: "schichten", titel: "Bestätigte Schichten", zustand: "bestätigt", ton: "gruen", erledigt: true }] },
    { bereich: "antraege", titel: "Anträge", lesbar: true, faeden: [
      { id: "antrag:k1", bereich: "antraege", titel: "Krankmeldung / AU", zustand: "AU-Bescheinigung fehlt", ton: "orange", am: "ma" },
      { id: "antrag:u1", bereich: "antraege", titel: "Urlaub", zustand: "wartet auf Entscheidung", ton: "blau", am: "buero", wer: "Geschäftsführung" },
      { id: "vorschuss:v1", bereich: "antraege", titel: "Vorschuss", zustand: "genehmigt", ton: "blau", am: "buero", betrag: "200,00 €" }] },
    { bereich: "kraftstoff", titel: "Kraftstoff", lesbar: true, faeden: [
      { id: "kf:1", bereich: "kraftstoff", titel: "Tankbeleg", zustand: "zu prüfen", ton: "blau", am: "buero", wer: "Kraftstoff", betrag: "61,20 €" },
      { id: "kf-abzug:1", bereich: "kraftstoff", titel: "Lohnabzug Kraftstoff", zustand: "geplant", ton: "grau", am: "buero", betrag: "20,00 €" }] },
    { bereich: "netz", titel: "Abläufe", lesbar: false, grund: "nicht lesbar", faeden: [] },
    { bereich: "material", titel: "Material", lesbar: false, grund: "nicht gelesen", faeden: [] }] };
  it("sa Schicht, ses tâches, ce qui le vise — sans montant ni Krankmeldung", async () => {
    await lade(AN);
    const { maStand, naechsteSchicht } = await import("../raccord7/stimme.js");
    const s = maStand(kette);
    expect(s.schicht.map((f) => f.id)).toEqual(["schicht:1"]);
    expect(s.aufgaben.map((f) => f.id)).toEqual(["schicht:1"]);
    expect(s.betrifft.map((f) => f.id)).toEqual(["antrag:u1", "kf:1"]);
    expect(s.naechste.id).toBe("schicht:1");
    expect(s.nichtLesbar).toEqual(["Abläufe"]);
    expect(s.laedt).toBe(1);
    expect(JSON.stringify(s)).not.toMatch(/€|betrag|Krank|Vorschuss|Lohnabzug/);
    expect(naechsteSchicht([{ start: new Date("2026-12-15T07:00:00"), baustelle: "Baustelle Nord", uhrzeit: "07:00-15:30" }])).toEqual({ datum: "2026-12-15", baustelle: "Baustelle Nord", uhrzeit: "07:00-15:30" });
    expect(naechsteSchicht([])).toBeNull();
    const { MaZwillingDarstellung } = await import("../raccord7/MaZwilling.jsx");
    const band = r(h(MaZwillingDarstellung, { s, naechste: { datum: "2026-12-15", baustelle: "Baustelle Nord", uhrzeit: "07:00-15:30" } }));
    expect(band).toContain("Nächste Schicht: Di 15.12. · Baustelle Nord · 07:00-15:30");
    expect(band).toContain("1 bei dir · 2 beim Büro");
    expect(band).toContain("Zuerst: Schicht bestätigen");
    const tiroir = r(h(MaZwillingDarstellung, { s, naechste: null, offen: true }));
    for (const t of ["Meine Schicht", "Meine Aufgaben", "Was mich betrifft", "Im Plan steht gerade keine Schicht für dich.", "Nicht lesbar: Abläufe", "Beträge stehen hier nie."]) expect(tiroir).toContain(t);
    expect(tiroir).toContain('role="dialog"');
    expect(tiroir).not.toMatch(/€|undefined|null|NaN|<select|type="date"|<input/);
  });
  it("jamais en vue empruntée", async () => {
    await lade(AN);
    const MaZwilling = (await import("../raccord7/MaZwilling.jsx")).default;
    expect(r(h(MaZwilling, { daten: { weeks: [] }, me: { id: "m1" }, name: "Testperson A", nurLesen: true }))).toBe("");
  });
});

describe("⑤ l'aperçu d'impact des deux formulaires d'App.jsx", () => {
  it("Einsatztabelle · Person einsetzen / herausnehmen", async () => {
    await lade(AN);
    const { schichtBesetzungImpakt, faelleDerSchicht } = await import("../raccord7/stimme.js");
    const faelle = [fall("s1", "einweisung_fehlt", { sid: "sid-7" }), fall("s2", "material_nicht_bereit", { baustelle: "Baustelle Nord", tag: "2026-12-14" }),
      fall("s3", "unterkunft_fehlt", { baustelle: "Baustelle Nord", tag: "2026-12-18" }), fall("s4", "ln_fehlt", { baustelle: "Baustelle Süd" })];
    expect(faelleDerSchicht(faelle, { sid: "sid-7", baustelle: "Baustelle Nord", datum: "2026-12-14" }).map((e) => e.id).sort()).toEqual(["s1", "s2"]);
    const i = schichtBesetzungImpakt({ schicht: { baustelle: "Baustelle Nord", datum: "2026-12-14", uhrzeit: "07:00-15:30", sid: "sid-7", personen: 2 }, faelle });
    expect(i).toMatchObject({ geste: "schicht_besetzung", schichten: 1, stunden: 8.5 });
    expect(i.optionen.map((o) => o.key)).toEqual(["einsetzen", "herausnehmen"]);
    expect(i.optionen[1].offeneStunden).toBe(8.5);
    expect(i.beruehrt.length).toBe(2);
    const leer = schichtBesetzungImpakt({ schicht: { baustelle: "Baustelle Nord", datum: "2026-12-14", personen: 0 } });
    expect(leer.stunden).toBeNull();
    expect(leer.optionen.find((o) => o.key === "herausnehmen").betroffen).toEqual([]);
    const { DROLE_LABEL } = await import("../../../lib/roles.js");
    for (const o of i.optionen) for (const b of o.betroffen) expect(Object.keys(DROLE_LABEL)).toContain(b.profil);
  });
  it("Urlaub genehmigen : ses Schichten de la période, depuis le plan ; aucun nom ne sort", async () => {
    await lade(AN);
    const { urlaubImpakt, einsaetzeImZeitraum } = await import("../raccord7/stimme.js");
    const zelle = (name, maId = "") => ({ perDay: Array.from({ length: 7 }, (_, d) => (d === 1 || d === 3 ? { gemeldet: name, maId } : {})) });
    const weeks = [{ tag: "KW51", monday: "2026-12-14", blocks: [{ titles: ["Baustelle Nord", "Baustelle Nord", "", "Baustelle Nord", "", "", ""],
      days: Array.from({ length: 7 }, (_, d) => (d === 1 ? { uhrzeit: "07:00-15:30" } : d === 3 ? { uhrzeit: "22:00-06:00" } : {})),
      pers: [zelle("Testperson A", "m1"), zelle("Testperson B", "m2")] }] },
    { tag: "KW01", monday: "2027-01-04", blocks: [] }];
    const e = einsaetzeImZeitraum(weeks, { name: "Testperson A", maId: "m1", von: "2026-12-15", bis: "2026-12-20" });
    expect(e).toEqual([{ baustelle: "Baustelle Nord", datum: "2026-12-15", uhrzeit: "07:00-15:30" }, { baustelle: "Baustelle Nord", datum: "2026-12-17", uhrzeit: "22:00-06:00" }]);
    expect(einsaetzeImZeitraum(weeks, { name: "Testperson A", von: "2026-12-16", bis: "2026-12-16" })).toEqual([]);
    const i = urlaubImpakt({ antrag: { id: "u1", typ: "urlaub", name: "Testperson A", von: "2026-12-15", bis: "2026-12-20" }, einsaetze: e });
    expect(i).toMatchObject({ geste: "urlaub", schichten: 2, stunden: 16.5 });
    expect(i.optionen[0].key).toBe("abgelehnt");   // rangé par effet : ne rien laisser sans couverture d'abord
    expect(i.optionen[1].offeneStunden).toBe(16.5);
    expect(JSON.stringify(i)).not.toContain("Testperson");
    expect(urlaubImpakt({ antrag: { id: "k1", typ: "krank", name: "x", von: "2026-12-15" }, einsaetze: e })).toBeNull();   // santé : jamais
  });
  it("le rendu des deux aperçus (clé AN)", async () => {
    await lade(AN);
    const ImpaktVorschau = (await import("../etape5/ImpaktVorschau.jsx")).default;
    const s = r(h(ImpaktVorschau, { geste: "schicht_besetzung", schicht: { baustelle: "Baustelle Nord", datum: "2026-12-14", uhrzeit: "07:00-15:30", sid: "sid-7", personen: 2 }, welt: {}, profil: "einsatzleiter", lektionen: [] }));
    expect(s).toContain('data-geste="schicht_besetzung"');
    expect(s).toContain("1 Schicht · 8,5 Std. laut Plan mit Pause · 7 Profile betroffen");
    expect(s).toContain("8,5 Std. ohne Besetzung");
    const u = r(h(ImpaktVorschau, { geste: "urlaub", antrag: { id: "u1", typ: "urlaub", name: "Testperson A", von: "2026-12-15", bis: "2026-12-15" }, einsaetze: [{ baustelle: "Baustelle Nord", datum: "2026-12-15", uhrzeit: "07:00-15:30" }], welt: {}, profil: "verwaltung", lektionen: [] }));
    expect(u).toContain('data-geste="urlaub"');
    expect(u).toContain("1 Schicht · 8,5 Std. laut Plan mit Pause · 4 Profile betroffen");
    for (const x of [s, u]) expect(x).not.toMatch(/<select|type="date"|undefined|null|NaN|_[a-z]+_|Testperson/);
  });
});

describe("⑥ App.jsx et la couche", () => {
  it("quatre lignes existantes, aucune ajoutée ; « Einsatz freigeben » (AbwesenheitenView) non touché", () => {
    const app = lies("src/legacy/App.jsx");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(app.split("\n").map((z, i) => (/ImpaktVorschau|MaZwilling/.test(z) ? i + 1 : null)).filter(Boolean)).toEqual([266, 10947, 13596, 19961]);
    expect(lies("src/modules/abwesenheit/components/AbwesenheitenView.jsx")).not.toMatch(/raccord7|ImpaktVorschau/);
    const doc = lies("docs/tagesbericht/Z1R7-APP-PATCH.md");
    expect([...doc.matchAll(/^## Ligne (\d+)$/gm)].map((m) => Number(m[1]))).toEqual([266, 10947, 13596, 19961]);
    expect(lies("src/modules/tagesbericht/__tests__/_patchStand.js")).toMatch(/Z1R7: \{ app: \[266, 10947, 13596, 19961\]/);
    expect(fs.existsSync(path.join(WURZEL, "docs/schalter/zwilling-raccord-7-1213.md"))).toBe(true);
  });
});
