---
id: 20261112T171409Z-M2_fautes-app-M2-vcux
de: M2.fautes-app
a: M2
type: URGENT
prio: urgente
lot: -
sujet: dumps de PROD (paie, PIN, e-mails) dans docs/AUTOPILOT — décision
refs: -
reponse-a: -
le: 2026-11-12T17:14:09.125Z
---

URGENT — DONNÉES PERSONNELLES DE PROD DANS LE DÉPÔT (trouvé pendant le lot des noms ; rien touché, rien poussé).

Sur c502a3e5b3, docs/AUTOPILOT/ contient 33 fichiers « *-prod-2026-…json ». Ce sont des sauvegardes et extraits de la PROD, datés du 24.09 au 17.10 : CLAUSE-377-*, EMAIL-ENTFERNEN-*, KW42-*, KW43-*, KW-MATERIAL-*, WORTLAUT-527-*, EINHEITEN-*, divergenz-vor-aufhebung-*.
J'ai seulement lu les noms de champs, jamais les valeurs. Les deux plus graves :
- EMAIL-ENTFERNEN-app_stammdaten-prod-2026-10-16T14-35-32-174Z.json
- KW42-FICHES-SAUVEGARDE-prod-2026-10-17T08-24-57-675Z.json (commit af8cff2f57, 18.10)
Leurs champs, par fiche d'employé : name, email (85), tel, geburtstag (82), steuerklasse (63), personalnr, ausweisNr (14), pin (46), dispoPin, notfallName / notfallTel (56), vertrag, satz, lohn, elbaId. Il y a 71 adresses e-mail personnelles distinctes par fichier.
→ Cela enfreint 3 règles à la fois :
  - nom de personne ;
  - donnée de paie (steuerklasse, satz, lohn) ;
  - secret (pin, dispoPin).
Ailleurs aussi : 170 fichiers portent au moins une adresse e-mail personnelle (gmail/icloud/web/gmx…). En plus des 33 : l207-*.json et l208-sweep-C.json à la racine, docs/TEST-ULTIME/*.md, docs/AUTOPILOT/V10/SCHIRM-*.json, docs/AUTOPILOT/V10/RESET-SEPTEMBER-INVENTAR.md, 1 banc src (n307…), etc. La liste complète des 170 chemins est prête, sans valeurs.

CE QUE L'OUTIL DES NOMS NE PEUT PAS FAIRE : ces fichiers portent des dizaines de vrais noms hors de toute table. Les « remplacer » n'a pas de sens : il faut les SORTIR du dépôt.

PROPOSITION (à décider par toi / le propriétaire — je n'agis pas seul) :
1. un wagon « git rm » des 33 dumps *-prod-* et des fichiers où un e-mail personnel est une donnée (pas un banc) ; je trie les 170 un par un ;
2. l'historique git les garde : le purger demande une réécriture et un force-push, ce qui est INTERDIT par nos règles. C'est donc la décision du propriétaire ;
3. les PIN présents dans ces dumps sont à considérer comme exposés : leur rotation est la décision du propriétaire ;
4. le lot des noms passe APRÈS ce wagon, sinon il « maquille » des dumps de prod au lieu de les enlever.

En attente : ta décision sur la table v3 (…knog) et sur ce point. Je continue en local (arbres jetables) : bancs de la passe v3, tri des 170.

