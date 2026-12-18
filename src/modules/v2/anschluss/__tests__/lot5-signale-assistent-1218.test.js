// V2-RACCORD LOT 5 (plan 1217) — 12.3 : verdicts réels → « Meine Signale » par la porte SIGNALE ; 15.3 : Josan lit le modèle V2.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { echtStand } from "./_echtWelt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { appStandMelden, _appStandLeeren } from "../appStand.js";
import { V2_SIGNALE, V2_ASSISTENT, v2SignaleAn, v2AssistentAn } from "../schalter.js";
import { v2Signale, meineV2Signale, ereignisseAusEchten } from "../signale.js";
import { v2MeineSignale } from "../signaleTor.js";
import { V2_DOMAENE, v2Antworten, v2DomaeneDazu, standAusWelt } from "../assistent.js";
import { meinZwillingSignale } from "../../../signale1216/anbindung.js";
import { aktiveDomaenen, wissenStellen, ALLE_DOMAENEN } from "../../../../lib/assistent/wissen/stellen.js";
import { alsProfil } from "./_rechte.js";
alsProfil("chefin");   // LOT 4e : les écrans, Josan et Meine Signale passent par le filtre de droits du profil courant (GF)

const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); });
const MITTWOCH_NEIN = () => { const s = echtStand(); for (const [id, t] of Object.entries(s.verf)) if (id !== "e04") t["2026-12-16"] = "nein"; return s; };
const OST_MI = "KW51-2026|2|2";
const min = (iso) => Math.floor(Date.parse(iso) / 60000);
const DI_MITTAG = min("2026-12-15T11:00:00Z");     // avant la Schicht Ost du mercredi 6 Uhr (Berlin)
const MI_ABEND = min("2026-12-16T17:00:00Z");      // après l'échéance
const NAMEN = /MA-0\d|e0\d/;

describe("① 12.3 — les signaux des verdicts réels (pur)", () => {
  it("seule une Schicht « nicht möglich » fait un événement « nicht_verfuegbar » ; « zu bestätigen » : rien", () => {
    expect(v2Signale(echtStand(), { jetzt: DI_MITTAG }).signale).toEqual([]);
    const { signale, dossiers } = v2Signale(MITTWOCH_NEIN(), { jetzt: DI_MITTAG });
    expect(dossiers).toHaveLength(1);
    expect(dossiers[0]).toMatchObject({ quelle: `schicht:schicht|${OST_MI}`, gesundheit: true, reagieren: ["chefin", "einsatzleiter"] });
    expect(signale.map((s) => s.an.profil)).toEqual(["chefin", "einsatzleiter"]);
    expect(signale.every((s) => s.ort === "mein_zwilling" && s.was === "Schicht ohne Besetzung" && s.eskalation === null)).toBe(true);
  });
  it("sans `jetzt` : erreur (aucune horloge dans le module pur)", () => {
    expect(() => v2Signale(echtStand(), {})).toThrow(/jetzt/);
  });
  it("les lignes de « Meine Signale » : canal still, aucun nom, qui agit, avant quand", () => {
    const r = v2Signale(MITTWOCH_NEIN(), { jetzt: DI_MITTAG });
    const ch = meineV2Signale(r, "chefin");
    expect(ch).toEqual([{ typ: `v2:signal:dossier:schicht:schicht|${OST_MI.toLowerCase()}|chefin`, signalName: "Schicht ohne Besetzung · Ost · Mi 16.12., 6–14 Uhr",
      funktion: "ohne Ton · du handelst · bis Mi 16.12., 6 Uhr", kanal: "still", ablauf: null, v2: true }]);
    expect(meineV2Signale(r, "einsatzleiter")[0].funktion).toBe("ohne Ton · handelt: chefin · bis Mi 16.12., 6 Uhr");
    expect(meineV2Signale(r, "mitarbeiter")).toEqual([]);
    expect(meineV2Signale(r, "lohn")).toEqual([]);
    expect(meineV2Signale(r, "")).toEqual([]);
    expect(JSON.stringify(meineV2Signale(r, "chefin"))).not.toMatch(NAMEN);
  });
  it("à l'échéance : la chefin agit déjà, pas d'escalade de plus ; toujours still", () => {
    const r = v2Signale(MITTWOCH_NEIN(), { jetzt: MI_ABEND });
    expect(r.signale.every((s) => s.eskalation === null)).toBe(true);
    expect(meineV2Signale(r, "chefin").every((z) => z.kanal === "still")).toBe(true);
  });
  it("une réponse « ergebnis_geprueft » retire la ligne", () => {
    const d = v2Signale(MITTWOCH_NEIN(), { jetzt: DI_MITTAG }).dossiers[0];
    const r = v2Signale(MITTWOCH_NEIN(), { jetzt: DI_MITTAG, marken: { [`${d.id}|chefin`]: { ergebnisGeprueft: true } } });
    expect(r.signale.find((s) => s.an.profil === "chefin").zustand).toBe("ergebnis_geprueft");
    expect(meineV2Signale(r, "chefin")).toEqual([]);
    expect(meineV2Signale(r, "einsatzleiter")).toHaveLength(1);
  });
  it("ereignisseAusEchten : les autres états et domaines sans incident ne font rien", () => {
    expect(ereignisseAusEchten([{ zustand: "zu_bestaetigen", segment: { von: 0, bis: 60 }, engagementId: "x" }, null, {}])).toEqual([]);
  });
});

