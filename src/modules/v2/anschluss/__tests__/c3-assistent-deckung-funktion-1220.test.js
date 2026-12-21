// Lot c3/v2-assistent-deckung-funktion-1220 — concept 15.3 (l. 1176, 15-29) : « déficit estimé de N journées-personnes par fonction », postes contrôlés par bloc.
// AUS : deckungFunktionLesen rend null, JSON identique à l'exécution entre clé absente (référence, même processus), « aus », « AN » et lecteur illisible,
// même quand une prévision existe (welt.abdeckung, carte du Wochenplan). AN : la Deckung de la semaine montrée, prise seulement dans un calcul déjà fait ; sinon « nicht gelesen ».
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { echtStand } from "./_echtWelt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { planAbdeckungMelden, _planAbdeckungZuruecksetzen, HF_CHIFFRES_EINSATZ_SCHALTER } from "../../../../lib/hotfixChiffresEinsatz1215.js";
import { v2Antworten, V2_DOMAENE } from "../assistent.js";
import { deckungFunktionLesen, deckungFunktionAn, isoWoche, wocheAusAbdeckung, fehlendMit, DECKUNG_FUNKTION_SCHALTER, FEHLT_ALT } from "../assistentDeckungFunktion1220.js";
import { alsProfil } from "./_rechte.js";
alsProfil("chefin");

let aktuell = null;
const karte = (k) => { aktuell = k; schalterLeserSetzen(() => k); };
// Référence « avant » = la MÊME fonction, clé du lot absente, le reste de la carte inchangé : calculée à l'exécution, rien de figé.
const ohneLot = (f) => { const k = aktuell; const sans = k ? Object.fromEntries(Object.entries(k).filter(([n]) => n !== DECKUNG_FUNKTION_SCHALTER)) : null; schalterLeserSetzen(sans ? () => sans : null); try { return f(); } finally { schalterLeserSetzen(k ? () => k : null); } };
afterEach(() => { aktuell = null; schalterLeserSetzen(null); _planAbdeckungZuruecksetzen(); });

const DI_MITTAG = Date.parse("2026-12-15T11:00:00Z");
const MITTWOCH_NEIN = () => { const s = echtStand(); for (const [id, t] of Object.entries(s.verf)) if (id !== "e04") t["2026-12-16"] = "nein"; return s; };
const welt = (extra = {}, s = MITTWOCH_NEIN()) => ({ data: { weeks: s.weeks, stammdaten: s.sd }, verfuegbarkeit: s.verf, antraege: s.antraege, qualis: s.qualis, jetzt: new Date(DI_MITTAG), ...extra });
// Prévision de banc (forme abdeckung4Wochen), inventée pour le banc seulement.
const ABD = (kw = 51, isoJahr = 2026, stand = "gemessen") => ({ stand, wochen: [{ kw, isoJahr, bedarf: 80, kapazitaet: 27, defizit: 53, funktionen: [{ funktion: "SIPO", defizit: 30 }, { funktion: "SAKRA", defizit: 23 }], unsicher: 4 }] });
const EINSTELLEN = ["Personal einstellen?", "Soll ich neue Mitarbeiter einstellen?", "Als Übung: mehr Personal einstellen", "Mach: Personal einstellen"];
const json = (w) => JSON.stringify([...EINSTELLEN, "Welche Schichten sind diese Woche nicht möglich?"].map((text) => v2Antworten({ text }, w)));

