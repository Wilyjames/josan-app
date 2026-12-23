# P3-PROJEKT-AUTO · l'automatisation des projets

**PRÊT, lots 1 et 2** · `c4/app-projekt-auto-1223` @ 62dbdf30ad8 (lot 1 : 70ffe8f138b) · base 3ad4ba9ac80 (h96d, fusionnée) · clé `vernetzung:wirkung_projekte_1217`, **éteinte** · `vernetzung:wirkung_lohn_1217` reste éteinte.

## Pourquoi la clé n'était pas allumée
Elle était écartée par une règle « Projekte manuell ». Le Chef a dit ensuite qu'il n'avait jamais refusé cela, et le demande aujourd'hui. **Mais l'allumer hier aurait mal fini.** Le plafond des projets est levé en production et le niveau par défaut est 4 :
- **aucun déclencheur n'existait** pour les projets (0 sur 38) : l'utile ne partait jamais ;
- des suites auraient créé des ordres **vides**, qui échouent après 24 h ;
- d'autres auraient proposé **en double** un Nachtrag ou une Dokumentation qui venait d'être faite ;
- deux postes ouverts pouvaient exécuter le même ordre ; un poste sans le droit le faisait échouer pour tous.

## Ce qui se passera quand COORD2 l'allumera
Il faut un poste du bureau ouvert avec le droit « nachtrag » (standard : master, Geschäftsführung, Projektmanager). Contrôle toutes les 5 min au plus.
1. **Mehrleistung « gemeldet » d'un projet connu → un Nachtrag « erfasst » à 0 €**, comme le bouton « Als Nachtrag erfassen ». Visible dans « Aufträge des Zwillings », 24 h pour dire non, puis fait. « Rückgängig » remet tout comme avant, sauf si une personne y a déjà mis un montant ou l'a fait avancer.
2. **Nachtrag « erfasst » avec montant et Nachweis → demande « in Prüfung »**. Toujours après un Ja, jamais seul. Retour à la main : « zurück zu erfasst ».
3. **Un Los en LV-Alarm → un Nachtrag « erfasst » chiffré** (lot 2), le même que celui du bouton « Nachtrag beantragen » de « LV & Lose ». Toujours après un Ja. Après le Ja, tout est recalculé : si l'alarme est éteinte ou si un Nachtrag court déjà, rien n'est écrit. L'ordre dit le Los et le nombre de Positionen, **pas le montant** : il se voit dans « LV & Lose ». Pas pour les projets du Nachtrag-Modell, ni pour une alarme de budget seul. « Rückgängig » : storniert.
4. **Les cas déjà ouverts partent aussi**, au premier passage : un ordre par cas.

**Ne se passera pas :** aucun mail, rien vers l'Auftraggeber, aucun montant sans Ja, aucune demande au client, aucune décision, aucune facture, aucune paie. Aucune cloche nouvelle.
Aushang, Dossier, Schichten depuis la Projektierung : toujours à la main, car il faut l'écran ouvert.

## Pour poser, dans cet ordre
1. La version de l'app.
2. `20261223420000` : un seul poste exécute. **Obligatoire** : sans elle, les ordres des projets attendent et rien n'est écrit.
3. `20261223421000` : niveau 4 pour les Nachträge, 3 pour la Prüfung. Après `20261222124200`. Sans elle, le point 1 attend un Ja, ou reste une proposition.
4. `20261223422000` : niveau 3 pour le LV-Alarm. Après 421000. Sans elle, le point 3 reste une proposition.
5. Lire d'abord, en lecture seule :
   `select ablauf_id, stufe, gesetzt_von is not null as von_mensch from zwilling_ablauf_stufe where ablauf_id = 'projekte.ablauf.nachtragKreislauf';`
   puis compter les cas du premier jour (section suivante). **Une personne regarde le nombre et la liste avant l'allumage.**
6. Allumer en staging, puis en production.

**Attention :** un ordre garde le niveau de sa naissance. Poser 421000 et 422000 **avant** d'allumer, sinon les premiers cas restent des propositions.
**Retour :** enlever la clé, puis les trois inverses (422000, 421000, 420000). Un Nachtrag déjà créé reste.

