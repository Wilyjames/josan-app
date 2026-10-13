# K16 · pourquoi les 256 lignes de `anwesenheit.fahrtStatusMelden` ne sont pas jouables

13.10.2026. Modèle (clause 548) : `claude-opus-5`. Mesuré sur `ab3ce97d6`, socle fusionné dans `lauf4-k16-tutorial` AVANT de juger. Méthode : la fonction a été EXÉCUTÉE, pas lue.

## La réponse, en une phrase

Les 256 ne sont pas jouables parce que **la porte qu'elles nomment n'existe pas** : les trois statuts de trajet sont écrits par l'ancienne plume, directement dans la clé `state:anwesen`, hors de tout repository, et la fonction qui choisit la porte le dit elle-même en les refusant.

## Les trois mesures qui l'établissent

1. LA FONCTION, EXÉCUTÉE. `anwesenAuftrag` (`src/modules/zeitbefund/einbindung.js`), appelée sur les trois statuts `unterwegs`, `vorort` et `feierabend`, ne rend AUCUN `befehl` : elle rend `fehlt` avec son motif, « Diesen Status kennt der Zeitbefund nicht — er bleibt beim alten Schreiber ». Aucune porte n'est donc choisie, pour aucun des trois.
2. LA BRANCHE PRISE, dans `src/legacy/App.jsx` (`mutiereAnwesen`). Quand `auftrag.fehlt`, l'app journalise « state:anwesen bleibt beim alten Schreiber » puis écrit par `sSeriell` et `sSet("state:anwesen", …)`, c'est à dire une écriture directe dans la clé, sans repository et donc sans porte.
3. LE REGISTRE. Dans `src/diagnose/gate-sweep.json`, la porte n'est dans AUCUNE des 672 entrées ; l'unique occurrence du nom dans le fichier est celle du bloc d'en-tête qui la signale comme hors registre. Le registre a donc raison : il n'y a rien à y inscrire.

## Ce que cela décide, et c'est le point utile

LE PROPRIÉTAIRE DU REMÈDE N'EST NI MOI NI K12.

· CE N'EST PAS LE CRIBLE DES FAÇADES (K12). Une façade non balayée suppose qu'une porte existe derrière ; ici il n'y a aucune porte derrière, l'écriture est une pose de clé. Qu'on affine le crible ne fera pas apparaître ces 256.
· CE N'EST PAS MON LEVIER DES ANCRES. J'ai posé la prise qui manquait sur les trois boutons du statut de trajet, et elle est juste : le geste est désormais ciblable à l'écran. Mais une ancre ne crée pas une porte. Les deux mesures sont DISJOINTES : « jouable à l'écran » se prouve par une ancre et un sélecteur, « porte au registre » se prouve par une écriture qui passe par un repository. Ces 256 resteront hors registre avec mes ancres posées, et il faut le savoir pour ne pas attendre de mon lot un effet qu'il ne peut pas avoir.
· C'EST LE GESTE, ou le registre qui le juge. Deux issues possibles, et le choix ne m'appartient pas : soit le geste cesse de nommer une porte et se vérifie là où l'écriture tombe vraiment (`state:anwesen`), soit les 256 sont marquées « geste sans porte », ce qui est un verdict JUSTE et non un défaut. La seconde ferme les 256 d'un seul mot.

ET CE N'EST PAS UN DÉFAUT DE L'APP. Le code porte la raison, écrite avant ce lot : forcer ces trois statuts dans la porte du Zeitbefund « inventerait un fait », parce que « unterwegs » ne dit pas qu'un homme a travaillé, il dit qu'il roule ; la porte les refuserait, et le bouton du Mitarbeiter cesserait de marcher. L'ancienne plume est ici un choix tenu, pas une dette.

## Ce que je n'ai pas mesuré

Je n'ai pas vérifié les 256 lignes une par une : j'ai établi la cause sur la porte, qui est commune aux 256 par construction (une seule porte, un seul chemin d'écriture). Si une seule de ces lignes passait par un autre chemin, cette cause ne la couvrirait pas, et il me manque une mesure ligne à ligne pour l'exclure.

## « GESTE SANS PORTE » n'est pas « PORTE SANS ÉCRAN », et c'est mesuré

Mes deux relevés de ce jour nomment deux natures qu'il serait facile de confondre, puisqu'elles produisent le même zéro. La mesure les sépare, en interrogeant le registre sur les portes elles-mêmes :

| nature | la porte est-elle au registre ? | mesuré sur | remède, et chez qui |
|---|---|---|---|
| GESTE SANS PORTE (les 256 de `anwesenheit.fahrtStatusMelden`) | NON, absente des 672 entrées | la porte testée une par une dans `gate-sweep.json` | renommer la cible, ou le verdict « geste sans porte » ; ni ancre ni crible n'y changent rien |
| PORTE SANS ÉCRAN (les 195 du relevé des noms d'écran, 39 portes) | OUI, toutes présentes | six portes de la famille testées, toutes trouvées (`verwaltungRepository.mitarbeiterEntfernt`, `koordinationRepository.entscheidungAblehnen`, `notationRepository.bewertungEinmalig`, `durchfuehrungRepository.setzen`, `materialRepository.mitarbeiterEntfernt`, `fahrgemeinschaftenRepository.stornoKaskade`) | une décision de produit : faut-il un écran pour une porte appelée en cascade, au montage ou par un hook ? |

LES CONFONDRE COÛTERAIT DANS LES DEUX SENS : on chercherait un écran pour une porte qui n'existe pas, ou une porte pour un écran qui manque. Les deux travaux n'ont ni le même propriétaire ni le même remède.
