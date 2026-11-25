# T10 · Relecture de la tête `34f37f969b` (TB INTÉGRATION)

Base : worktree neuf `/home/user/tb-wt-34f`. Diff relu : `81e028fea4..34f37f969b` (8 commits, 31 fichiers).
Bancs du module, y compris `datenschutz-pglite` et `aufbewahrung-pglite` : `TZ=Europe/Berlin npx vitest run src/modules/tagesbericht` → 21 fichiers, 580 tests, **EXIT=0** (`vitest-34f.log`).
Banc visuel : matrice complète, 70 captures, `css/stufe-a-34f/VERDICT.md`. Copie jetable avec A10 (App, enteteModell, **AuthGate l.54/l.921**) puis A12 ; les 11 « avant » ont été vérifiés mot pour mot.
Migrations déjà posées : `20261124210000` a toujours le md5 **2ac20162cc0c** (inchangée). Le manifeste de prod (`supabase/baseline/manifest-produktion.json`) s'arrête à 20261124210000. `20261124230000`, modifiée ici (N4 + administrator), n'est **pas** posée : la modifier sur place est permis.
Aucune pose, rien sur le bus, rien commité, démo seulement.

## (1) A+1b · `20261125110000_tagesbericht_aufbewahrung.sql` — lu mot à mot

| Exigence | Verdict | Preuve |
|---|---|---|
| Liste fermée réelle | **OK** | Les 3 seuls `delete` (l.124-129) visent `tagesbericht_eintraege` (via `using tagesbericht_tage`, `g.datum < grenze`), `tagesbericht_tage` et `tagesbericht_erinnerungen`. Le `lock` (l.111) porte sur ces trois tables et elles seules. Aucun TRUNCATE ni DROP, aucune autre table écrite. La seule clé étrangère vers `tagesbericht_tage` est `tagesbericht_eintraege.tag_id` (grep sur toutes les migrations) : aucune cascade cachée. Banc ⓕ : toute autre table garde son compte (référentiel, event_log, app_state, paie, temps, Urlaub). |
| Aucun DELETE sans `p_ausfuehren=true` + clé | **OK** | `aus := coalesce(p_ausfuehren,false)` (l.91) ; le delete n'est que sous `if aus` (l.122). Clé `tagesbericht:datenschutz` = "an" exigée, sinon 42501 avant tout verrou et tout comptage (l.106-109). Bancs ⓑ et ⓓ. |
| service_role seul | **OK** | `revoke all … from public, anon, authenticated` puis `grant execute … to service_role` (l.152-153). Banc ⓐ : bureau, GF et anon reçoivent 42501. |
| `search_path ''` | **OK** | l.86 (security definer). |
| Bornes de dates | **OK** | Stichtag futur → 22023 (l.102-104). `grenze = 01.01.(année(S)−3)`, donc un jour de l'année J est gardé jusqu'au 31.12.(J+3), exact (banc ⓔ : 01.01.2030 efface 2026 et garde 2027). Nit : aucune borne basse sur `p_stichtag` (un Stichtag très ancien ne fait que réduire ce qui est dû : inoffensif). |
| Comptage avant/après, tout ou rien | **OK** | l.113-142 : `vorher − geloescht = nachher` et `geloescht = faellig`, sinon P0001 et tout est annulé. Banc ⓔbis. Rejouable (ⓖ). |
| Journal sans contenu | **OK** | `tagesbericht_loeschprotokoll.zahlen` ne contient que Stichtag, grenze, ausgefuehrt et des **nombres** par table (l.143-146) : ni texte, ni date de rapport, ni uuid. RLS activée, 0 policy, révoqué pour public/anon/authenticated (l.70-72). |
| Inverse | **OK** | `…_aufbewahrung_inverse.sql` : `drop function` seulement ; la table de protocole reste avec ses lignes (banc ⓗ aller → retour → re-aller). |

Constats sur A+1b :
- **À corriger (gouvernance de pose) — une seule clé pour deux actes.** La même clé `read_from["tagesbericht:datenschutz"]` ouvre l'Auskunft et le Schwärzen côté client (A+1a, `tagesbericht_datenschutz_an`) **et** arme la purge réelle (A+1b l.106). Allumer A+1a pour les personnes rend donc la purge réelle possible pour le service_role. La « pose séparée » dite en tête du fichier n'est pas tenue par le code. Proposition : une clé propre, par exemple `tagesbericht:aufbewahrung`. Ce n'est pas bloquant tant que la purge n'est appelée qu'à la main par M8, mais c'est à trancher avant la pose.
- Nit : le verrou SHARE ROW EXCLUSIVE est aussi pris à blanc. Il bloque brièvement les écritures du quotidien (`tag_schreiben`) pendant le comptage. Ce choix est dit dans l'en-tête.
- Nit : `tagesbericht_import` (lot 4) accepte encore des jours à partir du 01.01.2026 sans tenir compte de `grenze` : une reprise du classeur après une purge recréerait des jours échus. Sans effet avant 2030.

## (2) A+1a · `20261125100000_tagesbericht_datenschutz.sql`

