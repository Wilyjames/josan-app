// ============================================================
//  Z1 · CONTRE-AUDIT Q1 (13.12.2026, HF2) — LES QUATRE MANQUES CORRIGÉS SOUS zwilling:q1_konzept_1213.
//   ① clé AUS (absente, « aus », « AN », « true ») : chaque fonction touchée rend exactement ce qu'elle rendait — les
//      paramètres neufs (engpass, fristen) sont ignorés ; la condition System reste « nicht gemessen » ; le Leitstand ne
//      montre aucun bloc Bilanz. (Les bancs q1-kapitel-3/4 restent les témoins de l'écart, clé éteinte.)
//   ② #47 · le goulot commande : ce qui débloque le maillon goulot passe devant (exceptions et actions de chaque profil).
//   ③ #42 · la condition Système : une Schicht planifiée d'une personne sans compte = heures bloquées (aucun nom).
//   ④ #57 · rang 3 du Soll : les échéances (Bestätigung, Durchführung, LN) donnent le Soll des maillons 3, 4, 5.
//   ⑤ #33 · le bilan referme la boucle : hält / Nachtrag nötig, et le plafond par semaine jusqu'à la fin.
//   ⑥ l'écran : le bloc « Bilanz schließt den Kreis » au Leitstand (vue d'hier et modèle premium), clé AN seulement.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import * as K2 from "./hotfix-kette-1213.welt.js";

const LS = "zwilling:leitstand_voll_1213";
const Q1 = "zwilling:q1_konzept_1213";
const JETZT = "2026-12-13T08:00:00.000Z";
vi.setConfig({ testTimeout: 180000 });

async function lade(karte = {}) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const text = (html) => html.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

// Schichten inventées (semaine du lundi 07.12.2026) : deux personnes, lundi à jeudi, 8 h chacune
const E = (sid, iso, maId, stunden = 8) => ({ e: { id: `e-${sid}`, name: `Person ${maId}`, maId }, sid, iso, stunden, geplant: true, baustelle: "Baustelle A" });
const EINSAETZE = [
  E("s1", "2026-12-07", "ma-1"), E("s2", "2026-12-08", "ma-1"), E("s3", "2026-12-09", "ma-2"), E("s4", "2026-12-10", "ma-2"),
];
const FAELLE = [
  { id: "u", regel: "unterkunft_fehlt", text: "Unterkunft fehlt", sid: "s1", aktion: { view: "unterkunft" } },
  { id: "b", regel: "schicht_unbestaetigt", text: "Schicht unbestätigt", sid: "s3", aktion: { view: "unbest" } },
];
const projekt = (abgerufen) => ({
  id: "p1", titel: "Projekt Erfunden", name: "Projekt Erfunden", baustellen: ["Baustelle A"], sollStunden: { BAE: 100 },
  zeitraum: { von: "2026-12-07", bis: "2026-12-18" },
  lose: [{ id: "l1", positionen: [{ nr: "01.01.0010", einheit: "h", kurztext: "[h] Einsatz", mengeLV: 100 }],
    abrufe: [{ datum: "2026-12-08", mengen: { "01.01.0010": abgerufen } }] }],
});

