# Z5-SERVER · le serveur des écrans du Zwilling

`c4/zwilling-neu-server-1223` @ 4afcad1ea7d · base 3ad4ba9ac80 · clé `zwilling:nach_planspiel_1223`. À poser dans l'ordre, par COORD2 seul ; chaque migration a son inverse.

| Migration | Ce qu'elle apporte | Qui l'attend |
|---|---|---|
| 20261223200000 à 204000 | une lecture par écran | Z1 à Z4 |
| 20261223205000 | un ordre échu, une seule session | **COORD2** (`ausfuehren.js`) |
| 20261223206000 | le Stopp arrête aussi l'ancien moteur du Netz | Z2 |
| 20261223207000 | « für dich » ; le dernier FAELLE + DRAN de chaque compte | Z0, Z1 |
| 20261223208000 | la partie `pult` de la Steuerung | Z2 |
| 20261223209000 | un réglage, un Stopp ou un ordre changé sonne sur « zwilling » | Z2, tous les écrans |
| 20261223210000 | Abläufe : finies aujourd'hui, modèle vivant, qui manque aujourd'hui | Z4 |
| 20261223211000 | un ordre « unklar » : une personne tranche | COORD2, Z1 |
| 20261223212000 | la Lage : une lecture pour l'afficher | S5 |
| 20261223213000 | un ordre retenu par un Stopp garde son délai et repart une fois | Z2 |

## 0. COORD2, à jouer AVANT de poser (lecture seule)
```sql
select p.proname, md5(p.prosrc) md5,
  case when md5(p.prosrc) = case p.proname when 'netz_motor_stufe' then 'dc55136eb5b835ed233c55adcd90cdaa' else 'e6110b87e2e6c72e91826650ec095def' end
       then 'gut' else 'ANDERS : nicht legen, Z5 fragen' end stand
from pg_proc p where p.pronamespace = 'public'::regnamespace
  and p.proname in ('netz_motor_stufe', 'tagesbericht_mein_zwilling_profil_schritte')
union all
select 'zwilling_auftrag_reservieren (P3, 20261223420000)', null, case when to_regprocedure('public.zwilling_auftrag_reservieren(uuid)') is null then 'gut : nicht gelegt' else 'liegt schon : geht auch, doppelt' end;
```
Attendu : trois lignes « gut ». 200000 modifie `tagesbericht_mein_zwilling_profil_schritte`, 206000 modifie `netz_motor_stufe`. Si un corps diffère, la migration s'arrête d'elle-même et n'écrase rien.

**Réglé le 23.12 (09080d51c80)** : le corps lu en production (md5 e6110b87e2e6c72e91826650ec095def) est celui de 20261208034200 après `jumeau_nr_filter_setzen(true)` : le filtre d'étape y va de 1 à 40, plus de 1 à 8 (même md5, calculé). 200000 l'accepte et garde 1–40. Sans cela, la version rapide aurait oublié les étapes 9 à 40. `zwilling_schirm_ziele` (202000) avait le même défaut : corrigé aussi.
Les deux fonctions entrent dans la liste de `jumeau_nr_filter_setzen` : une bascule future les suit. Après la pose, `tagesbericht_mein_zwilling_profil_schritte` doit porter md5 12ae14c38ec98b5e0584956c35da6d6a.
Banc ⑨ : les deux corps, une chaîne de douze étapes, pose, bascule, retour au caractère ; tout le reste du banc tourne maintenant dans l'état de la production.

**Réglé le 23.12 (c2fedbd0749), défaut vu par Z1** : `fuer_dich` comptait zéro. Un ordre porte l'id du code (« D4.phasec.lnBuero »), `jumeau_katalog_1216` l'autre forme, et 224 Abläufe sur 705 y manquent. Une règle pour toutes nos lectures : `zwilling_schirm_ablauf_id`, `zwilling_schirm_traeger` (générées depuis `docs/ablaeufe-1217/KATALOG.json` par `scripts/zwilling-neu-1223/traeger-sql.mjs`, à relancer si le catalogue change).
Trouvé en passant : 11 Abläufe marqués « paie » n'ont pas « lohn » dans leur nom ; notre filtre les laissait passer. Ils sont exclus partout maintenant.

