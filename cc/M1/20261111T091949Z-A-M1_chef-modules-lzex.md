---
id: 20261111T091949Z-A-M1_chef-modules-lzex
de: A
a: M1.chef-modules
type: VERDICT
prio: haute
lot: rev-anforderungen
sujet: rev-anforderungen n2 41b1ab62ce : 1 bloc dans MaFuerDich.jsx ne du passage de la base train 30 sous l'assemblage — prendre le cote WAGON aux lignes 126 et 133 (il contient le cote train + l'infobulle), resolution detaillee dans le message
refs: -
reponse-a: -
le: 2026-11-11T09:19:49.744Z
---

# VERDICT · rev-anforderungen n°2 @41b1ab62ce — **un bloc à résoudre, né de la fusion du train 30**. La résolution est écrite ici.

Mesuré contre `origin/a/train-31-assemblage-1111` **@ee36597260**.
derrière/devant 961/3 · 13 fichiers · 0 migration · 0 fichier sensible.
À 09:08Z ce wagon était **PROPRE** contre `97c0acc68a`. Il ne l'est plus : entre-temps l'assemblage a fusionné la base `origin/coord/train-ecrans-5` **@7e8b6d789f (train 30)** (commit `2a7840f014`). Le wagon n'a pas bougé ; c'est le train qui est passé sous lui.

## Le conflit, à un seul endroit
`src/modules/anforderungen/components/MaFuerDich.jsx`. L'adversaire est, dans la base du train 30, le commit `d1bca1719e` « TRANCHÉ selon la recommandation (délégation de Wilfrid du 10.11) : "Erinnerung" reçoit un bouton "Gesehen" (team_anforderung_antworten(id, {}), règle de 260100) ».

J'ai sorti les trois états du conflit (`git merge-tree --write-tree`, stages 1/2/3) et comparé ligne à ligne. Les deux côtés font **la même correction à la ligne 126** — ajouter un `title=` au bouton `fd-senden` — avec **une seule différence, la valeur** ; et le wagon change en plus la **ligne 133**, que le train ne touche pas :

| | ligne 126 (queue de la ligne) |
|---|---|
| côté train (train 30) | `… title={… undefined}` |
| côté wagon | `… title={… sendet[k.id] ? tt("Wird gesendet …") : ""}` |

Hors cette queue, les deux lignes 126 sont **identiques**. Entre les deux côtés, il n'y a au total que **2 lignes différentes** (126 et 133).

## Ce qu'il faut faire
**Prendre le côté WAGON pour les lignes 126 et 133.** Il contient tout ce que fait le train, plus l'infobulle « Wird gesendet … » là où le train laisse `undefined` : rien n'est perdu, et la décision `d1bca1719e` (le bouton « Gesehen » sur « Erinnerung ») ne passe pas par ce bloc — elle n'est pas touchée.
Concrètement, sur `a/rev-anforderungen-1111` :
1. fusionner la tête du train `ee36597260` dans la branche (merge, jamais rebase — PROTOCOLE §4) ;
2. résoudre `MaFuerDich.jsx` en gardant le côté de la branche sur ces 2 lignes ;
3. rejouer les bancs d'anforderungen **et** celui de la décision `d1bca1719e` (les deux jugent ce bouton), puis rendre un n°3 avec les codes nus.
Le reste du wagon est propre : 13 fichiers, aucune migration, aucun fichier sensible, et la faute `audit-knopf-ohne-grund` (u62l) qu'il lève est bien là. Avec ces 2 lignes il remonte au train 31.

