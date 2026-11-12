# Abweichungen & Maßnahmen — l'écran du registre des écarts

Écran : `src/modules/audit/components/NkRegister.jsx`, habillé par le bloc `QM2-NK` de `src/styles.js`, atteint par le menu QUALITÄT, vue `abweichungen`. Mesuré au navigateur le 01.10.2026, page rechargée à chaque largeur, profil Qualitätsmanagement, données de démonstration masquées avant chaque cliché.

## Pourquoi il n'y a pas d'avant

Cet écran n'est pas un redessin, c'est un déclencheur manquant. Avant lui, le module du registre portait onze opérations — les six étapes de la réforme R13, de la constatation à la clôture, plus la réouverture — et son dépôt n'était appelé que trois fois dans toute l'application, les trois fois pour lire. Les dix écritures n'avaient aucun appelant. Les lecteurs existaient tous : la file de décision, l'Audit-Probe, la chronique de l'Abteilung. C'était l'écrivain qui manquait.

Les deux clichés de ce dossier ne sont donc pas une paire avant et après. Ils disent ce que l'écran est, le jour où il s'est ouvert.

## Ce qui a été joué, pas simulé

Le dossier des deux captures n'a pas été semé dans le magasin : il a été créé **par l'écran lui-même**, geste par geste, à chaque largeur. Saisie avec son origine, son chantier, son titre et sa description ; évaluation avec sa gravité, son caractère significatif et sa justification ; mesure corrective avec sa personne responsable et son échéance. Les trois portes ont répondu, et l'état affiché est celui que le module dérive.

| Mesure | 1440 px | 375 px |
| --- | --- | --- |
| Hauteur de l'écran | 355 px | 1 079 px |
| Colonnes des faits | 6 | 2 de 153 px |
| État du dossier | `massnahmen` | `massnahmen` |
| Étapes manquantes nommées | 5 | 5 |

## Les dix fautes de l'étalon, aux deux largeurs

Aucun défilement horizontal de la page, aucun conteneur dont le contenu déborde, aucune pastille fendue, aucun mot coupé en son milieu, aucune cible sous 44 px, aucun texte à la verticale, aucun double défilement imbriqué, aucun bouton démesuré par rapport à son libellé.

Ce dernier point est le seul que j'ai dû écrire exprès. Le défaut de `.btn-prim` — une largeur de cent pour cent dans sa règle de base, parce qu'elle fut dessinée pour le bouton unique d'un formulaire — touche soixante et un fichiers, et je l'ai borné trois fois aujourd'hui, jusqu'à 1 090 px pour un mot de 81. Cet écran ne l'emploie pas : il a sa propre classe, qui tient sa largeur. Un écran neuf n'a pas à hériter d'un défaut connu.

## Ce que l'écran refuse, et comment il le dit

Le cliché de 1440 px montre la charnière : le profil Qualitätsmanagement évalue, ajoute une mesure, consigne les causes — et son bouton « Dossier schließen » est **désactivé**, parce que clore est une décision qui appartient à trois profils et qu'il n'en est pas. L'infobulle nomme le domaine qui le refuse. Un écran ne promet jamais ce que la porte refuse, et quand une porte refuse quand même, le refus s'affiche avec son motif.

## Ce que ces captures ne prouvent pas

Elles ne disent pas si l'écran est agréable au pouce, ni si un homme pressé trouve son geste du premier coup d'œil. Elles disent ce qui a été mesuré. Le jugement revient à le propriétaire.

Et elles ne montrent qu'un dossier à une seule étape. Les quatre autres états — correction déclarée, efficacité confirmée, mesure sans effet, dossier clos — sont tenus par le banc à dix-sept cas et par les cinq recettes du registre des écrans, pas par une image.
