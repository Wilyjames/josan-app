// ============================================================
//  24.09.2026 — BANC · « LA VORLAGE D URLAUB A UN CHEMIN DE RETOUR ».
//
//  CE QUI ETAIT MESURE (bloc BE, ancre `verwaltung-urlaub-vorlage`, BLOCKED
//  aux tours du 17.09 et du 23.09) : `urlaubVorlageSetzen` pose LE modele
//  officiel de demande de conge — celui que chaque Mitarbeiter telecharge —
//  et AUCUNE porte ne le retirait. Un mauvais fichier restait le formulaire de
//  toute la maison ; la recette ne pouvait pas jouer le depot sans laisser un
//  PNG d un pixel comme formulaire officiel.
//
//  CE QUE LA PORTE `urlaubVorlageEntfernen` PROMET, ET QUE CE BANC RELIT :
//   · l inverse exact d un premier depot : `urlaubVorlage` repart a null, le
//     binaire `file:<id>` et sa ligne de `state:fileindex` partent aussi ;
//   · les conditions des retours de la Verwaltung : le role
//     (VERWALTUNG_RUECKWEG_ROLLEN), le motif obligatoire, la ligne de Verlauf
//     qui nomme le fichier retire ; un second appel ne retire rien ;
//   · l ecran : le RueckwegKnopf « 🗑 Vorlage entfernen » (testid
//     `urlaubvorlage-entfernen`) sous le droit, et le temoin `data-rueckweg`
//     que la recette lit AVANT de poser ;
//   · les six langues : chaque chaine neuve est traduite.
//
//  DEUX ETAGES (exigence du 15.08) : UNIT, la porte seule ; KETTE, ses vrais
//  voisins — lib/files.js (le binaire et l index), lib/backup.js (la
//  sauvegarde et sa restauration, sur lesquelles la SEQUENCE FINALE repose),
//  le Verlauf et son catalogue, l ecran et son hook, les traductions.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo, sGet } from "../../../lib/storage.js";
import { saveFile } from "../../../lib/files.js";
import { FILEINDEX_KEY, fileindexIds } from "../../../lib/fileindex.js";
import { sammleBackup, backupPruefen, backupWiederherstellen, BACKUP_KEYS } from "../../../lib/backup.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { setActiveLang } from "../../../i18n.js";
import I18N from "../../../i18n.auto.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";
import { verwaltungRepository, VERWALTUNG_KEY, VERWALTUNG_RUECKWEG_ROLLEN } from "../repository.js";
import RueckwegKnopf from "../components/RueckwegKnopf.jsx";

const ICI = dirname(fileURLToPath(import.meta.url));
/** La source SANS ses commentaires : une assertion sur le code ne doit pas
 *  pouvoir etre satisfaite par une phrase qui en parle. */
const quelle = (rel) => readFileSync(join(ICI, rel), "utf8")
  .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/^\s*\/\/.*$/gm, "");

const FILE_ID = "urlaubvorlage-1790000000000";
const FNAME = "VT2609 BE verwaltung urlaub-vorlage TEST.png";
const GRUND = "falsche Datei hochgeladen — Banc urlaubvorlage-rueckweg";

async function vorlageLegen() {
  await saveFile(FILE_ID, { name: FNAME, type: "image/png", data: "data:image/png;base64,iVBORw0KGgo=" });
  return verwaltungRepository.urlaubVorlageSetzen({ fileId: FILE_ID, fname: FNAME, akteur: "Anna V." });
}
const spuren = async (aktion) => (await verlaufListe("verwaltung")).filter((e) => e && e.aktion === aktion);

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setActiveLang("de");
});
afterEach(() => { setGlobalDemo(false); });

