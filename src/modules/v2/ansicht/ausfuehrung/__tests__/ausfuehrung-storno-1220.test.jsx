// ============================================================
//  LOT concept:v2_storno_bedingungen_1220 (20.12.2026, compte 3) — concept 14.4, l. 1043 : « si le décideur renonce, vérifier si
//  la voiture peut être annulée, à quel coût et avec quelle autorisation ».
//  ① pur : modulVonAblauf, stornoBedingung, verzichtBedingungen (ausfuehrung/storno1220.js), stornoZeilen (ansicht) ;
//  ② clé AUS : référence = l'écran rendu clé du lot ABSENTE, même processus ; « aus », « AUS », « », « AN », « true », valeurs
//     illisibles et un lecteur qui lève lui sont identiques (arbre, texte, appels). Le TEXTE de V2Ausfuehrung.jsx est seulement
//     LU pour compter ses lignes marquées « storno1220 » (le lot n'ajoute que ces 2 lignes) : aucun fichier écrit, aucun git ;
//  ③ clé AN : les lignes « Bei Verzicht » ; coût « Preis nicht festgelegt », condition non lue « nicht gelesen » ; aucun appel
//     de plus que clé AUS, rien n'est annulé. Données inventées pour le banc seulement. UTC et Europe/Berlin.
// ============================================================
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { AUSFUEHRUNG_SCHALTER, STORNO_BEDINGUNGEN_SCHALTER, stornoBedingungenAn } from "../schalter.js";
import { SPEICHER_SCHALTER } from "../../../dossier/speicher.js";
import { modulVonAblauf, stornoBedingung, verzichtBedingungen, PREIS_NICHT_FESTGELEGT } from "../../../ausfuehrung/storno1220.js";
import { stornoZeilen } from "../storno1220.js";
import { V2Ausfuehrung } from "../V2Ausfuehrung.jsx";

const SCHIRM = join(dirname(fileURLToPath(import.meta.url)), "..", "V2Ausfuehrung.jsx");
const MARKE = "/*storno1220*/";
/** Le TEXTE de l'écran seulement (rien écrit, rien importé) : le lot n'y ajoute que ses lignes marquées. */
const marken = readFileSync(SCHIRM, "utf8").split("\n").filter((l) => l.includes(MARKE)).length;
afterEach(() => abbauen());

const BASIS = [AUSFUEHRUNG_SCHALTER, SPEICHER_SCHALTER];
const karte = (an) => (k) => an.includes(k);
const AUS = karte(BASIS);   // la référence : la clé du lot ABSENTE, même processus
const VARIANTEN = Object.freeze({ aus: "aus", AUS: "AUS", leer: "", AN: "AN", true: "true", objet: Object.freeze({ an: true }), nan: Number.NaN, undef: undefined });
const variante = (w) => (k) => (k === STORNO_BEDINGUNGEN_SCHALTER ? w : BASIS.includes(k));
const LEVE = (k) => { if (k === STORNO_BEDINGUNGEN_SCHALTER) throw new Error("illisible"); return BASIS.includes(k); };
const AUS_VARIANTEN = [...Object.values(VARIANTEN).map(variante), LEVE];
const AN = karte([...BASIS, STORNO_BEDINGUNGEN_SCHALTER]);

const grund = { phase: "entschieden", mandat: { ziel: "Schicht B besetzt" }, entschieden_am: "2026-12-18T20:05:00Z", diagnose: { quellen: {}, fehlendeLesung: [] }, verlauf: [], effekt: "wartet_ja", gewaehlt: "o1" };
const D_BETT = { ...grund, id: "ent-0000000000000001", objekt: "Baustelle B-7", optionen: [{ id: "o1", name: "Bett A" }, { id: "o2", name: "Bett B" }],
  auftrag: { id: "a1", geste: "u.bett", ablauf: "D5.unterkunft.fristenGlocken", status: "fehler", ausgefuehrt_am: null } };
const D_AUTO = { ...grund, id: "ent-0000000000000002", objekt: "Baustelle B-7", optionen: [{ id: "o1", name: "Auto" }],
  auftrag: { id: "a2", geste: "f.auto", ablauf: "D5.fuhrpark.fahrzeugVorschlagUebernehmen", status: "ausgefuehrt", ausgefuehrt_am: "2026-12-18T21:30:00Z" } };
const D_ZIMMER = { ...grund, id: "ent-0000000000000003", objekt: "Baustelle B-7", optionen: [{ id: "o1", name: "Zimmer Nord" }],
  auftrag: { id: "a3", geste: "u.zimmer", ablauf: "D5.unterkunft.fristenGlocken", status: "ausgefuehrt", ausgefuehrt_am: "2026-12-18T22:00:00Z" } };
