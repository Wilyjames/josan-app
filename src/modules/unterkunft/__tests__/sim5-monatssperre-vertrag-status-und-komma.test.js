// ============================================================
//  SIM5 — TRAIN 5 · LES DEUX TROUVAILLES DU LOT C SUR LA PORTE ⑩ (cfcdf67e1).
//
//  Relecture MONATSSPERRE ⑨⑩ du lot C (etat/LOT-C-RELECTURE-MONATSSPERRE-9-10.md),
//  les deux trouvailles EXÉCUTÉES, reprises ici banc rouge d'abord :
//
//  ① LE `status` D'UN BAIL ÉTEINT LE LOYER D'UN MOIS CLOS SANS QU'AUCUN MOIS
//     SOIT DEMANDÉ. `vertragAktivAm` (logic.js:1324) filtre « Beendet » EN
//     AMONT des deux champs d'argent de la liste GELD : un patch
//     `{ status: "Beendet" }` passé par `aendern` rend `monatsKostenAm` à 0
//     pour CHAQUE mois recouvert — 900 € → 0 € au 15.08, zéro mois demandé.
//     Les jumelles `beenden`/`wiederOeffnen` demandent leurs mois ; le crayon
//     ne demandait rien. → un changement de `status` qui traverse la frontière
//     « Beendet » nomme tous les mois du bail, dans les deux sens.
//
//  ② `Number("900,00")` VAUT NaN, ET NaN !== NaN : un montant repassé À
//     L'IDENTIQUE avec une virgule comptait comme un changement et demandait
//     tous les mois du bail — donc TOUT crayon devenait impossible dès qu'un
//     mois recouvert était clos. → l'argent se lit avec la virgule tolérée
//     (comme les écrans le font déjà : UnterkunftVertraege.jsx
//     `String(a.text).replace(",", ".")`), et un montant identique ne demande
//     rien. Un montant RÉELLEMENT changé, virgule ou pas, demande toujours :
//     la garde ne se relâche pas.
//
//  ET L'ÉCRITURE SE RANGE EN NOMBRE : `anlegen` normalise (`+daten.betrag||0`,
//  repository.js:1358) mais `aendern` recopiait le patch tel quel — une
//  virgule acceptée aurait rangé une CHAÎNE dans le magasin d'argent. Le
//  crayon range désormais les champs GELD comme `anlegen` les range.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { unterkunftRepository as U, unterkunftVertragRepository as V } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import * as Tore from "../monatsTore.js";

const AKTEUR = "SIM5-T5-LotC-9-10";

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Unterkunft" });
});

const haus = (name) =>
  U.anlegen({ name, adresse: name + "str. 1", plaetze: 6, kostenMonat: 900 }, AKTEUR);

const clore = async (monat) => {
  await abschlussRepository.schliessen({ monat, akteur: AKTEUR, rolle: "master" });
  expect(await abschlussRepository.istGeschlossen(monat), "le mois " + monat + " est bien clos")
    .toBe(true);
};

const refus = async (fn) => {
  let fehler = null;
  try { await fn(); } catch (e) { fehler = e; }
  return fehler;
};

const relire = async (id) => (await V.liste()).find((x) => x.id === id) || {};

const bail = async (uId, von, bis, p = {}) => {
  const v = await V.anlegen({ unterkunftId: uId, partner: "Hausverwaltung Lindenweg",
    von, ...(bis ? { bis } : {}), betrag: 900, nebenkosten: 50, ...p }, AKTEUR);
  return v.id;
};

