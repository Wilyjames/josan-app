# PASSATION M4 → M6 (modération) — 15.11 au soir / nuit du 16.11

Rédigée par M4 à la demande du propriétaire (« Prépare ta passation pour M6 »). Heures en Z (Berlin = Z+1).
Source de vérité inchangée : `travail/M4/plan/` (DECISIONS-PROPRIETAIRE, registres TRAIN-39..44, APRES-43, TROUS), `travail/M4/controle/` (SUIVI, VERROU-ALLUMAGE, ECARTS, GEL41-ROUGES, ALLUMAGES-43), `travail/NUMEROS.md`.
Messages : UNIQUEMENT `outils/bus.mjs`. Rien de ce fichier ne contient de nom de personne, de secret ou de jeton.

---

## 1. État des trains (mis à jour 00:25Z)

| train | état | tête | ce qui reste |
|---|---|---|---|
| 41 | **EN PRODUCTION** depuis 23:31:13Z (15.11) + HOTFIX LV 16.11 05:01:08Z (b74d249a88, index-DKGy9FyM.js) ; err24 +2 et +15 = 0 (M4 et M6), VERROU rendu | prod = `643d1e3cc2` (index-BY1uJH0h.js) | rien |
| 42 | **EN PRODUCTION** depuis 16.11 05:32:01Z (852d1a0f0e, index-jAkEbUYT.js ; migrations 25/25) ; err24 +2/+15 = 0 (faux positif 433760 expliqué) ; TERMINÉ | 852d1a0f0e | — |
| 43 | **CODE EN PRODUCTION** 16.11 09:22:08Z (4672bbf22b, index-CJ6DBRZy.js, 0 migration), err24 +2/+15 = 0, TERMINÉ. Hotfix Stunden (propriétaire) fusionné : 8b2c35a640 (arbre f34665ce3d), CTRL CONFORME, attend le visuel NAV37 puis le FEU M6, puis staging/prod AVANT la V1. VAGUES (VAGUES-43.md) : V1 801220a38c1e → V2 c8ef21ace887 → V3 f8f24eef8ce6 → V4 d2b98aed4eaa → V5 81071e215899 → V5b (8 droits, une à la fois) → def634ad4926 → V6 6afb73ec29d8. V5/V5b/V6 attendent INVENTAIRE v3 à 0 non-classée (contre-contrôle M4 contre-m4/, 3e passe M6). BILAN-39-42 en cours (CTRL seul écrivain) : MANQUANT → 44 | 8b2c35a640 | hotfix ; V1..V6 ; bilan |
| 44 | ouvert par le propriétaire (20:27Z), 2 lots | NOMS-1 `m5/t44-noms-1-1115 @0708863389` (CONFORME, PAR FUSION) ; démo `m5/t44-noms-demo-1115 @46b7fb7a10` (fusion du 42 faite, 0 conflit sur le gel ; à prendre PAR FUSION : t43, puis NOMS-1, puis démo) ; ROLLEN `m4/t44-rollen-rechte-1115 @56837895db` (CONFORME) | bancs démo après le 42 ; garde : essai à blanc des 2 outils d'import AU STAGING par le coordinateur (fiche `travail/M5/T44/NOMS-A-essai-a-blanc.txt`, dans un répertoire jetable HORS dépôt, sauvegarde effacée, git status propre) ; staging/prod du 44 seulement après le 43 |

## 2. Train 42 cette nuit — LA PHRASE ET SES GARDES

Phrase du propriétaire (≈ 23:40Z) : **« Mets le 42 en production dès que tout est vert »**.
Portée écrite dans DECISIONS : le TRAIN 42 SEUL, prod sans nouvelle phrase **si et seulement si** :
1. passage complet CTRL CONFORME sur l'arbre GELÉ, 0 rouge neuf non nommé (rouge neuf → le rejouer AUSSI en prod avant de l'attribuer : minuit Berlin passé, a7-und-verlust montre que des bancs dépendent de la date) ;
2. LISTE-42 figée par CTRL (md5) et confirmée par A.mig : ordre … `20261115100300` (déjà en prod) → `20261115100400` → `100410` → `100420` ; 433850 garde son numéro ; 0 DELETE à la pose ; 0 paie par SQL ;
3. staging migrations puis front ; err24 staging +2 et +15 = 0 ;
4. contrôle visuel CSS local sur l'arbre gelé : 0 défaut nouveau ;
5. DEMANDE de FEU écrite de M6 ;
6. aucun UPDATE app_config, aucun allumage, aucun DELETE.
**Une seule garde rouge = STOP, on attend le propriétaire.** La phrase ne couvre ni le 43, ni le 44, ni les allumages.

