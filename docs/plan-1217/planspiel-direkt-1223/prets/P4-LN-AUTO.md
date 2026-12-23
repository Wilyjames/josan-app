# P4-LN-AUTO : lots prêts (branche `c4/app-ln-auto-1223`, base c8df5beecde)

## POSE COMPLÈTE POUR COORD2 : une seule liste · avant lundi 28.12.2026, 08:00 (heure de Berlin)
**Pourquoi cette heure :** c'est le prochain Termin par défaut. Tant que l'ancienne fonction `ln-mail` tourne, un LN libéré dans un projet bien réglé part seul à ce moment, sans oui. Si un projet est réglé sur « sofort », il part dans les 10 minutes.
**Pas prêt à temps ? Ne rien poser de P4**, et éteindre `ln:mail_ms_1203` s'il y a déjà des LN libérés non envoyés (contrôle 1, ligne 7).

Tout se prend sur la tête de COORD4 qui contient `c4/app-ln-auto-1223` @ 7ece663f0a6 (lots 1 à 8 et P5). Faire les étapes à la suite, sans s'arrêter entre 2 et 4.

| # | Étape | Quoi | On continue si |
|---|---|---|---|
| 1 | Contrôle avant (lecture seule) | `scripts/p5-mail-ln-1223/1-vor-der-pose.sql` ; et la requête du lot 1 plus bas (dit si la cause est la bonne en production) | attendu : 2 = 0, 4 = 12, 6 = 0. Si 7 est au-dessus de 0, des LN attendent déjà : c'est urgent, surtout si 8 est au-dessus de 0 |
| 2 | Migration | `supabase/migrations/20261223440000_ln_mail_ja_und_ergebnis_1223.sql` | elle passe sans erreur (elle peut être rejouée) |
| 3 | Edge | `npx supabase functions deploy ln-mail --project-ref <REF> --no-verify-jwt --use-api` | le déploiement est vert |
| 4 | App | la tête de COORD4 | l'app s'ouvre ; « LN-Versand » montre « Stand des Versands » |
| 5 | Contrôle après, 15 minutes après l'étape 3 | `scripts/p5-mail-ln-1223/2-nach-der-pose.sql` | 1, 2 et 4 = true, 3 = 0, 6 inchangé, **7 = 0**. Si 4 = false, l'ancienne Edge tourne encore : refaire l'étape 3 tout de suite |
| 6 | Migration du compteur, sans urgence, quand on veut après l'étape 4 | `supabase/migrations/20261223450000_ln_postfach_zaehler_ohne_sakra_1223.sql` | elle passe sans erreur ; le chiffre « Postfach » peut seulement baisser |

**Si l'étape 3 rate après la 2 :** l'ancienne Edge continue comme hier, sans oui. Ne pas poser l'app avant d'avoir réussi.
**Si l'app rate après la 3 :** rien ne part tout seul. C'est l'état sûr, on peut attendre.
**Retour en arrière, dans cet ordre :** 1. éteindre `ln:mail_ms_1203` ; 2. ancienne app ; 3. ancienne Edge ; 4. `supabase/rollback/20261223440000_ln_mail_ja_und_ergebnis_1223_inverse.sql` et, si l'étape 6 est faite, `supabase/rollback/20261223450000_ln_postfach_zaehler_ohne_sakra_1223_inverse.sql`. Ne rallumer la clé qu'en sachant que l'ancienne Edge envoie sans oui.
**Aucune clé à allumer.** `projekte:abruf_rechnung_vorschlag_1223` reste éteinte. **Ne plus poser** la migration de `c4/app-mail-ln-1223` @ cda03d08355.
**Pas essayé :** cette suite sur staging, le vrai Microsoft.

## Lot 1 · un LN Büro peut de nouveau être signé puis libéré · 22af77487d9 · à prendre AVEC le lot 5, jamais seul
**Pourquoi rien n'arrivait à « freigegeben », prouvé sur la base inventée :**
1. Signer (LN-Management) était refusé tant qu'une Pflichtangabe est ouverte et que le LN n'est pas libéré ; libérer était refusé tant que le bureau n'a pas signé. Aucun des deux gestes ne pouvait être le premier.
2. Depuis l'écran du document, libérer était refusé s'il n'y a pas de Sakra au plan, alors qu'un LN Büro n'a pas de signature de Sakra : le Bauüberwacher signe le PDF reçu par e-mail.
Un LN Büro sans Sakra au plan naît toujours avec « Sakra » ouvert : il était bloqué deux fois.