describe("① clé AUS : rien ne change", () => {
  for (const wert of [undefined, "aus", "AN", "true"]) {
    it(`clé ${wert === undefined ? "absente" : `« ${wert} »`} : paramètres neufs ignorés, System non mesuré, pas de bilan`, async () => {
      await lade({ [LS]: "an", ...(wert === undefined ? {} : { [Q1]: wert }) });
      const { ausnahmen } = await import("../leitstand/ausnahmen.js");
      const { profilZieleVoll } = await import("../leitstand/ziele.js");
      const { sollJeGliederVoll } = await import("../leitstand/kette.js");
      const { bedingungenMessen } = await import("../stundenKette.js");
      const { q1Rechnen } = await import("../q1Konzept/rechnen.js");
      const { systemFaelle, fristenSoll } = await import("../q1Konzept/q1Konzept.js");
      expect(ausnahmen(FAELLE, { einsaetze: EINSAETZE, engpass: 3 })).toEqual(ausnahmen(FAELLE, { einsaetze: EINSAETZE }));
      const k = { gelesen: true, aufgaben: FAELLE };
      expect(profilZieleVoll("einsatzleiter", k, { heute: "2026-12-10", einsaetze: EINSAETZE, engpass: 3 }))
        .toEqual(profilZieleVoll("einsatzleiter", k, { heute: "2026-12-10", einsaetze: EINSAETZE }));
      const fr = fristenSoll(EINSAETZE, "2026-12-10");
      expect(sollJeGliederVoll([], {}, { fristen: fr })).toEqual(sollJeGliederVoll([], {}));
      const sys = bedingungenMessen([...FAELLE, ...systemFaelle(["ma-1"], EINSAETZE)], EINSAETZE).find((b) => b.key === "system");
      expect(sys).toMatchObject({ gemessen: false, stunden: null, faelle: null });
      expect(q1Rechnen({ kontoFehltMa: ["ma-1"], projekte: [projekt(60)] }, FAELLE, { kette: { engpass: 3 }, einsaetze: EINSAETZE }, "2026-12-10")).toBeNull();
    });
  }
});

describe("② #47 · le goulot commande (clé AN)", () => {
  it("les exceptions qui débloquent le maillon goulot passent devant ; sans goulot, l'ordre d'hier", async () => {
    await lade({ [LS]: "an", [Q1]: "an" });
    const { ausnahmen } = await import("../leitstand/ausnahmen.js");
    const hier = ausnahmen(FAELLE, { einsaetze: EINSAETZE });
    expect(hier[0].regel).toBe("unterkunft_fehlt");                                   // à égalité d'heures, l'ordre de la file
    expect(ausnahmen(FAELLE, { einsaetze: EINSAETZE, engpass: 3 })[0].regel).toBe("schicht_unbestaetigt");   // goulot Bestätigt
    expect(ausnahmen(FAELLE, { einsaetze: EINSAETZE, engpass: 2 })[0].regel).toBe("unterkunft_fehlt");      // goulot Geplant
    expect(ausnahmen(FAELLE, { einsaetze: EINSAETZE, engpass: null })).toEqual(hier);
  });
  it("chez chaque profil : les trois actions du jour mettent le goulot d'abord", async () => {
    await lade({ [LS]: "an", [Q1]: "an" });
    const { profilZieleVoll } = await import("../leitstand/ziele.js");
    const k = { gelesen: true, aufgaben: FAELLE };
    for (const profil of ["einsatzleiter", "chefin", "unterkunft"]) {
      const r1 = profilZieleVoll(profil, k, { heute: "2026-12-10", einsaetze: EINSAETZE, engpass: 3 });
      if (r1.aktionen.length > 1) expect(r1.aktionen[0].regel, profil).toBe("schicht_unbestaetigt");
    }
  });
  it("chaque règle de la file connue porte son maillon ; une règle inconnue n'en a pas", async () => {
    await lade({ [Q1]: "an" });
    const { REGEL_GLIED, gliedDerRegel } = await import("../q1Konzept/q1Konzept.js");
    const { OPTIONEN } = await import("../leitstand/ausnahmen.js");
    for (const regel of Object.keys(OPTIONEN).filter((x) => !x.startsWith("aufgabe_") && x !== "kraftstoff_offen")) expect(REGEL_GLIED[regel], regel).toBeGreaterThanOrEqual(2);
    expect(gliedDerRegel("ln_fehlt")).toBe(5);
    expect(gliedDerRegel("rien")).toBeNull();
  });
});