// ============================================================
describe("UNIT — la porte urlaubVorlageEntfernen, seule", () => {
  it("l inverse exact d un premier depot : la Vorlage, le binaire et sa ligne d index partent", async () => {
    await vorlageLegen();
    expect((await verwaltungRepository.uebersicht()).urlaubVorlage.fname).toBe(FNAME);
    expect(fileindexIds(await sGet(FILEINDEX_KEY, []))).toContain(FILE_ID);

    const r = await verwaltungRepository.urlaubVorlageEntfernen({ grund: GRUND, akteur: "Anna V.", drole: "verwaltung" });
    expect(r.entfernt).toBe(true);
    expect(r.dateiEntfernt, "le binaire est detruit").toBe(true);
    expect((await verwaltungRepository.uebersicht()).urlaubVorlage ?? null, "« noch keine »").toBe(null);
    expect(await sGet("file:" + FILE_ID, null), "plus de binaire au magasin").toBe(null);
    expect(fileindexIds(await sGet(FILEINDEX_KEY, [])), "plus de ligne d index").not.toContain(FILE_ID);
  });

  it("la ligne de Verlauf nomme le fichier retire, qui l a retire et pourquoi", async () => {
    await vorlageLegen();
    await verwaltungRepository.urlaubVorlageEntfernen({ grund: GRUND, akteur: "Anna V.", drole: "verwaltung" });
    const [ev] = await spuren("urlaubvorlage_entfernt");
    expect(ev, "une ligne").toBeTruthy();
    expect(ev.vorher).toBe(FNAME);
    expect(ev.nachher ?? null).toBe(null);
    expect(ev.grund).toBe(GRUND);
    expect(String(ev.akteur || ""), "une personne, jamais un role (n°159)").toContain("Anna");
  });

  it("le motif est du : sans lui, rien ne bouge", async () => {
    await vorlageLegen();
    for (const grund of [undefined, "", "   "]) {
      await expect(verwaltungRepository.urlaubVorlageEntfernen({ grund, akteur: "Anna V.", drole: "verwaltung" }))
        .rejects.toThrow(/Grund ist Pflicht/);
    }
    expect((await verwaltungRepository.uebersicht()).urlaubVorlage.fname, "la Vorlage est toujours la").toBe(FNAME);
    expect(await spuren("urlaubvorlage_entfernt")).toHaveLength(0);
  });

  it("le role est celui des retours de la Verwaltung — hors de ce cercle, refus et rien d ecrit", async () => {
    await vorlageLegen();
    for (const drole of ["lohn", "material", "einsatzleiter", "teamleiter", "statistiker", ""]) {
      await expect(verwaltungRepository.urlaubVorlageEntfernen({ grund: GRUND, akteur: "X", drole }), `role ${drole}`)
        .rejects.toThrow(/Keine Berechtigung/);
    }
    expect((await verwaltungRepository.uebersicht()).urlaubVorlage.fname).toBe(FNAME);
    for (const drole of VERWALTUNG_RUECKWEG_ROLLEN) expect(["master", "chefin", "verwaltung"]).toContain(drole);
  });

  it("un second appel ne retire rien et ne raconte rien", async () => {
    await vorlageLegen();
    await verwaltungRepository.urlaubVorlageEntfernen({ grund: GRUND, akteur: "Anna V.", drole: "verwaltung" });
    const zwei = await verwaltungRepository.urlaubVorlageEntfernen({ grund: GRUND, akteur: "Anna V.", drole: "verwaltung" });
    expect(zwei).toEqual({ schon: true });
    expect(await spuren("urlaubvorlage_entfernt"), "une seule ligne").toHaveLength(1);
  });
});

// ============================================================
describe("KETTE — les voisins : sauvegarde, ecran, hook, Verlauf, langues", () => {
  it("la SEQUENCE FINALE tient : une photo prise AVANT le depot rend « noch keine » et emporte le binaire ne apres elle", async () => {
    expect(BACKUP_KEYS, "state:verwaltung est photographie").toContain(VERWALTUNG_KEY);
    expect(BACKUP_KEYS, "l index des fichiers aussi — c est lui qui mene aux binaires").toContain(FILEINDEX_KEY);
    const photo = await sammleBackup();
    await vorlageLegen();
    expect((await verwaltungRepository.uebersicht()).urlaubVorlage.fname).toBe(FNAME);
    expect(backupPruefen(photo)).toBe(null);
    await backupWiederherstellen(photo, { rolle: "master",  schnappschuss: false });
    expect(((await sGet(VERWALTUNG_KEY, {})) || {}).urlaubVorlage ?? null, "la restauration rend « noch keine »").toBe(null);
    expect(await sGet("file:" + FILE_ID, null), "le binaire ne apres la photo part avec elle (S94)").toBe(null);
  });

  it("l ecran rend « 🗑 Vorlage entfernen » sous le droit, appelle la porte avec le motif, et pose le temoin data-rueckweg", () => {
    const src = quelle("../components/VerwaltungBereich.jsx");
    expect(src).toMatch(/testId="urlaubvorlage-entfernen"/);
    expect(src).toMatch(/onGrund=\{\(g\) => vw\.urlaubVorlageEntfernen\(\{ grund: g, akteur, drole: rolle \}\)\}/);
    expect(src).toMatch(/data-rueckweg=\{darfRueckweg \? "urlaubvorlage-entfernen" : undefined\}/);
    const hooks = quelle("../hooks.js");
    expect(hooks, "le passe-plat existe : sans lui le clic ne rend qu un toast d erreur").toMatch(/urlaubVorlageEntfernen: aktion\(/);
  });

  it("le bouton suit la doctrine RueckwegKnopf : present avec le droit, ABSENT sans", () => {
    const props = { label: "🗑 Vorlage entfernen", testId: "urlaubvorlage-entfernen", onGrund: () => {} };
    const mit = renderToStaticMarkup(createElement(RueckwegKnopf, { ...props, darf: true }));
    expect(mit).toContain("urlaubvorlage-entfernen");
    expect(mit).toContain("Vorlage entfernen");
    expect(renderToStaticMarkup(createElement(RueckwegKnopf, { ...props, darf: false }))).toBe("");
  });

  it("le Verlauf sait nommer l acte, et les six langues le disent", () => {
    expect(AKTION_LABEL.urlaubvorlage_entfernt).toBe("Urlaubsvorlage entfernt");
    const neu = ["Urlaubsvorlage entfernt", "🗑 Vorlage entfernen", "Vorlage entfernen",
      "Urlaubsantrag-Vorlage entfernen — Grund ist Pflicht",
      "Urlaubsantrag-Vorlage entfernt — im Verlauf dokumentiert"];
    for (const lang of ["fr", "en", "tr", "pl", "ro"]) {
      for (const k of neu) expect(I18N[lang][k], `${lang} · ${k}`).toBeTruthy();
    }
  });
});
