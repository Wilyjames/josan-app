// ============================================================
//  M4 · GEL 39 · T39 — LES DEUX PORTES DU TANKBELEG ÉCRIVENT DÉJÀ DANS « ln ».
//  CE BANC EST UN TÉMOIN, PAS UN CORRECTIF : LE DÉFAUT ANNONCÉ N'EXISTE PAS.
//
//  CE QUI ÉTAIT ANNONCÉ (gel 39 / kontrollen @88723899cf, dans son propre
//  message : « le journal des deux portes Tankbeleg tombe dans domaene "app",
//  pas "ln" (logEreignis vaut "app" par defaut) : la fiche voisine dit "ln".
//  Pas corrige ici — hors de cette commande, donc nomme. »), puis demandé à ce
//  couloir comme un item du 39.
//
//  CE QUI EST MESURÉ ICI, ET QUI DIT LE CONTRAIRE. `logEreignis` vaut bien
//  « app » par défaut dans lib/verlauf.js — mais ce fichier-là ne l'appelle
//  PAS. `ln/managementRepository.js:69` déclare SON PROPRE `logEreignis` :
//      export function logEreignis(e) {
//        return logEreignisLib({ domaene: "ln", akteur: "LN-Management", ...e });
//      }
//  Les vingt-trois appels du fichier, dont les deux portes du Tankbeleg,
//  passent par là : le domaine « ln » est déjà posé, et la fiche voisine qui
//  dit « ln » a raison. Le constat venait d'une lecture STATIQUE de la ligne
//  d'appel (l.1098 et l.1109, où `logEreignis` ressemble à celui de la lib) ;
//  joué, le geste écrit « ln ». Rien n'est donc corrigé — il n'y a rien à
//  corriger —, et AUCUNE ligne de source ne change avec ce banc.
//
//  POURQUOI GARDER LE BANC. Ce qui tient le domaine est un helper de fichier,
//  invisible depuis la ligne d'appel : le jour où quelqu'un remplace ces appels
//  par `logEreignisLib` (ou déplace une porte dans un autre fichier), les deux
//  gestes repartiraient en silence dans « app » — hors de l'endroit où l'écran
//  du LN les cherche. Le banc fixe donc ce qui est vrai aujourd'hui :
//   ① le retrait de la pièce d'un Tankbeleg (qui porte de l'argent, motif
//     obligatoire) est dans `verlaufListe("ln")` et nulle part dans « app » ;
//   ② son retour (AB-122) aussi — même geste, dans l'autre sens ;
//   ③ le reste de l'entrée est celui d'avant : motif, acteur, référence, pièce
//     et détails (`art: "tankbeleg"`, `papierkorb`).
//
//  CE QUE CE BANC NE TOUCHE PAS. Les deux portes VOISINES du même fichier
//  (`dateiLoeschen`, `dateiWiederherstellen` : la pièce d'un LN) passent par le
//  même helper et sont donc dans « ln » elles aussi ; elles ont leurs bancs, et
//  l'ordre ne portait que sur les deux portes neuves du 39.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { lnManagementRepository as R } from "../../modules/ln/managementRepository.js";

const AKTEUR = "LNB Test";

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: AKTEUR, drole: "lnb" });
  await sSet("state:fuelreq", { belege: [{ id: "tb-39", maName: "Ma Test", betrag: 42,
    dateiId: "file-tb-39", dateiName: "beleg.jpg", status: "eingereicht" }] });
});
afterEach(() => setVerlaufAkteur(null));

const imLn = async (aktion) => ((await verlaufListe("ln")) || []).find((e) => e.aktion === aktion && e.details && e.details.art === "tankbeleg");
const imApp = async (aktion) => ((await verlaufListe("app")) || []).find((e) => e.aktion === aktion && e.details && e.details.art === "tankbeleg");

describe("T39 · témoin : le journal des deux portes du Tankbeleg est au LN", () => {
  it("① le retrait de la pièce écrit dans « ln », et pas dans « app »", async () => {
    await R.tankbelegDateiLoeschen({ belegId: "tb-39", dateiId: "file-tb-39", akteur: AKTEUR, grund: "falsche Datei" });
    const e = await imLn("datei_geloescht");
    expect(e, "la ligne du retrait est introuvable dans le Verlauf du LN").toBeTruthy();
    expect(e.domaene).toBe("ln");
    expect(await imApp("datei_geloescht"), "la ligne est partie dans « app »").toBeUndefined();
  });

  it("② le retour de la pièce aussi — même geste, autre sens", async () => {
    await R.tankbelegDateiLoeschen({ belegId: "tb-39", dateiId: "file-tb-39", akteur: AKTEUR, grund: "falsche Datei" });
    const r = await R.tankbelegDateiWiederherstellen({ belegId: "tb-39", akteur: AKTEUR });
    expect(r.ok).toBe(true);
    const e = await imLn("datei_wiederhergestellt");
    expect(e, "la ligne du retour est introuvable dans le Verlauf du LN").toBeTruthy();
    expect(e.domaene).toBe("ln");
    expect(await imApp("datei_wiederhergestellt"), "la ligne est partie dans « app »").toBeUndefined();
  });

  it("③ rien d'autre ne change : motif, acteur, référence, pièce et détails", async () => {
    await R.tankbelegDateiLoeschen({ belegId: "tb-39", dateiId: "file-tb-39", akteur: AKTEUR, grund: "falsche Datei" });
    const weg = await imLn("datei_geloescht");
    expect(weg.akteur).toBe(AKTEUR);
    expect(weg.ref).toBe("tb-39");
    expect(weg.grund).toBe("falsche Datei");
    expect(weg.dateien).toEqual(["file-tb-39"]);
    expect(weg.details).toMatchObject({ art: "tankbeleg", papierkorb: true });

    await R.tankbelegDateiWiederherstellen({ belegId: "tb-39", akteur: AKTEUR });
    const zurueck = await imLn("datei_wiederhergestellt");
    expect(zurueck.akteur).toBe(AKTEUR);
    expect(zurueck.ref).toBe("tb-39");
    expect(zurueck.dateien).toEqual(["file-tb-39"]);
    expect(zurueck.details).toMatchObject({ art: "tankbeleg", papierkorb: false });

    // et le Beleg lui-même a bien fait l'aller-retour (le geste n'a pas changé)
    const b = (await sGet("state:fuelreq", {})).belege.find((x) => x.id === "tb-39");
    expect(b.dateiId).toBe("file-tb-39");
    expect(b.dateiPapierkorb).toBe(null);
    expect(b.betrag).toBe(42);
  });
});
