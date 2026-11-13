// ============================================================
//  HOTFIX LN-PAPIER · PHASE 2 (12.11.2026, plan …qlvq + ajout ④ …gfx8, OK M2).
//
//  ① AN, chantier SANS jour au plan dans la période : le refus « Keine
//    Baustelle im Zeitraum » du Baustellen-Postfach devient un Papier-LN
//    (dokumentAblage.papierLnAnlegen), { baustelle, zeitraum } = la période
//    déclarée, rien de plus. PDF seul au magasin (une photo est convertie).
//    AUS : le refus d'aujourd'hui.
//  ② Le même fichier deux fois : une seule fiche.
//  ③ Profil par profil (15 + mitarbeiter + sans profil) : lnb, master, chefin.
//  ④ (point 1 de M3, tranché par M2 18:00Z) Au Postfach : AUS = c502 MOT POUR
//    MOT (une photo passe comme aujourd'hui, pas de régression avant
//    l'allumage) ; AN = PDF seul (photo → PDF, jamais d'image rangée).
//  ⑤ Lecture : la fiche se lit au LEISTUNGSNACHWEIS-POSTFACH du chantier
//    (postfachLesen + fuerBaustelle), avec sa période.
//
//  DÉCLARÉ : prepFile (lib/files.js) est remplacé par une lecture brute des
//  octets en data URL — le décodage d'image du navigateur n'existe pas ici.
//  La conversion photo → PDF (jsPDF) et le contrôle PDF sont les vrais.
//  Le gestionnaire de clic du Postfach n'est pas rendu (pas de DOM) : son
//  câblage est contrôlé dans la source, sa logique vit dans lib/lnPapier.js.
//  Données : le monde démo. Aucun nom réel.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

vi.mock("../../lib/files.js", async (orig) => {
  const m = await orig();
  return {
    ...m,
    prepFile: async (f) => ({ name: f.name, type: f.type, data: `data:${f.type};base64,` + Buffer.from(await f.arrayBuffer()).toString("base64") }),
  };
});

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const LP = await import("../../lib/lnPapier.js");
const { dokumentAblage } = await import("../../lib/dokument/ablage.js");
const { getFile } = await import("../../lib/files.js");
const { postfachLesen, fuerBaustelle } = await import("../../modules/ln/postfach.js");
const { ALLE_PROFILE } = await import("../../lib/roles.js");