## Combien de cas le premier jour (lecture seule)
Je n'ai pas lu la production : le nombre est à lire par COORD2. `gelesen = false` veut dire non lu, **pas zéro**.
```sql
-- P3-PROJEKT-AUTO : combien d'ordres au premier passage ? LECTURE SEULE. « gelesen = false » : non lu, ce n'est PAS zéro.
with roh as (select k, (select nullif(a.value, '')::jsonb from public.app_state a where a.key = k) v
               from unnest(array['state:mehrleistungen', 'state:nachtraege', 'state:projekte']) k),
ml as (select e m from roh, jsonb_array_elements(case when jsonb_typeof(v) = 'array' then v else '[]' end) e where k = 'state:mehrleistungen'),
nt as (select e n from roh, jsonb_array_elements(case when jsonb_typeof(v) = 'array' then v else '[]' end) e where k = 'state:nachtraege'),
pj as (select e ->> 'id' id from roh, jsonb_array_elements(case when jsonb_typeof(v) = 'array' then v else '[]' end) e where k = 'state:projekte'),
faelle as (
  select '1 Mehrleistung → Nachtrag (0 €)' was, m ->> 'id' id, m ->> 'projektId' projekt, concat_ws(' ', m ->> 'menge', m ->> 'einheit') detail, m ->> 'ts' seit
    from ml where m ->> 'status' = 'gemeldet' and btrim(coalesce(m ->> 'id', '')) <> '' and m ->> 'projektId' in (select id from pj)
  union all
  select '2 Nachtrag → in Prüfung (nach Ja)', n ->> 'id', n ->> 'projektId', n ->> 'nr', n ->> 'ts'
    from nt where n ->> 'status' = 'erfasst' and coalesce(nullif(n ->> 'betrag', '')::numeric, 0) > 0 and (
      exists (select 1 from jsonb_array_elements(case when jsonb_typeof(n -> 'dateien') = 'array' then n -> 'dateien' else '[]' end) d where coalesce(d ->> 'dateiId', '') <> '' or coalesce(d ->> 'name', '') <> '')
      or exists (select 1 from jsonb_array_elements_text(case when jsonb_typeof(n -> 'einsaetze') = 'array' then n -> 'einsaetze' else '[]' end) t where btrim(t) <> '')
      or exists (select 1 from jsonb_array_elements_text(case when jsonb_typeof(n -> 'lnIds') = 'array' then n -> 'lnIds' else '[]' end) t where btrim(t) <> '')))
select w.was, (select bool_and(r.v is not null) from roh r where r.k = any (w.quellen)) gelesen, count(f.id)::int anzahl, min(f.seit) aeltester
  from (values ('1 Mehrleistung → Nachtrag (0 €)', array['state:mehrleistungen', 'state:projekte']), ('2 Nachtrag → in Prüfung (nach Ja)', array['state:nachtraege'])) w(was, quellen)
  left join faelle f on f.was = w.was group by w.was, w.quellen order by 1;
```
**La liste :** la même requête, avec cette fin à la place du dernier `select` : `select * from faelle order by was, seit;` Elle montre de vrais projets : à lire à l'écran, **jamais sur le bus**.
**Le LV-Alarm n'y est pas :** son calcul (LV, Abrufe, factures validées, LN envoyés) vit dans l'app. Regarder les Lose en alarme dans la tuile « LV & Nachträge » du Cockpit. C'est un repère, pas le nombre exact : la tuile compte aussi les alarmes de budget et les Nachträge déjà en cours, et ne tient pas compte des LN envoyés.

## Tests
- **Lot 2, verts :** 18 dans mes trois bancs (PGlite compris), 362 de la Vernetzung, 1 264 du module Projekte, 932 gardes qui lisent les migrations.
- **Rouge trouvé, pas de moi :** `ueberwachung-r8.test.js`. `register.js:53` cite `ZwillingAuftraege.jsx:24` ; h96d a décalé cette ligne (l'appel est à la ligne 33). Je n'y touche pas.
- **Lot 1 :**
- **Joués, verts :** 84 avec PGlite (UTC), dont le monde entier des migrations et les vraies portes ; 118 autres (Berlin) ; build bon. Avant la fusion de h96d : 1 742 passages verts (499 + 876 + 164 + 203) chez les voisins (Vernetzung, Nachträge, V2, page du direct, gardes des migrations), certains bancs comptés deux fois.
- **Rouges déjà là sur la base c8df5beecde, pas de moi :** `nach-vollstaendig` (2, la 20261223120000 manque dans la liste) et `wirkung-v6-pglite` ① (705 contre 700).
- **Pas joués :** l'app montée avec de vrais clics, staging, la grande série. **Pas de capture** : aucun écran ne change, sauf une phrase, « Keine Berechtigung für diesen Schritt. », si l'on clique sans le droit.
- Les bancs PGlite sont hors de la suite ordinaire ; je les ai lancés avec une configuration à part, hors du dépôt.

## Pour les autres
- **Z5-SERVER, COORD2 : une seule réservation reste, celle de Z5** (elle couvre tous les domaines et le Ja, et signale une reprise douteuse). La mienne (`20261223420000`, sa ligne dans `ausfuehren.js`, son banc) part dès que le diff définitif de Z5 est sur le bus et essayé ici. La version de 17f7593a2f1 ne suffit pas pour les projets : clé `fix:vernetzung_einmal_1223` éteinte, elle les exécute sans réservation. Z5 annonce la correction. **D'ici là, la branche reste sûre avec la mienne.** Ne pas allumer les projets sans l'une des deux.
- **P1-PROJEKTE :** j'ai ajouté `mehrleistungWiederOeffnen` dans `nachtragTerrainRepository.js` et un numéro de réouverture dans `nachtragTerrain.js`.
- `auto-max-bauen.mjs` : 124200 est figée sur son gel, son texte n'a pas changé.

Trouvés 12 · corrigés 8 · manques restants 4. Tableau : `inventaire/P3-PROJEKT-AUTO.md`.
