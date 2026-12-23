// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark, n°179, décision 9A) — UN SCHADEN D'UN MOIS CLOS EST ACCEPTÉ, AVEC UN AVERTISSEMENT.
//
//  MESURE (PGlite, carte de prod 00:03Z, compte Mitarbeiter) : la porte du client (fuhrpark/repository.js,
//  schadenMelden → monatsWache) refuse la déclaration dès que le mois du jour déclaré est clos :
//  « Monat 2026-10 ist geschlossen — Schaden melden nicht mehr moeglich. Erst den Monatsabschluss oeffnen. »
//  — une consigne qu'un Mitarbeiter ne peut pas suivre, et un accident qui n'arrive jamais au Fuhrpark. Avec
//  abschluss.laufender_monat_zu, même l'accident d'aujourd'hui est refusé quand le mois courant est clos.
//  SOUS LA CLÉ NEUVE (AUS = hier) : la déclaration passe, le Mitarbeiter lit un avertissement, la cloche du Fuhrpark
//  dit que le mois est clos. AUCUNE écriture de paie : ni state:monatsabschluss, ni une clé lohn n'est touchée.
//  Magasin en mémoire, portes réelles. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../../lib/storage.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../../modules/fuhrpark/repository.js";
import * as SM from "../../modules/fuhrpark/schadenMelden.js";
import { ABSCHLUSS_KEY } from "../../modules/abschluss/repository.js";
import { _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const CLE = "fuhrpark:schaden_monat_zu_warnung_1121";
const MA = { id: "M9", name: "P-Bank-Fahrer" };
const VOR = new Date(Date.now() - 40 * 86400000), MONAT_ZU = VOR.toISOString().slice(0, 7);
const ETAT = () => ({ fahrzeuge: [{ id: "F-EIGEN", kennzeichen: "B-EI 1", name: "Eigen", typ: "auto", status: "verfuegbar", mitarbeiterId: "M9", tuevBis: "2030-01-01" }],
  zuordnungen: [], einstellungen: {}, ereignisse: [], kfzKosten: [], versicherungen: [], fuehrerscheine: {}, dokumente: [], fahrzeugAnfragen: [], protokolle: [] });
const melden = (zp) => fuhrparkRepository.schadenMelden({ fahrzeugId: "F-EIGEN", maId: MA.id, maName: MA.name, art: "unfall", beschreibung: "Parkrempler hinten",
  zeitpunkt: zp.toISOString(), spaetGrund: "war im Urlaub" });
const fpGlocken = async () => (await notificationsRepository.list({ art: "dispo", drole: "fuhrpark" })).filter((n) => n.typ === "fz_panne");

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo(); _readFromFuerBank({ [CLE]: "an" });
  await sSet(FUHRPARK_KEY, ETAT());
  await sSet(ABSCHLUSS_KEY, { [MONAT_ZU]: { status: "geschlossen" } });
});

describe("NUIT 21.11 · T02 (n°179) — Schaden d'un mois clos : accepté avec avertissement (sous clé)", () => {
  it("la clé du lot : son nom, lue « an » seulement ; la phrase d'avertissement tutoie et ne parle pas de « Monatsabschluss öffnen »", () => {
    expect(SM.SCHADEN_MONAT_ZU_SCHALTER).toBe(CLE);
    expect(SM.schadenMonatZuWarnungAn()).toBe(true);
    for (const k of [null, {}, { [CLE]: "" }, { [CLE]: "aus" }, { [CLE]: "ein" }, { [CLE]: true }, { [CLE]: "AN" }]) { _readFromFuerBank(k); expect(SM.schadenMonatZuWarnungAn(), JSON.stringify(k)).toBe(false); }
    expect(SM.SCHADEN_TEXTE.monatZu).toMatch(/abgeschlossen/); expect(SM.SCHADEN_TEXTE.monatZu).toMatch(/\bdeine\b/);
    expect(SM.SCHADEN_TEXTE.monatZu).not.toMatch(/öffnen|oeffnen|\bSie\b/);
  });
  it("clé ALLUMÉE : la déclaration d'un jour d'un mois clos PASSE, l'avertissement revient à l'écran, le Fuhrpark le lit dans sa cloche", async () => {
    const e = await melden(VOR);
    expect(e).toMatchObject({ fahrzeugId: "F-EIGEN", typ: "panne", schadenArt: "unfall", panneStatus: "gemeldet", meldungMaId: "M9", monatGeschlossen: MONAT_ZU });
    const s = await sGet(FUHRPARK_KEY, null);
    expect(s.ereignisse).toHaveLength(1);
    expect(s.ereignisse[0].datum.slice(0, 7)).toBe(MONAT_ZU);
    expect("monatGeschlossen" in s.ereignisse[0], "le champ d'écran n'est pas écrit au magasin").toBe(false);
    const g = await fpGlocken(); expect(g).toHaveLength(1);
    expect(g[0].titel).toBe("Unfall gemeldet"); expect(g[0].text).toContain(`Monat ${MONAT_ZU} abgeschlossen`);
  });
  it("AUCUNE écriture de paie : le Monatsabschluss reste tel quel, aucune clé lohn n'apparaît", async () => {
    const vorher = JSON.stringify(await sGet(ABSCHLUSS_KEY, null));
    await melden(VOR);
    expect(JSON.stringify(await sGet(ABSCHLUSS_KEY, null))).toBe(vorher);
    expect(Object.keys(MEM).filter((k) => /lohn/i.test(k))).toEqual([]);
  });
  it("témoin : un jour d'un mois OUVERT — pas d'avertissement, la cloche d'hier", async () => {
    const e = await melden(new Date(Date.now() - 3600000));
    expect(e.monatGeschlossen).toBeUndefined();
    expect((await fpGlocken())[0].text).not.toMatch(/abgeschlossen/);
  });
  for (const [nom, karte] of [["carte absente", null], ["clé absente", {}], ['""', { [CLE]: "" }], ['"aus"', { [CLE]: "aus" }], ['"ein"', { [CLE]: "ein" }], ["true", { [CLE]: true }], ['"AN"', { [CLE]: "AN" }]])
    it(`témoin des cartes — ${nom} : éteint, la porte refuse le mois clos avec la phrase d'hier, rien n'est écrit`, async () => {
      _readFromFuerBank(karte);
      await expect(melden(VOR)).rejects.toThrow(`Monat ${MONAT_ZU} ist geschlossen — Schaden melden nicht mehr moeglich. Erst den Monatsabschluss oeffnen.`);
      expect((await sGet(FUHRPARK_KEY, null)).ereignisse).toHaveLength(0);
      expect(await fpGlocken()).toEqual([]);
    });
  it("l'écran : après l'envoi, il montre l'avertissement quand la porte le rend (toast « warn »)", () => {
    const q = readFileSync(fileURLToPath(new URL("../../modules/fuhrpark/components/SchadenMelden.jsx", import.meta.url)), "utf8");
    expect(q).toMatch(/const r = await schadenWarten\.sendenOderWarten\(/);   // MA-TELEFON 23.12 : la même porte, avec la file hors ligne (schadenWarten.js)
    expect(readFileSync(fileURLToPath(new URL("../../modules/fuhrpark/schadenWarten.js", import.meta.url)), "utf8")).toMatch(/fuhrparkRepository\.schadenMelden\(args\)/);
    expect(q).toMatch(/r && r\.monatGeschlossen \? " · " \+ tt\(SCHADEN_TEXTE\.monatZu\)/);
    expect(q).toMatch(/\(fa\.ohneNetz \|\| \(r && r\.monatGeschlossen\)\) \? "warn" : undefined/);
  });
});
