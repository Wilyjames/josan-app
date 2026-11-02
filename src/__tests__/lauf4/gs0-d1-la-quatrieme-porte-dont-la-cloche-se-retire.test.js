// ============================================================
//  LAUF 4 · GS-0 · D1 ⑥ — LA QUATRIÈME PORTE DONT TOUT LE TRAVAIL DE CLOCHE
//  EST UN RETRAIT : `erklaerungZurueckziehen` NOTIFICATION.
//
//  CE QUE LA PREUVE DIT. `nichtkonformitaetenRepository.erklaerungZurueckziehen`
//  · NOTIFICATION, colonne CODE verte, « aucun avis n'est parti »
//  (BEWEIS-BANC-2026-12-03.jsonl:478).
//
//  LA DOCTRINE EST DANS LE NOM DE LA PORTE, ET DANS SON EN-TÊTE :
//  « LE CHEMIN DE RETOUR D'UNE DEMANDE, avec son motif. … Rien ne s'efface :
//  la question reste au dossier, marquée retirée, avec qui, quand et pourquoi ;
//  **la cloche partie chez la personne est retirée.** »
//  (`lib/audit/nichtkonformitaeten.js:884-890`). Son seul geste de cloche est
//  `notificationsRepository.zurueckziehen("nk-erklaerung:<id>")`.
//
//  C'EST LA QUATRIÈME PORTE DE LA MÊME FAMILLE, et les trois autres sont déjà
//  posées dans ce lot : `verwaltungRepository.mitarbeiterEntfernt`
//  (banc `…la-cloche-retiree…`), puis `dokumentregisterZeigerRepository
//  .vorschlagBestaetigen` et `durchfuehrungRepository.alleDurchgefuehrt`
//  (banc `…une-cloche-retiree-par-le-geste…`). Le contrôle lit la DIFFÉRENCE de
//  la boîte par identifiant (`neueMeldungen`, `banc/sandkasten.mjs:370`) en ne
//  parcourant que l'état d'APRÈS : une entrée qui DISPARAÎT n'est jamais
//  regardée. Un geste qui retire une cloche ne peut donc jamais passer.
//
//  CE QUE CE BANC JOUE, SUR LES VRAIES PORTES (MEM, démo) :
//   ① la demande d'explication sonne chez la personne (`nk-erklaerung:<id>`) ;
//   ② son retrait vide la boîte de cette cloche — et la question RESTE au
//      dossier, marquée retirée, avec qui, quand et pourquoi ;
//   ③ ce que le contrôle voit : rien de nouveau, donc « aucun avis n'est parti ».
//  **Aucune ligne de produit ne change ici.** Faire ENVOYER un avis à ce
//  retrait ajouterait une cloche que personne n'a demandée et déferait une
//  doctrine écrite ; et la question retirée garde déjà sa trace au dossier,
//  qui est le vrai endroit où cela se lit.
//  PROPRIÉTAIRE : **M4/K12** (`banc/pruefer.mjs`, `banc/sandkasten.mjs`) —
//  la différence entre « jamais émise » et « émise puis retirée par CE geste ».
//  Classe C du §2. Quatre portes la demandent maintenant.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const N = await import("../../modules/notifications/repository.js");
const { notificationsRepository, _resetDemo } = N;
const NK = await import("../../lib/audit/nichtkonformitaeten.js");
const { nichtkonformitaetenRepository } = NK;

const SOURCE = "src/lib/audit/nichtkonformitaeten.js";
const SANDKASTEN = "scripts/v10/lauf4/banc/sandkasten.mjs";

const boite = async () => new Map(((await notificationsRepository.meldungenVomTyp(null)) || []).map((n) => [n.id, n]));
/** `neueMeldungen` du banc, rejoué sur la boîte : ce que le contrôle VOIT. */
const diff = (vor, nach) => [...nach.values()]
  .filter((n) => !vor.has(n.id) || JSON.stringify(vor.get(n.id)) !== JSON.stringify(n));

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  _resetDemo();
  const g = (await notificationsRepository.meldungenVomTyp(null)) || [];
  await notificationsRepository.zurueckziehenAlle(g.map((n) => n.id));
  setVerlaufAkteur({ name: "GS-0 Qualitätsmanagement", drole: "qm" });
});

