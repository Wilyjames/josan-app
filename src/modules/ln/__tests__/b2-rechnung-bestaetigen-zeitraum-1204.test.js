// ============================================================
//  M10-B2 (04.12) · CIRCUIT RECHNUNGEN — `bestaetigen` ÉCRIT UN LEISTUNGSZEITRAUM
//  CORRIGÉ (même Nr., même Betrag).
//
//  La garde d'idempotence de `bestaetigen` (rechnungRepository.js) ne
//  comparait que la Nr. et le Betrag : re-confirmer la même facture avec une
//  période corrigée (23.11–25.11 → 23.11–29.11) rendait l'ancienne, sans écrire
//  ni tracer. La porte sœur `zeitraumZuordnen` compare la période depuis
//  MOD-LN 1111 · 14 (« une période corrigée EST un changement »). Lecteur :
//  LnDossierMontage (App.jsx) prend le Zeitraum de chaque facture ici.
//  DONNÉES INVENTÉES.
// ============================================================
import { it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { rechnungRepository } from "../rechnungRepository.js";

const K1 = "23.11-29.11.26|0";
const best = (zrBis, betrag = 500) => rechnungRepository.bestaetigen({ key: K1, nr: "26001", betrag, akteur: "LNB Test", baustelle: "B", manuell: true, zrVon: "2026-11-23", zrBis });
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: "LNB Test", drole: "lnb" }); });
afterEach(() => setVerlaufAkteur(null));

it("période corrigée : zr_bis devient le 29.11", async () => {
  await best("2026-11-25");
  await best("2026-11-29");
  expect((await rechnungRepository.list())[K1].zr_bis).toBe("2026-11-29");
});

it("témoin · même période, même Nr., même Betrag : rejeu sans réécriture (ts inchangé)", async () => {
  await best("2026-11-25");
  const ts = (await rechnungRepository.list())[K1].ts;
  await new Promise((r) => setTimeout(r, 5));
  await best("2026-11-25");
  expect((await rechnungRepository.list())[K1].ts).toBe(ts);
});