const D_INFO = { ...grund, id: "ent-0000000000000004", objekt: "Baustelle B-7", optionen: [{ id: "o1", name: "Team informieren" }],
  auftrag: { id: "a4", geste: "n.info", ablauf: "D3.komm.info", status: "ausgefuehrt", ausgefuehrt_am: "2026-12-19T07:00:00Z" } };
const D_ALLEIN = { ...grund, id: "ent-0000000000000005", objekt: "Baustelle C-1", optionen: [{ id: "o1", name: "Bett C" }],
  auftrag: { id: "a5", geste: "u.bett", ablauf: "D5.unterkunft.fristenGlocken", status: "fehler", ausgefuehrt_am: null } };
const ALLE = [D_BETT, D_AUTO, D_ZIMMER, D_INFO, D_ALLEIN];
const GESTEN = { "f.auto": { id: "f.auto", text: "Fahrzeug zuteilen", rueckgaengig: async () => ({}) }, "u.zimmer": { id: "u.zimmer", text: "Zimmer zuteilen", rueckgaengig: async () => ({}) },
  "n.info": { id: "n.info", text: "Info an das Team senden" }, "u.bett": { id: "u.bett", text: "Bett anfragen" } };
const gesteVon = (id) => GESTEN[id] || null;

const Z_AUTO = "Bei Verzicht — Auto: stornierbar ja, über Rückgängig (eine neue, dokumentierte Operation) · Kosten: Preis nicht festgelegt · Berechtigung: nur das Büro (wie Rückgängig) · Fuhrpark: keine Stornobedingung gespeichert · nicht gelesen";
const Z_ZIMMER = "Bei Verzicht — Zimmer Nord: stornierbar ja, über Rückgängig (eine neue, dokumentierte Operation) · Kosten: Preis nicht festgelegt · Berechtigung: nur das Büro (wie Rückgängig) · Unterkunft: stornieren nur vor Vertragsbeginn und ohne erfasste Zahlung, sonst Vertrag beenden (Kündigungsfrist) · betroffener Vertrag: nicht gelesen";
const Z_INFO = "Bei Verzicht — Team informieren: stornierbar nein, nur eine Korrektur · Kosten: Preis nicht festgelegt · Berechtigung: nur das Büro (wie Rückgängig) · Bedingung des Moduls: nicht gelesen";

function welt() {
  const aufrufe = [];
  const dienste = {
    rpc: async (name) => { aufrufe.push(name); return name === "zwilling_entscheidungen_lesen" ? ALLE.map((d) => ({ ...d })) : { fehler: true, code: "42883" }; },
    gesteVon,
    ja: async () => { aufrufe.push("ja"); return { lief: true }; }, nein: async () => { aufrufe.push("nein"); return { lief: true }; },
    rueckgaengig: async () => { aufrufe.push("rueckgaengig"); return { lief: true }; },
    auftragLesen: async () => { aufrufe.push("auftragLesen"); return null; },
  };
  return { dienste, aufrufe };
}
const bild = (r) => JSON.stringify(r.alle.map((k) => [k.tag, Object.entries(k.props || {}).filter(([p, v]) => p !== "children" && ["string", "number", "boolean"].includes(typeof v)).sort(([a], [b]) => (a < b ? -1 : 1)), r.text(k)]));
async function szene(k, klicks = []) {
  const w = welt();
  const el = createElement(V2Ausfuehrung, { dienste: w.dienste, karte: k, adresse: "" });
  let r = zeichnen(el); await ruhe(); await ruhe(); r = zeichnen(el);
  const stufen = [{ bild: bild(r), text: r.allesText() }];
  for (const x of klicks) {
    const b = r.finde((kk) => kk.tag === "button" && r.text(kk) === x);
    expect(b.length).toBeGreaterThan(0);
    await b[0].props.onClick(); await ruhe(); await ruhe(); r = zeichnen(el);
    stufen.push({ bild: bild(r), text: r.allesText() });
  }
  abbauen();
  return { stufen, aufrufe: w.aufrufe };
}

