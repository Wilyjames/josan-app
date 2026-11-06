# AUDIT-droits — Rôles / droits / Verwaltung / Stammdaten (LAUF 4, auditeur adverse)

Cible : prod **a1f95e4a4** (train 22). Données inventées, PGlite seulement. Aucune correction (B corrige).
Hors champ (déjà couvert par coord/droits-fuites, 120000–120510 + 140300) : blobs MA (ist/conf/conf2/wa/verf/qualis/durchfuehrung),
médical state:verwaltung, cloches de pièces, glocke_zurueckziehen, team_kontakte, ma_dokumente_meta, erinnerungen.

## Tableau des constats

| # | Gravité | Où | Constat | Banc |
|---|---|---|---|---|
| A1 | **BLOQUANT (droits)** | `supabase/functions/admin-accounts/index.ts:302-311` (garde master limitée à invite/setRole/setDroles) ; `:670-684` resetPassword, `:686-701` setActive, `:703-735` delete | La Geschäftsführung (`sonder.vollzugriff`, sans `rechte.write`) pose un mot de passe de son choix sur le compte **Administrator**, le désactive ou le supprime. Avec le mot de passe elle se connecte en Administrator → `rechte.write`. Contraire à la décision du propriétaire du 27.10 (« modification des droits EXCLUSIVEMENT réservée à l'admin »), que la même fonction applique déjà à setDroles. | `bancs/a1-gf-uebernimmt-administrator.test.js` — **3 rouges** (resetPassword, setActive, delete), témoins verts (setDroles gardé ; GF sur un Teamleiter = 200) |
| A3 | Mineur (droits) | `aktuelle_rollen()` (dernière déf. : catalogue PGlite) — repli `jwt_rolle()` quand `rollen_von` rend NULL | Compte **supprimé** (admin-accounts `delete` retire la ligne profiles) : son jeton déjà émis porte `user_role` ; tant qu'il n'a pas expiré, `authorize()` répond comme avant (la GF supprimée garde `sonder.vollzugriff`). Le compte **désactivé**, lui, est coupé (`rollen_von` → '{}'). Fenêtre = durée du jeton. Correctif possible : ne retomber sur le claim que s'il n'existe AUCUNE session serveur (ou rendre '{}' quand auth.uid() est posé sans profil). | `bancs/a3-geloeschtes-konto-behaelt-rechte-pglite.test.js` — 1 rouge, 2 témoins verts |

| m-1 | Mineur | `app_state_ma_schreibregel` / `app_state_lesbar` (« sonst offen ») — clés `state:anschlag_lesungen`, `state:brettack` | La MA lit ENTIÈRES les marques de lecture des collègues (qui a lu quel Anschlag / quel message du Brett). Absentes de l'inventaire droits-fuites (16 clés). À y ajouter (décision de Wilfrid). | `bancs/a2-ma-liest-schluessel-pglite.test.js` → `mesures/ma-lesbar-prod.json` |
| m-2 | Mineur | `supabase/functions/notify/index.ts` (aktion `zurueckziehen`, garde `absender.role !== "disposition"`) | Droits-fuites 120100 juge le retrait de cloche par `app_state_ma_sitzung()` (un profil Dispo SANS aucun droit = comme une MA). L'edge function `notify` garde l'ancien critère `role`. Un profil Dispo sans droit retire donc encore toute cloche d'autrui par `quelle_id`, par la fonction au lieu de la RPC. Recette : profil `role=disposition`, `drole` sans aucune ligne `role_permissions`, POST `{aktion:"zurueckziehen", ids:["<quelle_id d'une cloche Lohn>"]}` → 200, `zurueckgezogen` ≥ 1. | recette (faux Supabase comme A1) |
| m-3 | Mineur (latent) | `app_state_ma_schreibregel` `state:eventlog*` (forme `anhaengen`, contenu libre) + `src/lib/verlaufTabelle.js:193` `vereinigen` (le KV prime sur la table à id égal) | Une MA ajoute au Verlauf KV une entrée de son choix (autre auteur, ou l'id d'une vraie ligne d'`event_log`) ; en mode `dual` elle s'afficherait et masquerait la vraie ligne. **Inerte en prod** tant que `read_from.verlauf = tables` (le KV n'est pas relu). À fermer avant tout retour en `dual`. | recette |

## Contrôles passés (catalogue PGlite, toutes migrations de a1f95e4a4 + droits par défaut Supabase)

- 776 fonctions SECURITY DEFINER dans public : **0 sans `search_path`** (`bancs/sql/secdef-ohne-search-path.sql`).
- Rôle `anon` : **0 table/vue** avec un privilège, **0 fonction** exécutable (`anon-tabellen.sql`, `anon-funktionen.sql`).
- Tables sans RLS ouvertes à authenticated : aucune ; vues en mode propriétaire : `ma_dokumente_meta`, `team_kontakte` (droits-fuites), `mitarbeiter_bewertung` (gardée par `authorize('bewertung.select')`).
- `profiles`, `role_permissions` : aucune policy d'écriture pour authenticated ; `rechte_setzen` exige `rechte.write` (administrator seul en prod) et refuse de le transmettre.
- SECURITY DEFINER exécutables sans aucun contrôle dans le corps : 27, lues — délégations (`schicht_*` → `rpc_schicht_antwort`) ou drapeaux ; `waechter_uhr_stand` / `push_kette_bereit` lisibles par toute session (état technique, mineur, à confirmer).

## Mesures (bancs/a2, PGlite, droits de production, interrupteurs MA « scharf »)

- **MA (aucun droit)** lit 27 clés entières sur 258 connues (`mesures/ma-lesbar-prod.json`). Retirées les 7 du lot droits-fuites (B1) et les 16 de son inventaire (décision de Wilfrid), restent : `state:abschluss` (« offen » voulu, verrou de saisie), `app:ui`, `app:demoglobal` (sans personne), `state:anschlag_lesungen` et `state:brettack` (qui a lu quel Anschlag / quel message du Brett : accusés de collègues, **mineur m-1**, à ajouter à l'inventaire droits-fuites).
- **Matrice 15 rôles Dispo × clé** (`mesures/rollen-lesbar-prod.json`) : paie (`state:lohn*`, `nachweis`, `buero`, `lohnfreigabe`) = master, chefin, einsatzleiter, lohn (EL = décision Q23, déjà au volet 6 B3) ; `state:lohnsaetze` = master, chefin, lohn ; `state:personalakte` = master, chefin, verwaltung ; `app:stammdaten` entier = config.write (les autres par projection sans PIN). `state:finanzen` lu par les 15 rôles : décision écrite W4 (finanzen.daten_lesen), porte `e20` prête, à l'arrêt. Aucun écart nouveau.
- Table `mitarbeiter` : `steuerklasse`, `geburtstag`, `pin`, `notfall_*`, `vertrag`, `personalnr`, `urlaub_tage`, `weitere` **fermées en SELECT par colonne** pour authenticated (seuls id/name/… lisibles par les 15 rôles `mitarbeiter.select`). Conforme.
- Wortlaut 296 (Kraftstoff lit le Fuhrpark, n'écrit pas) : conforme (fuhrpark.select + fuhrpark.daten_lesen, aucun droit d'écriture). Wortlaut 208 (seul le master pose l'affichage pour tous) : `app:ui` ← `anzeige.write` = administrator seul. Conforme.

- **Surcharge `schreibrechte`** (`app:stammdaten`) : la garde se tait quand `app_state_drole()` est NULL (toute session MA), mais les portes tiennent. MA : `app_state_eigen_schreiben` → 42501 ; Teamleiter et Verwaltung (`mitarbeiter.write`) : `eigen_schreiben` et upsert direct passent sans que `schreibrechte` ni `app_state_bereich_override` ne bougent (`bancs/a4-…`, 6 verts).
- **Droits repo ↔ prod** : la prod (03.11) porte 45 lignes de plus que la chaîne de migrations (Teamleiter : `schreiben.lohn*`, `sonder.zeit_abrechnen`, `sonder.verdienst_je_person`… ; EL : `schreiben.verwaltung`…) et 16 de moins (QM `ansicht.lohn*`…). C'est une décision écrite du propriétaire (« Inhaber 03.11. : gewollt », `rollenrechte-produktion.json`) : pas un constat. Le banc `w4/rollen-16` (droits des migrations) est vert, sans écart ouvert, mais il ne mesure **pas** les droits de prod. Les bancs de cet audit, eux, les mesurent.
- RPC internes (`hat_recht_fuer`, `rollen_von`, `benachrichtige_profil`, `e6_glocke_setzen`, `schreibrecht_angleichen`, …) : **non exécutables** par authenticated (service_role seul).
- Edge functions : `konfig` et `backfill` exigent `sonder.vollzugriff` ; `assistent-ki` exige le rôle MA ou `ansicht.assistent` ; `push-dispatch` exige une signature jugée par la base ; `notify` voir m-2.

## Reste à lire
roles.js ↔ role_permissions ↔ Wortlaut (matrice 16 rôles), stammdaten/verwaltung RPC d'écriture, app_state_lesbar « sonst offen » pour les clés hors liste droits-fuites, modules schale/navigation/smart.
