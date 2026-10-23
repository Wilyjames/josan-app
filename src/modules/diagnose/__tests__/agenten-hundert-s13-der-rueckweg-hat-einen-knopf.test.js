// ============================================================
//  05.09.2026 · SUPERVISEUR DES CENT — CONFIRMATION À BLANC · S13.
//
//  « Das Netz vor der Wiedereröffnung ». Le 13.fix.json porte six lignes de
//  `repariert` ; trois n'ont aucun banc, et l'une d'elles est L'ÉCRAN DU
//  RETOUR lui-même :
//
//    « L'ÉCRAN du retour : ligne datée “↶ Stand vor Monats-Wiedereröffnung:
//      <date> · <mois> · <qui> · „<motif>“” et bouton “Stand vor
//      Monats-Wiedereröffnung wiederherstellen” dans la carte DATENSICHERUNG »
//    beweis : « npx vitest run src/modules/diagnose — 357 tests verts […] ;
//    npx eslint sur le fichier — propre. Lecture à l'écran par la sonde
//    corrigée, acte 6 (SYSTEM > System-Health). »
//
//  Les 357 tests étaient verts avant le bouton, et la sonde ne sera pas
//  rejouée (décision du 05.09, 11 h 30 : plus d'écran). La ligne la plus lourde
//  de S13 — le SEUL chemin de retour après la réouverture d'un mois de paie —
//  ne tenait donc à rien.
//
//  CE QUE LE SCÉNARIO EXIGE : rouvrir un mois clos est un acte d'argent ; il ne
//  doit pas être une porte à sens unique. La photo est posée par le magasin
//  (`abschluss/repository.js`), et l'homme doit pouvoir y revenir DEPUIS
//  L'ÉCRAN. Ce banc tient les deux moitiés : la porte de lecture existe, et
//  l'écran la montre — avec la MÊME question que ses deux sœurs.
//
//  À BLANC : la porte est jouée sur le magasin en mémoire ; l'écran est lu
//  dans le texte de sa source. Aucun navigateur.
// ============================================================
import { describe, it, expect } from "vitest";
import { koerperAb } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { vorMonatOeffnenBackup } from "../../../lib/backup.js";
import auto from "../../../i18n.auto.js";

const VUE = readFileSync(new URL("../components/DiagnoseView.jsx", import.meta.url), "utf8");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

describe("S13 — la porte de lecture du point de retour existe", () => {
  it("elle est exportée par lib/backup.js, à côté de ses deux sœurs", () => {
    expect(typeof vorMonatOeffnenBackup).toBe("function");
  });

  it("sans photo, elle rend le VIDE — jamais une photo inventée", async () => {
    // Un magasin qui ne porte rien doit rendre « rien » : c'est ce qui fait
    // que le bouton n'apparaît pas tant qu'aucun mois n'a été rouvert.
    await expect(vorMonatOeffnenBackup()).resolves.toBeFalsy();
  });
});

describe("S13 — l'écran DATENSICHERUNG montre le retour, et le dit", () => {
  it("le bouton n'existe QUE quand une photo existe", () => {
    // Un bouton toujours là, gris la plupart du temps, se lit « quelque chose
    // ne marche pas ». Ici l'absence de bouton dit l'absence de photo.
    expect(VUE).toContain("{vorMonat && <button className=\"btn-ghost\" disabled={bkBusy} onClick={monatBackupLaden}>");
    expect(VUE).toContain('↶ {tt("Stand vor Monats-Wiedereröffnung wiederherstellen")}');
  });

  it("la photo est lue au montage, et son absence est SILENCIEUSE", () => {
    expect(VUE).toContain("vorMonatOeffnenBackup,");
    expect(VUE).toContain("vorMonatOeffnenBackup().then(setVorMonat).catch(()=>{});");
  });

  it("la question du retour porte les QUATRE repères de la photo", () => {
    // date · mois · motif : sans eux, l'homme rend un état qu'il ne peut pas
    // nommer. Le « qui » vit dans la ligne du magasin ; la boîte, elle, dit ce
    // qu'on va écraser.
    const i = VUE.indexOf("const monatBackupLaden = async () => {");
    expect(i).toBeGreaterThan(0);
    const bloc = koerperAb(VUE, i);
    expect(bloc).toContain('titel: tt("Stand vor der Wiedereröffnung des Monats wiederherstellen?")');
    expect(bloc).toContain("new Date(vorMonat.erstelltAm).toLocaleString()");
    expect(bloc).toContain('vorMonat.monat ? " · " + vorMonat.monat : ""');
    expect(bloc).toContain('vorMonat.grund ? " · „" + vorMonat.grund + "“" : ""');
  });

  it("c'est la MÊME question que ses deux sœurs : danger, mot à frapper, rechargement dit", () => {
    // Trois restaurations, une seule forme : l'homme qui a appris l'une les
    // connaît toutes.
    const i = VUE.indexOf("const monatBackupLaden = async () => {");
    const bloc = koerperAb(VUE, i);
    expect(bloc).toContain("gefahr: true");
    expect(bloc).toContain('wort: tt("WIEDERHERSTELLEN")');
    expect(bloc).toContain('tt("Die App wird danach neu geladen.")');
    expect(bloc).toContain("if (!vorMonat) return;");
  });

  it("et le retour DIT ce qu'il a écrit — jamais un rechargement muet", () => {
    const i = VUE.indexOf("const monatBackupLaden = async () => {");
    const bloc = koerperAb(VUE, i);
    expect(bloc).toContain("backupWiederherstellen(vorMonat, { wer: adminName(), rolle: props.drole })");
    expect(bloc).toContain('Stand vor der Wiedereröffnung wiederhergestellt — App wird neu geladen …');
    expect(bloc).toContain('r.geschrieben');
  });

  it("les mots du retour vivent dans les cinq langues", () => {
    const mots = ["Stand vor Monats-Wiedereröffnung wiederherstellen",
      "Stand vor der Wiedereröffnung des Monats wiederherstellen?",
      "Die App wird danach neu geladen."];
    for (const m of mots) {
      for (const l of LANGUES) expect(auto[l], `${l} · ${m}`).toHaveProperty(m);
    }
  });
});