describe("② 12.3 — la porte existante de SIGNALE (meinZwillingSignale)", () => {
  const R = { ok: true, signale: [] };
  it("clé AUS : la liste d'hier, à l'identique, même avec un état réel déposé", () => {
    karte({ "concept:signale_v2_1216": "an", "concept:v2_echte_daten_1217": "an" });
    appStandMelden(MITTWOCH_NEIN());
    expect(v2SignaleAn()).toBe(false);
    expect(v2MeineSignale("chefin")).toEqual([]);
    const avec = meinZwillingSignale(R, "chefin", true);
    expect(avec.signale.some((s) => String(s.typ).startsWith("v2:"))).toBe(false);
    expect(meinZwillingSignale(R, "chefin", false)).toBe(R);
  });
  it("clé AN : les lignes V2 s'ajoutent APRÈS celles de SIGNALE, canal still, sans état réel : rien", () => {
    karte({ "concept:signale_v2_1216": "an", "concept:v2_echte_daten_1217": "an", [V2_SIGNALE]: "an" });
    const vorher = meinZwillingSignale(R, "chefin", true).signale;
    expect(v2MeineSignale("chefin")).toEqual([]);              // aucun état déposé
    appStandMelden(MITTWOCH_NEIN());
    const nach = meinZwillingSignale(R, "chefin", true).signale;
    expect(nach.slice(0, vorher.length)).toEqual(vorher);
    const v2 = nach.slice(vorher.length);
    expect(v2.length).toBeGreaterThan(0);
    expect(v2.every((s) => s.kanal === "still" && s.typ.startsWith("v2:"))).toBe(true);
    expect(v2MeineSignale("chefin", { jetzt: () => DI_MITTAG })).toHaveLength(1);
  });
  it("jamais d'exception : état cassé → []", () => {
    expect(v2MeineSignale("chefin", { an: () => true, stand: () => ({ weeks: "kaputt" }), jetzt: () => DI_MITTAG })).toEqual([]);
    expect(v2MeineSignale("chefin", { an: () => { throw new Error("x"); } })).toEqual([]);
  });
});

