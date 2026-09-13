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
// ============================================================
import { supabase } from "../supabase.js";
// Le calcul d'echeance vit seul, sans client : un banc doit le lire sans DOM.
import { unterweisungStand } from "./unterweisung-stand.js";
export { unterweisungStand };

/** Les Unterweisungen du compte connecté, lues à la table.
 *  Rend `{ ok, zeilen, grund }` — `ok: false` veut dire « je n'ai pas pu
 *  regarder », jamais « il n'y en a pas ». */
export async function eigeneUnterweisungen() {
  if (!supabase) return { ok: false, zeilen: [], grund: "kein Server" };
  try {
    const { data, error } = await supabase
      .from("schulungen")
      .select("id,thema,datum,ablauf_am,notiz")
      .order("datum", { ascending: false })
      .limit(100);
    if (error) return { ok: false, zeilen: [], grund: error.message || "Abfrage abgelehnt" };
    const zeilen = (data || []).map((z) => ({
      id: z.id,
      thema: z.thema || "",
      datum: z.datum || null,
      ablaufAm: z.ablauf_am || null,
      notiz: z.notiz || null,
      ...unterweisungStand(z.ablauf_am),
    }));
    return { ok: true, zeilen, grund: null };
  } catch (e) {
    return { ok: false, zeilen: [], grund: String((e && e.message) || e).slice(0, 160) };
  }
}
