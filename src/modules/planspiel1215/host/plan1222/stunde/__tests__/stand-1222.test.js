// ============================================================
//  PLAN 1222 · STUNDE — l'état réel sur un monde INVENTÉ (les mondes du Leitstand) : conforme au contrat, additions exactes, et la
//  MÊME valeur que le Leitstand, la Lage et « Mein Zwilling ». lib/woche.js est de la paie : la semaine modèle inventée la remplace.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("../../../../../../lib/woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN }));
import * as W from "../../../../../zwillingRegler/__tests__/hotfix-kette-1213.welt.js";
import { daten as weltDaten } from "../../../../../zwillingRegler/__tests__/kette-im-leitstand-1214.welt.js";
vi.setConfig({ testTimeout: 60000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const AN = (...l) => Object.fromEntries(l.map((k) => [k, "an"]));
const PROD = AN("zwilling:leitstand_voll_1213", "zwilling:leitstand_premium_1213", "zwilling:stundenkette_1213", "fix:stundenkette_wahrheit_1213", "zwilling:messung_alles_1213", "zwilling:q1_konzept_1213",
  "zwilling:q3_konzept_1213", "zwilling:q6_konzept_1213", "hotfix:eine_quelle_1216", "hotfix:chiffres_1216", "hotfix:chiffres_lage_1215", "hotfix:chiffres_c_1217", "hotfix:zahlen_1215", "hotfix:anzeige_1214", "zwilling:fristen_wirken_1213", "concept:v2_ecran_lage_1217");
const ALT = AN("concept:v2_ecran_lage_1217", "zwilling:leitstand_voll_1213", "zwilling:stundenkette_1213");
const HEUTE = "2026-12-11", JETZT = new Date("2026-12-11T15:00:00.000Z");
const FAELLE = [
  { id: "f1", regel: "fahrzeug_bedarf", baustelle: W.BAUSTELLEN.A, tag: "2026-12-09", text: "Mitarbeiter A01 (erfunden) ohne Fahrzeug" },
  { id: "f2", regel: "schicht_unbestaetigt", baustelle: W.BAUSTELLEN.E, tag: "2026-12-08", text: "Mitarbeiter E01 (erfunden)" },
  { id: "f3", regel: "unterkunft_fehlt", baustelle: W.BAUSTELLEN.A, tag: "2026-12-12", text: "x" },
  { id: "f4", regel: "kraftstoff_offen", text: "y", anzahl: 3 },
];
const daten = (extra = {}) => ({ ...weltDaten(), kontoFehltMa: [], ...extra });

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../../../../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../../../../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const woche = await import("../../../../../../lib/woche.js");
  if (woche.setBestaetigungsTor) woche.setBestaetigungsTor(W.bestaetigungsTor());
  return { ...(await import("../stand.js")), ...(await import("../_vertrag.js")) };
}
const min = (h) => Math.round(h * 60);
const summe = (l) => l.reduce((s, x) => s + min(x), 0);

describe("l'état réel est conforme au contrat", () => {
  for (const [name, karte] of [["clés de la prod", PROD], ["clés d'hier", ALT]]) for (const faelle of [FAELLE, null]) for (const zeitraum of [null, "vorwoche"]) {
    it(`${name} · cas ${faelle ? "lus" : "pas lus"} · ${zeitraum || "woche"}`, async () => {
      const M = await lade(karte);
      const s = M.standBauen({ daten: daten(), faelle, heute: HEUTE, jetzt: JETZT, zeitraum });
      expect(M.standPruefen(s)).toEqual([]);
      expect(s.schichten.length).toBeGreaterThan(0);
      if (zeitraum) expect(s.summe.verlust).toBeGreaterThanOrEqual(0); else expect(s.summe.verlust).toBeGreaterThan(0);   // la semaine d'avant du monde inventé ne perd rien sous les clés de la prod : ses heures sont prouvées ou offen
      for (const n of ["projekte", "schichten", "organisation"]) expect(s.summe[n].gruende.map((g) => g.text)).not.toContain("nicht zugeordnet");
    });
  }
  it("condition sans cas : 0 seulement si toutes ses règles sont mesurées ; sinon « nicht gelesen » avec la raison", async () => {
    const M = await lade(PROD), bed = (regelStand) => { const s = M.standBauen({ daten: daten(), faelle: [], heute: HEUTE, jetzt: JETZT, regelStand }); expect(M.standPruefen(s)).toEqual([]); return (k) => s.bedingungen.find((b) => b.key === k); };
    const teils = bed({ fahrzeug_tuev_laeuft_ab: "leer", unterkunft_fehlt: "leer", einweisung_fehlt: "offen" });
    expect(teils("unterkunft").messung.ist).toBe(0);
    expect(teils("fahrzeug").messung).toMatchObject({ ist: null }); expect(teils("fahrzeug").messung.nichtGelesen).toBe("noch nicht geprüft: Führerschein, Fahrzeuge"); expect(teils("fahrzeug").faelle).toBe(null);
    expect(teils("einweisung").messung.nichtGelesen).toContain("noch nicht in deiner Liste"); expect(teils("kraftstoff").messung.ist).toBe(null);
  });
  it("le goulot sans cas dit le fait : combien de Schichten, quel jour", async () => {
    const M = await lade(PROD), e = M.standBauen({ daten: daten(), faelle: [], heute: HEUTE, jetzt: JETZT }).engpass;
    expect(e.ursachen.length).toBeGreaterThan(0); expect(e.ursachen[0].text).toMatch(/^\d+ Schicht(en)? (nicht besetzt|nicht bestätigt|nicht durchgeführt|ohne Nachweis): \d\d\.\d\d\.2026/);
  });
  it("LN lus mais aucun jugé : « noch nicht erfasst » avec les heures qui attendent, jamais un Ist ni « nicht gelesen »", async () => {
    const M = await lade(PROD), bau = (lnState) => M.standBauen({ daten: daten({ lnState }), faelle: FAELLE, heute: HEUTE, jetzt: JETZT }), g = bau({}).glieder[4], ohne = bau(null).glieder[4];
    expect(g.nichtErfasstStunden).toBeGreaterThan(0); expect(ohne.nichtErfasstStunden).toBe(undefined);
    expect(bau({}).nichtGelesen.map((x) => x.text).join()).not.toContain("„Nachgewiesen“ nicht gelesen");
    const { stadtModell } = await import("../../bild/stadt.js"), C = stadtModell({ ...bau({}), glieder: bau({}).glieder.map((x) => (x.nr === 5 ? { ...x, messung: M.messung({ nichtGelesen: "Leistungsnachweise" }) } : x)) }).chips.g5;
    expect(C.zeilen[0][0]).toBe("noch nicht erfasst"); expect(C.zeilen[1][0]).toMatch(/Std\. warten$/);
  });
  it("la plage de jours est écrite, et c'est celle du Leitstand", async () => {
    const M = await lade(PROD), bau = (heute, zeitraum) => M.standBauen({ daten: daten(), faelle: FAELLE, heute, jetzt: JETZT, zeitraum }).fenster;
    expect(bau(HEUTE)).toMatchObject({ bis: "2026-12-10", text: "bis gestern" });
    expect(bau("2026-12-07")).toMatchObject({ montag: "2026-11-30", text: "ganze Woche" });   // le lundi, le Leitstand ouvre la semaine passée
    expect(bau("2026-12-07", "woche").text).toBe("noch kein Tag abgeschlossen");
    expect(bau(HEUTE, "vorwoche").text).toBe("ganze Woche");
    expect(bau(HEUTE, "naechste").text).toBe("ganze Woche, Vorschau");
    const A = await lade(ALT);
    expect(A.standBauen({ daten: daten(), faelle: FAELLE, heute: HEUTE, jetzt: JETZT }).fenster).toMatchObject({ bis: HEUTE, text: "bis heute" });
    expect(M.fensterText({ montag: "2026-12-07", bis: "2026-12-09" }, HEUTE)).toBe("bis 09.12.2026");
    expect(M.fensterText(null)).toBe(null);
  });
  it("rien de lu : tout est « nicht gelesen », aucun zéro", async () => {
    const M = await lade(PROD); const s = M.standBauen({ daten: null });
    expect(M.standPruefen(s)).toEqual([]);
    for (const x of [...s.glieder, ...s.bedingungen, ...s.profile]) { expect(x.messung.ist).toBe(null); expect(x.messung.nichtGelesen).toBeTruthy(); }
    expect(s.summe.verlust).toBe(null);
  });
  it("cas pas lus : aucune condition ne dit 0 ; comptes pas lus : System « nicht gelesen »", async () => {
    const M = await lade(PROD);
    const s = M.standBauen({ daten: daten(), faelle: null, heute: HEUTE, jetzt: JETZT });
    expect(s.bedingungen.every((b) => b.messung.ist === null && b.faelle === null)).toBe(true);
    expect(s.profile.every((p) => p.gewicht === null)).toBe(true);
    expect(s.engpass.ursachen).toBe(null);
    const t = M.standBauen({ daten: daten({ kontoFehltMa: null }), faelle: [], heute: HEUTE, jetzt: JETZT });
    expect(t.bedingungen.find((b) => b.key === "system").messung).toMatchObject({ ist: null, nichtGelesen: "Konten der App" });
    expect(t.bedingungen.find((b) => b.key === "material").messung.ist).toBe(0);
  });
});

describe("l'addition exacte", () => {
  it("Unternehmen = Σ Projekte = Σ Schichten = Σ Organisation, à la minute, le reste compris ; le Soll des projets fait celui de l'entreprise", async () => {
    const M = await lade(PROD); const s = M.standBauen({ daten: daten(), faelle: FAELLE, heute: HEUTE, jetzt: JETZT });
    const v = min(s.summe.verlust);
    expect(summe(s.glieder.map((g) => g.verlustStunden))).toBe(v);
    expect(summe(s.projekte.map((p) => p.verlustStunden)) + min(s.summe.projekte.rest)).toBe(v);
    expect(summe(s.schichten.filter((x) => x.gezaehlt && x.verlorenAn).map((x) => x.stunden)) + min(s.summe.schichten.rest)).toBe(v);
    expect(summe(s.summe.organisation.je.map((x) => x.stunden)) + min(s.summe.organisation.rest)).toBe(v);
    for (const g of s.glieder) if (g.messung.soll != null && g.nr !== 6) expect(summe(s.projekte.map((p) => p.glieder[g.nr - 1].messung.soll))).toBe(min(g.messung.soll));
    for (const p of s.projekte) expect(summe(s.schichten.filter((x) => x.gezaehlt && x.verlorenAn && x.projekt === p.id).map((x) => x.stunden)) + summe(p.rest.map((x) => x.stunden))).toBe(min(p.verlustStunden));
  });
  it("chaque Schicht perdue a sa cause (verlustAn, à la minute), et l'arbre de l'organisation est exact sur l'état réel", async () => {
    for (const karte of [PROD, ALT]) {
      const M = await lade(karte); const { organisationBaum, baumPruefen } = await import("../organisation.js"); const s = M.standBauen({ daten: daten(), faelle: FAELLE, heute: HEUTE, jetzt: JETZT });
      for (const x of s.schichten) expect(summe(x.verlustAn.map((v) => v.stunden))).toBe(x.gezaehlt && x.verlorenAn ? min(x.stunden) : 0);
      const b = organisationBaum(s, { vorgaenge: [] }); expect(baumPruefen(b)).toEqual([]); expect(b.stunden).toBe(s.summe.verlust);
    }
    const M = await lade(PROD); const s = M.standBauen({ daten: daten(), faelle: FAELLE, heute: HEUTE, jetzt: JETZT });
    const { leitstandRechnen } = await import("../../../../../zwillingRegler/leitstandPremium/modell.js"); const { verlusteJeGlied } = await import("../../../../../zwillingRegler/leitstand/kette.js");
    const r = leitstandRechnen(daten(), FAELLE, HEUTE, "woche"), je = {};   // le détail « Verlust je Profil » du Leitstand
    for (const g of r.kette.glieder) for (const x of (verlusteJeGlied(g.nr, r.einsaetze, FAELLE, r.gemessen) || { jeProfil: [] }).jeProfil) je[x.profil] = (je[x.profil] || 0) + x.stunden;
    expect(Object.fromEntries(s.summe.organisation.je.map((x) => [x.profil, x.stunden]))).toEqual(je);
  });
  it("un reste non attribuable est montré, avec son nom (enveloppe du contrat : clés d'hier)", async () => {
    const M = await lade(ALT); const s = M.standBauen({ daten: daten(), faelle: FAELLE, heute: HEUTE, jetzt: JETZT });
    expect(s.summe.schichten.rest).not.toBe(0);
    expect(s.summe.schichten.gruende.length).toBeGreaterThan(0);
    for (const g of s.summe.schichten.gruende) expect(g.text).toMatch(/^„|^Rundung$/);
    expect(s.projekte.some((p) => p.rest.length)).toBe(true);
  });
  it("la semaine prochaine (Vorschau) : maillons 1 à 3 seulement, le reste « nicht gelesen »", async () => {
    const M = await lade(PROD); const s = M.standBauen({ daten: daten(), faelle: FAELLE, heute: "2026-12-04", jetzt: new Date("2026-12-04T10:00:00Z"), zeitraum: "naechste" });
    expect(M.standPruefen(s)).toEqual([]); expect(s.kw).toBe("KW 50"); expect(s.fenster.vorschau).toBe(true);
    expect(s.glieder.slice(3).every((g) => g.messung.ist === null)).toBe(true); expect(s.schichten.every((x) => !x.faellig && x.gezaehlt)).toBe(true);
  });
  it("les heures du plan : Σ Schichten comptées = Beauftragt ; aucune Schicht deux fois", async () => {
    const M = await lade(PROD); const s = M.standBauen({ daten: daten(), faelle: FAELLE, heute: HEUTE, jetzt: JETZT });
    expect(summe(s.schichten.filter((x) => x.gezaehlt).map((x) => x.stunden))).toBe(min(s.summe.stunden));
    expect(new Set(s.schichten.map((x) => x.id)).size).toBe(s.schichten.length);
    expect(s.schichten.some((x) => !x.gezaehlt && x.datum > HEUTE)).toBe(true);
  });
  it("verteilen : la somme des parts est le total", async () => {
    const M = await lade(PROD);
    for (const [t, l] of [[10, [3.33, 3.33, 3.34]], [0.1, [0.04, 0.03, 0.03]], [7.8, [7.75]], [0, []]]) expect(Math.round(M.verteilen(t, l).reduce((a, b) => a + b, 0) * 10)).toBe(Math.round((l.length ? t : 0) * 10));
  });
});

describe("la même valeur partout", () => {
  for (const [name, karte] of [["prod", PROD], ["hier", ALT]]) it(`Leitstand, Lage, Planspiel d'aujourd'hui (${name})`, async () => {
    const M = await lade(karte); const d = daten();
    const s = M.standBauen({ daten: d, faelle: FAELLE, heute: HEUTE, jetzt: JETZT });
    const { leitstandRechnen } = await import("../../../../../zwillingRegler/leitstandPremium/modell.js");
    const { lageErgebnis } = await import("../../../../../zwillingRegler/leitstandPremium/lageErgebnis.js");
    const { gliedAnzeige } = await import("../../../../../zwillingRegler/leitstand/kette.js");
    const { ketteAus } = await import("../../../quellenLeser.js");
    for (const r of [leitstandRechnen(d, FAELLE, HEUTE, "woche"), lageErgebnis(d, FAELLE, HEUTE)]) {
      for (const g of r.kette.glieder) { const a = gliedAnzeige(g, String), m = s.glieder[g.nr - 1]; if (a) { expect(m.messung.ist).toBe(a.wert); expect(m.verlustStunden).toBe(g.verlust); } else expect(m.messung.ist == null || m.messung.geschaetzt).toBe(true); }
      expect(s.summe.verlust).toBe(r.kette.luecke);
      expect(s.engpass ? s.engpass.nr : null).toBe(r.kette.engpass);
      for (const b of r.bed) { const m = s.bedingungen.find((x) => x.key === b.key); if (b.gemessen === false) expect(m.messung.ist).toBe(null); else { expect(m.faelle).toBe(b.faelle); if (b.stunden != null) expect(m.messung.ist).toBe(b.stunden); } }
      for (const p of s.profile) expect(p.gewicht).toBe(r.gewichte[p.key] ? r.gewichte[p.key].gewicht : 0);
      if (r.kette.sollLuecke) for (const g of s.glieder) if (r.kette.sollLuecke[g.nr]) expect(g.messung.abstandStunden).toBeCloseTo(r.kette.sollLuecke[g.nr], 5);
    }
    const v = ketteAus(d, HEUTE);
    expect(v.kette.engpass).toBe(s.engpass ? s.engpass.nr : null); expect(v.kw).toBe(s.kw);
  });
  it("Mein Zwilling (poids et goulot de wocheQuelle)", async () => {
    const M = await lade(PROD); const d = daten();
    const { wocheQuelle } = await import("../../../../../zwillingRegler/quelle/zahlenQuelle1216.js");
    const q = wocheQuelle(d, FAELLE, HEUTE, "woche"), s = M.standBauen({ daten: d, faelle: FAELLE, heute: HEUTE, jetzt: JETZT });
    expect(s.engpass).toMatchObject({ nr: q.engpass.nr, regel: q.engpass.regel, stunden: q.engpass.stunden });
    for (const p of s.profile) expect(p.gewicht).toBe(q.gewichte[p.key] ? q.gewichte[p.key].gewicht : 0);
  });
});

describe("les objectifs = « Mein Zwilling › Mein Regelkreis »", () => {
  it("même stand, mêmes cas, mêmes heures que profilZieleVoll ; aucun nom ; calculés seulement à la lecture", async () => {
    const M = await lade(PROD); const d = daten(); const { zieleDesProfils, zieleAnhaengen } = await import("../ziele.js");
    const { profilZieleVoll } = await import("../../../../../zwillingRegler/leitstand/ziele.js"); const { ketteVoll } = await import("../../../../../zwillingRegler/leitstand/kette.js");
    for (const profil of ["einsatzleiter", "unterkunft", "chefin", "lnb"]) {
      const v = ketteVoll(d.weeks, { lnState: d.lnState, istState: d.istState, projekte: d.projekte, stand: d.stand, vorschau: false, wahr: d.wahr });
      const soll = profilZieleVoll(profil, { gelesen: true, aufgaben: FAELLE, stumm: [] }, { heute: HEUTE, jetzt: JETZT.toISOString(), fristen: d.fristen, quellen: d.quellen, einsaetze: v.einsaetze });
      const r = zieleDesProfils({ profil, daten: d, faelle: FAELLE, heute: HEUTE, jetzt: JETZT });
      expect(r.ziele.map((z) => [z.id, z.stand, z.faelle, z.stunden])).toEqual(soll.ziele.map((z) => [z.id, z.stand, z.faelle ?? null, z.stunden ?? null]));
      expect(JSON.stringify(r)).not.toContain("Mitarbeiter ");
      expect(zieleDesProfils({ profil, daten: d, faelle: null, heute: HEUTE, jetzt: JETZT }).ziele.some((z) => z.stand === "erreicht")).toBe(false);
    }
    const s = M.standBauen({ daten: d, faelle: FAELLE, heute: HEUTE, jetzt: JETZT }); const rechnen = vi.fn(() => ({ ziele: [{ id: "a" }], aktionen: [], alleWahr: false }));
    zieleAnhaengen(s, { profil: "qm" }, rechnen); expect(rechnen).not.toHaveBeenCalled();
    const q = s.profile.find((p) => p.key === "qm"); expect(q.ziele).toEqual([{ id: "a" }]); void q.ziele; expect(rechnen).toHaveBeenCalledTimes(1);
    expect(s.profile.find((p) => p.key === "lnb").ziele).toEqual([]);
  });
});
describe("le goulot expliqué, l'origine, les garde-fous", () => {
  it("chaque Soll dit son rang ; la Leitung passe devant", async () => {
    const M = await lade(PROD);
    const s = M.standBauen({ daten: daten({ soll: { soll: [{ ziel: "glied:3", einheit: "anteil", wert: 0.9, stand: "2026-12-01T08:00:00Z", art: "bestaetigt" }] } }), faelle: FAELLE, heute: HEUTE, jetzt: JETZT });
    expect(s.glieder[2].messung.sollHerkunft).toMatchObject({ rang: 1, key: "leitung", stand: "2026-12-01T08:00:00Z" });
    for (const g of s.glieder.slice(1)) expect(g.messung.sollHerkunft.rang).toBeGreaterThan(0);
  });
  it("le goulot a son chemin et ses causes, sans aucun nom de personne dans tout l'état", async () => {
    const M = await lade(PROD); const s = M.standBauen({ daten: daten(), faelle: FAELLE, heute: HEUTE, jetzt: JETZT });
    expect(s.engpass.wege.length).toBeGreaterThan(0); expect(Array.isArray(s.engpass.ursachen)).toBe(true);
    expect(s.glieder.filter((g) => g.engpass)).toHaveLength(1);
    const an = {}; for (const x of s.schichten.filter((x) => x.gezaehlt && x.verlorenAn === s.engpass.nr)) for (const v of x.verlustAn) an[v.profil] = (an[v.profil] || 0) + v.stunden;
    const aus = {}; for (const u of s.engpass.ursachen) aus[u.profil] = (aus[u.profil] || 0) + u.stunden;
    expect(aus).toEqual(an);   // la cause et la Schicht nomment le même profil
    expect(s.glieder.filter((g) => g.nochNichtFaellig).every((g) => g.messung.soll === 0)).toBe(true); expect(s.glieder[4].nochNichtFaellig).toBe(true);
    expect(JSON.stringify(s)).not.toContain("Mitarbeiter ");
  });
  it("Lohn : jamais un chiffre par projet ni par Schicht", async () => {
    const M = await lade(PROD); const s = M.standBauen({ daten: daten(), faelle: FAELLE, heute: HEUTE, jetzt: JETZT });
    for (const p of s.projekte) expect(p.glieder[5].messung).toMatchObject({ soll: null, ist: null });
    expect(s.schichten.every((x) => x.stufen[6] === null)).toBe(true);
  });
  it("la mesure manque : l'historique du Leitstand donne une valeur « geschätzt », jamais le goulot", async () => {
    const M = await lade(PROD);
    const zeilen = ["2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30"].flatMap((montag) => [[1, 400], [2, 400], [3, 390], [4, 380], [5, 300], [6, 280]].map(([glied, stunden]) => ({ montag, glied, stunden })));
    const s = M.standBauen({ daten: daten({ istState: null, historie: { zeilen } }), faelle: FAELLE, heute: HEUTE, jetzt: JETZT });
    expect(M.standPruefen(s)).toEqual([]);
    const g6 = s.glieder[5]; expect(g6.messung.geschaetzt).toBe(true); expect(g6.messung.istQuelle).toMatch(/^Schätzung/); expect(g6.engpass).toBe(false);
    expect(s.glieder.slice(1).some((g) => g.messung.sollHerkunft.key === "historie")).toBe(true);
  });
  it("les constats arrivent tard : l'observateur estime à côté de l'Ist prouvé, sans le remplacer", async () => {
    const M = await lade(PROD); const d = daten(); const { namensSchluessel } = await import("../../../../../../lib/format.js");
    const durch = {};   // KW 50, lundi–mercredi : constat le lendemain matin ; jeudi–vendredi : pas encore
    for (const w of d.weeks) w.blocks.forEach((b, bi) => b.pers.forEach((p, pi) => Object.entries(p.perDay).forEach(([t, x]) => {
      if (w.tag === W.W50 && +t > 2) return; const k = `${w.tag}_${namensSchluessel(x.gemeldet)}`; const iso = new Date(Date.parse(`${w.monday}T00:00:00Z`) + (+t + 1) * 864e5 + (t === "0" ? 60 : 8) * 36e5).toISOString();
      (durch[k] ||= { schichten: {} }).schichten[`b${bi}:t${t}:p${pi}`] = { st: "durchgefuehrt", ts: iso };
    })));
    const s = M.standBauen({ daten: { ...d, wahr: { ...d.wahr, durch } }, faelle: FAELLE, heute: HEUTE, jetzt: JETZT });
    const g = s.glieder[3];
    expect(g.totzeit.medianStunden).toBeGreaterThan(0); expect(g.messung.geschaetzt).toBe(false);
    expect(g.schaetzung).toBeTruthy(); expect(g.schaetzung.ist).toBeGreaterThanOrEqual(g.schaetzung.von); expect(g.schaetzung.text).toContain("geschätzt");
    expect(M.standPruefen(s)).toEqual([]);
  });
  it("`gemerkt` (plusieurs profils d'un même passage) : le même état et les mêmes objectifs, au caractère près, quelle que soit la file", async () => {
    const M = await lade(PROD), Z = await import("../ziele.js"), d = daten();
    const merk = new Map(); let rechnet = 0; const gemerkt = (n, fn) => { if (!merk.has(n)) { rechnet += 1; merk.set(n, fn()); } return merk.get(n); };
    const bau = (faelle, zeitraum, o) => { const s = M.standBauen({ daten: d, faelle, heute: HEUTE, jetzt: JETZT, zeitraum, conf2: {}, wa: {}, ...o });
      return JSON.stringify([s, Z.zieleDesProfils({ profil: "fuhrpark", daten: d, faelle, heute: HEUTE, jetzt: JETZT, ...o })]); };
    const faelle = [FAELLE, null, [], FAELLE.slice(0, 1)], zeiten = [null, "vorwoche", "naechste"];
    for (const z of zeiten) for (const f of faelle) expect(bau(f, z, { gemerkt })).toBe(bau(f, z, {}));
    // ce qui est gardé n'est jamais modifié : gelé, le même calcul passe et rend la même chose
    const eis = (x) => { if (x && typeof x === "object" && !Object.isFrozen(x)) { Object.freeze(x); for (const v of x instanceof Map ? x.values() : Object.values(x)) eis(v); } }; for (const [k, v] of merk) if (/^(leit|bed|uhr)\|/.test(k)) eis(v); expect([...merk.keys()].filter((k) => /^(leit|bed|uhr)\|/.test(k)).length).toBeGreaterThan(3);
    for (const z of zeiten) for (const f of faelle) expect(bau(f, z, { gemerkt })).toBe(bau(f, z, {}));
    const n = rechnet; for (const z of zeiten) bau(FAELLE, z, { gemerkt }); expect(rechnet).toBe(n);
    expect(bau(FAELLE, null, {})).not.toBe(bau(null, null, {}));   // la file change bien l'état : la comparaison n'est pas vide
  });
});