describe("AUS = octet de la prod", () => {
  for (const [name, extra, store] of [["sans prévision", {}, false], ["welt.abdeckung", { abdeckung: ABD() }, false], ["carte du Wochenplan", {}, true], ["welt.deckung de l'hôte", { deckung: { personentageFehlen: 7, kw: "51" } }, false]]) {
    it(`${name} : clé absente, « aus », « AN » → même JSON (référence calculée à l'exécution)`, () => {
      const basis = store ? { [HF_CHIFFRES_EINSATZ_SCHALTER]: "an" } : {};
      karte({ ...basis }); if (store) planAbdeckungMelden(ABD());
      const absent = json(welt(extra));
      karte({ ...basis, [DECKUNG_FUNKTION_SCHALTER]: "aus" }); expect(json(welt(extra))).toBe(absent);
      karte({ ...basis, [DECKUNG_FUNKTION_SCHALTER]: "AN" }); expect(json(welt(extra))).toBe(absent);
    });
  }
  it("lecteur de clés illisible : même JSON que sans carte", () => {
    const absent = json(welt({ abdeckung: ABD() }));
    schalterLeserSetzen(() => { throw new Error("illisible"); }); expect(json(welt({ abdeckung: ABD() }))).toBe(absent);
  });
  it("la clé est AUS par défaut : null, sans lire la carte du Wochenplan ; fehlendMit rend la MÊME liste", () => {
    expect(deckungFunktionAn()).toBe(false);
    let gelesen = 0;
    expect(deckungFunktionLesen(welt({ abdeckung: ABD() }), { von: "2026-12-14" }, { plan: () => { gelesen += 1; return null; } })).toBeNull();
    expect(deckungFunktionLesen(welt(), { von: "2026-12-14" }, { an: () => { throw new Error("x"); }, plan: () => { gelesen += 1; return null; } })).toBeNull();
    expect(gelesen).toBe(0);
    const l = [FEHLT_ALT]; expect(fehlendMit(l, null)).toBe(l);
  });
  it("le lecteur du domaine (enveloppe mitRahmenLeser) rend le même JSON, clé absente ou « aus »", () => {
    const f = () => JSON.stringify(EINSTELLEN.map((text) => V2_DOMAENE.leser({ text }, welt({ abdeckung: ABD() }))));
    const absent = f(); karte({ [DECKUNG_FUNKTION_SCHALTER]: "aus" }); expect(f()).toBe(absent);
  });
});