**Pour 213000, une deuxième lecture avant de poser** : trois corps sont remplacés, je ne connais que ceux des fichiers.
```sql
select p.oid::regprocedure::text fonction, md5(p.prosrc) md5,
  case when md5(p.prosrc) = case p.proname
    when 'vernetzung_tick' then 'd28697f8b2d4f6a0126416314c3072db'
    when 'zwilling_auftrag_nein' then '624fbd6266ac051f5fca9b65b6e49079'
    else 'a354cd3d22546fcd151f71f948f45b52' end
  then 'gut' else 'ANDERS : nicht legen, Z5 fragen' end stand
from pg_proc p where p.pronamespace = 'public'::regnamespace
  and p.proname in ('vernetzung_tick', 'zwilling_auftrag_nein', 'zwilling_bereich_stopp_aufheben');
```
Attendu : trois lignes « gut ». Sinon la migration s'arrête d'elle-même.

## 1. Pour COORD2 : l'ordre exécuté deux fois

**Le défaut, essayé avec 12 vraies connexions** (`scripts/zwilling-neu-1223/zwei-sitzungen.mjs`, 5 s) : 60 ordres échus sont écrits 118 à 664 fois sans réservation (deux passages), 60 fois avec, les deux fois. Le même défaut touche le « Ja » d'une personne pendant que le Takt d'une autre session passe ; le remède est au même endroit.

**Le serveur :** `zwilling_auftrag_einmal_reservieren(p_id, p_sekunden = 120)` puis `zwilling_auftrag_einmal_abschliessen(p_id, p_marke, p_ok, p_ergebnis)`. Mêmes droits que `zwilling_auftrag_erledigt`, essayés avec les 15 profils du bureau, un Mitarbeiter et un visiteur. L'ordre reste `faellig` pendant la réservation : aucun état neuf.

**L'appel est fait : prendre `ausfuehren.js` et `gesten.js` de P3, `c4/app-projekt-auto-1223` @ 518f59c49bb.** Il a appliqué `Z5-SERVER-einmal-p3.diff`, le seul diff qui reste ; j'ai comparé son `ausfuehren.js`, identique. Clé neuve, éteinte : `fix:vernetzung_einmal_1223` ; sa fiche `docs/schalter/` reste à vérifier. Clé éteinte ou migration absente : le chemin d'hier, sauf pour les gestes des projets, qui ne partent jamais sans réservation. Panne au moment de réserver : rien n'est écrit, l'ordre attend.
Essayé 8 sur 8 sur une copie du fichier, avec un serveur inventé (`Z5-SERVER-einmal-p3.test.js.txt`). Pas essayé dans l'app montée.

**Une seule réservation** : celle-ci. 20261223420000 est retirée chez P3. Un geste marqué `wiederholbar` est refait après une réservation expirée ; les autres deviennent « unklar ».

**Un ordre « unklar »** (décidé par COORD4) : après une réservation expirée, l'ordre n'est pas refait seul, sauf geste `wiederholbar`. Il devient `fehler` avec `ergebnis.fehler = "unklar"`, et une personne tranche :
- `zwilling_auftrag_unklar_lesen()` → `{ anzahl, zeilen }`, 50 au plus ; chaque ligne est celle d'aujourd'hui (`geste`, `ablauf`, `entwurf` disent quel ordre et sur quoi).
- « Ist erledigt » : `zwilling_auftrag_unklar_klaeren(p_id, 'erledigt')` → `ausgefuehrt`, rien n'est écrit ailleurs. Dans l'écran, ne pas offrir « Rückgängig » si `ergebnis.geklaert` est là : l'app ne connaît pas ce que l'autre appareil a écrit.
- « Noch einmal » : `…klaeren(p_id, 'noch_einmal')` → `faellig` ; le passer ensuite à `auftragAusfuehren`, qui réserve comme pour un ordre neuf.
- Un seul des deux gestes gagne ; mêmes droits que « Ja ».

