// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — LES DÉCISIONS OUVERTES, telles que la page « Entscheidungen » les compte.
//  Le même calcul partagé que la liste de la Lage (kern/faelle.js#berechnetGeteilt : jamais un second), les mêmes filtres (un nom d'examen,
//  un montant ne sortent pas), puis la même règle (entscheidung/modell.js). Ici on suit, on ne calcule rien d'autre et on n'écrit rien.
//  Chargé à la demande (smartStand.js) : qui n'a pas la page ne charge pas ce fichier.
// ============================================================
import { dranFuerFall } from "../../planspielFassung/direkt/dran.js";
import { ichVon } from "../../planspielFassung/direkt/ich.js";
import { texteOhne } from "../../planspielFassung/direkt/ohneBetraege.js";
import { berlinMinuten } from "../../v2/kern/zeit.js";
import { VERDECKT } from "../../zwillingNeu/entscheidung/kosten.js";
import { entscheidungen } from "../../zwillingNeu/entscheidung/modell.js";
import { ohneMedizin } from "../../zwillingNeu/entscheidung/privat.js";
import { berechnetGeteilt } from "../../zwillingNeu/kern/faelle.js";

/** Le droit aux montants, celui de la page et de la ville ; profil inconnu : non. */
const geldSicht = (profil) => { try { return ichVon(profil).geld === true; } catch { return false; } };

/** L'état partagé → { stand, wert } : on calcule encore : « laedt » ; rien n'est lisible : « nicht » ; sinon ce que la page montre. PUR. */
export function entscheidungStand(S, { profil, jetzt = Date.now(), geld = geldSicht(profil) } = {}) {
  if (!S || !S.FAELLE) return S && !S.rechnet ? { stand: "nicht", wert: null } : { stand: "laedt", wert: undefined };
  const FAELLE = ohneMedizin(geld ? S.FAELLE : texteOhne(S.FAELLE), profil);
  const dran = new Map(FAELLE.faelle.map((f) => [f.id, S.DRAN ? dranFuerFall(f, S.DRAN) : { offen: "Vertretung nicht gelesen" }]));
  const wert = entscheidungen({ FAELLE, jetzt, profil, dran, minuteVon: berlinMinuten, kosten: VERDECKT });   // les Mehrkosten ne changent pas le nombre : la page les lit elle-même
  return wert && !wert.vorlaeufig ? { stand: "da", wert } : { stand: "laedt", wert: undefined };
}

/** Suit les décisions tant que quelqu'un regarde. `melde` : à chaque changement des cas. @returns arrêter */
export async function entscheidungenFolgen({ profil, melde, teilen = async (p) => berechnetGeteilt((await import("../../zwillingNeu/kern/anschluss.js")).berechnetPorten(p)) }) {
  const R = await teilen(profil); let F = 0, D = 0, r = null;
  const sieh = () => { const S = R.stand() || {}; if (S.FAELLE === F && S.DRAN === D && S.rechnet === r) return; F = S.FAELLE; D = S.DRAN; r = S.rechnet; try { melde(entscheidungStand(S, { profil })); } catch (e) { console.warn("[smart] Entscheidungen", e); melde({ stand: "nicht", wert: null }); } };
  const weg = R.abonnieren(sieh); sieh();
  return () => { weg(); R.halt(); };
}
