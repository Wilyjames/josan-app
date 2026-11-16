// ============================================================
//  notif-bout-en-bout · A12, le GESTE (verdict C.aud-notif 20261106T220139Z,
//  REJETÉ sur 2b60498fa). Le magasin gardait la cloche groupée, mais le bouton
//  « Bestätigen » de la cloche MA ne confirmait que la 1re Schicht (l'hôte,
//  App.jsx onEntscheidung, lit ziel.block/tag), puis posait l'accusé : l'avis
//  quittait « Zu erledigen », mardi et mercredi restaient offen — heures non
//  comptées (Wortlaut 167). Désormais la cloche appelle l'hôte pour CHAQUE
//  Schicht de l'avis (schichtGruppe.js) et n'accuse l'avis que si toutes ont
//  réussi. Hôte simulé = le même geste qu'App.jsx (bestaetigungRepository.antwort).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { zuweisungAvise } from "../../modules/einsatzsteuerung/planStille.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";
import { setBestaetigungsTor } from "../../lib/woche.js";
import { wKey } from "../../modules/bestaetigung/logic.js";
import { schichtZiele, gruppeEntscheiden } from "../../modules/notifications/schichtGruppe.js";

const TAG = "09.11-15.11.26";
const EINS = [0, 1, 2].map((t) => ({ id: `${TAG}_0_${t}_0`, name: "P-AUD Anna", maId: "p-aud-anna", block: 0, tag: t, pi: 0,
  baustelle: "P-AUD-B1", weekTag: TAG }));
//  l'hôte d'App.jsx, réduit à son geste : une Schicht = n.ziel.block/tag
const host = async (n, kind) => {
  const z = n.ziel;
  await bestaetigungRepository.antwort({ tag: TAG, name: "P-AUD Anna", maId: "p-aud-anna", schichtKey: `b${z.block}:t${z.tag}:p0`,
    status: kind === "ablehnen" ? "abgelehnt" : "bestaetigt", grund: kind === "ablehnen" ? "krank" : null, baustelle: "P-AUD-B1",
    quelle: "app", ziel: { weekTag: TAG, bi: z.block, tag: z.tag } });
  return true;
};
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); setBestaetigungsTor(null);
  setVerlaufAkteur({ name: "P-AUD Anna", rolle: "mitarbeiter", drole: "mitarbeiter", maId: "p-aud-anna" }); });
afterEach(() => { setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("A12 · le bouton de la cloche groupée répond pour TOUTES ses Schichten", () => {
  it("schichtZiele : un avis à 3 Schichten donne 3 ziels ; un avis simple, le sien", () => {
    const [a] = zuweisungAvise(EINS, { wi: 0 });
    expect(schichtZiele(a).map((z) => [z.block, z.tag])).toEqual([[0, 0], [0, 1], [0, 2]]);
    const [b] = zuweisungAvise(EINS.slice(0, 1), { wi: 0 });
    expect(schichtZiele(b)).toEqual([b.ziel]);
  });
  it("« Bestätigen » sur l'avis à 3 Schichten → conf2 porte les 3 confirmées, l'avis peut être accusé", async () => {
    const [a] = zuweisungAvise(EINS, { wi: 0 });
    const ok = await gruppeEntscheiden(a, "bestaetigen", host);
    expect(ok).toBe(true);
    const s = ((MEM["state:conf2"] || {})[wKey(TAG, "P-AUD Anna")] || {}).schichten || {};
    expect(["b0:t0:p0", "b0:t1:p0", "b0:t2:p0"].map((k) => s[k] && s[k].st)).toEqual(["bestaetigt", "bestaetigt", "bestaetigt"]);
  });
  it("une Schicht refusée par l'hôte (passée, plus au plan) → les autres partent, l'avis RESTE offen", async () => {
    const [a] = zuweisungAvise(EINS, { wi: 0 });
    const vu = [];
    const ok = await gruppeEntscheiden(a, "bestaetigen", async (n, k) => { vu.push(n.ziel.tag); return n.ziel.tag === 1 ? false : host(n, k); });
    expect(vu).toEqual([0, 1, 2]);
    expect(ok).toBe(false);
  });
  it("« Ablehnen » annulé à la 2e Schicht (boîte fermée) : on s'arrête, rien n'est accusé", async () => {
    const [a] = zuweisungAvise(EINS, { wi: 0 });
    const vu = [];
    const ok = await gruppeEntscheiden(a, "ablehnen", async (n, k) => { vu.push(n.ziel.tag); return n.ziel.tag === 1 ? false : host(n, k); });
    expect(vu).toEqual([0, 1]);
    expect(ok).toBe(false);
  });
  it("la cloche passe par gruppeEntscheiden avant d'accuser une Schicht", () => {
    const BELL = fs.readFileSync("src/modules/notifications/components/NotificationBell.jsx", "utf8");
    expect(BELL).toMatch(/const ok = await gruppeEntscheiden\(n, aktion\.kind, onEntscheidung\);/);
    expect(BELL).not.toMatch(/const ok = await onEntscheidung\(n, aktion\.kind\);/);
  });
});
void vi;
void notificationsRepository;