describe("③ #42 · la condition Système (clé AN)", () => {
  it("une Schicht planifiée d'une personne sans compte = heures bloquées de l'Administrator ; aucun nom dans le fait", async () => {
    await lade({ [LS]: "an", [Q1]: "an" });
    const { systemFaelle } = await import("../q1Konzept/q1Konzept.js");
    const { bedingungenMessen } = await import("../stundenKette.js");
    const sys = systemFaelle(["ma-1"], EINSAETZE);
    expect(sys.map((f) => f.sid)).toEqual(["s1", "s2"]);
    expect(JSON.stringify(sys)).not.toMatch(/Person/);
    const b = bedingungenMessen(sys, EINSAETZE).find((x) => x.key === "system");
    expect(b).toMatchObject({ profil: "master", faelle: 2, stunden: 16, einheit: "h" });
    expect(bedingungenMessen([], EINSAETZE).find((x) => x.key === "system")).toMatchObject({ faelle: 0, stunden: null });   // mesurée, rien de bloqué
    expect(systemFaelle([], EINSAETZE)).toEqual([]);
    expect(systemFaelle(["ma-9"], EINSAETZE)).toEqual([]);
  });
  it("l'exception « konto_fehlt » a deux options, dont l'écran des comptes", async () => {
    await lade({ [LS]: "an", [Q1]: "an" });
    const { systemFaelle } = await import("../q1Konzept/q1Konzept.js");
    const { ausnahmen } = await import("../leitstand/ausnahmen.js");
    const a = ausnahmen(systemFaelle(["ma-2"], EINSAETZE), { einsaetze: EINSAETZE });
    expect(a[0]).toMatchObject({ regel: "konto_fehlt", stunden: 16 });
    expect(a[0].optionen.map((o) => o.view)).toEqual(expect.arrayContaining(["konto", "plan"]));
  });
});

describe("④ #57 · rang 3 du Soll : les échéances (clé AN)", () => {
  it("la part des heures planifiées dont l'échéance est passée, par maillon (3 : X jours avant ; 4 : le jour ; 5 : X jours ouvrés après la semaine)", async () => {
    await lade({ [Q1]: "an" });
    const { fristenSoll, faelligAm } = await import("../q1Konzept/q1Konzept.js");
    expect(faelligAm(3, "2026-12-10")).toBe("2026-12-08");
    expect(faelligAm(5, "2026-12-08")).toBe("2026-12-16");                             // vendredi 11.12 + 3 jours ouvrés
    const s = fristenSoll(EINSAETZE, "2026-12-08");
    expect(s[3]).toMatchObject({ wert: 1, faellig_h: 32 });                            // toutes : la Schicht du 10 est due le 08
    expect(s[4]).toMatchObject({ wert: 0.5, faellig_h: 16 });                          // 07 et 08
    expect(s[5]).toMatchObject({ wert: 0, faellig_h: 0 });                             // LN dus le 16
    expect(fristenSoll(EINSAETZE, "2026-12-08", { plan_bestaetigt: 0 })[3].wert).toBe(0.5);   // la Frist réglée agit
    expect(fristenSoll([], "2026-12-08")).toEqual({});
  });
  it("sollJeGliederVoll : rang 3 sur les maillons 3, 4, 5 ; la Leitung (rang 1) prime ; 2, 6, 7 gardent leur source", async () => {
    await lade({ [LS]: "an", [Q1]: "an" });
    const { sollJeGliederVoll } = await import("../leitstand/kette.js");
    const { fristenSoll } = await import("../q1Konzept/q1Konzept.js");
    const fr = fristenSoll(EINSAETZE, "2026-12-10");
    const s = sollJeGliederVoll([], {}, { fristen: fr });
    for (const nr of [3, 4, 5]) expect(s[nr], String(nr)).toMatchObject({ quelle: "fristen", rang: 3, wert: fr[nr].wert });
    for (const nr of [2, 6, 7]) expect(s[nr].quelle, String(nr)).toBe("start");
    const l = sollJeGliederVoll([{ ziel: "glied:4", wert: 0.9, einheit: "anteil", art: "ersetzt" }], {}, { fristen: fr });
    expect(l[4]).toMatchObject({ quelle: "leitung", rang: 1, wert: 0.9 });
  });
});

