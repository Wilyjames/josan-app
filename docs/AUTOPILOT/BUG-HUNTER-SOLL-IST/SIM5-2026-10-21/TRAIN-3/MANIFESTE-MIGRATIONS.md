# TRAIN 3 — MANIFESTE DES MIGRATIONS

**Écrit par le coordinateur cloud (seul intégrateur du train), 23.10.2026.**
Branche : `origin/sim5/train-3-compo`. Base : train 2, `cc61e6dc6`, déjà posé sur le staging
(STAGING POSÉ index-6_SYAMZ3.js, kampagne d98a18abd).

> **Rien n'est appliqué par ce train.** Les fichiers sont ÉCRITS ; leur pose appartient à la
> coordination principale (déploiement = elle), **staging d'abord, mesurés, puis production**,
> selon l'ordre de pose du §0 bis (22.10, 22 h 43). Ce manifeste décrit ce que les fichiers
> FERAIENT, mesuré sur PGlite par leurs auteurs, pas ce qu'ils ont fait sur une base réelle.

Relevé par `git diff --name-status cc61e6dc6 <tête> -- supabase/` : **sept migrations
ajoutées, aucune modifiée ni retirée, et UNE fonction Edge modifiée.**

## 1. Les sept migrations, dans l'ordre d'application

L'ordre des noms est l'ordre d'application (horodatages strictement croissants ; le
classement lexicographique de Supabase suffit, aucune ne se déplace à la main).

| # | migration | ligne | ce qu'elle change | type |
|---|---|---|---|---|
| 1 | `20261022220000_sim5_baustellen_loeschungen_ueberlebt_was_sie_bezeugt.sql` | O4 | retire la clef étrangère `baustellen_loeschungen_baustelle_id_fkey` ; recommente la colonne | contrainte |
| 2 | `20261022221000_sim5_push_uhr_ticken_ohne_stau.sql` | O4 | `push_uhr_ticken` : garde anti-chevauchement avant le verrou de ligne | `create or replace function` |
| 3 | `20261022223000_sim5_push_zustellung_zaehlt_und_nennt.sql` | O4 | `glocke_empfaenger`, `glocke_senden`, `push_faellige_beanspruchen` : N émises = N arrivées, un refus se nomme | `create or replace function` |
| 4 | `20261022224000_sim5_push_probe_geht_sofort.sql` | O4 | `push_probe_anfordern` : l'essai part tout de suite | `create or replace function` |
| 5 | `20261022233000_istzeiten_azk_sonderfall_schreibmatrix.sql` | Istzeiten | `app_state_schreibmatrix` += (`state:azkkorrektur`, lohn), (`state:lohnsonderfall`, lohn) | `insert … on conflict do nothing` |
| 6 | `20261023000000_sim5_ein_gleicher_hinweis_schreibt_sich_einmal.sql` | O4 | `notification_upsert` : une seule règle de longueur, idempotence sur le sens | `create or replace function` |
| 7 | `20261023001500_sim5_o6_nachfassen_in_der_rechtematrix.sql` — **POSÉE, mot de le propriétaire du 23.10** | O6 | `app_state_schreibmatrix` += (`state:nachfassen`, nachfassen) ; `app_state_bereich_standard` += nachfassen × (master, chefin, qm) | `insert … on conflict do nothing` |

**Toutes rejouables.** Les cinq d'O4 : `create or replace` ou retrait de contrainte, rejoués
deux fois de suite sans changement (banc `sim5-o4-migrationen-zweimal-pglite.test.js` 10/10,
détail dans `fix/MANIFESTE-MIGRATIONS-O4.md`). Les deux de matrice (Istzeiten, O6) :
`insert … on conflict do nothing`, sans effet au second passage. **Aucune ne crée de table,
de type, d'index ni de colonne** ; aucune n'efface une donnée.

**Dépendances d'ordre :** une seule, interne à O4 — la n° 4 appelle `push_uhr_ticken(true)`,
dont la n° 2 remplace le corps ; l'ordre des noms la respecte. Les deux migrations de matrice
sont indépendantes de toutes les autres.