const PDF = () => new File([new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37, 0x0a, 0x25, 0x25, 0x45, 0x4f, 0x46])], "ln.pdf", { type: "application/pdf" });
const PNG = () => new File([Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64")], "WhatsApp Image 2026-11-12.png", { type: "image/png" });
const KEIN_ZIEL = { ziele: [], storniert: [], ohneZeitraum: false };
const PROFILE = [...ALLE_PROFILE, "mitarbeiter", ""];
const OUI = new Set(["lnb", "master", "chefin"]);
const ZR = { von: "2031-01-06", bis: "2031-01-10" };
const istPdf = (data) => String(data || "").startsWith("data:application/pdf;base64,")
  && Buffer.from(String(data).split(",")[1], "base64").subarray(0, 5).toString("latin1") === "%PDF-";

beforeEach(() => {
  S.setDemo(true);
  Object.keys(S.MEM).forEach((k) => delete S.MEM[k]);
  setVerlaufAkteur({ name: "LN Test", drole: "lnb" });
});
afterEach(() => { LP.lnVorbereitetNurAufWunschSetzen(null); setVerlaufAkteur(null); });

async function papierFiches() {
  return ((await S.sGet("state:dokumente", [])) || []).filter((d) => d && d.eingang && d.eingang.art === "papier");
}

describe("PHASE 2 · ① chantier sans jour au plan → Papier-LN", () => {
  it("AUS : le refus d'aujourd'hui (rien ne devient un dépôt, rien n'est écrit)", async () => {
    LP.lnVorbereitetNurAufWunschSetzen(false);
    expect(LP.lnPapierOhnePlantagGilt({ befund: KEIN_ZIEL, baustelle: "Muster Gbf", drole: "lnb" })).toBe(false);
    const r = await LP.lnPapierOhnePlantagAblegen({ file: PDF(), baustelle: "Muster Gbf", ...ZR, akteur: "LN Test" });
    expect(r.refus).toBeTruthy();
    expect(await papierFiches()).toEqual([]);
  });

  it("AN : seul le refus « aucune cible » devient un dépôt (pas storniert, pas sans Zeitraum, pas sans nom, pas avec une cible)", () => {
    LP.lnVorbereitetNurAufWunschSetzen(true);
    expect(LP.lnPapierOhnePlantagGilt({ befund: KEIN_ZIEL, baustelle: "Muster Gbf", drole: "lnb" })).toBe(true);
    expect(LP.lnPapierOhnePlantagGilt({ befund: { ...KEIN_ZIEL, ziele: [{}] }, baustelle: "Muster Gbf", drole: "lnb" })).toBe(false);
    expect(LP.lnPapierOhnePlantagGilt({ befund: { ...KEIN_ZIEL, storniert: [{}] }, baustelle: "Muster Gbf", drole: "lnb" })).toBe(false);
    expect(LP.lnPapierOhnePlantagGilt({ befund: { ziele: [], storniert: [], ohneZeitraum: true }, baustelle: "Muster Gbf", drole: "lnb" })).toBe(false);
    expect(LP.lnPapierOhnePlantagGilt({ befund: KEIN_ZIEL, baustelle: "  ", drole: "lnb" })).toBe(false);
  });

  it("AN, PDF : une fiche Papier-LN { baustelle, zeitraum déclaré }, la pièce est le PDF", async () => {
    LP.lnVorbereitetNurAufWunschSetzen(true);
    const r = await LP.lnPapierOhnePlantagAblegen({ file: PDF(), baustelle: "KW01|2", ...ZR, akteur: "LN Test" });
    expect(r.refus, JSON.stringify(r.refus)).toBeFalsy();
    const f = await papierFiches();
    expect(f.length).toBe(1);
    expect(f[0].baustelle).toBe("KW01|2");
    expect(f[0].zeitraum).toEqual(ZR);
    expect(f[0].eingang.quelle).toBe(LP.LN_PAPIER_HERKUNFT);
    const datei = await getFile(f[0].rueckgabe.dateiId);
    expect(istPdf(datei && datei.data)).toBe(true);
  });

  it("AN, photo : convertie en PDF, jamais l'image au magasin", async () => {
    LP.lnVorbereitetNurAufWunschSetzen(true);
    const r = await LP.lnPapierOhnePlantagAblegen({ file: PNG(), baustelle: "Muster Gbf", ...ZR, akteur: "LN Test" });
    expect(r.refus, JSON.stringify(r.refus)).toBeFalsy();
    const f = await papierFiches();
    expect(f.length).toBe(1);
    expect(f[0].rueckgabe.name).toBe("WhatsApp Image 2026-11-12.pdf");
    const datei = await getFile(f[0].rueckgabe.dateiId);
    expect(istPdf(datei && datei.data)).toBe(true);
  });

  it("AN : un faux PDF est refusé, rien n'est écrit", async () => {
    LP.lnVorbereitetNurAufWunschSetzen(true);
    const faux = new File([new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8])], "ln.pdf", { type: "application/pdf" });
    await expect(LP.lnPapierOhnePlantagAblegen({ file: faux, baustelle: "Muster Gbf", ...ZR })).rejects.toThrow();
    expect(await papierFiches()).toEqual([]);
  });
});

describe("PHASE 2 · ② le même fichier deux fois", () => {
  it("une seule fiche, la seconde est nommée « wiederholung »", async () => {
    LP.lnVorbereitetNurAufWunschSetzen(true);
    const a = await LP.lnPapierOhnePlantagAblegen({ file: PDF(), baustelle: "Muster Gbf", ...ZR });
    const b = await LP.lnPapierOhnePlantagAblegen({ file: PDF(), baustelle: "Muster Gbf", ...ZR });
    expect(a.wiederholung).toBe(false);
    expect(b.wiederholung).toBe(true);
    expect((await papierFiches()).length).toBe(1);
  });
});

describe("PHASE 2 · ③ profil par profil (15 + mitarbeiter + sans profil)", () => {
  it("la liste couvre 17 profils", () => { expect(PROFILE.length).toBe(17); });
  it("AN : OUI pour lnb, master, chefin ; refus pour les autres", () => {
    LP.lnVorbereitetNurAufWunschSetzen(true);
    for (const p of PROFILE) expect(LP.lnPapierOhnePlantagGilt({ befund: KEIN_ZIEL, baustelle: "Muster Gbf", drole: p }), p || "(sans profil)").toBe(OUI.has(p));
  });
  it("AUS : personne", () => {
    LP.lnVorbereitetNurAufWunschSetzen(false);
    for (const p of PROFILE) expect(LP.lnPapierOhnePlantagGilt({ befund: KEIN_ZIEL, baustelle: "Muster Gbf", drole: p }), p || "(sans profil)").toBe(false);
  });
  it("AN : la porte du magasin (garde « dateien ») laisse passer lnb, master, chefin", async () => {
    LP.lnVorbereitetNurAufWunschSetzen(true);
    for (const p of OUI) {
      Object.keys(S.MEM).forEach((k) => delete S.MEM[k]);
      setVerlaufAkteur({ name: "LN " + p, drole: p });
      const r = await LP.lnPapierOhnePlantagAblegen({ file: PDF(), baustelle: "Muster Gbf", ...ZR, akteur: "LN " + p });
      expect(r.refus, p + " " + JSON.stringify(r.refus)).toBeFalsy();
      expect((await papierFiches()).length, p).toBe(1);
    }
  });
});

