// ============================================================
//  NUIT 30.11 · LOT L3 (C18-PROJ, étape 5) — LA DÉCISION D'UN NACHTRAG
//  REVIENT À CELUI QUI L'A SOUMIS.
//
//  LE DÉFAUT (base eab71a3d38, projekte/repository.js `nachtragStatus`) : la
//  cloche `nachtrag_entschieden` (genehmigt / abgelehnt) partait au seul
//  profil `dispo:projektmanager`. Le domaine « nachtrag » s'écrit aussi par
//  d'autres profils : la surcharge des Stammdaten de la production le donne
//  au Teamleiter et à l'Einsatzleitung (lecture seule du 30.11). Quand l'un
//  d'eux soumet un Nachtrag, le refus n'arrive pas chez lui, et il ne sait
//  pas qu'il peut le reprendre (abgelehnt → pruefung).
//
//  LE GESTE, sous read_from["projekte:nachtrag_autor_glocke_1130"] = "an"
//  (AUS : rien ne change, ni données ni cloches) :
//   · au pas « eingereicht », le Nachtrag retient le COMPTE qui l'a soumis
//     (`eingereichtKonto` : l'identifiant de session, jamais un nom) et ses
//     profils (`eingereichtRollen`) ;
//   · au pas « genehmigt » / « abgelehnt », une cloche de plus part à
//     `konto:<id>` — sauf quand ce compte porte le profil `projektmanager`,
//     que la cloche du profil atteint déjà. La cloche du profil reste.
//  Un Nachtrag soumis avant l'allumage n'a pas de compte : rien de plus.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { verlaufAkteur } from "../../lib/verlauf.js";
import { euro } from "../../lib/format.js"; import { betreffAnzeige } from "./kandidatenGruppen.js";

export const NACHTRAG_AUTOR_SCHALTER = "projekte:nachtrag_autor_glocke_1130";

export function nachtragAutorGlockeAn() {
  try { return schalterAn(NACHTRAG_AUTOR_SCHALTER) === true; } catch { return false; }
}

async function sitzungLesen() {
  const { supabase } = await import("../../supabase.js");
  return supabase.auth.getSession();
}

/** L'identifiant du compte connecté (auth.uid), ou "" (démo, hors session). */
export async function eigeneKontoId({ sitzung = sitzungLesen } = {}) {
  try {
    const r = await sitzung();
    return String((r && r.data && r.data.session && r.data.session.user && r.data.session.user.id) || "").trim();
  } catch { return ""; }
}

/** Le tampon du pas « eingereicht » (AN seulement), ou {}. */
export async function nachtragAutorStempel({ sitzung } = {}) {
  if (!nachtragAutorGlockeAn()) return {};
  const konto = await eigeneKontoId(sitzung ? { sitzung } : {});
  if (!konto) return {};
  const a = verlaufAkteur() || {};
  const rollen = [...new Set([...(Array.isArray(a.droles) ? a.droles : []), a.drole].filter(Boolean).map(String))];
  return { eingereichtKonto: konto, eingereichtRollen: rollen };
}

/** La cloche de décision pour l'auteur, ou null. */
export function nachtragAutorGlocke(n, status) {
  if (!nachtragAutorGlockeAn() || !n) return null;
  if (status !== "genehmigt" && status !== "abgelehnt") return null;
  const konto = String(n.eingereichtKonto || "").trim();
  if (!konto) return null;
  if (Array.isArray(n.eingereichtRollen) && n.eingereichtRollen.includes("projektmanager")) return null;
  return {
    an: "konto:" + konto, typ: "nachtrag_entschieden",
    prioritaet: status === "genehmigt" ? "wichtig" : "info",
    id: "nt-ent-autor:" + n.id, titel: `Nachtrag ${n.nr} ${status}`,
    text: `${betreffAnzeige(n.betreff)} · ${euro(n.betrag)}`, ziel: { view: "projekte" },
  };
}