**Pourquoi les deux migrations de matrice sont NÉCESSAIRES à la pose du code :** sans elles, la
porte REST refuse ce que l'écran propose — au Lohnbüro les deux réglages de paie (ordres de
le propriétaire du 22.10, 15 h 05 et 23 h), au QM le seul geste d'écriture que le propriétaire lui donne
(« Nachfassen », 22.10, 21 h 05). Le banc l15 (josan-v2-001, clause ⑥ « le semis ne peut pas
dériver du code ») les garde. **Le code du train 3 et ces deux migrations se posent ensemble.**

## 2. La fonction Edge modifiée — SE DÉPLOIE AVEC LE TRAIN (tranché par la principale, 23.10)

`supabase/functions/notify/index.ts` — O4, **`78d7f7bc8`** (ABW-NOTIF-FZ-TUEV-DOPPELT-01) :
`slice(0,120)` → `slice(0,160)`, +11/−1. Elle fait partie du correctif push de le propriétaire : la
laisser hors ligne serait une pose à moitié.
- **Pose** : `supabase functions deploy notify --project-ref sbiwnyrmfroabvnbjslj`, par le
  terminal de le propriétaire, APRÈS les migrations du staging ; preuve par la ligne S1-ma (un push
  d'essai arrive) ; puis production avec le reste.
- **Retour en arrière** : redéployer la version précédente, celle du train 2 =
  **`899106f12`** (dernier commit qui touche ce fichier avant `78d7f7bc8`, identique à
  `cc61e6dc6`) : `git show 899106f12:supabase/functions/notify/index.ts` dans un arbre de
  pose, puis le même `functions deploy`.

## 3. L'ordre de pose proposé (§0 bis, 22.10, 22 h 43)

1. `deploy` du build du train 3 sur le staging ; octets et md5 du build servi = build local.
2. Les SEPT migrations, **dans l'ordre ci-dessus**, sur le staging ; relevé après chacune (la n° 7 sur le mot de le propriétaire, §4).
3. `notify` sur le staging (`supabase functions deploy notify --project-ref sbiwnyrmfroabvnbjslj`), preuve par S1-ma.
4. Mesures d'écran des ordres que le train porte (lignes de mesure).
5. Production, à l'identique : build, sept migrations, `notify`, sondes REST/auth/CPU,
   4 minutes de garde, « POSE FAITE ».
6. Retour en arrière si une sonde rougit : `npx wrangler rollback`. Pour les migrations : les
   fonctions reprennent leur définition antérieure (fichiers cités par O4, manifeste §2) ;
   les lignes de matrice s'effacent par `delete … where (grundschluessel, bereich) in (…)`.
   **La n° 1 (retrait de la FK, ACCEPTÉE par la principale le 23.10 : c'est le correctif même
   du défaut de production, la trace d'une suppression survit à la Baustelle qu'elle désigne)**
   se défait en RE-CRÉANT LA FK EN `NOT VALID` :
   `alter table public.baustellen_loeschungen add constraint baustellen_loeschungen_baustelle_id_fkey foreign key (baustelle_id) references public.baustellen (id) on delete set null not valid;`
   (forme d'origine : `20260912230000_j1_journale_und_audits.sql` l.376, `on delete set null`).
   Il est accepté que ce retour ne soit plus propre après la première suppression de Baustelle
   (des lignes survivent à leur Baustelle) : c'est le comportement voulu.
   **ATTENTION, relevé d'O4 (sim5/korrektur-o4 828f22f2c) : ce retour en arrière RAMÈNE LES DEUX
   DÉFAUTS de production.** `NOT VALID` ne dispense que le passé : chaque nouvel INSERT est vérifié,
   or `baustelle_tabellen_loeschen` supprime la Baustelle PUIS écrit le journal avec son id — la
   suppression de Baustelle redevient impossible (les cinq échecs du 22.10, 14:42–14:47 UTC). Et la
   FK remet la table dans le balayage de la cascade, qui effacerait de nouveau les traces des
   suppressions passées. **Ne le jouer qu'en dernier recours**, et si on le joue, corriger d'abord
   l'ordre des lignes de `baustelle_tabellen_loeschen` (consigner l'intention, supprimer, marquer
   accompli), comme le nomme le correctif d'O4.

## 4. Condition de pose (principale, 23.10) : aucune migration ne touche un GRANT, une policy RLS, roles.js côté SQL ou un droit de profil

Relevé par `grep` sur les sept fichiers (grant, revoke, create/alter/drop policy, row level
security, security definer, app_state_bereich_standard, app_state_schreibmatrix, owner to),
chaque occurrence lue :

| migration | GRANT / REVOKE | policy / RLS | droit de profil (matrice serveur) | verdict |
|---|---|---|---|---|
| 1 · `220000` (FK) | — | — | — | **libre** |
| 2 · `221000` (`push_uhr_ticken`) | `revoke execute … from public, anon, authenticated, service_role` (l.189) — **reprise À L'IDENTIQUE** de `20260925090000_push_kette_zustellung.sql` l.670 ; aucun droit ne change | — | — | **libre** (un REVOKE présent, inchangé) |
| 3 · `223000` | — | — | — (fonctions `security definer`, comme avant ; `create or replace` garde les droits existants) | **libre** |
| 4 · `224000` | — | — | — (idem) | **libre** |
| 5 · `20261022233000` (Istzeiten) | — | — | `app_state_schreibmatrix` += deux CLÉS rangées dans le domaine `lohn` **existant** ; `app_state_bereich_standard` **inchangé** : aucun profil ne gagne ni ne perd un domaine | **à nommer** : touche la matrice des droits, sans changer un droit de profil |
| 6 · `20261023000000` | — | — | — (`security definer`, comme avant) | **libre** |
| 7 · `20261023001500` (O6) | — | — | `app_state_bereich_standard` += `nachfassen` × (master, chefin, **qm**) : **UN DOMAINE D'ÉCRITURE NEUF DONNÉ AU PROFIL QM côté serveur** (miroir de roles.js `SCHREIB_BEREICHE.nachfassen`, déjà au code) | **TOUCHE UN DROIT DE PROFIL** |

**MOT DE LE PROPRIÉTAIRE (23.10, 03 h 58 Berlin, ses mots, CONSIGNES §0 bis kampagne 7e3542f45) : « Oui, le QM peut écrire un Nachfassen pour pointer une demande qui traîne : pose la migration n° 7 avec le train 3. » → n° 7 POSÉE avec le train 3**, staging d'abord, avec les six autres et `notify`. L'ordre du 22.10 21 h 05 reste entier : le QM pointe, il ne décide rien (aucun accord, refus ni validation).

*Historique, gardé tel quel :* la principale l'avait d'abord RETENUE (« mot de le propriétaire, poser seule ensuite »).
Elle donne un domaine d'écriture neuf à un profil : c'est la réserve de le propriétaire. La principale lui pose la
question. **Le train 3 se pose sans elle : n° 1 à 6 + `notify`, staging d'abord.** Tant qu'elle n'est pas
posée, le geste « Nachfassen » est refusé côté REST — c'est propre, le bouton n'est pas encore à l'écran.

**Contexte, tel que relevé avant la décision :** la n° 7 attend le mot de le propriétaire. Elle porte
pourtant un ordre de le propriétaire (22.10, 21 h 05, ses mots : « nn il ne decident rien mais il dois
lire pour pouvoir voir ce qui n a pas ete vite repondu et pointer cela pour que ca soit
rapidemnt fait », CONSIGNES §0 bis l.278). La décision de la poser sur ce mot ou d'attendre un
mot neuf revient à la principale et à le propriétaire, pas au coordinateur. **Sans la n° 7, le geste
« Nachfassen » du QM est refusé par la porte REST** (banc l15 ⑥) : le code se pose, le
bouton n'existe d'ailleurs pas encore à l'écran (décision d'ancre `qmcockpit.nachfassen` :
« ancre à poser, aucun appelant hors bancs »). Rien d'autre ne dépend d'elle.

La n° 5 ne change aucun droit de profil : le domaine `lohn` et ses porteurs sont inchangés,
deux magasins de ce domaine sont seulement nommés côté serveur. Elle est signalée pour que la
décision soit prise en connaissance de cause.
