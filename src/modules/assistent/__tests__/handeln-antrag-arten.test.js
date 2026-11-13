// ============================================================
//  12.11.2026 · G3 — ANTRAG KRANK ET MATERIAL PAR L'ASSISTANT (plan M2.smart-f4, GO M2 14:36Z).
//  Interrupteur `josan.antrag_arten` (en plus de `josan.handeln`), AUS par défaut.
//  ① AUS : le brouillon Urlaub et la porte Antrag sont rendus au bit près comme avant ;
//  ② (la LECTURE des phrases est au banc du PATCH lib : docs/patches/josan-g3/banc-lib.test.js.txt) ;
//  ③ EIN, brouillon : Krankmeldung ou Sonstiger Antrag (avec ce qui est demandé), AUCUN appel de
//     porte avant le oui ; josan.antrag_arten AUS et josan.handeln EIN : le befehl tel quel ;
//  ④ le oui : la porte ouvre le formulaire NOMMÉ (krank, sonstige) ; lecture seule ⇒ refus ;
//     un nom inconnu ⇒ refus, rien n'est ouvert ;
//  ⑤ l'hôte (AssistentFrage) ne demande l'ajout « antrag » que sous josan.antrag_arten.
//  Aucun droit nouveau (le MA dépose déjà Krankmeldung et Sonstiger Antrag lui-même).
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect, vi, beforeEach } from "vitest";

let KARTE = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), readFromKarte: () => KARTE }));
const H = await import("../handeln.js");
const T = await import("../handelnTueren.js");
const { auftragAusSatz } = await import("../../../lib/assistent/auftragAusSatz.js");

const JETZT = "2026-11-12T08:00:00.000Z";
const TUEREN = { gehZu: () => {}, antragVorbereiten: () => { throw new Error("porte appelée avant le oui"); } };
const EIN = { "josan.handeln": "ein", "josan.antrag_arten": "ein" };
const satz = (s) => auftragAusSatz(s, { tueren: TUEREN, jetzt: JETZT });
/** Ce que le catalogue rend sous l'ajout « antrag » (PATCH lib de G3, banc à part) : la même forme. */
const befehl = (id, objektText = null) => ({
  auftrag: { id, titel: id, stufe: "zeigen", schritte: [{ porte: "gehZu", args: { tab: "antr", modal: id === "krank-melden" ? "krank" : "sonstige" }, text: "x" }], vorschau: ["x"] },
  fehlt: [], titel: id,
  lesart: { verb: id === "krank-melden" ? "krank" : "brauche", objekt: id === "krank-melden" ? "krank" : "material", zeit: null,
    verstanden: objektText ? [{ feld: "objekt", wert: "material", text: objektText }] : [] },
});

beforeEach(() => { KARTE = {}; });

describe("① AUS : comme hier", () => {
  it("le brouillon Urlaub est le même, josan.antrag_arten AUS ou EIN", async () => {
    const b = satz("Beantrage Urlaub am Montag");
    const aus = await H.handelnBefehl(b, { tueren: TUEREN, karte: { "josan.handeln": "ein" } });
    const ein = await H.handelnBefehl(b, { tueren: TUEREN, karte: EIN });
    expect(ein).toEqual(aus);
    expect(aus.auftrag.schritte[0].args).toEqual({ art: "urlaub", zeit: b.lesart.zeit });
  });
  it("la porte Antrag, AUS : ce qu'elle faisait (args.art passé, « urlaub » rendu)", async () => {
    KARTE = { "josan.handeln": "ein" };
    const auf = [];
    const r = await T.antragTuer({ oeffne: (m) => auf.push(m), nurLesen: () => false }).antragVorbereiten({ art: "krank" });
    expect(auf).toEqual(["krank"]);
    expect(r.geoeffnet).toBe("urlaub");
  });
});

describe("③ EIN : le brouillon, et rien avant le oui", () => {
  it("Krankmeldung : brouillon lisible, pas de date exigée, aucune porte appelée", async () => {
    const r = await H.handelnBefehl(befehl("krank-melden", "krank"), { tueren: TUEREN, karte: EIN });
    expect(r.wartetAufJa).toBe(true);
    expect(r.blockiert).toBe(false);
    expect(r.entwurf.zeilen[0]).toEqual(["Antrag", "Krankmeldung"]);
    expect(r.auftrag.schritte[0]).toMatchObject({ porte: "antragVorbereiten", args: { art: "krank" } });
  });
  it("Material : Sonstiger Antrag avec ce qui est demandé", async () => {
    const r = await H.handelnBefehl(befehl("material-anfragen", "handschuhe"), { tueren: TUEREN, karte: EIN });
    expect(r.entwurf.zeilen).toEqual([["Antrag", "Material (Sonstiger Antrag)"], ["Was", "handschuhe"]]);
    expect(r.auftrag.schritte[0].args).toEqual({ art: "sonstige", zeit: null, vorlage: "handschuhe" });
    expect(r.auftrag.vorschau[1]).toContain("handschuhe");
  });
  it("josan.antrag_arten AUS, josan.handeln EIN : le befehl tel quel (le formulaire d'hier)", async () => {
    const b = befehl("krank-melden", "krank");
    expect(await H.handelnBefehl(b, { tueren: TUEREN, karte: { "josan.handeln": "ein" } })).toBe(b);
  });
});

describe("④ le oui : le formulaire nommé", () => {
  beforeEach(() => { KARTE = EIN; });
  it("krank et sonstige s'ouvrent ; lecture seule refuse ; un nom inconnu refuse sans rien ouvrir", async () => {
    const auf = [];
    const t = T.antragTuer({ oeffne: (m) => auf.push(m), nurLesen: () => false });
    expect((await t.antragVorbereiten({ art: "krank" })).geoeffnet).toBe("krank");
    expect((await t.antragVorbereiten({ art: "sonstige", vorlage: "handschuhe" })).geoeffnet).toBe("sonstige");
    await expect(t.antragVorbereiten({ art: "lohn" })).rejects.toMatchObject({ code: "antrag_art_unbekannt" });
    expect(auf).toEqual(["krank", "sonstige"]);
    await expect(T.antragTuer({ oeffne: (m) => auf.push(m), nurLesen: () => true }).antragVorbereiten({ art: "krank" }))
      .rejects.toMatchObject({ code: "nur_lesen" });
    expect(auf).toHaveLength(2);
  });
});

describe("⑤ l'hôte", () => {
  it("AssistentFrage ne demande l'ajout « antrag » que sous josan.antrag_arten", () => {
    const f = readFileSync(new URL("../components/AssistentFrage.jsx", import.meta.url), "utf8");
    expect(f).toContain('...(antragArtenAn() ? { zusatz: ["antrag"] } : {})');
    expect(H.ANTRAG_ARTEN_SCHALTER).toBe("josan.antrag_arten");
    expect(H.antragArtenAn({})).toBe(false);
  });
});
