// ============================================================
//  Z1 · concept #253 (14.12.2026) — « KONTO OHNE PERSONALAKTE », MESURÉ ET SIGNALÉ.
//
//  Le concept (ch. 11, Administrator) : « Aucun compte sans Personalakte ni doublon » ; (Verwaltung & Konformität,
//  Rechte, Konto) : « Compte sans Personalakte ». L'audit (AUTO-LN #253) : l'objectif master.konto_akte ne mesurait que
//  les Dubletten des documents (règle dokument_auffaelligkeit) ; le compte d'app sans dossier personnel n'était compté
//  nulle part dans le Leitstand.
//
//  CE MODULE N'A PAS DE RÈGLE À LUI : il lit `kontenPruefung().verwaist` (stammdaten/kontenHotfix1213.js), la règle
//  unique de l'app (eigeneAkte : mitarbeiter_id, sinon l'e-mail ; comptes de test ignorés ; comptes inactifs ignorés).
//  Le même compte que l'écran « Konten prüfen » montre aux Stammdaten.
//
//  OÙ CELA SE VOIT (clé AN) : dans le Leitstand, l'objectif Administrator « Kein Konto ohne Personalakte, keine
//  Dublette » (master:konto_akte) ET l'objectif Verwaltung « Stammdaten vollständig » (verwaltung:stammdaten) comptent
//  chaque compte sans Personalakte, en plus de leurs règles d'hier.
//  Un fait = { id: "konto_ohne_akte:<id du compte>", text } : aucun nom, aucune adresse, aucun contenu de dossier.
//
//  CLÉ `concept:konto_ohne_akte_1214` (AUS par défaut) : AUS = rien n'est lu (aucun appel), la mesure rend null,
//  le Leitstand est celui d'hier, à l'octet. Toute erreur de lecture = AUS.
//  Fiche : docs/schalter/concept-konto-ohne-akte-1214.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { kontenPruefung } from "../stammdaten/kontenHotfix1213.js";

export const KONTO_OHNE_AKTE_1214 = "concept:konto_ohne_akte_1214";
/** Le seul lecteur de la clé ; toute erreur de lecture = AUS. */
export function kontoOhneAkteAn() { try { return schalterAn(KONTO_OHNE_AKTE_1214) === true; } catch { return false; } }

/** Les objectifs du Leitstand qui comptent ce fait (profil:objectif). */
export const KONTO_OHNE_AKTE_ZIELE = Object.freeze(["master:konto_akte", "verwaltung:stammdaten"]);
/** Les profils pour lesquels le chargeur lit la liste des comptes. */
export const KONTO_OHNE_AKTE_PROFILE = Object.freeze(["master", "chefin", "verwaltung"]);

export const KONTO_OHNE_AKTE_TEXT = "Konto ohne Personalakte — in den Stammdaten mit einer Akte verknüpfen";

const txt = (v) => String(v == null ? "" : v).trim();

/** La mesure (pure). d : { konten:[profil], mitarbeiter:[fiche], heute } ; null si la clé est AUS ou la source non lue. */
export function kontoOhneAkteMessen(d) {
  if (!kontoOhneAkteAn()) return null;
  if (!d || !Array.isArray(d.konten) || !Array.isArray(d.mitarbeiter)) return null;
  const { verwaist } = kontenPruefung({ konten: d.konten, mitarbeiter: d.mitarbeiter, heute: txt(d.heute) });
  const ids = [...new Set(verwaist.map((p) => txt(p && p.id)).filter(Boolean))].sort();
  return { faelle: ids.map((id) => ({ id: `konto_ohne_akte:${id}`, text: KONTO_OHNE_AKTE_TEXT })) };
}

const FELDER = ["id", "email", "role", "aktiv", "mitarbeiter_id", "last_sign_in_at", "confirmed"];

async function listeHolen() {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await (await import("../../lib/kontenListe1223.js")).kontenListeRufen(supabase);
  if (error || !data || !Array.isArray(data.profiles)) return null;
  return data.profiles;
}
/** Plusieurs écrans la demandent au même instant : une seule demande en route, rien n'est gardé après la réponse. */
let unterwegs = null;
const echteListe = () => unterwegs || (unterwegs = listeHolen().finally(() => { unterwegs = null; }));

/** La lecture (clé AN seulement) : la liste des comptes (admin-accounts « list », mêmes droits que l'écran des
 *  Stammdaten) et les fiches (app:stammdaten). Un refus ou une erreur : null (« nicht gemessen »), jamais un zéro.
 *  Seuls les champs de la règle sortent de la lecture. */
export async function kontoOhneAkteLesen({ sGet, liste = echteListe, heute = "" } = {}) {
  if (!kontoOhneAkteAn() || typeof sGet !== "function") return null;
  try {
    const [konten, sd] = await Promise.all([liste(), sGet("app:stammdaten", null)]);
    if (!Array.isArray(konten) || !sd || !Array.isArray(sd.mitarbeiter)) return null;
    return {
      konten: konten.map((p) => (p ? Object.fromEntries(FELDER.filter((k) => Object.prototype.hasOwnProperty.call(p, k)).map((k) => [k, p[k]])) : p)),   // seulement les champs présents : nieAngemeldet lit la présence de last_sign_in_at
      mitarbeiter: sd.mitarbeiter,
      heute,
    };
  } catch { return null; }
}