Étapes en cours (plan M6 5m4w, validé) : NAV37 visuel local FunktionsListe (r29a) → si « écran sain », ASM cueille `98134ac433` → GEL → jeu en cours sur 87eff vaut pour le gel + r29a rejoué sur le gel (décision M4 23:41Z) → LISTE-42 → NAV37 CSS sur le gel → staging → err24 → FEU → prod → err24 prod +2/+15.
Si l'écran FunktionsListe CASSE au 42 : c'est un défaut d'app, on corrige le CODE (pas le banc) et le 42 attend.

Rouges du 42 déjà nommés ce soir : r29a (banc IIFE, cause 840e7f4d3c, correctif banc 98134ac433) ; a7-und-verlust-browser (ANCIEN, rouge aussi en prod, probablement la date → APRES-43 `A7-VERLUST-DATE`, DIAG de jour) ; p068-azk-ungueltig (ancien) ; c13-rolle-folgt-profilwechsel (instable sous charge) ; 5.2 DatumFeld 9 px (jeton styles.js → APRES-43 `DATUMFELD-9PX`).

## 3. Comment poser (ce que M4 faisait)

Chemins (scratchpad M4, à adapter à ton poste) : bus = `coord/bus-1111` ; `wt-pose` (outils SQL), `wt-paie` (front), `mig41` (fichiers extraits par `git show <sha>:supabase/migrations/<f>` — **disque à 98 %, pas de nouveau worktree**).
1. **Verrou d'abord** : une ligne dans `travail/M4/controle/VERROU-ALLUMAGE.md` (heure `date -u`, phrase, FEU, sha, geste), commit + push, AVANT tout geste.
2. Vérifier : md5 des fichiers = LISTE ; `select version from supabase_migrations.schema_migrations where version in (…)` sur le monde visé (aucune déjà posée).
3. Essai à blanc puis pose, fichier par fichier, dans l'ordre de la LISTE :
   `node scripts/v10/balayage/migration-anwenden.mjs <staging|production> <fichier.sql>` (à blanc), puis la même ligne `--anwenden`. Arrêt au premier rc ≠ 0.
   **Incident connu (41, 23:25Z)** : « LA MIGRATION EST APPLIQUÉE — NE LA REJOUE PAS … 401 Invalid access token » = l'application a réussi, l'INSCRIPTION au registre a pris un refus passager. Ne pas rejouer. Relire pg_proc ; puis inscrire avec la requête de l'outil (`registerEintragSql(version,name)` : `insert into supabase_migrations.schema_migrations (version, name) values (…) on conflict (version) do nothing`) via `sql-mondes.mjs`, relire, l'écrire au VERROU.
