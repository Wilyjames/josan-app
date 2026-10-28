// ============================================================
//  R34 · U4 (Écran-Test, 27.10) — « une maison créée avec Vertrag von/bis et
//  €/Monat ne crée AUCUNE ligne sous „Verträge & Zahlungen“ : pas de Soll
//  mensuel ». Depuis le n°100 et le n°253, le Vertrag fait foi pour le
//  montant ET le terme ; le formulaire de création, lui, n'écrivait que la
//  fiche (`kostenMonat`, `vertragsBeginn`, `vertragsEnde`, le repli legacy).
//  Le Soll, les rappels de terme et la Statistik lisent la collection : la
//  maison existait, son bail non.
//
//  Le geste de création pose donc AUSSI le contrat, par la porte de l'onglet
//  Verträge (`unterkunftVertragRepository.anlegen` : validation, mois clos,
//  Verlauf) — seulement quand la fiche le décrit : un montant ET un début.
//  Sans début, rien n'est inventé : la fiche garde son repli.
// ============================================================
import { clean } from "../../lib/format.js";
import { unterkunftRepository, unterkunftVertragRepository } from "./repository.js";

/** Le contrat que la fiche décrit, ou `null`. */
export function vertragAusFiche(form) {
  const f = form || {};
  const betrag = +f.kostenMonat || 0;
  const von = clean(f.vertragsBeginn).slice(0, 10);
  if (!(betrag > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(von)) return null;
  return { partner: clean(f.eigentuemer) || clean(f.name), von,
    bis: clean(f.vertragsEnde).slice(0, 10), betrag, zyklus: "monatlich" };
}

/** Crée la maison, puis son contrat quand la fiche en décrit un. Un rejeu du
 *  même geste (`ruf`) ne double ni l'un ni l'autre. */
export async function unterkunftMitVertragAnlegen(form, akteur, { ruf = null } = {}) {
  const u = await unterkunftRepository.anlegen(form, akteur);
  const v = vertragAusFiche(form);
  const vertrag = v && u && u.id
    ? await unterkunftVertragRepository.anlegen({ ...v, unterkunftId: u.id,
      clientRequestId: ruf ? `${ruf}:vertrag` : `uk-anlage:${u.id}` }, akteur)
    : null;
  return { unterkunft: u, vertrag };
}