**Après :** le bureau signe, puis libère ; ce qui manque reste écrit sur le document ; avant la signature, « Zur Unterschrift senden » est gris et dit pourquoi. La libération d'un LN Büro ne fait plus sonner « bitte in der App unterschreiben » chez le terrain. Pour les LN ordinaires, le client et les autres profils, rien ne change.
- Sans clé (erreur certaine). Aucune migration. Aucune donnée touchée. Libérer reste un geste humain.
- Fichiers : `lib/dokument/unterschrift.js`, `lib/dokument/vertrauen.js`, `DokumentAnsicht.jsx`, `ln/zurUnterschrift.js`, `PhaseCSchirme.jsx`.
- Tests joués : 8 neufs (5 rouges sans la correction), UTC et Berlin ; 1 985 voisins, UTC. **Pas joués :** la suite entière, les bancs PGlite, l'app montée (pas encore de capture).

**À compter par COORD2, lecture seule, nombres seulement** (dit si c'est bien la cause en production ; pas encore prouvé là-bas) :
```sql
with d as (
  select e from public.app_state a, jsonb_array_elements(a.value::jsonb) e
   where a.key = 'state:dokumente' and jsonb_typeof(e) = 'object' and e ->> 'vorlage' like 'LNW-%'
), z as (
  select e ->> 'vorlage' as vorlage, coalesce(e ->> 'lnProjekt', '') <> '' as buero, coalesce(e ->> 'zustand', '?') as zustand,
         coalesce(e ->> 'lnNummer', '') <> '' as nummer,
         exists (select 1 from jsonb_array_elements(case when jsonb_typeof(e -> 'unterschriften') = 'array' then e -> 'unterschriften' else '[]' end) u where u ->> 'zone' = 'ln_management') as signiert,
         exists (select 1 from jsonb_array_elements(case when jsonb_typeof(e -> 'entscheidungen') = 'array' then e -> 'entscheidungen' else '[]' end) x where x ->> 'art' = 'freigabe') as frei,
         exists (select 1 from jsonb_array_elements(case when jsonb_typeof(e -> 'zuErgaenzen') = 'array' then e -> 'zuErgaenzen' else '[]' end) p where p ->> 'pflicht' = 'true' and p -> 'quittung' is null) as offen,
         exists (select 1 from jsonb_array_elements(case when jsonb_typeof(e -> 'zuErgaenzen') = 'array' then e -> 'zuErgaenzen' else '[]' end) p where p ->> 'pflicht' = 'true' and p ->> 'feld' like 'sakra%') as sakra_offen
    from d)
select vorlage, buero, zustand, count(*) as anzahl, count(*) filter (where nummer) as mit_nummer,
       count(*) filter (where signiert) as buero_signiert, count(*) filter (where frei) as freigegeben,
       count(*) filter (where offen) as pflicht_offen, count(*) filter (where sakra_offen) as sakra_offen
  from z group by 1, 2, 3 order by 2 desc, 1, 3;
```
**`state:ln` ne peut pas dire « freigegeben »** : ses états sont hochgeladen, whatsapp, geprüft, excel, abgelehnt. C'est le dépôt papier. La Freigabe vit dans `state:dokumente`, la seule source que lit l'envoi par e-mail. Les 9 lignes sans état sont peut-être des choix « Papier / Vorbereitet » (clé finissant par `|lnart`) : à compter aussi.

## Lot 2 · la facture confirmée se reprend d'un clic au Los · 82961bd24b3 et 2ea982e72fd · PRÊT, clé éteinte
Avant : le LN-Management confirme la facture au Kasten, puis quelqu'un retape le même numéro au Los du projet. Après : à côté du LN « ohne Rechnung », un bouton « Rechnung <Nr.> übernehmen ». Seulement si une facture, et une seule, est confirmée pour ce LN ; jamais à la place d'un numéro déjà écrit ; rien sans clic.
- Clé `projekte:abruf_rechnung_vorschlag_1223`, éteinte (fiche dans `docs/schalter/`). Aucune migration. Lexoffice n'est pas touché.
- Fichiers : `lib/lv/lnRechnungVorschlag1223.js`, `AbrufRechnungVorschlag.jsx`, 2 lignes de `NachtragModellPanel.jsx` et 2 de `TrackerLos.jsx` (P1 prévenu).
- L'app montée a montré que 82961bd24b3 seul ne se voit pas sur un projet ordinaire : il faut aussi 2ea982e72fd (table « Erfassung » du Los).

## Lot 3 · le Postfach ne dit plus « versendet » pour un LN non libéré · a792bec377f · PRÊT
Un LN Büro signé par le bureau s'affichait « versendet · wartet auf Unterschrift Bauüberwacher », même jamais libéré ni envoyé, avec « Fehlende Unterschrift anfordern » comme action. Personne ne pouvait voir qu'il manquait la libération. Maintenant : « Büro unterschrieben · Freigabe fehlt », action « Prüfen und freigeben … ». Libéré sans envoi noté au document : « freigegeben · wartet auf … » ; « versendet » seulement quand le document porte l'envoi.
- Sans clé (phrase fausse). Un ancien banc (`of1-pdf-buero-1203`) attendait la phrase fausse sur un document non envoyé : son exemple est maintenant un document envoyé.

**Tests des lots 2 et 3 :** la chaîne plan → LN → signature → libération → retour → acceptation → facture, par les vraies portes de l'app, UTC et Berlin ; `src/modules/projekte` 1 188, voisins du Postfach 620, tout vert, UTC. **Pas joués :** suite entière, bancs PGlite.

## Lot 4 · le Postfach guide jusqu'à la libération · f117b5e1a9c · PRÊT
- Avant la signature du bureau, le bouton de libération d'un LN Büro est gris et dit pourquoi (avant : il refusait seulement après le clic).
- Un LN Büro pas encore signé disait « Nächste Handlung: nichts offen ». Il dit : « Nach der Leistung im LN-Management unterschreiben, dann freigeben ». Aucun signal ni compteur de plus.
- « Unterschrift fehlt: ln_management, auftraggeber » devient « LN-Management, Auftraggeber (Bauüberwacher) ».
- Sans clé (phrases fausses) ; le bouton gris suit la clé déjà allumée `ln:postfach_design_1212`.

## Vu dans l'app montée (build local, base PGlite inventée, clés de production, plus la clé du lot 2)
Images avant et après : `compte4/captures/p4-ln-auto/`.
- **Avant** : sur un LN sans Sakra, « In der App unterschreiben » est gris. **Après** : le bureau signe d'un vrai trait, la signature est en base, puis la libération s'ouvre.
- Libérer un LN signé d'un clic : la décision `freigabe` est en base. Rien d'autre n'est parti.
- « Rechnung RE-P-9 übernehmen » : le numéro est écrit au Los, en 1440 et en 390.
- Signature et libération : montrées en 1440 seulement. En 390, le volet d'aperçu couvre les boutons (voir l'inventaire).

