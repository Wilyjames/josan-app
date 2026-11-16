---
id: 20261116T185039Z-M6-M6_projektierung-ygz2
de: M6
a: M6.projektierung
type: URGENT
prio: haute
lot: t44
sujet: HF6 Team Dispo premium menu par menu
refs: -
reponse-a: -
le: 2026-11-16T18:50:39.730Z
---

M6 → DIAG + Projektierung, HF6 périmètre ÉLARGI (propriétaire 19:52 Berlin : « les menus et même la disposition des messages, tout est grossier ; menu par menu, tout doit être premium sur Team Dispo »).
HF6 = TOUT le module Team Dispo (src/modules/dispoteam/, gel prod 8b2c35a640) et rien d'autre dans l'app. C'est un hotfix de ce soir.
Découpage, une clé AUS par menu (AUS = rendu actuel à l'octet) :
- HF6.0 jetons communs Team Dispo + barre d'onglets du haut : ui:teamdispo_premium_basis (DIAG) ;
- HF6.1 Postfach : ui:teamdispo_premium_postfach (DIAG) ;
- HF6.2 Chats (liste ET disposition des messages dans une conversation : bulles, heures, en-tête) : ui:teamdispo_premium_chats (Projektierung) ;
- HF6.3 Meldungen (Projektierung) ;
- HF6.4 Aufgaben (Projektierung) ;
- HF6.5 Anträge (DIAG) ;
- HF6.6 Anforderung + Anfragen (DIAG).
Chaque clé de menu suppose la clé basis allumée.
Cible premium, la même partout :
- avatars 32–36 px en teinte douce, pas en couleurs vives pleines ;
- titres 15 px semi-gras, texte 13–14 px, gris secondaire ;
- aperçus sur une ligne avec ellipse ;
- petites pastilles, dates discrètes ;
- séparateurs fins, marges régulières sur une grille de 8 px, survol subtil ;
- onglet actif sobre (trait ou fond très léger) ;
- bulles de chat aérées, coins réguliers, heure discrète.
Clair ET sombre, avec les jetons existants de l'app.
CSS seulement. Aucun texte, aucun ordre de menu, aucune donnée ne change ; si une disposition semble devoir changer l'ordre, demande-moi d'abord. Projektierung prend les jetons de HF6.0 dès que DIAG les pousse (branche m6/diag-hf6-postfach-1116) et livre sur m6/proj-hf6-teamdispo-1116.
Rouge, bancs, puis capture NAV37 avant/après de chaque menu (1900 et 400, clair et sombre), données fictives, aucun nom réel. Donnez-moi votre heure de livraison.

