# Verdict k97p — contrôle TB.2, lots B et E

Branche `claude/pensive-fermat-3zt4wa`, tête 5446cc2601, base 34f37f969b. Commits relus : ec49341ef4 (B1), d9818a28d4 (B2/B3/B4), 4f394f3125 (E1), fb5ee8ee87 (E2–E3), 5446cc2601 (intégration). 30125fe17c (D3) n'a été relu que là où B et E s'y branchent (onglets, MeinTagesbericht).

## VERDICT : OUI avec réserves

Je n'ai trouvé aucun point bloquant. Les deux réserves R1 et R2 sont à lever avant de passer `tagesbericht:dialog` ou `tagesbericht:ziele` à « an ». La pose avec les clés à null (AUS) ne pose pas de problème.

## Empreintes md5 (12 premiers caractères)

| Fichier | md5 | attendu |
|---|---|---|
| supabase/migrations/20261125220000_tagesbericht_dialog.sql | 4d615a9b3006 | 4d615a9b3006 ✔ |
| supabase/rollback/20261125220000_tagesbericht_dialog_inverse.sql | 43b90d5e9996 | 43b90d5e9996 ✔ |
| supabase/migrations/20261125240000_tagesbericht_ziele.sql | b0328721a7e8 | b0328721a7e8 ✔ |
| supabase/rollback/20261125240000_tagesbericht_ziele_inverse.sql | 46d1fa5a1130 | 46d1fa5a1130 ✔ |

- **Fichiers ajoutés :** `git diff --name-status 34f37f969b..5446cc2601 -- supabase/migrations` ne montre que des A. Aucune migration existante n'est modifiée.
- **Inverse de B :**
  - 24 `create or replace function`, 23 `drop` ;
  - `tagesbericht_themen_am` est remis au corps de 20261124210000 à l'octet (comparé ligne à ligne), avec les mêmes droits ;
  - les tables restent, comme voulu (aucun DELETE).
- **Inverse de E :** 11 fonctions créées, 11 retirées. Les tables et les colonnes `eintraege.ziel_id` et `hindernis_art` restent.
- **Bancs de l'aller-retour :** dialog ⑪ et ziele ⑪ jouent aller → retour → re-aller, tous deux verts.
- **Stub :** aucun `create function … tagesbericht_traeger_am` dans supabase/migrations. B n'appelle pas `traeger_am`, et le banc dialog-pglite l.568 le vérifie.
- **`to_regprocedure` :** la seule garde nécessaire est celle de `notification_upsert` (dialog l.295). Sa signature est identique à celle de 20261124030000.

## Bancs

Commande lancée : `TZ=Europe/Berlin BANK_TMP=… PGLITE_MODELL_ORT=… npx vitest run src/modules/tagesbericht/__tests__/ --maxWorkers=2`.

**Module entier : 29 fichiers, 743/743 verts**, sans aucun test instable.

Les fichiers touchés par B et E, relancés seuls avec un comptage par fichier (264/264) :

| Banc | Résultat |
|---|---|
| dialog-pglite | 35/35 |
| dialog-logic | 18/18 |
| dialog-ansicht | 11/11 |
| ziele-pglite | 13/13 |
| ziele-ansichten | 16/16 |
| integration-bed3 | 5/5 |
| repository | 32/32 |
| tagesbericht-basis-pglite | 47/47 |
| datenschutz-pglite | 16/16 |
| aufbewahrung-pglite | 10/10 |
| styles | 61/61 |

`node scripts/db-manifest.mjs vergleich`, en local sur PGlite et sans réseau, sort à 0 avec **0 écart non accepté** (635 acceptés). Les dossiers PGLITE_MODELL_ORT et BANK_TMP ont été effacés, ainsi que le worktree.

## Conformité aux conventions

- **SQL :**
  - toutes les fonctions sont en SECURITY DEFINER avec `set search_path = ''` et des noms qualifiés `public.` ;
  - deux exceptions, `tagesbericht_hindernis_arten()` et `tagesbericht_werktag_nr(date)` : elles sont `immutable`, ne lisent aucune table et leur EXECUTE est retiré, sur le modèle de `tagesbericht_zeit` de la Stufe A ;
  - les 7 tables neuves sont en RLS sans aucune policy, avec un `revoke all` de public, anon et authenticated et un `grant` au seul service_role ;
  - les fonctions internes n'ont EXECUTE que pour service_role ;
  - les RPC font un `revoke` de public et anon et un `grant` à authenticated et service_role ;
  - tout refus de droit ou de clé sort en 42501.