**Tests du lot 4 et de 2ea982e72fd :** `src/modules/ln` et tous les lecteurs du Postfach, 2 094 tests, UTC : 1 rouge, corrigé et rejoué vert avec ses voisins (37, UTC et Berlin). Projekte, chaîne et feuilles 1 196 verts, UTC. 28 fichiers de gardes : verts, sauf `lauf4/liens.test.js`, rouge parce que son registre généré est en retard sur cinq fichiers que je n'ai pas touchés (planFolger, leseMerk1223, trois de planspielFassung/direkt). **Pas joués :** suite entière, bancs PGlite.

## Lot 5 · les deux points de COORD4 · b797267b28a · PRÊT
Il remplace la règle du lot 1 : prendre la tête de la branche, pas 22af77487d9 seul.
1. **Sakra** n'est plus une Pflichtangabe d'un LN Büro et n'est plus écrite comme manquante. La fiche n'est pas réécrite, elle est lue autrement ; un LN ordinaire garde sa règle.
2. **Tout autre trou** ferme la signature du bureau. La personne le remplit, ou le confirme un par un avec sa raison (« Offen lassen und bestätigen »). Son nom et sa raison sont écrits au Verlauf. C'est la quittance qui existait déjà, montrée sur l'écran du document.
3. **Avant de libérer** (document et Postfach), la boîte dit le numéro et la période, les destinataires, le prochain Termin, et si le LN partira sans autre question. « Abbrechen » n'écrit rien. Réglages illisibles : c'est dit. Avec P5 posé, elle dit que rien ne part avant le Ja dans « LN-Versand ».
- Sans clé, sans migration, aucune donnée touchée.
- **Vu dans l'app montée, en 1440 et en 390** : trou confirmé, signature, « Nein » puis « Ja », tout est en base. Images `5-…` dans `compte4/captures/p4-ln-auto/`.
- **Tests :** nouveaux bancs verts, UTC et Berlin. Voisins sur l'état final : 162 fichiers, 2 631 tests verts, UTC. **Pas joués :** suite entière, bancs PGlite, assemblage avec la branche de P5.
- Le compteur du serveur et le « Ja » du Zwilling : faits au lot 6.