describe("⑤ #33 · le bilan referme la boucle (clé AN)", () => {
  it("hält / Nachtrag nötig, projection et plafond par semaine jusqu'à la fin", async () => {
    await lade({ [LS]: "an", [Q1]: "an" });
    const { q1Rechnen } = await import("../q1Konzept/rechnen.js");
    const v = { kette: { engpass: null }, einsaetze: EINSAETZE };
    const ok = q1Rechnen({ projekte: [projekt(6)] }, [], v, "2026-12-10").bilanz;
    expect(ok).toHaveLength(1);
    expect(ok[0]).toMatchObject({ urteil: "haelt", soll_h: 100, verbraucht_h: 6, zeitAnteil: 0.4, prognose_h: 15, rest_h: 94, restWochen: 1.2, plafond_h_je_woche: 78.3 });
    const zu = q1Rechnen({ projekte: [projekt(60)] }, [], v, "2026-12-10").bilanz[0];
    expect(zu).toMatchObject({ urteil: "nachtrag", prognose_h: 150, rest_h: 40, plafond_h_je_woche: 33.3 });
    expect(zu.text).toContain("Nachtrag nötig");
    expect(q1Rechnen({ projekte: [{ id: "x", titel: "Ohne Zeitraum", lose: [] }] }, [], v, "2026-12-10").bilanz).toEqual([]);
  });
  it("aucun prix : seules des heures sortent", async () => {
    await lade({ [LS]: "an", [Q1]: "an" });
    const { q1Rechnen } = await import("../q1Konzept/rechnen.js");
    const p = projekt(60); p.lose[0].positionen[0].ep = 55.5;
    const b = q1Rechnen({ projekte: [p] }, [], { kette: {}, einsaetze: [] }, "2026-12-10").bilanz[0];
    expect(JSON.stringify(b)).not.toMatch(/55[.,]5|€|EUR/);
  });
});

describe("⑥ l'écran du Leitstand", () => {
  const daten = (extra = {}) => ({ weeks: [], lnState: {}, istState: {}, projekte: [projekt(60)], soll: { soll: [], darf_regeln: true },
    historie: { zeilen: [] }, fristen: [], quellen: {}, stand: JETZT, kontoFehltMa: ["ma-1"], ...extra });
  it("clé AN : le bloc « Bilanz schließt den Kreis » avec « Nachtrag nötig » ; clé AUS : rien", async () => {
    await lade({ [LS]: "an", [Q1]: "an" });
    let { LeitstandAnsicht } = await import("../leitstand/Leitstand.jsx");
    const an = r(h(LeitstandAnsicht, { daten: daten(), faelle: [], heute: "2026-12-10", jetzt: new Date(JETZT), darf: true, porten: {} }));
    expect(an).toContain('data-anker="zwilling.leitstand.bilanz"');
    expect(text(an)).toContain("Bilanz schließt den Kreis");
    expect(text(an)).toContain("Nachtrag nötig");
    expect(an).not.toMatch(/<select|type="date"/);
    await lade({ [LS]: "an" });
    ({ LeitstandAnsicht } = await import("../leitstand/Leitstand.jsx"));
    const aus = r(h(LeitstandAnsicht, { daten: daten(), faelle: [], heute: "2026-12-10", jetzt: new Date(JETZT), darf: true, porten: {} }));
    expect(aus).not.toContain("zwilling.leitstand.bilanz");
    const ohneFeld = r(h(LeitstandAnsicht, { daten: daten({ kontoFehltMa: undefined }), faelle: [], heute: "2026-12-10", jetzt: new Date(JETZT), darf: true, porten: {} }));
    expect(aus).toBe(ohneFeld);   // le champ lu sous la clé ne change rien clé AUS
  });
  it("le modèle premium (leitstandRechnen) porte le même bilan et le même ordre que la vue d'hier", async () => {
    await lade({ [LS]: "an", [Q1]: "an" });
    const { leitstandRechnen } = await import("../leitstandPremium/modell.js");
    const r1 = leitstandRechnen(daten(), FAELLE, "2026-12-10");
    expect(r1.bilanz[0]).toMatchObject({ urteil: "nachtrag" });
    await lade({ [LS]: "an" });
    const { leitstandRechnen: aus } = await import("../leitstandPremium/modell.js");
    expect(aus(daten(), FAELLE, "2026-12-10").bilanz).toBeUndefined();
  });
});

