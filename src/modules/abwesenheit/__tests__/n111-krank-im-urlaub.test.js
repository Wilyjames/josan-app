// ============================================================
//  12.08 · DÉFAUT n°111, SECONDE MOITIÉ — LE COMPTE ET LE NACHWEIS EN
//  DÉSACCORD, ET LE DÉCLENCHEUR QUI MANQUAIT.
//
//  Une fois le double paiement corrigé (79 h → 71 h, −144,00 €), le
//  Stundenzettel comptait 2 jours d'Urlaub et le compte de la Verwaltung
//  toujours 3. Deux lecteurs, deux réponses.
//
//  On ne réécrit pas un compte de congés tout seul — doctrine du n°33 : la
//  Verwaltung sait s'il y avait un Attest, c'est elle qui tranche. Ce qui
//  n'était pas acceptable, c'est qu'elle ne le SACHE pas.
//
//  ET LA FAUTE QUE J'AI REFAITE : mon premier envoi portait l'id
//  `krank-im-urlaub:<antragId>` — le MÊME pour les deux profils. Mesuré à
//  l'écran : 223 → 224 notifications, seul le Lohn servi, la Verwaltung
//  muette. Le n°60 l'avait pourtant écrit noir sur blanc dans ce dépôt :
//  « l'id porte le destinataire ; sans lui, le second avis écrase le premier ».
//  **Une leçon déjà écrite ne protège personne tant qu'on ne la relit pas.**
// ============================================================
import { describe, it, expect } from "vitest";
import { KRANK_IM_URLAUB_EMPFAENGER, urlaubstageImKrank } from "../logic.js";

const MA = "FINALTEST-MA-01";
const urlaub = (von, bis, status = "genehmigt", name = MA) =>
  ({ typ: "urlaub", status, name, von, bis });
const krank = (von, bis = von, name = MA) => ({ typ: "krank", name, von, bis });

describe("n°111 · un Krank dans un Urlaub accordé se signale", () => {
  it("① le cas mesuré : un jour, nommé", () => {
    expect(urlaubstageImKrank([urlaub("2026-08-17", "2026-08-19")], krank("2026-08-18")))
      .toEqual(["2026-08-18"]);
  });

  it("② sans chevauchement, rien — on n'alerte pas pour le plaisir", () => {
    expect(urlaubstageImKrank([urlaub("2026-08-17", "2026-08-19")], krank("2026-08-20", "2026-08-21")))
      .toEqual([]);
  });

  it("③ seuls les Werktage — un samedi n'a jamais été un jour de congé", () => {
    // 21.08 vendredi · 22 samedi · 23 dimanche · 24 lundi
    expect(urlaubstageImKrank([urlaub("2026-08-17", "2026-08-28")], krank("2026-08-21", "2026-08-24")))
      .toEqual(["2026-08-21", "2026-08-24"]);
  });

  it("④ deux congés qui se recouvrent : le jour ne compte QU'UNE fois", () => {
    // Il serait cocasse de rater le double comptage dans le correctif du
    // double comptage.
    const j = urlaubstageImKrank(
      [urlaub("2026-08-17", "2026-08-19"), urlaub("2026-08-18", "2026-08-20")],
      krank("2026-08-18"));
    expect(j).toEqual(["2026-08-18"]);
  });

  it("⑤ un Urlaub NON accordé ne déclenche rien", () => {
    expect(urlaubstageImKrank([urlaub("2026-08-17", "2026-08-19", "eingereicht")],
      krank("2026-08-18"))).toEqual([]);
  });

  it("⑥ le congé d'un AUTRE Mitarbeiter ne compte pas", () => {
    expect(urlaubstageImKrank([urlaub("2026-08-17", "2026-08-19", "genehmigt", "FINALTEST-MA-02")],
      krank("2026-08-18"))).toEqual([]);
  });

  it("⑦ le nom se compare sans casse ni espaces parasites", () => {
    expect(urlaubstageImKrank([urlaub("2026-08-17", "2026-08-19", "genehmigt", "  finaltest-ma-01 ")],
      krank("2026-08-18"))).toEqual(["2026-08-18"]);
  });

  it("⑧ les DEUX profils sont prévenus — et la liste est relisable (n°53/109)", () => {
    expect(KRANK_IM_URLAUB_EMPFAENGER).toEqual(["verwaltung", "lohn"]);
  });

  it("⑨ un Krank sans date ne produit rien plutôt qu'une boucle folle", () => {
    expect(urlaubstageImKrank([urlaub("2026-08-17", "2026-08-19")], { typ: "krank", name: MA }))
      .toEqual([]);
    expect(urlaubstageImKrank([urlaub("2026-08-17", "2026-08-19")], null)).toEqual([]);
  });
});
