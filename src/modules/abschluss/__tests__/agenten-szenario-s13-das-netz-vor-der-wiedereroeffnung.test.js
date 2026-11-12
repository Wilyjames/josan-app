// ============================================================
//  SZENARIO S13 · 05.09.2026 — « EIN GESCHLOSSENER MONAT, DEN MAN AUFBRECHEN
//  WILL ». LE FILET QUI MANQUAIT AU GESTE LE PLUS LOURD DE LA PAIE.
//
//  CE QUI A ETE MESURE A L'ECRAN (S13, remesure du 05.09, sonde
//  `s13-monat-aufbrechen.schirm.mjs`, acte « master releve EXHAUSTIVEMENT les
//  206 boutons de VERWALTUNG > Speicher ») :
//    « aucun bouton Backup / Sicherung / Wiederherstellung ; point de
//      restauration attendu par S13 absent, confirme exhaustivement ».
//
//  LE DEFAUT, NOMME. Le tableau d'impact de S13 attend, ligne « Backup » :
//  « 1 sauvegarde avant reouverture · point de restauration date du 05.10
//  11:00 ». Trois gestes de la maison photographient AVANT d'agir — la remise
//  a zero des tableaux, le Werksreset, la restauration elle-meme (lib/backup.js,
//  `AUTO_RESET_BACKUP_KEY`, `WERKSRESET_BACKUP_KEY`,
//  `VOR_WIEDERHERSTELLUNG_KEY`). Rouvrir un mois de paie clos — qui rend
//  modifiables les heures, les taux et les supplements de tout un mois, pour
//  tous les hommes, sur des chiffres qu'une paie versee et un DATEV parti ont
//  deja employes — ne photographiait RIEN.
//
//  CE QUI EST CONSTRUIT. `monatOeffnenSicherung` (lib/backup.js) et son
//  lecteur `vorMonatOeffnenBackup` ; `abschlussRepository.oeffnen` la pose
//  AVANT d'ecrire, et refuse de rouvrir si le filet ne se pose pas. La date
//  entre dans l'enregistrement du mois (`sicherungVorOeffnenVom`) et dans la
//  trace n°158.
//
//  CE QUE CE BANC NE MESURE PAS. Le chemin de retour lui-meme
//  (`backupWiederherstellen`) est deja garde par le banc R26 ; ici on mesure
//  que le filet EXISTE, qu'il est pris AU BON MOMENT (le mois y est encore
//  clos) et qu'il se DIT (mois, motif, personne, date).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { vorMonatOeffnenBackup, VOR_MONAT_OEFFNEN_KEY } from "../../../lib/backup.js";
import { abschlussRepository, ABSCHLUSS_KEY } from "../repository.js";

const MONAT = "2026-08";
const ROLLE = "master";

const schliessen = () => abschlussRepository.schliessen({
  monat: MONAT, akteur: "le propriétaire", rolle: ROLLE,
  schnappschuss: { lohn: { brutto: 985.5, auszahlung: 812.4, mitarbeiter: 6 } },
});

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  // Un peu de maison a photographier : une photo du vide ne prouverait rien.
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "p-kette-1", name: "P-KETTE Ali" }] });
  await sSet("plan:index", []);
});

