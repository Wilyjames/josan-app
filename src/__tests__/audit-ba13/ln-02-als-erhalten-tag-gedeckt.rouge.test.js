// ============================================================
//  AUDIT MÉTIER ba-13 · FAUTE-ln-02 — « per WhatsApp erhalten ✓ » sur la
//  carte d'un jour COUVERT par la période d'un Nachweis écrit un SECOND
//  Nachweis. MOD-LN 1111 F1 a corrigé akzeptieren et ablehnen (le hook juge
//  `e.gedecktVon || e.key`) ; le hook alsErhalten (hooks.js:844) envoie
//  encore `e.key`. Le geste est rejoué avec la clé que le hook envoie
//  vraiment, lue dans sa source. Banc ROUGE.
//  DONNÉES INVENTÉES : « Mainz », « Anna Weber ».
// ============================================================
import { it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { lnRepository } from "../../modules/ln/repository.js";
import { lnManagementRepository } from "../../modules/ln/managementRepository.js";
import { lnManagementListe } from "../../modules/ln/management.js";
import { emptyBlock } from "../../lib/woche.js";

const HOOK = readFileSync(new URL("../../modules/ln/hooks.js", import.meta.url), "utf8");
const TAG = "19.10-25.10.26";
const K = (d) => `${TAG}|0|${d}`;
function woche(haken = false) {
  const b = emptyBlock();
  for (let d = 0; d < 5; d++) { b.titles[d] = "Mainz"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", anr: "A-1", status: "Erfolgreich", ln: haken ? "X" : "" }; }
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: "150 SA", gemeldet: d < 5 ? "Anna Weber" : "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: "2026-10-19", blocks: [b] };
}
/** La clé que le hook alsErhalten envoie, lue dans sa source. */
function hookSchluessel(e) {
  const m = HOOK.match(/lnManagementRepository\.alsErhalten\(\{\s*key:\s*([^,]+),/);
  const ausdruck = m ? m[1].trim() : "";
  if (ausdruck === "e.key") return e.key;
  if (ausdruck === "e.gedecktVon || e.key") return e.gedecktVon || e.key;
  throw new Error("clé du hook inconnue : " + ausdruck);
}
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: "Test", rolle: "Administrator" }); });

it("ln-02 · alsErhalten sur un jour couvert marque LE Nachweis couvrant, sans en créer un second", async () => {
  await lnRepository.einreichen({ key: K(0), fileId: "f1", fname: "LN.pdf", wer: "Anna Weber", zeitraum: { von: "2026-10-19", bis: "2026-10-23" }, baustelle: "Mainz" });
  const mi = lnManagementListe(woche(), await lnRepository.list()).find((e) => e.d === 2);
  expect(mi.gedecktVon, "la carte du mercredi est couverte par le rec du lundi").toBe(K(0));
  const r = await lnManagementRepository.alsErhalten({ key: hookSchluessel(mi), rec: mi.rec, akteur: "LNB", baustelle: mi.title, wer: mi.sakra });
  const recs = Object.keys(r.ln).filter((k) => r.ln[k] && r.ln[k].fileId === "f1");
  expect(recs, "un seul rec pour un seul fichier").toEqual([K(0)]);
  expect(r.ln[K(0)].st, "le Nachweis couvrant est marqué reçu").toBe("whatsapp");
});