describe("⑦ #47 (décision Z1, 13.12) · le goulot = le plus grand écart au Soll", () => {
  const kette = (wirksam) => ({ luecke: 0, glieder: [1, 2, 3, 4, 5, 6, 7].map((nr, i) => ({ nr, label: `G${nr}`, gemessen: wirksam[i] != null, wirksam: wirksam[i] ?? null,
    verlust: i > 0 && wirksam[i] != null ? Math.max(0, wirksam[i - 1] - wirksam[i]) : 0 })), engpass: 5 });
  const S = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { wert: v }]));
  it("le maillon le plus loin sous Soll × maillon 1 ; Soll 0 % jamais ; aucun sous son Soll : pas de goulot", async () => {
    await lade({ [Q1]: "an" });
    const { engpassNachSoll, ketteMitSollEngpass } = await import("../q1Konzept/q1Konzept.js");
    // 100 h commandées ; maillon 3 : 90 h pour 97 → 7 h ; maillon 5 : 20 h pour Soll 0 → jamais ; maillon 4 : 80 pour 97 → 17 h
    expect(engpassNachSoll(kette([100, 100, 90, 80, 20]), S({ 2: 1, 3: 0.97, 4: 0.97, 5: 0 }))).toEqual({ engpass: 4, luecke_h: 17 });
    expect(engpassNachSoll(kette([100, 100, 100, 100, 20]), S({ 2: 1, 3: 0.97, 4: 0.97, 5: 0 }))).toEqual({ engpass: null, luecke_h: null });
    expect(engpassNachSoll(kette([null]), S({ 2: 1 }))).toEqual({ engpass: null, luecke_h: null });
    const est = kette([100, 100, 90, 80, 20]); est.glieder[3] = { ...est.glieder[3], geschaetzt: true };   // maillon 4 estimé
    expect(engpassNachSoll(est, S({ 2: 1, 3: 0.97, 4: 0.97, 5: 0 }))).toEqual({ engpass: 3, luecke_h: 7 });   // jamais une estimation
    const k = ketteMitSollEngpass(kette([100, 100, 100, 100, 20]), S({ 5: 0 }));
    expect(k).toMatchObject({ engpass: null, engpassLuecke: null });
    expect(k.glieder).toHaveLength(7);
  });
  it("le Leitstand (modèle premium) : clé AN, goulot du Soll et ses mots ; clé AUS, la chaîne d'hier sans champ neuf", async () => {
    const daten = { weeks: K2.wochen(), lnState: K2.lnState(), istState: {}, projekte: [], soll: { soll: [], darf_regeln: true }, historie: { zeilen: [] }, fristen: [], quellen: {}, stand: K2.JETZT };
    await lade({ [LS]: "an" });
    let M = await import("../leitstandPremium/modell.js");
    const aus = M.leitstandRechnen(daten, [], "2026-12-13");
    expect("engpassLuecke" in aus.kette).toBe(false);
    expect(aus.kette.engpass).toBe(5);                                   // hier : la plus grande perte brute (LN)
    expect(M.heldSatz(aus)).not.toHaveProperty("nachSoll");
    await lade({ [LS]: "an", [Q1]: "an" });
    M = await import("../leitstandPremium/modell.js");
    const an = M.leitstandRechnen(daten, [], "2026-12-13");
    expect(an.kette.engpass).not.toBe(5);                                // le dimanche, les LN de la semaine ne sont pas encore dus
    expect("engpassLuecke" in an.kette).toBe(true);
    const kachel = an.kacheln.find((x) => x.key === "engpass");
    expect(kachel.unter).toMatch(an.kette.engpass ? /h unter Soll$/ : /^kein Glied unter Soll$/);
    expect(M.heldSatz(an)).toMatchObject({ nachSoll: true });
  });
});