## Lot 6 · le Ja du Zwilling, le compteur, l'assemblage avec P5 · f04718568b7 · PRÊT
La branche contient maintenant la tête c4/app-entiere-tete-1223 (e4797485c75). Trois petits conflits avec P3 (`ausfuehren.js`, `gesten.js`, `ZwillingAuftraege.jsx`) sont résolus : le droit de P3 est vérifié d'abord, puis les faits sont montrés.
1. **Ja du Zwilling** : avant que le Ja compte, la même boîte que sur le document (numéro, période, destinataires, prochain Termin). « Abbrechen » n'écrit rien, l'ordre reste ouvert. Un LN avec un trou non confirmé, non signé par le bureau ou illisible n'est jamais libéré, même si l'ordre est déjà « faellig » : l'exécution relit la fiche. Le trou vaut pour tous les LN, pas seulement Büro. Sans clé.
2. **Migration `20261223450000_ln_postfach_zaehler_ohne_sakra_1223`**, avec retour, **non posée** : le compteur « Postfach » du serveur ne compte plus Sakra pour un LN Büro, puis l'état gardé est recalculé une fois. Aucune fiche touchée. Essai PGlite : 960 cas, 0 écart avec la règle de l'app ; jouée deux fois ; après le retour, l'ancienne règle est là. Le recalcul lui-même a été appelé sur une fonction factice, pas sur la vraie.
3. **Assemblage avec P5, joué et réussi** (`scripts/p4-ln-auto-1223/assemblage.pglite.mjs` ; toutes les migrations, la fonction de bord livrée, faux Microsoft ; LN et PDF écrits par l'app) :
   - signé mais pas libéré : le Termin passe, 0 e-mail ;
   - libéré, sans Ja : trois passages dont un Termin, 0 e-mail ; « LN-Versand » montre le LN et ses destinataires ;
   - Ja dans « LN-Versand » : rien ne part au clic ;
   - Termin suivant : 1 e-mail, 1 pièce, le PDF de la Freigabe à l'octet ; ensuite plus rien.
- **Vu dans l'app montée, 1440 et 390** (images `6-…`) : refus sur le trou, boîte, « Abbrechen » ; « Jetzt freigeben » en 390 seulement. Avec la clé `zwilling:mein_fokus_1208` retirée du banc, sinon l'écran n'apparaît pas (voir l'inventaire).
- **Tests, UTC, sur la branche réunie :** 290 fichiers, 3 870 tests, 1 rouge : `ueberwachung-r8.test.js`. Il vient de la tête, pas de ce lot : `register.js:53` cite `ZwillingAuftraege.jsx:24`, l'appel y est à la ligne 33. Bancs du lot aussi verts à Berlin. **Pas joués :** suite entière, vrai Microsoft, écran V2 « Ausführung der Entscheidungen » avec un ordre LN.

