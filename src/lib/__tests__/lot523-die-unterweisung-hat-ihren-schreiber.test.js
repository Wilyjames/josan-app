// ============================================================
//  LOT 523 (08.10.2026, audit LAUF 3, classe A) : LE LECTEUR DU MITARBEITER
//  A ENFIN SON ECRIVAIN.
//
//  MESURE (BEFUNDE-AUDIT-6.jsonl). « MEINE UNTERWEISUNGEN & SCHULUNGEN » lisait
//  public.schulungen, que rien ne remplit pour un homme : la Verwaltung ecrit
//  dans state:verwaltung. Le Mitarbeiter instruit lisait « Noch keine ».
//
//  CE QUE CE BANC TIENT, PAR LA CHAINE REELLE. ① La ligne que la Verwaltung
//  ecrit par son repository est celle que le Mitarbeiter lit, par le lecteur
//  de l'ecran (eigeneUnterweisungen). ② Il ne lit que SES lignes, plus la
//  Gruppenschulung qui ne nomme personne. ③ « Aucune » et « non lisible »
//  restent deux verdicts, et le second nomme sa source et sa cause. ④ L'ecran
//  passe le dossier, traduit la cause et distingue les deux etats.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { MEM, setDemo } from "../storage.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../../modules/verwaltung/repository.js";
import { eigeneUnterweisungen } from "../eigene-unterweisungen.js";
import { leseFehlerMelden, _leseFehlerVergessen } from "../leseFehler.js";
import { unterweisungenAusAblage, UNTERWEISUNG_QUELLE, UW_GRUND } from "../unterweisung-zeilen.js";

// Le client Supabase pose window.storage a l'import : au banc, pas de serveur.
// Le lecteur doit alors lire le magasin seul, sans la table de complement.
vi.mock("../../supabase.js", () => ({ supabase: null }));

const lies = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("① la ligne de la Verwaltung arrive chez le Mitarbeiter", () => {
  it("la source lue est la cle que la Verwaltung ecrit", () => {
    expect(UNTERWEISUNG_QUELLE).toBe(VERWALTUNG_KEY);
  });

  it("une Sicherheitsunterweisung posee par la Verwaltung se lit dans le Profil de l'homme", async () => {
    await verwaltungRepository.schulungSpeichern({ mitarbeiterId: "P-523-ma1",
      thema: "P-523 Sicherheitsunterweisung (UP)", von: "2026-11-26", ablaufAm: "2099-11-26" });
    const r = await eigeneUnterweisungen("P-523-ma1");
    expect(r.ok, "la source est lisible : " + r.grund).toBe(true);
    expect(r.zeilen.map((z) => z.thema)).toEqual(["P-523 Sicherheitsunterweisung (UP)"]);
    expect(r.zeilen[0].datum).toBe("2026-11-26");
    expect(r.zeilen[0].stand).toBe("gueltig");
  });
});

describe("② il ne lit que ce qui le concerne", () => {
  it("la ligne d'un autre n'apparait pas, la Gruppenschulung apparait chez chacun", async () => {
    await verwaltungRepository.schulungSpeichern({ mitarbeiterId: "P-523-ma1", thema: "P-523 seine", von: "2026-11-26" });
    await verwaltungRepository.schulungSpeichern({ mitarbeiterId: "P-523-ma2", thema: "P-523 fremde", von: "2026-11-27" });
    await verwaltungRepository.schulungSpeichern({ mitarbeiterId: "", thema: "P-523 alle", von: "2026-11-28" });
    const r1 = await eigeneUnterweisungen("P-523-ma1");
    expect(r1.zeilen.map((z) => z.thema).sort()).toEqual(["P-523 alle", "P-523 seine"]);
    expect(r1.zeilen.find((z) => z.thema === "P-523 alle").gruppe).toBe(true);
    const r2 = await eigeneUnterweisungen("P-523-ma2");
    expect(r2.zeilen.map((z) => z.thema).sort()).toEqual(["P-523 alle", "P-523 fremde"]);
  });

  it("une Schulung mise a la corbeille ne se lit plus", async () => {
    const s = await verwaltungRepository.schulungSpeichern({ mitarbeiterId: "P-523-ma1", thema: "P-523 weg", von: "2026-11-26" });
    await verwaltungRepository.schulungLoeschen(s.id, { grund: "P-523 falsch erfasst", akteur: "P-523" });
    const r = await eigeneUnterweisungen("P-523-ma1");
    expect(r.ok).toBe(true);
    expect(r.zeilen).toHaveLength(0);
  });
});

describe("③ « aucune » n'est pas « non lisible »", () => {
  it("magasin ecrit sans Schulung pour lui : un vrai zero, ok", async () => {
    await verwaltungRepository.schulungSpeichern({ mitarbeiterId: "P-523-ma2", thema: "P-523 fremde", von: "2026-11-27" });
    const r = await eigeneUnterweisungen("P-523-ma1");
    expect(r).toMatchObject({ ok: true, zeilen: [], grund: null });
  });

  it("magasin illisible : ok false, la cause nomme la source", async () => {
    // revue 11.11 (P006-F1) : un magasin VIDE n'est plus « illisible » (la Verwaltung n'a rien écrit) ;
    // l'illisible, c'est une lecture TOMBÉE, que storage.js inscrit — on la joue telle quelle.
    leseFehlerMelden(UNTERWEISUNG_QUELLE, Object.assign(new Error("Failed to fetch"), { status: 0 }));
    const r = await eigeneUnterweisungen("P-523-ma1");
    _leseFehlerVergessen();
    expect(r.ok).toBe(false);
    expect(r.grund).toBe(UW_GRUND.ABLAGE_FEHLT);
    expect(r.grund).toMatch(/Verwaltung/);
  });

  it("magasin VIDE, lecture réussie : « aucune », pas « non lisible » (P006-F1)", async () => {
    const r = await eigeneUnterweisungen("P-523-ma1");
    expect(r).toEqual({ ok: true, zeilen: [], grund: null });
  });

  it("liste de forme illisible, compte sans dossier : chacun sa cause", () => {
    expect(unterweisungenAusAblage({ schulungen: "x" }, "m").grund).toBe(UW_GRUND.LISTE_UNLESBAR);
    expect(unterweisungenAusAblage({ schulungen: [] }, "").grund).toBe(UW_GRUND.KEIN_PROFIL);
    expect(unterweisungenAusAblage({}, "m")).toMatchObject({ ok: true, zeilen: [] });
  });

  });

describe("④ l'ecran", () => {
  const APP = lies("../../legacy/App.jsx");
  it("passe le dossier du Mitarbeiter au lecteur", () => {
    expect(APP).toMatch(/eigeneUnterweisungen\(meId\)/);
  });
  it("traduit la cause et distingue les deux etats", () => {
    expect(APP).toMatch(/data-uw-stand="unlesbar">\{tt\("Zurzeit nicht abrufbar"\)\} · \{tt\(meineUw\.grund\)\}/);
    expect(APP).toMatch(/data-uw-stand="keine"><Empty>\{tt\("Noch keine Unterweisung eingetragen\."\)\}/);
  });
  it("le lecteur lit la source de la Verwaltung, la table n'est qu'un complement", () => {
    const SRC = lies("../eigene-unterweisungen.js");
    expect(SRC).toMatch(/sGet\(UNTERWEISUNG_QUELLE, null\)/);
    expect(SRC).toMatch(/tabellenZeilenErgaenzen/);
  });
});