| Exigence | Verdict | Preuve |
|---|---|---|
| Auskunft : soi seul | **OK** | `tagesbericht_auskunft(p_jahr int)` n'a **aucun** paramètre de profil : `ich := auth.uid()` partout. L'Auskunft annuelle contient `korrekturen`, `erstellt_am`, les jours archivés et les titres des tâches citées. Le sommaire retire `geaendert_von` (`to_jsonb(x) - 'geaendert_von'`), et les rappels n'exposent jamais `von_profil`. |
| Schwärzen : qui peut quoi | **OK, avec une question pour M3** | Soi-même, ou la leitung pour un autre (`wer <> ich and k <> 'leitung'` → 42501). Champ `erledigt|geplant|zielbezug` (avec la tâche) ou `verlauf` (sans tâche, met `vorher` à null). La version lue est exigée (40001). La korrektur `geschwaerzt` porte `durch` = un rôle ('selbst'/'leitung'), jamais un uuid ni le contenu. **Question M3 :** la leitung peut effacer le texte du rapport d'une autre personne sans son accord. C'est conforme à la fiche, mais c'est une décision d'employeur qui supprime un écrit du salarié. Nit : un jour **archivé** ne peut pas être noirci (`archiviert_am is null`), alors que l'Auskunft le rend. |
| hinweis (Art. 13) | **OK** | `hinweis_bestaetigen` n'accepte que la Fassung courante (sinon 22023). Un rejeu garde la première date. Une ligne `personen` existante ne change que dans `hinweis_*`. |
| 42501 | **OK** | `tagesbericht_datenschutz_konto()` = `tagesbericht_konto()` (module, anon, inactif, Mitarbeiter) **puis** la clé propre. Nit : une personne **partie** (profil inactif) ne peut plus obtenir son Auskunft par l'app ; il faut une voie hors app (Art. 15). |
| RLS / droits | **OK** | Pas de table neuve (2 colonnes sur `tagesbericht_personen`, qui reste RLS sans policy). Les fonctions internes (`_an`, `_hinweis_fassung`, `_konto`) sont réservées au service_role ; les 4 RPC sont exécutables par authenticated et service_role, jamais anon. `search_path ''` partout. Aucun DELETE. |
| Inverse | **OK** | `…_datenschutz_inverse.sql` : 7 `drop function` ; les colonnes `hinweis_*` restent. |

## (3) N2, N3, N4

| Point | Verdict | Preuve |
|---|---|---|
| **N2 brouillons** | **LEVÉ (selon la décision TB.2)** | Purge au **seul départ voulu** : patch AuthGate (A10, l.54 import, l.921 `alleEntwuerfeLoeschen()` après `kopfBasisVergessen()`), posé dans la copie jetable, sans erreur console sur les 70 captures. `entwurfAblage.js` n'efface plus sur `SIGNED_OUT` (une session expirée garde les brouillons) ; 14 j et la règle « autre profil » restent. Bancs `entwurf-ablage.test.js` et `app-kopplung.test.js`. Restes, dits par le patch lui-même : la sortie par `setNewPassword` (`signOut({scope:"global"})`) ne purge pas, et le nettoyage des brouillons d'un autre profil n'a lieu qu'au montage d'un TagEditor ou quand la garde est inscrite. Le patch AuthGate n'est **pas** posé sur la branche (jeton App/AuthGate). |
| **N3 contraste TEAM GESAMT sombre** | **LEVÉ** | `styles/tagesbericht.js` : `.tb-matrix td.tb-heat-n` / `th.tb-heat-n` battent `[data-theme=dark] td{color}`. Mesuré au pire **5,91:1** sur `team-cockpit_{390,1500}_dunkel` ; **0 écart de contraste sur 70 captures**. Banc `styles.test.js` (+20). |
| **N4 stand / fonction archivée** | **LEVÉ** | `20261124230000` : `tagesbericht_soll_tage` joint `tagesbericht_funktionen` et clôt l'affectation au jour de Berlin de l'archivage (`f.archiviert_am … >= t.d`) ; `tagesbericht_stand` borne la liste des personnes par `least(gueltig_bis, archivage)`. La démo suit (`dueZuordnungen`). Banc `erinnerung-pglite.test.js` (+118). |
| **Administrator** (`sonder.tagesbericht_stand`) | **CONFORME** à la décision écrite GF + QM + admin | Semé explicitement (`('administrator', 'sonder.tagesbericht_stand')`, standard `['master','chefin','qm']`), en plus du déclencheur. Client : `STAND_STANDARD` comprend `master`. L'inverse laisse toujours le droit en place (inchangé). |

## (4) Autres constats du diff
- `baseline/manifest-*.json` : relecture en lecture seule du manifeste de prod (1094 migrations, la dernière est 20261124210000). Cohérent avec ce qui précède ; les écarts « ausstehend » listent bien 20261125100000 et 20261125110000.
- `src/__tests__/lauf4/wache-sonden-t26-pglite.test.js` et `decor-spaltenrechte-pglite.test.js` sont touchés (épingles des colonnes neuves) ; non rejoués ici (hors module).
- Nit gardé : les onglets Jahr/Monat/KW/Tag du lecteur (onglet Lesen) s'affichent comme du texte simple.

## Bloquants
- **Aucun bloquant de code sur cette tête.**
- À trancher avant la pose d'A+1b : **la clé partagée `tagesbericht:datenschutz`** entre A+1a (usage quotidien) et la purge réelle (A+1b). Je recommande une clé propre pour la purge.
- Restent soumis à M3 (hors code) : le Schwärzen par la leitung du texte d'une autre personne, et l'inverse A12 qui ne retire pas le droit.

## Banc visuel (70 captures, 60 écarts)
débord 0 · contraste **0** · cibles 56 (54 = bande de la coque, 2 = mois à 360 annoncé par A9) · en-tête 0 · libellés/mesures 4 (faux positif `mein-nurlesen`, un seul en-tête) · console 0.