describe("③ 15.3 — Josan lit le modèle V2", () => {
  const welt = (s, jetzt = new Date(DI_MITTAG * 60000)) => ({ data: { weeks: s.weeks, stammdaten: s.sd }, verfuegbarkeit: s.verf, antraege: s.antraege, qualis: s.qualis, jetzt });
  it("le domaine respecte le contrat des domaines", () => {
    expect(Object.keys(V2_DOMAENE).sort()).toEqual(["ansicht", "beispiel", "id", "leser", "objekte", "quelle", "titel"]);
    expect(Object.keys(V2_DOMAENE.objekte).sort()).toEqual(["de", "en", "fr", "pl", "ro", "tr"]);
    expect(ALLE_DOMAENEN.some((d) => d.id === V2_DOMAENE.id)).toBe(false);
    expect(V2_DOMAENE.ansicht).toBe("plan");
  });
  it("clé AUS : aktiveDomaenen() rend la même liste (même objet) ; AN : le domaine V2 devant", () => {
    expect(v2AssistentAn()).toBe(false);
    expect(aktiveDomaenen()).toBe(ALLE_DOMAENEN);
    karte({ [V2_ASSISTENT]: "an" });
    expect(aktiveDomaenen()[0]).toBe(V2_DOMAENE);
    expect(aktiveDomaenen().slice(1)).toEqual(ALLE_DOMAENEN);
    const l = [1, 2];
    expect(v2DomaeneDazu(l, () => false)).toBe(l);
    expect(v2DomaeneDazu(l, () => { throw new Error("x"); })).toBe(l);
  });
  it("la réponse : comptes du moteur, cadre T-D, rien exécuté, limites dites", () => {
    const a = v2Antworten({ text: "Welche Schichten sind diese Woche nicht möglich?" }, welt(MITTWOCH_NEIN()));
    expect(a.gemessen).toBe(true);
    expect(a.kopf).toBe("Diese Woche: 5 Schichten · 1 nicht möglich · 4 zu bestätigen · 1 Doppelbelegung.");
    expect(a.zeilen.map((z) => z.text)).toEqual(["Nicht möglich: Ost · Mi 16.12., 6–14 Uhr · fehlt 1 × 150", "Zweimal eingeplant: MA-01 · Mo 14.12., 22–6 Uhr (Nord und Süd)",
      "V1 (Machbarkeit): nicht gelesen"]);   // LOT 4f : la réponse V1 à côté (outil wochePruefen non injecté ici)
    expect(a.rahmen).toMatchObject({ ausgefuehrt: false, vollstaendig: true, fehlendeDaten: ["Mitarbeiter-Dokumente nicht gelesen", "Schulungen nicht gelesen"] });   // LOT 4b : Qualifikationen/Abwesenheiten lues par les juges sans paie
    expect(a.grenze).toMatch(/Josan führt nichts aus.*Nicht gelesen: Mitarbeiter-Dokumente, Schulungen — solange ist kein Verdikt „bereit“/);
    expect(a.ziel).toEqual({ view: "plan" });
  });
  it("une demande d'action : rien exécuté ; investissement : P0/P1 sans coût", () => {
    expect(v2Antworten({ text: "Trag die Verstärkung jetzt ein" }, welt(MITTWOCH_NEIN())).kopf).toMatch(/Ausführen kann ich das nicht/);
    const inv = v2Antworten({ text: "Lohnt es sich, mehr Personal kaufen zu investieren?" }, welt(MITTWOCH_NEIN()));
    expect(inv.zeilen.filter((z) => !z.v1).at(-1).text).toBe("Mit Verstärkung je offenem Posten: Posten besetzt 9 von 10 → 10 von 10 (Kopie, Kosten nicht gemessen)");
    expect(JSON.stringify(inv)).not.toMatch(/€/);
  });
  it("Wochenplan non chargé : gemessen false, le manque dit", () => {
    expect(standAusWelt({})).toBeNull();
    const a = v2Antworten({ text: "verdikte" }, {});
    expect(a).toMatchObject({ gemessen: false, zeilen: [] });
    expect(a.rahmen.fehlendeDaten).toContain("Wochenplan nicht gelesen");
  });
  it("par la porte de Josan : clé AN : la chefin reçoit la réponse V2 ; clé AUS : jamais", () => {
    karte({ [V2_ASSISTENT]: "an" });
    const r = wissenStellen("Welche Verdikte sind diese Woche nicht möglich?", { drole: "chefin" }, welt(MITTWOCH_NEIN()));
    expect(r.antwort).toMatchObject({ domain: "v2_verdikte", gemessen: true });
    schalterLeserSetzen(null);
    const r0 = wissenStellen("Welche Verdikte sind diese Woche nicht möglich?", { drole: "chefin" }, welt(MITTWOCH_NEIN()));
    expect(r0 && r0.antwort && r0.antwort.domain).not.toBe("v2_verdikte");
  });
});

describe("④ gardes", () => {
  const src = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  it("aucun envoi : ni fetch, ni supabase, ni Push, ni son dans les modules du lot", () => {
    for (const f of ["../signale.js", "../signaleTor.js", "../assistent.js"]) expect(src(f)).not.toMatch(/fetch\(|supabase|\.from\(|new Audio|Notification|sendPush|insert\(/);
  });
  it("les deux portes : lignes complétées, aucune ligne ajoutée", () => {
    expect(src("../../../signale1216/anbindung.js").split("\n").filter((l) => /v2MeineSignale/.test(l))).toHaveLength(2);
    expect(src("../../../../lib/assistent/wissen/stellen.js").split("\n").filter((l) => /v2DomaeneDazu/.test(l))).toHaveLength(2);
  });
});