describe("S13 · le point de restauration avant la reouverture d'un mois clos", () => {
  it("① AVANT — rien n'est encore pose : le lecteur rend null", async () => {
    expect(await vorMonatOeffnenBackup()).toBeNull();
    await schliessen();
    expect(await vorMonatOeffnenBackup()).toBeNull();
  });

  it("② LE FILET EST POSE, ET IL SE DIT : mois, motif, personne, date", async () => {
    await schliessen();
    await abschlussRepository.oeffnen({
      monat: MONAT, grund: "Steuerklasse von P-KETTE Elena korrigieren",
      akteur: "le propriétaire", rolle: ROLLE,
    });
    const bk = await vorMonatOeffnenBackup();
    expect(bk, "aucun point de restauration apres la reouverture").toBeTruthy();
    expect(bk.monat).toBe(MONAT);
    expect(bk.grund).toBe("Steuerklasse von P-KETTE Elena korrigieren");
    expect(bk.anlass).toBe("monat_oeffnen");
    expect(String(bk.erstelltAm || "")).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    // la photo porte la maison, pas seulement l'enregistrement du mois
    expect(bk.keys["app:stammdaten"]).toBeTruthy();
    expect(bk.schluessel).toBeGreaterThan(0);
  });

  it("③ AU BON MOMENT — dans la photo, le mois est ENCORE clos", async () => {
    await schliessen();
    await abschlussRepository.oeffnen({ monat: MONAT, grund: "Korrektur", akteur: "le propriétaire", rolle: ROLLE });
    const bk = await vorMonatOeffnenBackup();
    const fotoMonat = (bk.keys[ABSCHLUSS_KEY] || {})[MONAT];
    expect(fotoMonat, "le mois n'est pas dans la photo").toBeTruthy();
    expect(fotoMonat.status, "la photo a ete prise APRES la reouverture").toBe("geschlossen");
    // …et le monde d'aujourd'hui, lui, est bien ouvert
    expect((await abschlussRepository.fuerMonat(MONAT)).status).toBe("offen");
  });

  it("④ LA DATE ENTRE DANS LE MOIS ET DANS LA TRACE — jamais la cle technique", async () => {
    await schliessen();
    const neu = await abschlussRepository.oeffnen({
      monat: MONAT, grund: "Korrektur", akteur: "le propriétaire", rolle: ROLLE });
    const bk = await vorMonatOeffnenBackup();
    expect(neu.sicherungVorOeffnenVom).toBe(bk.erstelltAm);
    const letzterSchritt = neu.verlauf[neu.verlauf.length - 1];
    expect(letzterSchritt.aktion).toBe("geoeffnet");
    expect(letzterSchritt.sicherungVom).toBe(bk.erstelltAm);
    const spur = (await verlaufListe("lohn"))
      .find((e) => e.aktion === "lohn_monat_wieder_geoeffnet");
    expect(spur, "la reouverture n'a laisse aucune trace").toBeTruthy();
    expect(spur.details.sicherungVom).toBe(bk.erstelltAm);
    // …et le champ qui dira le MANQUE le jour ou la photo ne se prend pas
    // (quota plein, magasin qui refuse) : la reouverture a lieu quand meme —
    // un incident de stockage ne rend pas un mois de paie incorrigible — mais
    // le journal ne laisse jamais croire a un filet qui n'existe pas.
    expect(spur.details).toHaveProperty("sicherungFehler");
    expect(spur.details.sicherungFehler).toBeNull();
    expect(JSON.stringify(spur)).not.toContain(VOR_MONAT_OEFFNEN_KEY);
  });

  it("⑤ REFERMER NE PERD PAS LE CHEMIN DU RETOUR", async () => {
    await schliessen();
    await abschlussRepository.oeffnen({ monat: MONAT, grund: "Korrektur", akteur: "le propriétaire", rolle: ROLLE });
    const vom = (await abschlussRepository.fuerMonat(MONAT)).sicherungVorOeffnenVom;
    const wieder = await abschlussRepository.schliessen({ monat: MONAT, akteur: "le propriétaire", rolle: ROLLE });
    expect(wieder.status).toBe("geschlossen");
    expect(wieder.sicherungVorOeffnenVom).toBe(vom);
    expect(await sGet(VOR_MONAT_OEFFNEN_KEY, null)).toBeTruthy();
  });

  it("⑥ UN REFUS NE POSE PAS DE FILET — ni role nu, ni motif vide, ni mois ouvert", async () => {
    await schliessen();
    await expect(abschlussRepository.oeffnen({ monat: MONAT, grund: "x", akteur: "Skript" }))
      .rejects.toThrow();
    await expect(abschlussRepository.oeffnen({ monat: MONAT, grund: "  ", akteur: "le propriétaire", rolle: ROLLE }))
      .rejects.toThrow(/Grund/);
    await expect(abschlussRepository.oeffnen({ monat: "2026-07", grund: "x", akteur: "le propriétaire", rolle: ROLLE }))
      .rejects.toThrow(/nicht geschlossen/);
    expect(await vorMonatOeffnenBackup()).toBeNull();
  });
});
