# Verdicts CSS des clés intérieurs — PLANSPIEL-2 · 19.12.2026

> Synthèse humaine du relevé `innen-visuel-390.mjs` (passes AN + AUS, finies 08:56 UTC).
> Détail généré : [INNEN-VISUEL-390-P2.md](../livraison/INNEN-VISUEL-390-P2.md).
> Relevés bruts (befunde.json, 97 captures) gardés HORS dépôt (scratchpad PLANSPIEL-2, consigne COORD 07:34).

## Ce qui a été mesuré

- Build : base prod `c9992ec3b3` · carte read_from de prod (`ist-prod-1219-0050`).
- **AN** = la couche `planspiel:innen_ansicht_1218` + la clé du domaine, et rien d'autre (ni texte, ni gesten, ni keine_fakezahlen).
- **AUS** = la carte de prod telle quelle, le même élément et le même geste.
- Profils AN : chefin, einsatzleiter, teamleiter, verwaltung, master. Profil AUS : chefin.
- Largeurs 360 / 390 / 414 / 1280, en clair et en sombre.
- Volume : AN 240 états, AUS 48 états.
- Erreurs de page 0, hôtes hors 127.0.0.1 : aucun.
- Défilement horizontal : 0, en AN comme en AUS.
- Contraste : 0 défaut.
- Clair et sombre : comptes identiques sur toutes les sortes, donc aucun défaut propre à un thème.

## Verdict par domaine (clé AN)

| Domaine | Élément · geste | Ouvert | 360 | 390 | 414 | 1280 | Clair / sombre | Verdict |
|---|---|---|---|---|---|---|---|---|
| Kraftstoff | bed.kraftstoff · Platz | 40/40 | m | ok | ok | ok | = | **OK** (mineur) |
| Fuhrpark | abl.fahrzeug_schaden · Haus | 40/40 | m K | K | K | ok | = | **OK après KRUMEL** |
| Material | bed.material · Platz | 40/40 | m | ok | ok | ok | = | **OK** (mineur) |
| Unterkunft | bed.unterkunft · Platz | 40/40 | m | ok | ok | ok | = | **OK** (mineur) |
| Fahrgemeinschaft | bed.fahrt · Platz | 40/40 | m K D | K D | K D | D | = | **À VÉRIFIER** (doublon) |
| Anträge | abl.auslagen · **api** | 40/40 | m | ok | K | ok | = | **OK sous réserve du clic** |

Légende :
- **m** : badge de compte (`span.pi-anz`) qui déborde de 2 à 3 px à 360. Invisible à l'œil (capture 360 vérifiée).
- **K** : fil d'Ariane tronqué en « … » (« Netz der Abläufe »). Corrigé par le lot KRUMEL `3af9ad53c7`, qui fait passer les miettes à la ligne ; ce lot n'est pas dans la base mesurée.
- **D** : `ul.pi-liste` contient la même ligne deux fois (« Fahrgemeinschafts-Vorschlag ablehnen · Öffnen → »).
- **ok** : aucun défaut hors faux positifs.

## Écartés (faux positifs prouvés)

### Chevauchement `span.pi-t` / `span.pi-k « nicht gelesen »`

- 1398 relevés, à 360, 390 et 414 seulement.
- Cause : les deux `<span>` sont **inline**. Quand le titre passe sur deux lignes, sa boîte englobante couvre la seconde ligne, où « nicht gelesen » suit en flux.
- Sonde de rendu (Kraftstoff, 390, détails ouverts) : pas de recouvrement visible.

### « 0 » visible

Il s'agit de « 0 Objekte » et du badge « 0 ». Ce sont des comptes réellement lus, pas des faux chiffres (même conclusion que PLANSPIEL-3 pour la grille Austausch).

### Étiquettes de la ville (svg text)

- Il y a 1590 relevés, qui sont hors de l'intérieur.
- Le sol « DRAUSSEN: MITARBEITER UND BAUSTELLEN » recouvre d'autres étiquettes. Cela touche Fahrgemeinschaft à 360/390/414 et Anträge à 1280.
- Ce point relève de la ville (`planspiel.gen.js`) et donc de PLANSPIEL. Ce n'est pas une clé intérieure.

## Points réels à traiter (hors CSS, ou par un autre propriétaire)

1. **Ids bruts visibles** sous l'intérieur, par exemple « uebersicht: nicht gelesen. », « verwaltung: … », « baustellen: … », « mitarbeiter: … », « signale: … ».
   - Cause : `InnenAnsicht.jsx` l.463 affiche `${n.id}: nicht gelesen.` quand un lecteur ne donne pas de `text`.
   - Proposition : traduire ces ids en allemand (Übersicht, Verwaltung, Baustellen, Mitarbeiter, Signale) sous `fix:planspiel_texte_1219`. Le lot TEXTE `ef95112a76` est déjà sous cette clé. Il faut une ligne complétée, aucune ajoutée.
   - J'attends le feu vert de COORD.
2. **Doublon Fahrgemeinschaft** dans la liste des gestes. Origine à confirmer côté zuordnung (PLANSPIEL-3).
3. **Clé AUS (prod), fiche d'hier**. Ces défauts existent déjà en prod et ne sont pas causés par les clés :
   - bouton `pl-zu` « × » de 36×44 à 360, donc sous la cible de 44 en largeur ;
   - « BEDINGUNG » en 11 px à 1280 ;
   - « nicht gelesen » en double dans `dl.pl-dl` (Fuhrpark, Material, Fahrgemeinschaft) ;
   - étiquettes de la ville coupées au bord à 360 (`g6`, `g7`).

   Leur propriétaire est PLANSPIEL-3 (visuel-390).

## Anträge

- **Avec la carte de prod, aucun bâtiment Anträge n'est atteignable au clic.**
- AN : l'intérieur a été ouvert par l'API (`PL_APP.innen.oeffnen`, geste « api »), et le CSS est sain (voir le tableau).
- AUS : aucune fiche ne s'ouvre (0/8), car aucun élément n'est cliquable.
- Le hotfix KLICKZONEN `39289e771c` (fusionné dans `reprise/hotfix-planspiel-1219`) rend la zone cliquable. Après le passage en prod, il faudra refaire Anträge en geste « haus ».

## Verdict global

- **Les clés intérieurs ne cassent pas la page en CSS** : 0 défilement horizontal, 0 contraste, 0 erreur, aucun écart entre clair et sombre.
- Les seuls défauts visibles propres aux intérieurs sont :
  - le fil d'Ariane tronqué, que corrige KRUMEL ;
  - le doublon Fahrgemeinschaft ;
  - les ids bruts (point 1 ci-dessus).
- **Empfehlung: an**, une fois KRUMEL posé ; le point 1 peut suivre dans TEXTE.