describe("SIM5 train 5 — lot C ⑨⑩ : le status éteint l'argent, et la virgule bloquait le crayon", () => {
  it("① la fonction pure : un status qui traverse « Beendet » nomme tous les mois du bail, dans les deux sens", () => {
    const alt = { von: "2026-06-01", bis: "2026-09-30", betrag: 900, nebenkosten: 50, status: "Aktiv" };
    const m = Tore.vertragPatchMonate({ alt, neu: { ...alt, status: "Beendet" }, patch: { status: "Beendet" } });
    expect(m, "vertragAktivAm filtre « Beendet » : le loyer de CHAQUE mois recouvert tombe à 0")
      .toEqual(["2026-06", "2026-07", "2026-08", "2026-09"]);
    const retour = Tore.vertragPatchMonate({
      alt: { ...alt, status: "Beendet" }, neu: { ...alt, status: "Aktiv" }, patch: { status: "Aktiv" } });
    expect(retour, "le retour rallume le loyer : mêmes mois, même demande")
      .toEqual(["2026-06", "2026-07", "2026-08", "2026-09"]);
    const rien = Tore.vertragPatchMonate({ alt, neu: { ...alt, status: "Aktiv" }, patch: { status: "Aktiv" } });
    expect(rien, "un status qui ne traverse pas la frontière ne demande rien — pas de sur-appel (leçon de la porte ⑤)")
      .toEqual([]);
  });

  it("② la fonction pure : « 900,00 » repassé à l'identique ne demande RIEN", () => {
    const alt = { von: "2026-06-01", bis: "2026-09-30", betrag: 900, nebenkosten: 50 };
    const m = Tore.vertragPatchMonate({ alt, neu: { ...alt, betrag: "900,00" }, patch: { betrag: "900,00" } });
    expect(m, "Number(\"900,00\") valait NaN et NaN !== NaN : l'identique comptait comme un changement")
      .toEqual([]);
  });

  it("③ la fonction pure : « 950,00 » est un VRAI changement — la garde ne se relâche pas", () => {
    const alt = { von: "2026-06-01", bis: "2026-09-30", betrag: 900, nebenkosten: 50 };
    const m = Tore.vertragPatchMonate({ alt, neu: { ...alt, betrag: "950,00" }, patch: { betrag: "950,00" } });
    expect(m, "un montant changé, virgule ou pas, nomme tous les mois du bail")
      .toEqual(["2026-06", "2026-07", "2026-08", "2026-09"]);
  });

  it("④ la porte : `status: Beendet` par le crayon refuse quand un mois recouvert est clos, et rien n'est écrit", async () => {
    const u = await haus("Lindenweg");
    const vId = await bail(u.id, "2026-06-01", "2026-09-30");
    await clore("2026-08");
    const f = await refus(() => V.aendern(vId, { status: "Beendet" }, AKTEUR));
    expect(f, "900 € → 0 € au 15.08 sans qu'aucun mois soit demandé : c'était la trouvaille").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
    expect(String(f && f.message)).toContain("Vertrag ändern");
    const relu = await relire(vId);
    expect(relu.status || "Aktiv", "le bail est resté actif").toBe("Aktiv");
  });

  it("⑤ la porte : un montant identique à virgule PASSE sous un mois clos, et se range en NOMBRE", async () => {
    const u = await haus("Lindenweg");
    const vId = await bail(u.id, "2026-06-01", "2026-09-30");
    await clore("2026-08");
    // Le crayon repasse le MÊME loyer (virgule) et change le partenaire — un
    // champ qui ne décide ni date ni coût. Avant : six mois demandés, août
    // clos, geste impossible. Après : rien à demander, le geste passe.
    const nv = await V.aendern(vId, { betrag: "900,00", partner: "HV Lindenweg Nachfolger" }, AKTEUR);
    expect(nv.partner).toBe("HV Lindenweg Nachfolger");
    const relu = await relire(vId);
    expect(relu.betrag, "l'argent se range en nombre, comme anlegen le range").toBe(900);
    expect(typeof relu.betrag).toBe("number");
  });

  it("⑥ la porte : un VRAI changement de montant à virgule refuse toujours sous un mois clos", async () => {
    const u = await haus("Lindenweg");
    const vId = await bail(u.id, "2026-06-01", "2026-09-30");
    await clore("2026-08");
    const f = await refus(() => V.aendern(vId, { betrag: "1 200,50" }, AKTEUR));
    expect(f, "la tolérance de la virgule n'a pas relâché la garde").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
    const relu = await relire(vId);
    expect(relu.betrag, "rien n'est écrit sur le refus").toBe(900);
  });
});