- **Droits :**
  - chaque RPC passe d'abord par `tagesbericht_konto()`, puis par la clé propre (`*_konto()`) ;
  - la GF est `sonder.vollzugriff` sans `administrator` (`tagesbericht_dialog_gf`), sans aucun droit neuf ;
  - l'Admin lit sans écrire dans B ;
  - le Teamleiter n'a aucun droit propre : il est traité comme un compte bureau et reçoit 42501 sur le rapport d'un autre (banc ②).
- **Clés client :**
  - `tagesberichtDialogAn()` et `tagesberichtZieleAn()` (schalter.js) combinent le module et la clé propre dans un `try/catch` qui rend false ;
  - chaque point de montage repasse par un `try/catch` ;
  - avec les clés AUS, le rendu est bien le même au bit près, avec les mêmes objets : bancs dialog-ansicht ①–③, ziele-ansichten « aucune bascule » et integration-bed3 « aucune clé » ;
  - les fiches `docs/schalter/tagesbericht-dialog.md` et `tagesbericht-ziele.md` existent, et ETAT-CIBLE porte prod et staging à null.
- **Contrat serveur/client :**
  - les 12 RPC de `dialogRepository.js` et les 6 RPC de la section E de `repository.js` portent exactement les noms et les arguments `p_*` des migrations (relevé un à un) ;
  - les formes de retour sont celles du §2 quater.
- **Données :**
  - aucune table ni fonction Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel. L'« absent » de B ne sert qu'à taire le push et se lit dans `tagesbericht_tage.status`, rempli par la personne ;
  - aucun classement, aucune note, aucune prime : l'Ergebnis ne porte que sur un Funktionsziel, l'Entwicklungsziel n'a pas de verdict, et la Brandmauer ⑨ est verte ;
  - la démo ne contient que des comptes inventés (DEMO_KONTEN existants), et aucun secret n'apparaît.
- **Styles :** les sections E (16 bis), D3 (18) et B (19) sont toutes avant la §17, qui reste la dernière.

## Réserves (non bloquantes pour la pose AUS, à lever avant « an »)

**R1. DSGVO : les textes du dialogue et les Ziele échappent à la Stufe A+ (rétention, Art. 15 et Art. 17).**
- **Où :**
  - `20261125220000_tagesbericht_dialog.sql` l.87-102 : la table `tagesbericht_rueckmeldungen` ;
  - l.674 : `zuruecknehmen` ne pose que `zurueckgezogen_am` et laisse le texte en clair en base.
- **Scénario :**
  - la purge 20261125110000 efface les `tage` et `eintraege` d'un jour échu, sur sa liste fermée, mais les Rückmeldungen, Antworten et Anliegen de ce jour restent sans limite de temps ;
  - `tagesbericht_auskunft` (Art. 15) ne les exporte pas, pas plus que les Entwicklungsziele de la personne ;
  - `tagesbericht_text_schwaerzen` (Art. 17) ne les atteint pas ;
  - un message « zurückgenommen » reste lisible par service_role, à l'inverse de la doctrine de la Stufe A, selon laquelle ce que la personne efface disparaît.
- **Correction :** un lot de suite, sous la clé `tagesbericht:datenschutz`, qui :
  - étende la purge (même liste fermée, même date butoir) aux `rueckmeldungen`, `gf_punkte`, `weitergaben` et `faden_gelesen` des jours purgés ;
  - mette le texte d'un message retiré à une valeur neutre au moment du retrait, ou le fasse passer par Schwärzen ;
  - ajoute les fils et les Entwicklungsziele à l'Auskunft.

  Au minimum, le noter comme décision du propriétaire dans les deux fiches.

**R2. Les jauges E se recoupent par soustraction : un compte « klein » se retrouve.**
- **Où :** `20261125240000_tagesbericht_ziele.sql` l.776-786 et l.798-801.
- **Scénario :**
  - `team.n_bezuege` compte les Bezüge de TOUS les Funktionsziele, ceux des fonctions klein compris ;
  - pour chaque objectif non klein, `n_bezuege` est rendu.

  S'il n'y a qu'une fonction klein, avec moins de 2 auteurs, donc en pratique une seule personne, la leitung obtient le compte exact de ses Bezüge en faisant team − Σ(non klein). C'est précisément ce que le seuil de 2 auteurs veut empêcher. `hindernis_tage` permet le même recoupement, de façon partielle.
- **Correction :** l'une des deux options suivantes, chacune avec un cas rouge puis vert dans ziele-pglite ⑦ :
  - ne rendre le total d'équipe que si au moins 2 fonctions klein y contribuent ;
  - ne rendre que la somme des non-klein, en ajoutant le drapeau « + kleine Gruppen ».

## Remarques mineures