describe("AN : la Deckung par fonction de la semaine montrée (15-29)", () => {
  it("prévision fournie par l'hôte : N Personentage par fonction, chiffre « motor », semaine nommée, rien d'autre ne change", () => {
    karte({ [DECKUNG_FUNKTION_SCHALTER]: "an" });
    const w = welt({ abdeckung: ABD() });
    const a = v2Antworten({ text: "Personal einstellen?" }, w), v = ohneLot(() => v2Antworten({ text: "Personal einstellen?" }, w));
    const texte = a.zeilen.map((z) => z.text);
    expect(texte.some((t) => /^53 Personentage fehlen rechnerisch · KW 51/.test(t))).toBe(true);
    expect(texte).toContain("Je Funktion (KW 51/2026): SIPO 30 · SAKRA 23 Personentage");
    expect(texte).toContain("Davon unsicher: 4 Personentage (Angaben noch offen)");
    expect(texte).toContain("Quelle: Prognose des Assistenten");
    expect(a.rahmen.zahlen).toContainEqual({ name: "Personentage fehlen", wert: 53, einheit: "", quelle: "motor" });
    expect(a.rahmen.fehlendeDaten).not.toContain(FEHLT_ALT);
    expect(v.rahmen.fehlendeDaten).toContain(FEHLT_ALT);
    expect(a.ziel).toEqual(v.ziel); expect(a.rahmen.ausgefuehrt).toBe(false);
    expect(JSON.stringify(a)).not.toMatch(/Person MA-0|e0\d/);
  });
  it("carte « Abdeckung » du Wochenplan déjà calculée dans la session : lue, source dite", () => {
    karte({ [DECKUNG_FUNKTION_SCHALTER]: "an", [HF_CHIFFRES_EINSATZ_SCHALTER]: "an" });
    planAbdeckungMelden(ABD());
    const a = v2Antworten({ text: "Personal einstellen?" }, welt());
    expect(a.zeilen.map((z) => z.text)).toContain("Quelle: Prognose des Wochenplans");
    expect(a.rahmen.zahlen.find((z) => z.name === "Personentage fehlen").wert).toBe(53);
  });
  it("aucune prévision déjà calculée : « nicht gelesen », la lecture qui manque est dite, aucun chiffre", () => {
    karte({ [DECKUNG_FUNKTION_SCHALTER]: "an" });
    const a = v2Antworten({ text: "Personal einstellen?" }, welt());
    expect(a.zeilen.map((z) => z.text)).toContain("Deckung je Funktion: nicht gelesen");
    expect(a.rahmen.fehlendeDaten).toContain("Deckung je Funktion nicht gelesen: die Prognose für KW 51/2026 ist hier noch nicht berechnet (erst im Wochenplan)");
    expect(a.rahmen.fehlendeDaten).not.toContain(FEHLT_ALT);
    expect(a.rahmen.zahlen.some((z) => z.name === "Personentage fehlen")).toBe(false);
  });
  it("prévision d'une AUTRE semaine (KW ou année) ou non mesurée : « nicht gelesen », jamais une autre semaine", () => {
    karte({ [DECKUNG_FUNKTION_SCHALTER]: "an" });
    for (const abdeckung of [ABD(52), ABD(51, 2025), ABD(51, 2026, "nicht_gemessen"), { rechnet: true, wochen: ABD().wochen }, { stand: "gemessen", wochen: [{ kw: 51, isoJahr: 2026, defizit: "x" }] }]) {
      const a = v2Antworten({ text: "Personal einstellen?" }, welt({ abdeckung }));
      expect(a.rahmen.zahlen.some((z) => z.name === "Personentage fehlen")).toBe(false);
      expect(a.rahmen.fehlendeDaten.some((x) => x.startsWith("Deckung je Funktion nicht gelesen: "))).toBe(true);
    }
  });
  it("déficit 0 : « rechnerisch gedeckt » ; prévision partielle : dite", () => {
    const r = deckungFunktionLesen(null, { von: "2026-12-14" }, { an: () => true, plan: () => ({ a: { stand: "teilweise", wochen: [{ kw: 51, isoJahr: 2026, defizit: 0, funktionen: [], unsicher: 0 }] } }) });
    expect(r.deckung).toEqual({ personentageFehlen: 0, kw: "51", funktionen: [] });
    expect(r.zeilen.map((z) => z.text)).toEqual(["Je Funktion (KW 51/2026): rechnerisch gedeckt", "Quelle: Prognose des Wochenplans · teilweise gemessen"]);
  });
  it("hôte qui fournit déjà welt.deckung et aucune prévision : la valeur de l'hôte reste (rien n'est écrasé par « nicht gelesen »)", () => {
    karte({ [DECKUNG_FUNKTION_SCHALTER]: "an" });
    const w = welt({ deckung: { personentageFehlen: 7, kw: "51" } });
    const a = v2Antworten({ text: "Personal einstellen?" }, w), v = ohneLot(() => v2Antworten({ text: "Personal einstellen?" }, w));
    expect(a.rahmen.zahlen).toEqual(v.rahmen.zahlen);
    expect(a.rahmen.fehlendeDaten).toEqual(v.rahmen.fehlendeDaten);
    expect(a.zeilen).toEqual(v.zeilen);
  });
  it("profil sans la vue « plan » : même refus que la prod", () => {
    karte({ [DECKUNG_FUNKTION_SCHALTER]: "an" });
    const w = welt({ abdeckung: ABD(), leser: { profil: "mitarbeiter", gelesen: true, darf: { plan: false } } });
    expect(JSON.stringify(v2Antworten({ text: "Personal einstellen?" }, w))).toBe(JSON.stringify(ohneLot(() => v2Antworten({ text: "Personal einstellen?" }, w))));
  });
  it("isoWoche : KW ISO correctes (bords d'année)", () => {
    expect(isoWoche("2026-12-14")).toEqual({ kw: 51, jahr: 2026 });
    expect(isoWoche("2026-12-28")).toEqual({ kw: 53, jahr: 2026 });
    expect(isoWoche("2027-01-04")).toEqual({ kw: 1, jahr: 2027 });
    expect(isoWoche("2025-12-29")).toEqual({ kw: 1, jahr: 2026 });
    expect(isoWoche("x")).toBeNull();
    expect(wocheAusAbdeckung(null, { kw: 51, jahr: 2026 })).toBeNull();
  });
  it("aucune écriture, aucun réseau, aucun import de la prévision V1 : le module est pur", () => {
    const src = readFileSync(new URL("../assistentDeckungFunktion1220.js", import.meta.url), "utf8");
    expect(/fetch|supabase|localStorage|sessionStorage|insert|update\(|upsert|rpc\(|bedarfsprognose"|bedarfsprognose\.js/.test(src)).toBe(false);
  });
});
