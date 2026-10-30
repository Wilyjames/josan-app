// ============================================================
//  CHACUN LIT SES PROPRES UNTERWEISUNGEN — ET RIEN DE PLUS.
//
//  13.09.2026, décision de Wilfrid (« tranche selon tes recommandations »).
//
//  CE QUI MANQUAIT. Un Mitarbeiter ne voyait NULLE PART la Sicherheits-
//  unterweisung qu'il a reçue : l'écran Anträge n'ouvre pas cette porte,
//  « Meine Nachweise » lit les certificats qu'il saisit lui-même, et le menu
//  « Schulungen » vit côté Verwaltung. Or c'est un registre légal (ArbSchG
//  §12) : l'intéressé doit pouvoir constater qu'il a été instruit, et quand.
//
//  POURQUOI CE MODULE, ET PAS LE MAGASIN. Le magasin `state:verwaltung` porte
//  les dossiers du personnel, médical compris : le charger dans la session
//  d'un Mitarbeiter rouvrirait le trou fermé le 12.09. On lit donc la TABLE
//  `public.schulungen`, refermée par la politique `schulungen_eigene_select`
//  (migration 20260913100000) : la base ne rend que les lignes de l'appelant.
//  Ce n'est pas une politesse d'écran, c'est le serveur qui tranche.
//
//  CE QU'IL FAIT QUAND IL NE PEUT PAS. Il ne ment jamais dans les deux sens :
//  il distingue « rien à montrer » (aucune Unterweisung à ce dossier) de « je
//  n'ai pas pu regarder » (pas de serveur, politique absente, table vide parce
//  que le remplissage n'a pas encore eu lieu). Confondre les deux, c'est
//  exactement la faute que cette maison a payée sous le nom du garde-fou qui
//  cache le manque.
//
//  08.10.2026, LOT 523 (classe A, audit LAUF 3). LA TABLE N'AVAIT PAS
//  D'ECRIVAIN. Rien ne remplit public.schulungen pour un homme : la
//  Verwaltung ecrit dans state:verwaltung, et son miroir vers la table ne
//  porte ni mitarbeiter_id ni ne part sans le drapeau des tables. L'ecran
//  disait donc « Noch keine » a un homme instruit. La source lue est
//  desormais celle que la Verwaltung ECRIT (state:verwaltung, lisible par
//  tout compte connecte depuis que le medical vit dans state:personalakte,
//  n°403), filtree sur le dossier de l'appelant : voir unterweisung-zeilen.js
//  pour la mesure et le motif. La table reste un complement, sans doublon.
// ============================================================
import { supabase } from "../supabase.js";
import { sGet, kontoAktuell } from "./storage.js";
// Le calcul d'echeance vit seul, sans client : un banc doit le lire sans DOM.
import { unterweisungStand } from "./unterweisung-stand.js";
import { UNTERWEISUNG_QUELLE, unterweisungenAusAblage, tabellenZeilenErgaenzen } from "./unterweisung-zeilen.js";
export { unterweisungStand };

/** Les Unterweisungen du Mitarbeiter `maId` (le dossier du compte connecte).
 *  Rend `{ ok, zeilen, grund }` : `ok: false` veut dire « je n'ai pas pu
 *  regarder » et `grund` nomme la source et la cause, jamais « il n'y en a
 *  pas ». */
export async function eigeneUnterweisungen(maId) {
  let ablage;
  try { ablage = await sGet(UNTERWEISUNG_QUELLE, null); }
  catch { ablage = null; }
  const r = unterweisungenAusAblage(ablage, maId);
  if (!r.ok || !supabase) return r;
  // Complement : les lignes que la politique schulungen_eigene_select rend a
  // l'appelant. Un refus ici ne fait pas mentir le magasin, deja lu.
  try {
    const { data, error } = await supabase
      .from("schulungen")
      .select("id,source_key,thema,datum,ablauf_am,notiz")
      .order("datum", { ascending: false })
      .limit(100);
    if (error) return r;
    return tabellenZeilenErgaenzen(r, data || []);
  } catch { return r; }
}

// ============================================================
//  30.10.2026 · K3 · Audit 04-12 — LE PROFIL NE RELIT PLUS SES UNTERWEISUNGEN
//  À CHAQUE PASSAGE. Gardées 5 minutes par compte et par fiche ; un « je n'ai
//  pas pu regarder » (`ok:false`) ne se garde pas.
// ============================================================
export const UNTERWEISUNG_MERKEN_MS = 5 * 60 * 1000;
const unterweisungMerker = new Map();
export function unterweisungenVergessen() { unterweisungMerker.clear(); }
export async function eigeneUnterweisungenGemerkt(maId, { jetzt = Date.now(), konto = null } = {}) {
  let k = konto;
  if (k == null) { try { k = kontoAktuell(); } catch { k = null; } }
  const schluessel = (k || "") + "|" + String(maId || "");
  const da = k ? unterweisungMerker.get(schluessel) : null;
  if (da && jetzt < da.bis) return da.wert;
  const wert = await eigeneUnterweisungen(maId);
  if (k && wert && wert.ok) unterweisungMerker.set(schluessel, { wert, bis: jetzt + UNTERWEISUNG_MERKEN_MS });
  return wert;
}