1. **Weitergabe + Ziele :** `ziele_lesen` (l.276-288) ne rend au bureau que les Funktionsziele des fonctions où il est affecté. Sous une tâche **reçue** (B), « Bezug zu Ziel » n'offre donc jamais le Funktionsziel de la fonction de cette tâche, alors que `zielbezug_schreiben` (l.708) l'accepterait. Il faut ajouter à `v_funk` les fonctions des Weitergaben acceptées de la période, ou l'écrire comme un choix.
2. **Invariant Hindernis :** `zielbezug_schreiben` (l.713) exige un texte « Zielbezug » pour poser `hindernis_art`, mais `tagesbericht_tag_schreiben` (Stufe A, inchangé) peut vider ce texte plus tard. L'Art reste alors posée, et `hindernis_auszuege` rend un extrait `text: null`. Correction possible : filtrer `x.zielbezug is not null` dans les extraits et dans la tafel, ou l'écrire dans la fiche.
3. **Cloches :**
   - une offre « verfallen » garde sa cloche `tb:wg:*` non lue sans fin, car rien ne la retire (dialog l.945-948) ;
   - la cloche `tb:gf:<hier>` reste jusqu'à la prochaine action sur un point (l.365-371).

   Correction : retirer ces cloches à la lecture (`dialog_lesen` ou `gf_punkte_offen`), ou par le rappel quotidien.
4. **Admin et Ziele :** la leitung, Administrator compris, écrit les Ziele. Dans B, l'Admin ne fait que lire. C'est cohérent avec le texte d'E (« posé par la leitung »), mais il faut le confirmer comme décision et l'écrire dans la fiche Ziele.
5. **Message du serveur :** `tagesbericht_rueckmeldung_schreiben`, l.556-558. Le message « nur zu einem vergangenen oder heutigen Tag » sort aussi pour la personne, à qui le serveur accepte jusqu'à +14 jours. La cible n'est pas non plus vérifiée (l.535-542) : la GF peut écrire dans le « rapport » de n'importe quel profil, Mitarbeiter compris, et faire sonner chez lui. Il faut exiger `role = 'disposition'` et un compte actif pour `v_wer`.
6. **Collision de kennung :** `gf_punkt_setzen` (l.779) écrit l'Anliegen sous `client_id = 'punkt:<uuid>'`, un format que l'appelant peut aussi choisir dans `rueckmeldung_schreiben` (la regex l'admet). En cas de collision, le 23505 n'est pas rattrapé. Exotique : réserver le préfixe `punkt:` côté serveur.
7. **DialogFaden.jsx l.79-80 :** la fenêtre des 15 minutes se mesure depuis l'heure de **montage**. Un fil resté ouvert longtemps garde « Korrigieren » au-delà des 15 minutes, et le serveur refuse proprement. Un minuteur ou `Date.now()` au rendu ferait l'affaire.
8. **DialogTagRahmen.jsx l.139 :** `gemerkt` ne marque le fil lu qu'une fois par (profil, jour). Un message arrivé pendant que le jour est ouvert n'éteint pas la cloche avant qu'on change de jour.
9. **DialogTagRahmen.jsx l.64 :** « Braucht GF » sous une tâche n'est pas borné à −30…+14 jours, alors que celui du jour l'est. Le serveur refuse en 22023.
10. **MeineZiele.jsx l.96 :** `key={z.version}` remonte EntwicklungsStand à chaque version. Cocher un Meilenstein efface donc la Notiz en cours de frappe.
11. **ZielKarte.jsx l.81 :** `Number(wert)` laisse passer un décimal, que PostgREST refuse en `int` avec un message brut. Il faut arrondir ou refuser côté client.
12. **schalter.js l.139 :** `tagesberichtSchalterStand()` ne porte que le module et l'Erinnerung. Basculer seulement `dialog`, `ziele` ou `vertretung` ne repeint pas l'écran ouvert. Ce n'est pas grave : le serveur refuse en 42501 et un changement de vue suffit.
13. **docs/schalter/tagesbericht-dialog.md l.6 :** la fiche cite `src/modules/tagesbericht/dialog.js`, qui n'existe pas. La fonction est dans `schalter.js`.
14. **src/styles/tagesbericht.js :** l'en-tête (l.36) place B en « §18 », alors que la section est numérotée 19 (l.545), D3 ayant pris la 18.
15. **docs/tagesbericht/B4-APP-PATCH.md, patch 3 (l.63) :** tel qu'écrit, il n'est pas posable. Il cite `kf` et `ich`, déclarés après la ligne 585, ce qui provoque une erreur TDZ avec `const`, et il demande de déplacer la ligne, donc une insertion. Il faut le marquer explicitement « à réécrire au moment de la pose », ou le sortir du doc.
16. **hooks.js :** `import { dialogRepository }` se trouve au milieu du fichier, en section B. Ça marche (import hoisté), mais c'est contraire à `import/first`, et le lint pourrait le signaler.