describe("① pur", () => {
  it("le module se lit du nom de l'Ablauf de l'ordre ; sinon rien", () => {
    expect(modulVonAblauf("D5.unterkunft.fristenGlocken")).toBe("unterkunft");
    expect(modulVonAblauf("D5.fuhrpark.tuevFrist")).toBe("fuhrpark");
    expect(modulVonAblauf("")).toBe("");
    expect(modulVonAblauf(null)).toBe("");
    expect(modulVonAblauf("unterkunft")).toBe("");
  });
  it("annulable selon le geste ; coût jamais inventé ; autorisation = le droit existant ; condition non lue = nicht gelesen", () => {
    expect(stornoBedingung(D_AUTO, GESTEN["f.auto"])).toEqual({ name: "Auto", moeglich: "ja, über Rückgängig (eine neue, dokumentierte Operation)", kosten: PREIS_NICHT_FESTGELEGT,
      berechtigung: "nur das Büro (wie Rückgängig)", bedingung: "Fuhrpark: keine Stornobedingung gespeichert · nicht gelesen" });
    expect(stornoBedingung(D_INFO, GESTEN["n.info"]).moeglich).toBe("nein, nur eine Korrektur");
    expect(stornoBedingung(D_AUTO, null).moeglich).toBe("nicht gelesen (Geste nicht gelesen)");
    expect(stornoBedingung(D_BETT, GESTEN["u.bett"]).moeglich).toBe("nicht gelesen (nicht ausgeführt)");
    expect(stornoBedingung({ ...D_AUTO, auftrag: { ...D_AUTO.auftrag, ablauf: null } }, GESTEN["f.auto"]).bedingung).toBe("Bedingung des Moduls: nicht gelesen");
    expect(PREIS_NICHT_FESTGELEGT).toBe("Preis nicht festgelegt");
  });
  it("renoncement : seulement pour un dossier tombé, sur ce qui a été exécuté pour le même objet", () => {
    expect(verzichtBedingungen(D_BETT, ALLE, gesteVon).map((b) => b.name)).toEqual(["Auto", "Zimmer Nord", "Team informieren"]);
    expect(verzichtBedingungen(D_AUTO, ALLE, gesteVon)).toBe(null);
    expect(verzichtBedingungen(D_ALLEIN, ALLE, gesteVon)).toEqual([]);
    expect(verzichtBedingungen(D_BETT, ALLE, () => { throw new Error("x"); }).map((b) => b.moeglich)).toEqual(["nicht gelesen (Geste nicht gelesen)", "nicht gelesen (Geste nicht gelesen)", "nicht gelesen (Geste nicht gelesen)"]);
    expect(stornoZeilen(AN, D_BETT, { alle: ALLE, gesteVon })).toEqual([Z_AUTO, Z_ZIMMER, Z_INFO]);
    expect(stornoZeilen(AN, D_ALLEIN, { alle: ALLE, gesteVon })).toEqual(["Bei Verzicht: nichts Ausgeführtes zum selben Objekt zu stornieren"]);
    expect(stornoZeilen(AN, D_AUTO, { alle: ALLE, gesteVon })).toEqual([]);
  });
});

describe("② clé AUS = l'écran rendu clé absente", () => {
  it("le TEXTE de l'écran ne porte que les 2 lignes marquées du lot ; toute variante → AUS ; lignes inertes ([])", () => {
    expect(marken).toBe(2);
    expect(stornoBedingungenAn(AUS)).toBe(false);
    expect(stornoBedingungenAn(AN)).toBe(true);
    for (const k of AUS_VARIANTEN) {
      expect(stornoBedingungenAn(k)).toBe(false);
      for (const x of ALLE) expect(stornoZeilen(k, x, { alle: ALLE, gesteVon })).toEqual([]);
    }
  });
  it("arbre, texte et journal des appels identiques, avant et après « Rückgängig … »", async () => {
    for (const klicks of [[], ["Rückgängig …"], ["Rückgängig …", "Abbrechen"]]) {
      const v = await szene(AUS, klicks);
      for (const k of AUS_VARIANTEN) {
        const n = await szene(k, klicks);
        expect(n.stufen).toEqual(v.stufen);
        expect(n.aufrufe).toEqual(v.aufrufe);
      }
      expect(v.stufen[0].text).not.toContain("Bei Verzicht");
    }
  });
});

describe("③ clé AN : conditions d'annulation montrées, rien n'est annulé", () => {
  it("les lignes « Bei Verzicht » du dossier tombé ; aucun appel de plus que clé AUS", async () => {
    const an = await szene(AN, ["Rückgängig …"]);
    const aus = await szene(AUS, ["Rückgängig …"]);
    for (const z of [Z_AUTO, Z_ZIMMER, Z_INFO, "Bei Verzicht: nichts Ausgeführtes zum selben Objekt zu stornieren"]) expect(an.stufen[0].text).toContain(z);
    expect(an.aufrufe).toEqual(aus.aufrufe);
    expect(an.aufrufe.filter((x) => x !== "zwilling_entscheidungen_lesen")).toEqual([]);
  });
  it("aucun id technique, aucun montant, aucun nom d'Ablauf à l'écran", async () => {
    const s = await szene(AN);
    for (const st of s.stufen) { expect(st.text).not.toMatch(/\ba[1-5]\b|ent-0|u\.bett|f\.auto|n\.info|D5\.|D3\./); expect(st.text).not.toMatch(/€/); }
  });
});