describe("PHASE 2 · ④ (point M3, tranché par M2 18:00Z) : AUS = c502 à l'identique ; AN = PDF seul", () => {
  it("AUS : une photo passe comme aujourd'hui (prepFile, comme c502 l.361) — aucun blocage avant l'allumage", async () => {
    LP.lnVorbereitetNurAufWunschSetzen(false);
    const f = PNG();
    const pf = await LP.lnPostfachDatei(f);
    expect(pf).toEqual({ name: f.name, type: "image/png", data: `data:image/png;base64,` + Buffer.from(await f.arrayBuffer()).toString("base64") });
  });
  it("AUS : un PDF passe, tel quel", async () => {
    LP.lnVorbereitetNurAufWunschSetzen(false);
    const pf = await LP.lnPostfachDatei(PDF());
    expect(istPdf(pf.data)).toBe(true);
  });
  it("AN : une photo devient un PDF, jamais l'image", async () => {
    LP.lnVorbereitetNurAufWunschSetzen(true);
    const pf = await LP.lnPostfachDatei(PNG());
    expect(pf.type).toBe("application/pdf");
    expect(istPdf(pf.data)).toBe(true);
  });
  it("AN : un faux PDF est refusé", async () => {
    LP.lnVorbereitetNurAufWunschSetzen(true);
    const faux = new File([new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8])], "ln.pdf", { type: "application/pdf" });
    await expect(LP.lnPostfachDatei(faux)).rejects.toThrow();
  });
});

describe("PHASE 2 · ⑤ lecture et câblage du Baustellen-Postfach", () => {
  it("la fiche se lit au LEISTUNGSNACHWEIS-POSTFACH du chantier, avec sa période", async () => {
    LP.lnVorbereitetNurAufWunschSetzen(true);
    await LP.lnPapierOhnePlantagAblegen({ file: PDF(), baustelle: "KW01|2", ...ZR });
    const lesung = postfachLesen({ dokumente: await S.sGet("state:dokumente", []) });
    const hier = fuerBaustelle(lesung, "KW01|2");
    expect(hier.dossiers.length).toBe(1);
    expect(fuerBaustelle(lesung, "KW01|3").dossiers.length).toBe(0);
  });

  const src = readFileSync(fileURLToPath(new URL("../../modules/dateien/components/BaustellenPostfach.jsx", import.meta.url)), "utf8");
  it("addLn : sans cible, le Papier-LN SI lib/lnPapier le permet, sinon le refus d'aujourd'hui", () => {
    expect(src).toContain('if (!ziele.length) return file && !vorhanden && lnPapierOhnePlantagGilt({ befund, baustelle: zielName, drole }) ? postfachLnOhnePlantag({ file, kasten, zielName, von: vD_iso, bis: bD_iso, akteur, toast, setBusy, onDone }) : toast && toast(keinZielWort(), "warn");');
    expect(src).toContain("async function postfachLnOhnePlantag(");
    expect(src).toContain("lnPapierOhnePlantagAblegen({ file, baustelle, von, bis,");
  });
  it("④ : le fichier LN du Postfach passe par lnPostfachDatei ; le sélecteur et la phrase l.586 restent ceux de c502", () => {
    expect(src).toContain("pf = await lnPostfachDatei(file);");
    expect(src).toContain('<input ref={lnFile} type="file" accept="image/*,application/pdf" style={{ display: "none" }}');
    expect(src).toContain('tt("PDF oder Foto des Leistungsnachweises hochladen — LN wird für den Zeitraum als „liegt vor“ markiert.")');
  });
  it("l'écran se charge (syntaxe JSX)", async () => {
    expect(await import("../../modules/dateien/components/BaustellenPostfach.jsx")).toBeTruthy();
  }, 60000);
});