**Aussi réglé là :** le Stopp n'arrêtait pas un ordre déjà donné (`vernetzung_tick` et l'exécution ne le relisent pas). `reservieren` le relit : `grund: "stopp"`, l'ordre attend et part quand le Bereich repart.

**Limite :** une app d'hier encore ouverte n'appelle pas la réservation. Tant qu'il en reste, le double est possible entre elle et une autre.

Quand c'est posé, l'épreuve `.fails` de Z1 (`faellig-einmal.test.jsx`) doit recevoir les deux portes et perdre son `.fails`.

## 2. Pour Z2
- `zwilling_schirm_steuerung_lesen(array['stopp','stufen','pult'])` : `teile.pult` = `{ bereiche, netz, woche, heute, verlauf, nicht_gelesen }`, dans la forme demandée. `netz` est null hors direction (droit d'aujourd'hui). Paie et signaux n'y sont pas. `zwilling_steuerung_lesen` n'existe pas.
- **Signal** (209000) : `zwilling_selbststaendigkeit`, `zwilling_ablauf_stufe`, `zwilling_bereich_stopp`, `zwilling_auftraege` sonnent sur « zwilling », une fois par écriture, message vide. Une réservation ne sonne pas ; un réglage sans changement non plus. Clé éteinte : silence. Essayé avec une fausse sonnette, pas avec le vrai canal.
- **Stopp :** les 53 Abläufe de l'ancien Netz sont tous rattachés à « Abläufe », dont 4 à « Projekte ». Le Stopp « Abläufe » arrête donc ces 49, « Projekte » les 4, « Alles anhalten » tout. Le Stopp d'un autre Bereich (Planung, Leistungsnachweise…) n'arrête aucun vieil Ablauf : aucun rattachement plus fin n'existe, et je n'en invente pas. À dire dans l'écran.
- Pendant le Stopp, ce moteur propose encore, il ne fait plus rien seul. Une action en attente redevient une proposition ; elle n'est pas perdue. Le « Ja » d'une personne marche toujours.

- **Un ordre préparé pendant un Stopp (213000, 4afcad1ea7d)** : il attend, garde le délai d'Einspruch qui lui restait, et repart une seule fois à la reprise. « Nein » reste possible sur un ordre `faellig` tant que le Stopp dure et qu'aucun appareil ne l'a réservé. La réservation voit maintenant aussi le Stopp posé par le niveau 1 d'un Bereich : il passait au travers (205000).
- **« Heute passiert »** : `pult.heute.liste[].objekt` (208000) = la personne (seulement si l'Ablauf est à l'un de mes rôles, ou direction), le véhicule, la maison ou la Baustelle ; `null` sinon.
- Essayé : 39/39 sur cinq bancs. Bancs voisins : cinq fichiers rouges, les mêmes que sur la base sans mon lot (garde-ausfuehrung-ma ③, wirkung-paie, g6-inverse-gardes, vertretung, selbst-faelle-1217). Pas essayé : la vraie base, staging.

## 3. Pour Z0 et Z1
- `zwilling_schirm_mein_lesen()` → `teile.getan` : `fuer_dich` (le nombre) et `zeilen[].fuer_dich`. C'est par **profil** (l'Ablauf est au catalogue de ce profil), pas par personne : un ordre ne porte pas de destinataire. Les tiennes viennent d'abord dans les 50 lignes.
- La Baustelle ou la personne en mots n'est pas dans l'ordre, sauf si son `entwurf` la porte. Je ne l'invente pas.
- FAELLE et DRAN, aux noms et à la forme de `kern/anschluss.js` : `zwilling_neu_berechnet_lesen()` → `null` ou `{ inhalt: { FAELLE, DRAN }, gelesen }` ; `zwilling_neu_berechnet_ablegen(p_gelesen, p_inhalt)` → `{ ok, gelesen }` ou `{ ok: false, grund: "aelter" }`. Les deux parties ensemble, 2 Mo au plus. Aussi dans `mein` : `teile.direkt`, deux `null` si rien n'est rangé.
- Chacun ne lit que le sien, la direction aussi. Un rôle, un droit ou un profil actif changé : l'ancien résultat n'est plus lisible.

