# Interrupteur `gf:kachel_nicht_gemessen` — tuiles « nicht gemessen » du GF-Cockpit (GF-07)

Fiche écrite par M6 (16.11, 09:48Z) sur 8b2c35a640 (= prod du 43 + hotfix Stunden, hotfix pas encore posé ; les fichiers GF sont identiques à la prod 4672bbf22b), pour la V2 (M4 g62w, demande du propriétaire « profil GF »). À reporter dans docs/schalter/ au 44.
**Position par défaut : AUS.** Écran GF (pas de paie, aucun droit ajouté ni retiré). Valeur d'allumage lue dans le code : `"an"` (`koordination/logic.js:2329` KACHEL_NICHT_GEMESSEN_SCHALTER, lu `components/GfCockpit.jsx:1269` et `kachelKennzahlen.js:64`, via `schalterAn` de data/backendFlag.js).

## Ce qu'il change
| | AUS (aujourd'hui) | AN |
|---|---|---|
| Écran | écran d'aujourd'hui, au bit près | une tuile sans mesure dit « nicht gemessen » au lieu d'un chiffre ; les Schichten suivent la règle de la tuile (prévu au lieu de computeWeek, gf08/gf20) |
0 migration, aucune donnée écrite à la bascule.

## Bascule et retour arrière
```sql
-- AN
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"gf:kachel_nicht_gemessen":"an"}'::jsonb where key = 'read_from';
-- AUS (retour)
update public.app_config set value = value - 'gf:kachel_nicht_gemessen' where key = 'read_from';
```
Retour : les tuiles reviennent à l'affichage d'avant ; rien n'est stocké. Absent ou autre valeur que `"an"` : AUS.

## Bancs
`src/modules/koordination/__tests__/gf07-kachel-nicht-gemessen.test.jsx`, `gf08-einsatz-geplante-schichten.test.js`, `gf20-bericht-kennzahlen.test.js`.

## Moitié manquante (ajout CTRL 13:48Z, après le visuel V2.a NAV37 851a008187, reco M6 xvbg)
La clé change aussi la **base de comptage** de la tuile Einsatzleitung. Sous EIN, einsatzKachelSchichten (GfCockpit.jsx:1287-1289) compte le PLAN, avec `computeWeek(week, …, { basis: "geplant" })`, comme le Wochenbericht (n°190). Avant, elle comptait « was zählt », où une Schicht non confirmée pèse 0. Effet mesuré sur le banc NAV37 : **3 → 7 Schichten**. C'est VOULU (la tuile répond à « qu'est-ce qui est prévu ? »). L'argent ne lit pas cette fonction (commentaire l.1285). Retour : on retire la clé, et la tuile revient à « was zählt ».