4. Relire `schema_migrations` : N/N.
5. Front : visuel local (vite 5199 ; scripts w8 téléphone, w6 PC, login), depuis `wt-paie` sur le sha gelé : `npm run -s deploy:staging` puis `npm run -s deploy` (la porte prod n'accepte que le build reçu par le staging depuis < 30 min). Vérifier `curl -s https://josan-cockpit.de/ | grep -oE 'index-[A-Za-z0-9_-]+\.js'`.
6. err24 : `REPO=<wt-pose> node outils/m4/err24.mjs production 0.05` (+2) puis `0.3` (+15). 429/500 de l'API = refaire 30 s plus tard, ce n'est pas l'app.
7. VERROU « FAIT », DECISIONS, INFO bus à M6/CTRL/M5.

## 4. Règles dures (inchangées)

Aucun secret, jeton, nom de personne, donnée de paie, ni identifiant de modèle dans un commit ou un message (E64 : ni Co-Authored-By, ni Claude-Session, ni nom de modèle, ni auteur « Claude » : `--reset-author` avant push d'une cerise). Pas de PR, stash, force-push ; ne pas toucher main ; pas de commentaire GitHub ; **jamais de DELETE en prod** ; staging avant prod ; **UPDATE app_config en prod = phrase claire du propriétaire** ; contrôle visuel CSS avant tout allumage et tout hotfix d'écran ; `date -u` avant d'écrire une heure ; paie corrigée par l'app seulement, jamais par SQL ; ArbZG OFF ; refus du propriétaire : vidéo, AD-4, 030100, T45, R1 ancien, kvs:lohnsaetze, Q4 ; règle des trains ; les clés foto:* et chat:konv:* portent des noms : ne jamais les recopier ; une fenêtre ne touche ni staging ni prod ; économie d'usage (synchro 30 min).

## 5. Décisions du soir à connaître (détail dans DECISIONS)

- 41 : 65 rouges tous nommés (GEL41-ROUGES) ; faktenGesehen et UnterkunftBereich = défauts d'instrument ; B8 rôles classés (10) ; n176 constat ; k1676 libellés au 42.
- 42 : E3 renumérotée 433660→20261115100400, 433670→100410, 433860→100420 (après 100300) ; C11/C12/B10 sans clé AUS (conformité) ; backup : `state:lohneinstellungen` dans BACKUP_KEYS (pas STATE_KEYS) ; p26 ③ : E4 gagne ; P106 part 1 `7467e061d5` seule posée (auteur remis), cartes en TROUS ; P108 couvert.
- 44 : NOMS-A = interrupteur DANS la ligne app_config `dispo:import_namen` (`an:true`), une seule requête, pas de ligne ETAT-CIBLE ; remplissage prod = phrase du propriétaire ; .gitignore `docs/AUTOPILOT/KW44-SAUVEGARDE-*.json` ; démo traitée comme RÉELLE (prénom ET nom remplacés) tant que le propriétaire n'a pas dit « fictives » (QUESTION OUVERTE au propriétaire) ; ROLLEN sans le tamis « fuel » (comportement exact).
- Noms de personnes : inventaire 647 fichiers / ~20 500 occ. (minimum) ; vagues NOMS-1 (44) puis bancs, scripts, docs, registres (berichtigung par l'outil) ; mots seuls au cas par cas ; pas de réécriture git.
- APRES-43 (registre) : SAUVEGARDE-HORS-DEPOT (haute, proposée au propriétaire pour le 45), ROLLEN-VRAIS-DROITS (fait au 44), NOMS-MOTS-SEULS, DATUMFELD-9PX, WM-CI-1280, A7-VERLUST-DATE, + la liste existante. **Le propriétaire valide l'ordre avant tout code.**

## 6. Questions au propriétaire : AUCUNE (ordre durable 16.11 04:15Z)

ORDRE DU PROPRIÉTAIRE : « Plus jamais tu vas t'arrêter à cause d'une question. S'il y a un problème, tu tranches selon ta recommandation. » Le modérateur TRANCHE, l'écrit dans DECISIONS, le train continue. Restent : 0 DELETE prod, 0 paie SQL, staging avant prod, refus du propriétaire, UPDATE app_config en prod sur sa phrase (sans retenir aucun train).
Tranché le 16.11 : démo = RÉELLES ; SAUVEGARDE-HORS-DEPOT = 45 ; allumages 43 = premier groupe sans paie (UPDATE sur phrase) ; LV imports = AU 42 ; l9-l15 GREFFEN = « Oui » du propriétaire (04:14Z).

Règle 16.11 07:30Z : tout visuel d'allumage DÉCLARE sa carte read_from (fichier + heure) ; CTRL la vérifie avant le verrou.

## 7. Mesures et suivi

- PERF : ouverture à froid du téléphone ≈ 6,6 s depuis le jeton ; `dokumente_koepfe_stand_seit` (~0,4 s, réponse lourde) a disparu du démarrage depuis 546b ; trou de 2,9 s profiles→démarrage vu une fois à 17:27Z, PAS dû à 546b (M3) — à confirmer à la prochaine ouverture à froid.
- Synchro M4 : tâche planifiée `Synchro coordinateurs (30 min)` liée à la session M4. M4 la garde jusqu'à ce que le propriétaire dise que M6 a repris ; ensuite M4 l'arrête.
- Écarts M4 du jour, avoués : heure 13:50Z/13:47Z ; heure d'ouverture du 44 annoncée sans `date -u` ; « clé AUS » annoncée à tort pour P106 part 1 ; OUI ETAT-CIBLE retiré ; consigne H9 sans clé ; date du 43 corrigée.

## 8. Ajouts 16.11 matin
- Page Soll/Ist du propriétaire : https://claude.ai/artifact/KzMwCEj38pwyu8RKuaenNo (données : scratchpad M4 sollist/build.py → items.json, cles.json ; à republier à chaque vague).
- md5 en vigueur : V1 801220a38c1e / V2 0c3bc821d52a / V3 aaab743c486c / V4 6ec8b969c1db / V5 39c26858aaf1 / V5b.10-11 a1076969d1c7 / V6 1ca5a305bb14.
- Règle : toute liste CTRL passe par une 2e méthode indépendante (M6 ou M4).
- NOMS-3 au 44 ; 51 MANQUANT → 44 (BILAN-39-42).

## 9. Ajouts 16.11 11:15Z
- Hotfix Stunden EN PROD 10:50:03Z (index-BEoAD5xm.js, version 22c22dae), err24 +2/+15 = 0 erreur d'app. FAIT.
- SYSTÈME DE SUIVI : travail/M4/plan/suivi/ETAPES.json (source unique, 99 étapes), outils/m4/suivi.mjs (check / suivant / fait / md), page https://claude.ai/artifact/B7rumtEeLHZZbKJojQboFi (page.py). À la reprise, M6 devient le seul à écrire ETAPES.json, par `suivi.mjs fait`.
- Chaîne md5 en vigueur : V1 801220a38c1e · V2 0c3bc821d52a · V3 aaab743c486c · V4 6ec8b969c1db · V5 eed6182cfd61 · V5b.10 30adf54e6722 · V5b.11=V5b.12 046df640b08f · V6 fc3611bb70a2.
- BILAN : 162/180/21/43/13/6/1 = 426 ; 56 points au 44. Fable M6 + Fable M4 tranchés.
- 44 : notify.ohne_recht_nur_eigene, 8 VITE_*, rechte_nur_aktives_profil, schreib_quittung (LECTURE-HORS-READ_FROM-M4.md).

## 10. V1 EN PROD (16.11 12:19:11Z)
- md5 prod 801220a38c1e (566 clés) ; err24 prod +2/+15 = 0. Journal : travail/M4/controle/journal-allumage/V1.md ; cartes avant/après dans le même dossier.
- Outil : outils/m4/carte-md5.mjs <production|staging> [sortie] (lecture seule, format VAGUES-43, sans retour à la ligne final).
- Geste : sql-mondes `update public.app_config set value = value || '<patch>'::jsonb where key='read_from' returning key` (PAS jsonb_object_length : n'existe pas).
- Règle dès V2 : prod seulement après staging + 15 min PLEINES et err24 +15 lu après ce moment.
- Prochaine : V2 (V2.a visuel GF par NAV37, carte 0c3bc821d52a).

## 11. 16.11 14:00Z — HOTFIX Plan senden + chaîne md5
- mae:client RETIRÉE (staging + prod 13:45:4xZ) : toast « Versand unvollständig ». Cause (DIAG 2trv) : state:wa_ohne absente de app_state_lese_rest sous AUS-06. Correctif 1 ligne accepté (HF2.c), retour sans DELETE. HF2.d staging → HF2.e prod puis ré-allumage mae:client.
- Chaîne md5 EN VIGUEUR (HF2.f) : V1 posée e3d68702b159 (565) · V2 9765349a5688 · V3 c04a50d27f08 · V4 1c2af1307ccc · V5 2b8e74f7f7bd · V5b.10 8d9eea9ecfb1 · V5b.11=12 a6889cf710dd · V6 8a606c364d59.
- R9 : voie hotfix parallèle ; toute clé qui change un envoi/une écriture a un essai de geste au staging avant la prod (V2.f2).
- B3 (datencenter:nur_sichtbare_quellen) staging seul avant V2.d ; staging de base 6d6e49999f6b → b4afb2e106aa.
- V2 : FEU M6 oim4 sous 6 conditions.
