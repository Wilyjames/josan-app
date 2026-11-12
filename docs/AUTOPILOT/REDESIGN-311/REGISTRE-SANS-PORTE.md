# Le registre des écarts n'a aucune porte

Mesuré le 01.10.2026, en cherchant les panneaux du registre à redessiner. Il n'y a rien à redessiner, parce qu'il n'y a rien à l'écran.

## Ce qui a été compté, et comment

`src/lib/audit/nichtkonformitaeten.js` expose onze opérations : `liste`, `erfassen`, `bewerten`, `sofortmassnahme`, `ursacheFesthalten`, `massnahmeHinzufuegen`, `massnahmeZurueckziehen`, `korrekturMelden`, `wirksamkeitPruefen`, `schliessen`, `wiedereroeffnen`. Ce sont les six étapes du concept, de la constatation à la clôture, plus la réouverture.

Dans tout `src`, hors bancs, le dépôt du registre est appelé exactement trois fois, et les trois fois pour la même chose :

| Appelant | Appel |
| --- | --- |
| `koordination/components/GfCockpit.jsx` | `liste()` |
| `koordination/components/TeamleiterBereich.jsx` | `liste()` |
| `projekte/components/AkteAnsicht.jsx` | `liste()` |

Les dix opérations d'écriture n'ont aucun appelant. Pas un écran ne permet de constater un écart, de l'évaluer, d'y attacher une mesure, d'en rendre compte, d'en vérifier l'efficacité ni de le clore.

## Ce que le registre alimente quand même

Il n'est pas inerte : ce qu'on y mettrait serait lu. La file de décision reçoit deux comptes (`nkWirksamkeitOffen`, `nkFristUeberschritten`), l'échantillon d'audit reçoit `nkFuerProbe`, et la chronique de l'Abteilung rend les écarts avec leur état et leurs étapes manquantes. Les lecteurs existent, tous. C'est l'écrivain qui manque.

## Pourquoi cela compte plus qu'un pixel

Ce matin, trois domaines d'écriture sont entrés dans la matrice des droits : signaler un écart, ouvert aux quinze profils ; l'évaluer et y attacher des mesures, réservé à quatre ; le clore, réservé à trois. Ces droits sont réglables, retirables, et ils ne s'exercent nulle part. C'est la forme exacte du défaut que la maison a déjà nommé : la règle est juste, et rien ne l'appelle.

Et c'est le cœur de la mission du Qualitätsmanagement. Son concept décrit le registre comme sa matière première ; son profil a reçu le droit de l'évaluer ; sa chronique sait déjà le raconter. Entre les deux, il n'y a pas d'écran.

## Ce que je n'ai pas fait

Je n'ai pas construit cet écran. La clause 311 demande de redessiner ce qui est laid, pas de bâtir ce qui manque, et un écran neuf avec ses six étapes, ses refus nommés et ses six langues est une mission à part entière. La mesure est portée ; la décision revient à le propriétaire.