/** Un dossier et une question posée, par les vraies portes. */
async function question() {
  const n = await nichtkonformitaetenRepository.erfassen({
    herkunft: "audit", titel: "Mesure GS-0", beschreibung: "banc du lot gate-sweep-0",
    ziel: { art: "baustelle", id: "VT2609-B01" }, von: "GS-0 Qualitätsmanagement", drole: "qm" });
  expect(n.refus).toBe(undefined);
  // L'identifiant se relit au registre, par la porte de lecture de la maison :
  // deviner la forme du retour serait deviner.
  const alle = await nichtkonformitaetenRepository.liste();
  expect(alle.length).toBe(1);
  const id = alle[0].id;
  const r = await nichtkonformitaetenRepository.erklaerungAnfordern({
    id, maId: "m05", name: "Lukas Brandt", frage: "Pourquoi le casque manquait-il ?",
    von: "GS-0 Qualitätsmanagement", drole: "qm" });
  expect(r.refus).toBe(undefined);
  const dossier = (await nichtkonformitaetenRepository.liste()).find((x) => x.id === id);
  const e = (dossier.erklaerungen || [])[0];
  expect(e).toBeTruthy();
  return { id, erklaerungId: e.id };
}

describe("LAUF 4 · GS-0 · D1 ⑥ la quatrième porte dont la cloche se retire", () => {
  it("① la demande d'explication sonne chez la personne", async () => {
    const { erklaerungId } = await question();
    const b = await boite();
    expect([...b.keys()]).toContain(`nk-erklaerung:${erklaerungId}`);
  });

  it("② le retrait vide la boîte de cette cloche, et la question RESTE au dossier", async () => {
    const { id, erklaerungId } = await question();
    const vor = await boite();
    const r = await nichtkonformitaetenRepository.erklaerungZurueckziehen({
      id, erklaerungId, grund: "LAUF 4, essai : question posée par erreur",
      von: "GS-0 Qualitätsmanagement", drole: "qm" });
    expect(r.refus).toBe(undefined);
    const nach = await boite();
    expect([...nach.keys()]).not.toContain(`nk-erklaerung:${erklaerungId}`);
    expect(nach.size).toBe(vor.size - 1);
    // rien ne s'efface : la question est là, marquée retirée, avec son motif
    const dossier = (await nichtkonformitaetenRepository.liste()).find((x) => x.id === id);
    const e = (dossier.erklaerungen || []).find((x) => x.id === erklaerungId);
    expect(e).toBeTruthy();
    expect(e.zurueckgezogenAm).toBeTruthy();
    expect(e.zurueckgezogenGrund).toBe("LAUF 4, essai : question posée par erreur");
  });

  it("③ ce que le contrôle voit : rien de nouveau — d'où « aucun avis n'est parti »", async () => {
    const { id, erklaerungId } = await question();
    const vor = await boite();
    await nichtkonformitaetenRepository.erklaerungZurueckziehen({
      id, erklaerungId, grund: "LAUF 4, essai : question posée par erreur",
      von: "GS-0 Qualitätsmanagement", drole: "qm" });
    expect(diff(vor, await boite())).toEqual([]);
  });

  it("④ la doctrine est écrite, et le lecteur du banc ne regarde que ce qui ENTRE", () => {
    const src = readFileSync(SOURCE, "utf8");
    expect(src).toMatch(/la cloche partie chez la personne\s*\n\s*\*\s*est retirée/);
    expect(src).toContain('await notificationsRepository.zurueckziehen(`nk-erklaerung:${txt(erklaerungId)}`);');
    const sk = readFileSync(SANDKASTEN, "utf8");
    const corps = sk.slice(sk.indexOf("export function neueMeldungen"), sk.indexOf("export function neueMeldungen") + 600);
    expect(corps).toMatch(/for \(const n of nach\.meldungen/);
    expect(corps).not.toMatch(/for \(const n of vor\.meldungen/);
  });
});
