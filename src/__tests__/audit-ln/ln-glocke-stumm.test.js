// AUDIT-DOKUMENTE LN (prod a1f95e4a4) — banc de CONSTAT, attendu ROUGE tant que non corrigé.
// Des cloches LN à id déterministe dont le CONTENU ne change pas quand le FAIT change :
// la réémission « à l'identique » garde le « lu » de l'ancienne → le destinataire n'est pas réveillé.
// Données inventées. MEM + backend KV des notifications (même règle meldungUnveraendert que le backend KV de prod).
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { notificationsRepository, _resetDemo, _kvBackend as kv } from "../../modules/notifications/repository.js";
import { istOffen } from "../../modules/notifications/logic.js";
import { lnRepository } from "../../modules/ln/repository.js";
import { lnManagementRepository } from "../../modules/ln/managementRepository.js";

const LNB = { art: "dispo", drole: "lnb" };
const MA_ID = "audit-ln-ma-01";
const MA = { art: "ma", id: MA_ID };
let n = 0;
const neueKey = () => `05.10-11.10.26|0|${n++ % 5}`;

beforeEach(() => {
  setDemo(true); _resetDemo(); Object.keys(MEM).forEach((k) => delete MEM[k]);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  // Le backend KV (celui de la prod, cf. audit.notif-ersetzt) : statut lu dans le sidecar.
  vi.spyOn(notificationsRepository, "sende").mockImplementation((x) => kv.sende(x));
  // LAUF 4 ln-l123 : le retrait de cloche passe par le même backend KV que l'émission.
  vi.spyOn(notificationsRepository, "zurueckziehen").mockImplementation((id) => kv.zurueckziehen(id));
});

const finde = async (who, id) => (await kv.list(who)).find((x) => x.id === id);

describe("LN · cloches qui ne sonnent pas une seconde fois", () => {
  it("① dépôt → retrait → NOUVEAU dépôt : le LN-Management doit être réveillé (et la cloche d'un LN retiré ne doit pas survivre)", async () => {
    const key = neueKey();
    const dep = (fid) => lnRepository.einreichen({ key, fileId: fid, fname: "ln.pdf", wer: "Sakra Test",
      quelle: "sakra", baustelle: "AUDIT-BAU", datumLabel: "Mo 05.10." });
    await dep("audit-f1");
    const id = `ln-eingereicht:${key}`;
    expect(istOffen(await finde(LNB, id)), "1er dépôt : à traiter").toBe(true);
    await kv.markGelesen(LNB, id);

    await lnRepository.entfernen({ key, grund: "falsche Datei" });
    // Le LN n'existe plus : la cloche qui pointe dessus (ziel.lnKey) devrait partir.
    expect(await finde(LNB, id), "cloche d'un LN retiré encore présente (clic mort)").toBeUndefined();
  });

  it("①b …puis le NOUVEAU dépôt (autre fichier) doit être à traiter pour le LN-Management", async () => {
    const key = neueKey();
    const dep = (fid) => lnRepository.einreichen({ key, fileId: fid, fname: "ln.pdf", wer: "Sakra Test",
      quelle: "sakra", baustelle: "AUDIT-BAU", datumLabel: "Mo 05.10." });
    await dep("audit-f1");
    const id = `ln-eingereicht:${key}`;
    await kv.markGelesen(LNB, id);
    await lnRepository.entfernen({ key, grund: "falsche Datei" });
    await dep("audit-f2");
    expect(istOffen(await finde(LNB, id)), "nouveau Nachweis à contrôler, cloche restée « lue »").toBe(true);
  });

  it("② second refus (même motif) après correction : le Sakra doit être réveillé", async () => {
    const key = neueKey();
    const dep = (fid) => lnRepository.einreichen({ key, fileId: fid, fname: "ln.pdf", wer: "Sakra Test",
      quelle: "sakra", baustelle: "AUDIT-BAU" });
    await dep("audit-g1");
    let rec = (await lnRepository.list())[key];
    await lnManagementRepository.ablehnen({ key, rec, grundId: "unleserlich", note: "", akteur: "LNB",
      baustelle: "AUDIT-BAU", wer: "Sakra Test", maId: MA_ID, sprache: "de" });
    const id = `ln-abgelehnt:${key}`;
    expect(istOffen(await finde(MA, id)), "1er refus : à traiter").toBe(true);
    await kv.markGelesen(MA, id);
    const EL = { art: "dispo", drole: "einsatzleiter" }, idEl = `ln-abgelehnt-esk:einsatzleiter:${key}`;
    expect(istOffen(await finde(EL, idEl)), "1er refus : Einsatzleitung alertée").toBe(true);
    await kv.markGelesen(EL, idEl);

    await dep("audit-g2");   // le Sakra corrige
    rec = (await lnRepository.list())[key];
    await lnManagementRepository.ablehnen({ key, rec, grundId: "unleserlich", note: "", akteur: "LNB",
      baustelle: "AUDIT-BAU", wer: "Sakra Test", maId: MA_ID, sprache: "de" });
    expect((await lnRepository.list())[key].anzahlAblehnungen, "2 refus comptés").toBe(2);
    expect(istOffen(await finde(MA, id)), "2e refus : la cloche du Sakra reste « lue »").toBe(true);
  });
  it("②b second refus (même motif) : l'Einsatzleitung (escalade S06) doit être réalertée", async () => {
    const key = neueKey();
    const dep = (fid) => lnRepository.einreichen({ key, fileId: fid, fname: "ln.pdf", wer: "Sakra Test", quelle: "sakra", baustelle: "AUDIT-BAU" });
    const ab = async () => lnManagementRepository.ablehnen({ key, rec: (await lnRepository.list())[key], grundId: "unleserlich", note: "",
      akteur: "LNB", baustelle: "AUDIT-BAU", wer: "Sakra Test", maId: MA_ID, sprache: "de" });
    const EL = { art: "dispo", drole: "einsatzleiter" }, idEl = `ln-abgelehnt-esk:einsatzleiter:${key}`;
    await dep("audit-h1"); await ab();
    await kv.markGelesen(EL, idEl);
    await dep("audit-h2"); await ab();
    expect(istOffen(await finde(EL, idEl)), "2e refus : cloche Einsatzleitung restée « lue »").toBe(true);
  });
});
