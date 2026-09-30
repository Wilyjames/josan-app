# Décisions ouvertes pour Wilfrid — 30.09.2026 au soir

Ce que les agents des phases E et F, W7 et l'intégration ont laissé ouvert parce que c'est un DROIT, une CONCEPTION ou de l'ARGENT : rien de tout cela n'est décidé à ta place. Une ligne par question, la source entre parenthèses, et ce qui se passe tant que la réponse manque.

## Argent et règles de la maison

1. **Unterkunft : le plafond par nuit** (F2, clause 224 point 6). `maxProNachtEuro` vaut null et l'écran écrit « kein Deckel, von JOSAN festzulegen ». Sans réponse : aucun plafond ne s'applique.
2. **Unterkunft : le service de recherche externe** (F2). Aucun prestataire n'est vérifié (`sucheBasisUrl` vide) : l'écran montre destination et dates et dit de vérifier le lien et les conditions. Sans réponse : pas de préremplissage.
3. **Unterkunft : une offre externe choisie ne crée pas de maison** (F2). Quand la décision retient une offre externe, aucune Zuordnung ne se propose (ni Wochenplan, ni coûts). Faut-il créer l'Unterkunft d'abord par sa porte ? Sans réponse : rien ne bouge.
4. **Unterkunft : la veille et le lendemain** (F2). `anreiseVorabend` et `abreiseFolgetag` sont calculés mais aucun champ du plan ne dit qu'une équipe arrive la veille. Où se saisit cette information ?
5. **Unterkunft : les sept paramètres** (F2, clause 224). Ils se montrent, la porte `parameterSetzen` existe, aucun formulaire ne l'appelle tant que JOSAN n'a pas confirmé les valeurs. Veux-tu un geste « von JOSAN bestätigen » ?
6. **Material : un Verbrauch solde-t-il le matériel dehors ?** (F1). Pour un consommable (Sh2 posés) oui, pour un durable (ATWS benutzt puis zurück) non : la règle se décide PAR ARTICLE et personne ne l'a écrite. Sans réponse : le tableau `verbrauch` vit à côté des mouvements, le stock ne bouge pas.
7. **LN : la quantité confirmée inférieure à la commande** (F1 contre les manuels, `mengeAmTag`). Le concept dit « les remarques des LN lisent uniquement le fait confirmé » ; les manuels disent qu'une quantité inférieure ne descend pas le document (« 8 x Sh2 » même si 6 confirmés). Facturer moins que commandé est une décision d'argent. Sans réponse : les manuels font foi.
8. **E4 : le rattrapage après clôture du mois**. `abrechnungSetzen` refuse même la Geschäftsführung avec motif après clôture (le concept, mot pour mot). Veux-tu une porte de rattrapage nommée (un Nachtrag) ? Sans réponse : rien après clôture.
9. **E4 : la pièce justificative d'un réajustement**. La porte accepte un `beleg`, l'écran n'a pas de sélecteur. Passe-t-elle par le dépôt de documents existant (lib/dokument/ablage.js) ? Sans réponse : pas de pièce jointe.
10. **E3 : le délai contractuel `fristTage`** n'a aucune source. Vient-il des Kunden-Stammdaten (un champ à ajouter) ? Sans réponse : le dossier dit « unbekannt » pour toutes les dates limites.
11. **E1 : un miroir SQL des Befunde de la Wirtschaft ?** Le magasin est la clé KV `state:statistik_befunde` (sauvegardée, remise à zéro à la sortie d'usine). Sans réponse : KV seulement.
12. **E2 : le Zusatz global d'un code** (`sd.funktionsZusaetze`) n'a pas de version datée. Faut-il l'historiser ? Sans réponse : non daté.

## Menus et écrans

13. **Unterkunft : l'atterrissage** (F2). La décision de logement est le PREMIER onglet mais l'écran d'arrivée reste l'Übersicht (une ligne à changer). Veux-tu arriver sur la décision ?
14. **Material : le doublon du menu** (F1, proposition 4A). Le groupe PLANUNG porte « Material » et « Material-QR » qui rendent le même composant. Fusionner les deux entrées ? (n°60 : les menus sont sacrés.)
15. **Le menu de bureau** (n°60, P5) : accordéon ou tous les groupes ouverts ? Statu quo aujourd'hui.

## Production

16. **Les deux migrations SQL de production** (ausgangsdokumente, zeitbefunde) : les deux commandes te sont chez toi depuis le 29.09 ; l'assistant ne peut pas les jouer (classifieur). Sans elles, les deux tables manquent en production ; l'app lit ses clés KV et n'en dépend pas pour fonctionner aujourd'hui.
17. **La sauvegarde complète des deux mondes** : en pause sur ton mot (clause 261), reprise quand tu le dis.

## Ce qui a été tranché aujourd'hui, pour mémoire

- 264 : l'Einsatzleiter a accès à tout ce qui concerne le matériel (la vue « material » est dans son menu ; les notifications de F1 lui parviennent).
- 265 : tout ce qui est vert part en staging et en production ; la retenue de la clause 228 (captures premium avant déploiement) est levée.
- 263 : le LN digital (mission L2 lancée).
