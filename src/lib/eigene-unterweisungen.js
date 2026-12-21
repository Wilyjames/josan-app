// ============================================================
//  CHACUN LIT SES PROPRES UNTERWEISUNGEN — ET RIEN DE PLUS.
//
//  13.09.2026, décision de Proprietaire (« tranche selon tes recommandations »).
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
import { sGet } from "./storage.js"; import { demoWeltOhneNetz } from "./demoWeltNetz.js";
// Le calcul d'echeance vit seul, sans client : un banc doit le lire sans DOM.
import { unterweisungStand } from "./unterweisung-stand.js";
import { UNTERWEISUNG_QUELLE, unterweisungenAusAblage, tabellenZeilenErgaenzen } from "./unterweisung-zeilen.js";
export { unterweisungStand };

/** Les Unterweisungen du Mitarbeiter `maId` (le dossier du compte connecte).
 *  Rend `{ ok, zeilen, grund }` : `ok: false` veut dire « je n'ai pas pu
 *  regarder » et `grund` nomme la source et la cause, jamais « il n'y en a
 *  pas ». */
async function unterweisungenLesen(maId) {   // H7 · 04-12 : la lecture nue ; `eigeneUnterweisungen` (fin du fichier) la garde 5 min quand la clé est AN
  let ablage;
  try { ablage = await sGet(UNTERWEISUNG_QUELLE, null); if (ablage == null && !leseFehlerFuer(UNTERWEISUNG_QUELLE)) ablage = {}; }   // revue 11.11 (P006-F1) : clé ABSENTE (la Verwaltung n'a rien écrit) ≠ lecture TOMBÉE (inscrite par storage.js)
  catch { ablage = null; }
  const r = unterweisungenAusAblage(ablage, maId);
  if (demoOhneNetz(DEMO)) return r; if (!r.ok || !supabase || demoWeltOhneNetz()) return r;   // FIX-TANK 08.11 : monde palette (DEV) — le magasin seul, jamais la table
  // Complement : les lignes que la politique schulungen_eigene_select rend a
  // l'appelant. Un refus ici ne fait pas mentir le magasin, deja lu.
  try {
    const nurEigene = nurEigeneAn(); if (nurEigene && !UUID_FORM.test(String(maId || ""))) return r;   // HOTFIX 18.11 : un id Stammdaten (base36, ex. 7 car.) n'est pas un uuid → le serveur répondait 400 et l'on rendait `r` ; on le rend sans la requête
    const q = supabase   // A3-lib-03 : interrupteur `unterweisung:nur_eigene` (docs/schalter/unterweisung-nur-eigene.md) — AUS = la requête d'avant, au bit près
      .from("schulungen")
      .select("id,source_key,thema,datum,ablauf_am,notiz" + (nurEigene ? ",mitarbeiter_id,deleted_at" : ""))
      .order("datum", { ascending: false })
      .limit(100);
    const { data, error } = await (nurEigene ? q.eq("mitarbeiter_id", maId).is("deleted_at", null) : q); if (error) return r;
    return tabellenZeilenErgaenzen(r, data || [], new Date(), { maId, nurEigene });
  } catch { return r; }
}
const UUID_FORM = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;   // HOTFIX 18.11 : schulungen.mitarbeiter_id est uuid
import { leseFehlerFuer } from "./leseFehler.js"; import { DEMO } from "./storage.js"; import { demoOhneNetz } from "./demoWeltNetz.js"; import { nurEigeneAn } from "./unterweisungSchalter.js"; export { UW_NUR_EIGENE_SCHALTER } from "./unterweisungSchalter.js";   // A3-lib-03 (13.11) : l interrupteur AUS de la table ; 09.11 APRÈS-A : DEMO / harnais muets aussi (table schulungen) — import en bas, hissé

// ============================================================
//  H7 (train 42) · K3 audit 04-12 — LE PROFIL RELISAIT SES UNTERWEISUNGEN À
//  CHAQUE PASSAGE. Elles n'étaient gardées NULLE PART.
//
//  Elles passent maintenant par `geteiltLesen` (LOT M, 11.11, data/leseGeteilt.js),
//  le mécanisme de la maison, et PAS par une mémoire écrite ici : lui seul oublie
//  tout au changement de compte et quand la cloche reçoit du neuf
//  (data/queryClient.js branche les deux). Une `Map` de notre cru montrerait les
//  listes du salarié d'avant sur un téléphone qui change de main.
//
//  AUS (défaut) : la lecture d'avant, au bit près — le nom public ne change pas,
//  donc aucun appelant n'est touché (App.jsx, ProfilMaquette.jsx).
//  Interrupteur : perf:profil_merken_5min (docs/schalter/perf-profil-merken-5min.md)
// ============================================================
export async function eigeneUnterweisungen(maId) {
  if (!perfSchalterAn(PERF_PROFIL_MERKEN_SCHALTER)) return unterweisungenLesen(maId);   // AUS : mot pour mot comme avant
  const schluessel = ["unterweisung", "meine", String(maId || "")];
  const r = await geteiltLesen(schluessel, () => unterweisungenLesen(maId), { frischMs: PERF_PROFIL_MERKEN_MS });
  // « Je n'ai pas pu regarder » (`ok:false`) ne se garde pas : sinon l'app tiendrait
  // son ignorance pour une réponse pendant cinq minutes.
  if (!r || !r.ok) geteiltVergessen(schluessel);
  return r;
}
import { geteiltLesen, geteiltVergessen } from "../data/leseGeteilt.js"; import { perfSchalterAn, PERF_PROFIL_MERKEN_SCHALTER, PERF_PROFIL_MERKEN_MS } from "./imLeerlauf.js";   // imports en bas, hissés — comme la ligne de `unterweisungSchalter` au-dessus