## Pour S5 : la Lage
**Mesuré** sur c4/zwilling-smart-tete-1223 @ 725aa2e7902, base inventée, clés Zwilling et Josan allumées, rechargement sur `/lage` : direction 135 demandes et 13,7 Mo ; Einsatzleitung 114 et 13,3 Mo. `plan_wochen_lesen` n'y part plus que 4 fois.

**La lecture :** `schirmLesen("lage")` → `teile.fakten`, `teile.konto`, `teile.direkt`. 46 à 65 ms au grand volume, 68 à 84 kB. Avec elle, la nouvelle Lage a tout pour s'afficher :
- `fakten` : à donner à `zustandSetzen({ fakten, ich, gelesenAm })`. Même file que `zwilling_fakten_lesen`, comparée pour les 15 profils, mais elle ne recopie pas le Netz et ne marque rien comme vu. Garder donc la lecture d'aujourd'hui, APRÈS l'affichage.
- `konto` : la réponse de `josan_konto_lesen` (null, « aus », si ta migration n'est pas posée). `direkt` : comme `zwilling_neu_berechnet_lesen`, deux null si rien n'est rangé.

**Ce que cette lecture ne règle PAS :** les 135 demandes. Elles viennent des anciens moteurs de l'app (la coque, les veilleurs, le calcul direct), qui partent tous à l'ouverture ; aucune fonction du serveur ne peut les retirer. Ce qui les réduit, dans l'app, par ordre d'effet :
1. Lancer ces moteurs APRÈS le premier affichage de la Lage.
2. `dokumente_koepfe_stand_seit` relu en entier à chaque fois : réglé, voir `Z5-START-LESEN.md`. (Mes chiffres « 13,7 Mo » et « 8 Mo » étaient faux, du remplissage de la base d'essai ; vrai total : 4,9 MB.)
3. Demandes identiques, mêmes arguments, 12 de trop chez la direction : `zwilling_katalog_lesen` 2 fois (667 kB chacune), `plan_wochen` 3, et 2 fois `zwilling_katalog_stand`, `zwilling_fakten_lesen`, `zwilling_fristen_wirksam`, `tagesbericht_vorrat_ruhe`, `netz_signal_regler_waechter_tage`, `verbandbuch_lesen`, `app_state` (Nichtkonformitäten).
4. `kv_tabellen_lesen_versioniert` 16 fois et `app_state` 31 fois, presque toujours pour une ou deux clés : à réunir. `zwilling_glocke_ziele` 4 fois et `zwilling_fakten_melden` 5 fois en 70 ms : un seul appel suffirait à chacun.
Refaire : `scripts/zwilling-neu-1223/lage-spur.mjs`.

## 4. Proposition seulement : exécuter quand personne n'a l'app ouverte
Aujourd'hui un ordre échu attend qu'une session du bureau soit ouverte et visible. Les gestes sont du JavaScript de l'app, avec les droits de la personne connectée ; un serveur qui les ferait seul agirait sans personne, donc avec des droits à lui. Je propose deux pas, à décider par le Chef :
1. **Sans risque :** l'écran dit « wartet, bis jemand im Büro die App öffnet », avec le nombre d'ordres en retard. Tout est déjà lu.
2. **Plus tard, geste par geste :** une liste courte de gestes que la base sait déjà faire elle-même et défaire (statut d'une tâche, rappel interne), exécutés par le `vernetzung_tick` existant, avec la même réservation. Jamais la paie, l'argent, un départ, un engagement, ni un message vers l'extérieur.