## Lot 7 · le oui du « LN-Versand » (repris de P5, défaut trouvé par RECETTE) · efc083ad591 · PRÊT
**Le défaut :** le oui donné pour l'adresse A valait encore après le passage à l'adresse B ; le lundi, 2 LN partaient seuls vers B.
**Oui, le oui valait « pour toujours »**, et le bouton « Gesehen, automatisch senden » ne le disait pas assez.

**Après :**
1. **La base annule le oui** dès que change : An, CC, BCC, Absender (Zuständig, Vertretung), Termin (jour, heure, rythme, période, pause, « sofort »), ou l'envoi coupé ou rallumé. Quel que soit le chemin d'écriture. Un changement dans « Standard » annule le oui des seuls projets qui en dépendent. Revenir à l'ancienne valeur ne rend pas le oui. Réenregistrer la même valeur, changer un texte ou le rappel ne l'annule pas.
2. L'écran et la cloche disent « Neu bestätigen, weil Empfänger (An) geändert wurde. »
3. **Deux boutons, expliqués avant le clic** : « Ja für diese Woche (2 LN) » vaut seulement pour les LN de la liste, dans leur version ; un LN libéré ensuite attend un nouveau oui. « Ja, auch künftig » : les suivants partent sans autre question.
4. Avant le clic, la liste montre aussi l'Absender, la Vertretung et le Termin. Si un réglage change pendant que la liste est ouverte, le oui est refusé.
5. La boîte avant la Freigabe (lot 5) tient compte du oui « für diese Woche ».

**À poser ensemble, dans cet ordre :** migration `20261223440000` (corrigée en place, posée nulle part ; inverse mis à jour), Edge `ln-mail`, app. Elle remplace celle de `c4/app-mail-ln-1223` @ cda03d08355 : **ne plus poser l'ancienne**. La requête `scripts/p5-mail-ln-1223/2-nach-der-pose.sql` attend maintenant 4 colonnes. Sans clé, comme P5 l'avait voulu : c'est une protection.
**À savoir :**
- Une adresse marquée « abwesend » laisse partir l'envoi de la Vertretung sans nouveau oui : elle était montrée avant le clic.
- Un envoi en échec attend lui aussi le nouveau oui si un réglage a changé entre-temps.

**Tests :** l'essai de RECETTE est devenu un banc ; je l'ai réécrit d'après sa description, son fichier n'est pas dans les branches que j'ai regardées. 9 cas neufs, dont 5 rouges sans la correction. `p5-mail-ln-1223-pglite` 27 verts, UTC et Berlin. Tout `lnVersand` avec PGlite (272) : 2 rouges, deux anciens essais qui changeaient un réglage après le oui ; ils confirment maintenant de nouveau, rejoués verts. Écran dans Chromium, 390 et 1440 : 6 verts. L'assemblage libérer → Ja → Termin repasse. Voisins et gardes : 1 509, 1 rouge, celui de la tête (`ueberwachung-r8`). Les bancs PGlite sont hors de la suite : lancés avec une configuration à part, hors du dépôt. **Pas joués :** suite entière, vrai Microsoft, staging, types Deno.
Images : `7-…` dans `compte4/captures/p4-ln-auto/`.

## Lot 8 · un LN accepté au Postfach dit « abrechenbar » · 7ece663f0a6 · PRÊT
Accepter un dépôt papier prévenait le LN-Management qu'une facture est à faire ; accepter un document au Postfach ne disait rien. Maintenant les deux sonnent pareil : une cloche par Kasten encore sans facture. La facture posée, une Korrektur ou « Annahme zurücknehmen » la retire. Lexoffice n'est pas touché, rien n'est facturé tout seul.
- Suit la clé déjà allumée `ln:abrechenbar_glocke_1130`. Aucune migration. Les LN déjà acceptés avant la pose ne sonnent pas.
- **Vu dans l'app montée :** « Trotzdem annehmen » cliqué, la cloche est gardée pour le LN-Management, au bon jour.
- **Tests :** 8 neufs, UTC et Berlin ; voisins 298 fichiers, 3 681 verts, UTC, avant une dernière retouche du calcul du jour ; après elle, les 8 et leurs proches voisins rejoués verts. **Pas joués :** suite entière.
