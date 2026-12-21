// ============================================================
//  NUIT 21.11.2026 (M8.lohn) — BULLETIN B : UN BULLETIN SUPPRIMÉ EMPORTE SA CLOCHE.
//  OUI de M3 (bus 607w, point 5) : sous clé neuve `lohn:abrechnung_loeschen_glocke_1121`, AUS à la pose.
//
//  Constat (M8.personal, bus al63) : Lohnabrechnungen › 🗑 retire la ligne et le fichier ; la cloche
//  « Deine Lohnabrechnung ist da — <mois> — <nom du fichier> » reste chez le Mitarbeiter. Cas qui compte :
//  un bulletin déposé par erreur chez le MAUVAIS Mitarbeiter, puis supprimé — la cloche reste chez lui,
//  avec le nom du fichier, et mène à un profil où le bulletin n'est plus.
//
//  Sous la clé "an" : au 🗑, la cloche `lohn:<maId>:<mois>:<fichier>` (id déterministe, connu de la ligne)
//  est retirée EN TÂCHE DE FOND. Clé éteinte : aujourd'hui, octet pour octet. Aucune écriture de paie.
//  MONDE INVENTÉ (aucun nom réel, aucun montant). Chemin TABLES : lohnabrechnung-glocken-tabellen-pglite.test.js.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";

const { setDemo, setGlobalDemo } = await import("../../lib/storage.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { notificationsRepository: N } = await import("../../modules/notifications/repository.js");
const laden = () => import("../../modules/lohn/abrechnungGlocke.js");

const KLE = "lohn:abrechnung_loeschen_glocke_1121";
const L = { id: "l-1", maId: "ma-erfunden-7", name: "Testperson Fiktiv", monat: "2026-10", fileId: "f-abc", fname: "bulletin-invente.pdf" };
const GID = "lohn:ma-erfunden-7:2026-10:f-abc";
const ruhig = () => new Promise((r) => { setTimeout(r, 30); });
const glocken = async () => (await N.meldungenVomTyp(["lohn_abrechnung"])).map((n) => n.id);
// la cloche telle que le dépôt l'émet (App.jsx, LohnView `up`)
const depot = (l = L) => N.sende({ an: "ma:" + l.maId, typ: "lohn_abrechnung", prioritaet: "wichtig", id: "lohn:" + l.maId + ":" + l.monat + ":" + l.fileId,
  titel: "Deine Lohnabrechnung ist da", text: "Oktober 2026 — " + l.fname, ziel: { tab: "profil" } });
let rueck;

beforeEach(async () => {
  setDemo(true); setGlobalDemo(false);
  await N.zurueckziehenAlle(await glocken());
  rueck = vi.spyOn(N, "zurueckziehenAlle");
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); _readFromFuerBank(null); });

describe("NUIT 21.11 · Lohnabrechnung B — le bulletin supprimé emporte sa cloche", () => {
  it("l'id de la cloche est celui du dépôt ; une ligne incomplète n'en a pas", async () => {
    const { lohnAbrechnungGlockeId } = await laden();
    expect(lohnAbrechnungGlockeId(L)).toBe(GID);
    for (const kaputt of [null, {}, { ...L, maId: "" }, { ...L, monat: null }, { ...L, fileId: undefined }]) expect(lohnAbrechnungGlockeId(kaputt)).toBeNull();
  });

  it("clé AN : la cloche du bulletin supprimé est retirée ; celle d'un autre bulletin du même mois reste", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const { lohnAbrechnungGlockeAus } = await laden();
    await depot(); await depot({ ...L, id: "l-2", fileId: "f-xyz" });
    expect((await glocken()).sort()).toEqual([GID, "lohn:ma-erfunden-7:2026-10:f-xyz"]);
    expect(lohnAbrechnungGlockeAus(N, L)).toBeUndefined();
    await ruhig();
    expect(rueck.mock.calls.map((c) => c[0])).toEqual([[GID]]);
    expect(await glocken()).toEqual(["lohn:ma-erfunden-7:2026-10:f-xyz"]);
  });

  it("clé AN, porte MUETTE puis porte QUI LÈVE (asynchrone, synchrone) : rien n'attend, rien ne remonte", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const { lohnAbrechnungGlockeAus } = await laden();
    rueck.mockImplementation(() => new Promise(() => {}));
    expect(lohnAbrechnungGlockeAus(N, L)).toBeUndefined();
    rueck.mockImplementation(async () => { throw new Error("réseau mort (inventé)"); });
    expect(lohnAbrechnungGlockeAus(N, L)).toBeUndefined();
    rueck.mockImplementation(() => { throw new Error("jet synchrone (inventé)"); });
    expect(lohnAbrechnungGlockeAus(N, L)).toBeUndefined();
    await ruhig();
    expect(rueck).toHaveBeenCalledTimes(3);
  });

  it("témoin des cartes : absente, \"\", \"aus\", \"ein\", true, \"AN\" → éteint (aucun appel, la cloche reste) ; seule \"an\" allume", async () => {
    const { lohnAbrechnungGlockeAus } = await laden();
    await depot();
    for (const karte of [null, {}, { [KLE]: "" }, { [KLE]: "aus" }, { [KLE]: "ein" }, { [KLE]: true }, { [KLE]: "AN" }]) {
      _readFromFuerBank(karte);
      lohnAbrechnungGlockeAus(N, L);
      await ruhig();
      expect(rueck, JSON.stringify(karte)).not.toHaveBeenCalled();
      expect(await glocken(), JSON.stringify(karte)).toEqual([GID]);
    }
    _readFromFuerBank({ [KLE]: "an" });
    lohnAbrechnungGlockeAus(N, L);
    await ruhig();
    expect(await glocken()).toEqual([]);
  });

  it("l'écran : le 🗑 de LohnView appelle le retrait APRÈS la suppression, sans l'attendre ; App.jsx garde ses 22520 lignes", () => {
    const app = fs.readFileSync("src/legacy/App.jsx", "utf8");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    // 10.12 : bd391de374 (app:fix_tranche3_1208 n°4) — AN, l'entrée part d'abord (refus → on sort) ; le retrait de la cloche suit toujours, sans await.
    expect(app).toContain("if(ft3()){if(await setLohn(alt=>(Array.isArray(alt)?alt:lohn).filter(x=>x.id!==l.id))===false)return;}else setLohn(alt=>(Array.isArray(alt)?alt:lohn).filter(x=>x.id!==l.id));await dateiEntfernen(l.fileId);   /* n°4 (app:fix_tranche3_1208) : AN, le fichier ne part qu après l entrée */lohnAbrechnungGlockeAus(notificationsRepository,l);};");
    expect(app.split("lohnAbrechnungGlockeAus").length - 1).toBe(2);   // l'import et l'appel
    const imp = app.split("\n").find((z) => z.includes('import { lohnAbrechnungGlockeAus } from "../modules/lohn/abrechnungGlocke.js";'));
    expect(imp.indexOf("//") === -1 || imp.indexOf("//") > imp.indexOf("lohnAbrechnungGlockeAus"), "l'import est du CODE, pas la fin d'un commentaire de ligne").toBe(true);
  });
});
