# LAUF 4 · PHASE B · LES EXCLUSIONS, À SIGNER PAR LE PROPRIÉTAIRE

> **Ce document est écrit par la mesure, jamais à la main.**  
> `node scripts/v10/lauf4/liens.mjs --porte-b --exclusions` le refait à l'identique.  
> Lot K1 (les liens), branche `l4c-k1`. Relevé du 2026-10-15 (Europe/Berlin).

## Ce qu'on te demande de signer, et pourquoi

La porte de sortie de la phase B exige « zéro fonction sans ses liens d'amont et d'aval »
(concept, §8). Sur les 765 fonctions de la Seitenabdeckung, **371 ont un côté vide** : 318 sans amont, 273 sans aval.

Un côté vide n'est pas un défaut en soi, et c'est tout l'objet de ce document. Une
fonction qui ne pousse aucune porte d'écriture ne PEUT pas avoir d'aval ; une fonction qui
ne lit aucun fait ne PEUT pas avoir d'amont. Ce qui distingue l'exclusion fondée du trou,
c'est la preuve, et chaque ligne ci-dessous porte la sienne, vérifiable dans le code.

**Aucune fonction n'est hors classe** (0), et **aucune n'est un trou du relevé** (0) : la porte B est donc à **0 ouvert**, et il ne reste que ta signature.

| Classe | Lignes | Ce qu'elle dit |
|---|---|---|
| `exclusion-lecture-seule` | 273 | AVAL VIDE PARCE QUE LA FONCTION N'ÉCRIT RIEN |
| `exclusion-presentation` | 314 | AMONT VIDE PARCE QUE LA FONCTION NE LIT AUCUN FAIT |
| `exclusion-intra-module` | 4 | AMONT VIDE PARCE QUE TOUT CE QU'ELLE LIT VIENT DE SON PROPRE MODULE |

Total des lignes : 591 pour 371 fonctions — une fonction dont les DEUX côtés sont vides (220) porte deux lignes, une par côté.

## Ce que ta signature ne couvre pas

Elle ne dit pas que ces fonctions ne seront pas jouées : chacune garde sa recette et son
geste au Drehbuch. Elle dit seulement que **la transversalité ne se mesure pas sur le côté
vide nommé**, parce que le code ne porte rien de ce côté-là. Le jour où le code en porte,
le relevé le voit et la ligne tombe d'elle-même : aucune de ces exclusions n'est figée.

---

## Classe 1 · AVAL VIDE PARCE QUE LA FONCTION N'ÉCRIT RIEN — 273 lignes

Ses unités ne poussent AUCUNE des portes d'écriture du registre. Une fonction qui ne pose rien ne peut pas être relue ailleurs : exiger un aval d'elle serait exiger qu'une lecture écrive. La preuve est l'ensemble VIDE des portes poussées, et il se vérifie porte par porte sur les 513 du registre.

| Fonction (Seitenabdeckung) | Côté | La preuve, mesurée |
|---|---|---|
| `BE\|einsatzleiter\|einsatzleiter-cockpit-accueil` | aval | 0 porte d'écriture poussée par ses 5 site(s) |
| `BE\|einsatzleiter\|einsatzleiter-fg-fahrer-fehlt` | aval | 0 porte d'écriture poussée par ses 1 site(s) |
| `BE\|einsatzleiter\|einsatzleiter-plan-semaine-copier` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `BE\|einsatzleiter\|einsatzleiter-plan-semaine-naviguer` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `BE\|einsatzleiter\|einsatzleiter-plan-stellungnahme-banner` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `BE\|einsatzleiter\|einsatzleiter-quartal-bilanz-lecture` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `BE\|gf\|chefin-aufgabe-pruefen` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `BE\|gf\|chefin-bestaetigung-stellvertretend` | aval | 0 porte d'écriture poussée par ses 1 site(s) |
| `BE\|gf\|chefin-durchfuehrung` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `BE\|gf\|chefin-einsatzfreigabe-zurueck` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `BE\|gf\|chefin-fuel-ablehnen` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `BE\|gf\|chefin-fuel-annehmen` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `BE\|gf\|chefin-kosten-zuordnung · H2\|gf\|chefin-kosten-zuordnung` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `BE\|gf\|chefin-ma-ansicht` | aval | 0 porte d'écriture poussée par ses 7 site(s) |
| `BE\|gf\|chefin-material-admin` | aval | 0 porte d'écriture poussée par ses 1 site(s) |
| `BE\|gf\|chefin-organisation-zuruecknehmen` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `BE\|gf\|chefin-pruefung-aufheben` | aval | 0 porte d'écriture poussée par ses 1 site(s) |
| `BE\|gf\|chefin-ueberwachung` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `BE\|gf\|chefin-ziel-pruefen` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `BE\|kraftstoff\|kraftstoff-abweichungen` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `BE\|kraftstoff\|kraftstoff-auswertung-berechnen` | aval | 0 porte d'écriture poussée par ses 5 site(s) |
| `BE\|kraftstoff\|kraftstoff-bericht` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `BE\|kraftstoff\|kraftstoff-whatsapp-bericht` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `BE\|kraftstoff\|kraftstoff-zuordnung-auto · H2\|kraftstoff\|kraftstoff-zuordnung-auto` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `BE\|master\|master-lupe-sentinelle` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `BE\|master\|master-lupe-warteschlange` | aval | 0 porte d'écriture poussée par ses 5 site(s) |
| `BE\|master\|master-passwort-reset` | aval | 0 porte d'écriture poussée par ses 1 site(s) |
| `BE\|master\|master-rollen-editer` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `BE\|master\|master-schreibrecht-case · H2\|master\|master-schreibrecht-case` | aval | 0 porte d'écriture poussée par ses 5 site(s) |
| `BE\|material\|material-aushang-publier` | aval | 0 porte d'écriture poussée par ses 1 site(s) |
| `BE\|material\|material-engpass-avant-einsatz` | aval | 0 porte d'écriture poussée par ses 1 site(s) |
| `BE\|material\|material-lage-bestandslage` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `BE\|material\|material-lage-cout-pour-rien` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `BE\|material\|material-lage-reutilisation` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-anwesenheit` | aval | 0 porte d'écriture poussée par ses 1 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-chat-dispo` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-connexion` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-erstlogin · H2\|mitarbeiter\|mitarbeiter-erstlogin` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-foto` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-hors-ligne` | aval | 0 porte d'écriture poussée par ses 5 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-kraftstoff-anfrage` | aval | 0 porte d'écriture poussée par ses 9 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-meine-daten` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-neue-version` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-notfall` | aval | 0 porte d'écriture poussée par ses 1 site(s) — sites retrouvés par les mots de son ancre : la fiche du 05.09 ne cite plus rien qui existe, donc la preuve ci-dessus vaut pour les unités retrouvées et non pour une fiche |
| `BE\|mitarbeiter\|mitarbeiter-passwort` | aval | 0 porte d'écriture poussée par ses 1 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-problem-melden` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-psa` | aval | 0 porte d'écriture poussée par ses 1 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-sakra-team` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-sans-fiche · H2\|mitarbeiter\|mitarbeiter-sans-fiche` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-sprache-notfall` | aval | 0 porte d'écriture poussée par ses 1 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-stunden` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-unterkunft` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-verfuegbarkeit` | aval | 0 porte d'écriture poussée par ses 1 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-wecker` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `BE\|statistiker\|statistiker-bilanz` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `BE\|teamleiter\|teamleiter-plan-kasten` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `BE\|teamleiter\|teamleiter-schwarzes-brett` | aval | 0 porte d'écriture poussée par ses 1 site(s) — sites retrouvés par les mots de son ancre : la fiche du 05.09 ne cite plus rien qui existe, donc la preuve ci-dessus vaut pour les unités retrouvées et non pour une fiche |
| `BE\|unterkunft\|unterkunft-msgs` | aval | 0 porte d'écriture poussée par ses 1 site(s) |
| `BE\|unterkunft\|unterkunft-schwarzes-brett` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `BE\|verwaltung\|verwaltung-bestaetigungen` | aval | 0 porte d'écriture poussée par ses 5 site(s) |
| `U\|akte\|akte-r1` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|akte\|akte-r10` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|akte\|akte-r11` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `U\|akte\|akte-r2` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|akte\|akte-r3` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|akte\|akte-r4` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|akte\|akte-r5` | aval | 0 porte d'écriture poussée par ses 5 site(s) |
| `U\|akte\|akte-r6` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|akte\|akte-r7` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|akte\|akte-r8` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|akte\|akte-r9` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|assistent-befehl\|befehl-r1` | aval | 0 porte d'écriture poussée par ses 5 site(s) |
| `U\|assistent-heute\|heute-r1` | aval | 0 porte d'écriture poussée par ses 7 site(s) |
| `U\|baustellen-checkliste\|baustellen-checkliste-r1` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|baustellen-checkliste\|baustellen-checkliste-r2` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|baustellen-checkliste\|baustellen-checkliste-r3` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `U\|baustellen-checkliste\|baustellen-checkliste-r4` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|baustellen-checkliste\|baustellen-checkliste-r5` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|baustellen-checkliste\|baustellen-checkliste-r6` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|baustellen-checkliste\|baustellen-checkliste-r7` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|baustellen-checkliste\|baustellen-checkliste-r8` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|bericht-leser\|bl-r2` | aval | 0 porte d'écriture poussée par ses 9 site(s) |
| `U\|bericht-leser\|bl-r3` | aval | 0 porte d'écriture poussée par ses 5 site(s) |
| `U\|bericht-leser\|bl-r4` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `U\|bilanz-listen\|bilanz-listen-r1` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `U\|bilanz\|bilanz-r1` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|bilanz\|bilanz-r2` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `U\|datencenter-dossiers\|dcd-r1` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `U\|datencenter-dossiers\|dcd-r2` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|datencenter-fiche\|dcf-r1` | aval | 0 porte d'écriture poussée par ses 8 site(s) |
| `U\|datencenter-nachweis-paket\|dcnp-r1` | aval | 0 porte d'écriture poussée par ses 10 site(s) |
| `U\|datencenter-nachweis-paket\|dcnp-r2` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|datencenter-zu-klaeren\|dcz-r1` | aval | 0 porte d'écriture poussée par ses 6 site(s) |
| `U\|datencenter-zu-klaeren\|dcz-r2` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|datencenter-zu-klaeren\|dcz-r3` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r1` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r10` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r11` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r12` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r13` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r14` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r15` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r16` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r17` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r18` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r19` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r2` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r20` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r21` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r22` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r23` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r24` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r25` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r26` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r3` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r4` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r5` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r6` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r7` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r8` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r9` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|import-vorschau\|iv-r1` | aval | 0 porte d'écriture poussée par ses 6 site(s) |
| `U\|import-vorschau\|iv-r2` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|import-vorschau\|iv-r3` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|josan-tiroir\|tiroir-r1` | aval | 0 porte d'écriture poussée par ses 6 site(s) |
| `U\|josan-tiroir\|tiroir-r2` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|kontrolle-vorbereiten\|kontrolle-vorbereiten-r1` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|kontrolle-vorbereiten\|kontrolle-vorbereiten-r2` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|kontrolle-vorbereiten\|kontrolle-vorbereiten-r3` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|kontrolle-vorbereiten\|kontrolle-vorbereiten-r4` | aval | 0 porte d'écriture poussée par ses 5 site(s) |
| `U\|kontrolle-vorbereiten\|kontrolle-vorbereiten-r5` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|kontrolle-vorbereiten\|kontrolle-vorbereiten-r6` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|kontrolle-vorbereiten\|kontrolle-vorbereiten-r7` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|kontrolle-vorbereiten\|kontrolle-vorbereiten-r8` | aval | 0 porte d'écriture poussée par ses 5 site(s) |
| `U\|kontrolle-vorbereiten\|kontrolle-vorbereiten-r9` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|kraftstoff-anfrage-motiv\|kfa-r1` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `U\|kraftstoff-anfrage-motiv\|kfa-r2` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|kraftstoff-meine-woche\|kfm-r1` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|kunden\|kunden-r1` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|kunden\|kunden-r2` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|kunden\|kunden-r3` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|kunden\|kunden-r4` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|kunden\|kunden-r5` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|kunden\|kunden-r6` | aval | 0 porte d'écriture poussée par ses 5 site(s) |
| `U\|kunden\|kunden-r7` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|lage\|lage-r1` | aval | 0 porte d'écriture poussée par ses 6 site(s) |
| `U\|lage\|lage-r2` | aval | 0 porte d'écriture poussée par ses 5 site(s) |
| `U\|lage\|lage-r3` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `U\|ln-unterwegs\|uw-r1` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|ln-unterwegs\|uw-r2` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `U\|ln-unterwegs\|uw-r4` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `U\|ln-unterwegs\|uw-r5` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|ln-unterwegs\|uw-r6` | aval | 0 porte d'écriture poussée par ses 5 site(s) |
| `U\|lnw-bearbeiten\|lnwb-r1` | aval | 0 porte d'écriture poussée par ses 7 site(s) |
| `U\|lnw-bearbeiten\|lnwb-r2` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `U\|lnw-bearbeiten\|lnwb-r3` | aval | 0 porte d'écriture poussée par ses 5 site(s) |
| `U\|ma-dokument\|mad-r1` | aval | 0 porte d'écriture poussée par ses 6 site(s) |
| `U\|ma-dokument\|mad-r2` | aval | 0 porte d'écriture poussée par ses 5 site(s) |
| `U\|ma-dokument\|mad-r3` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `U\|menue\|menue-r1` | aval | 0 porte d'écriture poussée par ses 5 site(s) |
| `U\|menue\|menue-r2` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|menue\|menue-r3` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|nachweis-panel\|nw-r1` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|nachweis-panel\|nw-r2` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `U\|nachweis-panel\|nw-r3` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `U\|nachweis-panel\|nw-r4` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|nav-favoriten\|fav-r1` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `U\|nav-favoriten\|fav-r2` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|nav-lupe\|lupe-r1` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|nav-lupe\|lupe-r2` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|nav-lupe\|lupe-r3` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|nav-tasten\|tasten-r1` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|nav-tasten\|tasten-r2` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|navigation\|faden-r1` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|navigation\|faden-r2` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|navigation\|faden-r3` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|navigation\|nav-r1` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|navigation\|nav-r2` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|navigation\|nav-r3` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|nk-register\|nk-r1` | aval | 0 porte d'écriture poussée par ses 5 site(s) |
| `U\|nk-register\|nk-r2` | aval | 0 porte d'écriture poussée par ses 13 site(s) |
| `U\|nk-register\|nk-r3` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `U\|nk-register\|nk-r4` | aval | 0 porte d'écriture poussée par ses 5 site(s) |
| `U\|nk-register\|nk-r5` | aval | 0 porte d'écriture poussée par ses 8 site(s) |
| `U\|pflichten-deckung\|pfl-r1` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `U\|pflichten-deckung\|pfl-r2` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|pflichten-deckung\|pfl-r3` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `U\|qm-uebersicht\|qm-ue-r1` | aval | 0 porte d'écriture poussée par ses 7 site(s) |
| `U\|qm-uebersicht\|qm-ue-r2` | aval | 0 porte d'écriture poussée par ses 6 site(s) |
| `U\|qm-uebersicht\|qm-ue-r3` | aval | 0 porte d'écriture poussée par ses 5 site(s) |
| `U\|qm-uebersicht\|qm-ue-r4` | aval | 0 porte d'écriture poussée par ses 5 site(s) |
| `U\|qm-uebersicht\|qm-ue-r5` | aval | 0 porte d'écriture poussée par ses 5 site(s) |
| `U\|qm-uebersicht\|qm-ue-r6` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|sakra-mappe\|sm-r2` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|sakra-mappe\|sm-r3` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|sakra-mappe\|sm-r4` | aval | 0 porte d'écriture poussée par ses 6 site(s) |
| `U\|schicht-detail\|sd-r1` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `U\|schicht-detail\|sd-r2` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|schicht-detail\|sd-r3` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|schicht-detail\|sd-r4` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|stammdaten-kombinationen\|ko-r1` | aval | 0 porte d'écriture poussée par ses 4 site(s) |
| `U\|telefon-hochformat-474\|hoch474-abweichungen` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-abwesenheiten` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-antr` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-assistent` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-auditmappe` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-berichte` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-bestaetigungen` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-bilanz` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-cockpit` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-datencenter` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-defizit` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-diagnose` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-dokumentation` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-dokumente` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-durchfuehrung` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-entscheidungen` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-fahrgemeinschaft` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-finanzen` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-fuel` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-fzadac` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-fzereignis` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-fzfahrten` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-fzfuehrerschein` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-fzkosten` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-fzliste` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-fzpostfach` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-fzprotokoll` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-fzversicherung` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-fzwartung` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-fzzuord` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-gfcockpit` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-konto` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-koord` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-kosten` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-lage` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-ln` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-loehne` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-lohn` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-lohnauto` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-lohnmonat` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-material` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-matverfolgung` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-medizinisch` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-monat` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-msgs` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-notation` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-plan` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-postfach` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-projekte` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-psakleidung` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-qmcockpit` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-quartal` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-rentab` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-schulungen` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-showroom` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-speicher` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-stamm` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-statkosten` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-statzuord` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-todos` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-todosall` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-ueberwachung` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-unbest` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-unterkunft` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-urlaubverw` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-verlauf` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-wa` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-wochenplan-reihe` | aval | 0 porte d'écriture poussée par ses 10 site(s) |
| `U\|telefon-hochformat-474\|hoch474-wochenplan-woche` | aval | 0 porte d'écriture poussée par ses 2 site(s) |
| `U\|telefon-hochformat-474\|hoch474-ziele` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|wochenplan-material\|ma-r1` | aval | 0 porte d'écriture poussée par ses 3 site(s) |
| `U\|wochenplan-zelle-zusatz\|wp-r1` | aval | 0 porte d'écriture poussée par ses 4 site(s) |

---

## Classe 2 · AMONT VIDE PARCE QUE LA FONCTION NE LIT AUCUN FAIT — 314 lignes

Ses unités ne lisent aucun fait du magasin : la fonction reçoit ses données en argument (une présentation, une vue qui consomme une prop). Son amont existe, mais chez son APPELANT, et c'est là qu'un geste le joue — l'inscrire ici serait inventer un lien que le code ne porte pas. Quand ses unités touchent un fait pour le RÉÉCRIRE, la ligne le dit : lire pour réécrire n'est pas lire, et c'est la garde même du relevé.

| Fonction (Seitenabdeckung) | Côté | La preuve, mesurée |
|---|---|---|
| `BE\|einsatzleiter\|einsatzleiter-fg-vorschlag-valider` | amont | 0 fait lu par ses 3 site(s) |
| `BE\|einsatzleiter\|einsatzleiter-plan-equipe-affecter` | amont | 0 fait lu par ses 10 site(s) ; lu pour réécrire : kv:state:durchfuehrung @ src/legacy/App.jsx:9399 |
| `BE\|einsatzleiter\|einsatzleiter-plan-jour-desactiver` | amont | 0 fait lu par ses 2 site(s) ; lu pour réécrire : kv:state:durchfuehrung @ src/legacy/App.jsx:9399 |
| `BE\|einsatzleiter\|einsatzleiter-plan-kasten-dupliquer` | amont | 0 fait lu par ses 4 site(s) |
| `BE\|einsatzleiter\|einsatzleiter-plan-schicht-supprimer` | amont | 0 fait lu par ses 4 site(s) |
| `BE\|einsatzleiter\|einsatzleiter-plan-semaine-copier` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|einsatzleiter\|einsatzleiter-plan-semaine-naviguer` | amont | 0 fait lu par ses 3 site(s) |
| `BE\|einsatzleiter\|einsatzleiter-quartal-bilanz-lecture` | amont | 0 fait lu par ses 4 site(s) |
| `BE\|einsatzleiter\|einsatzleiter-uk-bett-zuweisen` | amont | 0 fait lu par ses 4 site(s) |
| `BE\|fahrgemeinschaft\|fg-aussteigen` | amont | 0 fait lu par ses 1 site(s) |
| `BE\|fahrgemeinschaft\|fg-einsteigen` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|fahrgemeinschaft\|fg-fahrt-anlegen` | amont | 0 fait lu par ses 6 site(s) |
| `BE\|fahrgemeinschaft\|fg-nicht-optimiert` | amont | 0 fait lu par ses 4 site(s) |
| `BE\|fahrgemeinschaft\|fg-problem-klaeren` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|fahrgemeinschaft\|fg-problem-wieder-oeffnen` | amont | 0 fait lu par ses 3 site(s) |
| `BE\|fahrgemeinschaft\|fg-regeln` | amont | 0 fait lu par ses 4 site(s) |
| `BE\|fuhrpark\|fuhrpark-anfrage-ma` | amont | 0 fait lu par ses 1 site(s) |
| `BE\|fuhrpark\|fuhrpark-panne-melden-ma` | amont | 0 fait lu par ses 1 site(s) |
| `BE\|fuhrpark\|fuhrpark-qr-selfservice-ma` | amont | 0 fait lu par ses 3 site(s) |
| `BE\|gf\|chefin-aufgabe-pruefen` | amont | 0 fait lu par ses 3 site(s) |
| `BE\|gf\|chefin-bestaetigung-stellvertretend` | amont | 0 fait lu par ses 1 site(s) |
| `BE\|gf\|chefin-einsatzfreigabe-zurueck` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|gf\|chefin-material-admin` | amont | 0 fait lu par ses 1 site(s) |
| `BE\|gf\|chefin-organisation-zuruecknehmen` | amont | 0 fait lu par ses 3 site(s) |
| `BE\|gf\|chefin-pruefung-aufheben` | amont | 0 fait lu par ses 1 site(s) |
| `BE\|gf\|chefin-schreibrechte` | amont | 0 fait lu par ses 7 site(s) |
| `BE\|gf\|chefin-schuldfrage` | amont | 0 fait lu par ses 5 site(s) |
| `BE\|gf\|chefin-ueberwachung` | amont | 0 fait lu par ses 3 site(s) |
| `BE\|gf\|chefin-vorschuss` | amont | 0 fait lu par ses 6 site(s) |
| `BE\|gf\|chefin-ziel-pruefen` | amont | 0 fait lu par ses 4 site(s) |
| `BE\|kraftstoff\|kraftstoff-whatsapp-bericht` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|lnb\|lnb-als-erhalten` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|lnb\|lnb-box-manuell` | amont | 0 fait lu par ses 1 site(s) |
| `BE\|lnb\|lnb-box-neu-zuordnen` | amont | 0 fait lu par ses 1 site(s) |
| `BE\|lnb\|lnb-box-zuordnung-aufheben` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|lnb\|lnb-klaerung-reponse-cloture` | amont | 0 fait lu par ses 1 site(s) |
| `BE\|lnb\|lnb-ln-hochladen` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|lnb\|lnb-neu-zuordnen` | amont | 0 fait lu par ses 4 site(s) |
| `BE\|lohn\|lohn-abschluss-erzwungen` | amont | 0 fait lu par ses 1 site(s) |
| `BE\|lohn\|lohn-abschluss-oeffnen` | amont | 0 fait lu par ses 3 site(s) |
| `BE\|lohn\|lohn-abschluss-schliessen · H2\|lohn\|lohn-abschluss-schliessen` | amont | 0 fait lu par ses 6 site(s) |
| `BE\|lohn\|lohn-buero-bearbeiten` | amont | 0 fait lu par ses 1 site(s) |
| `BE\|lohn\|lohn-buero-corbeille` | amont | 0 fait lu par ses 3 site(s) |
| `BE\|lohn\|lohn-buero-konditionen` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|lohn\|lohn-buero-pruefung-aufheben` | amont | 0 fait lu par ses 1 site(s) |
| `BE\|lohn\|lohn-klaerung-anlegen` | amont | 0 fait lu par ses 5 site(s) |
| `BE\|lohn\|lohn-klaerung-freigabe-zurueck` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|lohn\|lohn-klaerung-freigeben` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|lohn\|lohn-klaerung-geklaert` | amont | 0 fait lu par ses 1 site(s) |
| `BE\|lohn\|lohn-klaerung-verwerfen` | amont | 0 fait lu par ses 3 site(s) |
| `BE\|master\|master-aktivieren-deaktivieren` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|master\|master-compte-supprimer` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|master\|master-einladen` | amont | 0 fait lu par ses 5 site(s) ; lu pour réécrire : kv:state:eventlog @ src/lib/verlauf.js:313 |
| `BE\|master\|master-mitarbeiter-crud · H2\|master\|master-mitarbeiter-crud` | amont | 0 fait lu par ses 5 site(s) |
| `BE\|master\|master-mois-reouvrir · H2\|master\|master-mois-reouvrir` | amont | 0 fait lu par ses 6 site(s) ; lu pour réécrire : kv:state:monatsabschluss @ src/modules/abschluss/repository.js:305 |
| `BE\|master\|master-passwort-reset` | amont | 0 fait lu par ses 1 site(s) |
| `BE\|master\|master-rollen-editer` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|master\|master-schreibrecht-case · H2\|master\|master-schreibrecht-case` | amont | 0 fait lu par ses 5 site(s) |
| `BE\|master\|master-sperrregel · H2\|master\|master-sperrregel` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|material\|material-artikel-anlegen` | amont | 0 fait lu par ses 10 site(s) ; lu pour réécrire : kv:state:eventlog @ src/lib/verlauf.js:313 |
| `BE\|material\|material-artikel-modifier` | amont | 0 fait lu par ses 6 site(s) |
| `BE\|material\|material-artikel-supprimer` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|material\|material-ausgeben-depot` | amont | 0 fait lu par ses 5 site(s) |
| `BE\|material\|material-aushang-publier` | amont | 0 fait lu par ses 1 site(s) |
| `BE\|material\|material-engpass-avant-einsatz` | amont | 0 fait lu par ses 1 site(s) |
| `BE\|material\|material-etiketten-qr-einzel` | amont | 0 fait lu par ses 7 site(s) ; lu pour réécrire : kv:state:eventlog @ src/lib/verlauf.js:313 |
| `BE\|material\|material-fehlschlag-aufheben` | amont | 0 fait lu par ses 1 site(s) |
| `BE\|material\|material-journal-supprimer-ligne` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|material\|material-lage-bestandslage` | amont | 0 fait lu par ses 4 site(s) |
| `BE\|material\|material-lage-cout-pour-rien` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|material\|material-lage-reutilisation` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|material\|material-menge-korrigieren` | amont | 0 fait lu par ses 3 site(s) |
| `BE\|material\|material-nachbestell-radar` | amont | 0 fait lu par ses 4 site(s) |
| `BE\|material\|material-qr-scannen` | amont | 0 fait lu par ses 5 site(s) |
| `BE\|material\|material-schaden-melden` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|material\|material-vorschlaege-radar` | amont | 0 fait lu par ses 10 site(s) ; lu pour réécrire : kv:state:eventlog @ src/lib/verlauf.js:313 |
| `BE\|material\|material-zuruecknehmen-direkt` | amont | 0 fait lu par ses 5 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-anwesenheit` | amont | 0 fait lu par ses 1 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-connexion` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-erstlogin · H2\|mitarbeiter\|mitarbeiter-erstlogin` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-fahrgemeinschaft` | amont | 0 fait lu par ses 5 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-fahrzeug` | amont | 0 fait lu par ses 3 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-notfall` | amont | 0 fait lu par ses 1 site(s) — sites retrouvés par les mots de son ancre : la fiche du 05.09 ne cite plus rien qui existe, donc la preuve ci-dessus vaut pour les unités retrouvées et non pour une fiche |
| `BE\|mitarbeiter\|mitarbeiter-psa` | amont | 0 fait lu par ses 1 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-push` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-sakra-team` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|mitarbeiter\|mitarbeiter-wecker` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|projektmanager\|pm-katalog-preis` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|projektmanager\|pm-projekt-bearbeiten` | amont | 0 fait lu par ses 7 site(s) |
| `BE\|statistiker\|statistiker-bilanz` | amont | 0 fait lu par ses 3 site(s) |
| `BE\|statistiker\|statistiker-mitteilungen` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|teamleiter\|teamleiter-berichte-archiv` | amont | 0 fait lu par ses 4 site(s) |
| `BE\|teamleiter\|teamleiter-plan-kasten` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|teamleiter\|teamleiter-schreibrechte` | amont | 0 fait lu par ses 10 site(s) |
| `BE\|teamleiter\|teamleiter-verlauf-richtigstellen` | amont | 0 fait lu par ses 4 site(s) |
| `BE\|unterkunft\|unterkunft-auszieht-heute` | amont | 0 fait lu par ses 3 site(s) |
| `BE\|unterkunft\|unterkunft-auszug-zuruecknehmen` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|unterkunft\|unterkunft-belegung-datum` | amont | 0 fait lu par ses 4 site(s) |
| `BE\|unterkunft\|unterkunft-faelligkeit-loeschen` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|unterkunft\|unterkunft-loeschen` | amont | 0 fait lu par ses 4 site(s) |
| `BE\|unterkunft\|unterkunft-msgs` | amont | 0 fait lu par ses 1 site(s) |
| `BE\|unterkunft\|unterkunft-regeln` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|unterkunft\|unterkunft-schwarzes-brett` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|unterkunft\|unterkunft-vertrag-anlegen` | amont | 0 fait lu par ses 3 site(s) |
| `BE\|unterkunft\|unterkunft-vertrag-beenden` | amont | 0 fait lu par ses 4 site(s) |
| `BE\|unterkunft\|unterkunft-vertrag-wieder-oeffnen` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|unterkunft\|unterkunft-zahlung-erfassen-legacy` | amont | 0 fait lu par ses 7 site(s) |
| `BE\|unterkunft\|unterkunft-zahlung-korrigieren` | amont | 0 fait lu par ses 4 site(s) |
| `BE\|unterkunft\|unterkunft-zahlung-loeschen-legacy` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|unterkunft\|unterkunft-zuordnung-beenden` | amont | 0 fait lu par ses 3 site(s) |
| `BE\|unterkunft\|unterkunft-zuordnung-wieder-oeffnen` | amont | 0 fait lu par ses 3 site(s) |
| `BE\|verwaltung\|verwaltung-datencenter-anfordern` | amont | 0 fait lu par ses 4 site(s) |
| `BE\|verwaltung\|verwaltung-datencenter-pruefen` | amont | 0 fait lu par ses 5 site(s) |
| `BE\|verwaltung\|verwaltung-sperrregel · H2\|verwaltung\|verwaltung-sperrregel` | amont | 0 fait lu par ses 8 site(s) |
| `BE\|verwaltung\|verwaltung-stamm-nouveau-mitarbeiter` | amont | 0 fait lu par ses 2 site(s) |
| `BE\|verwaltung\|verwaltung-unterkunft-vertrag` | amont | 0 fait lu par ses 7 site(s) |
| `U\|assistent-befehl\|befehl-r1` | amont | 0 fait lu par ses 5 site(s) |
| `U\|assistent-heute\|heute-r1` | amont | 0 fait lu par ses 7 site(s) |
| `U\|baustellen-checkliste\|baustellen-checkliste-r1` | amont | 0 fait lu par ses 3 site(s) |
| `U\|baustellen-checkliste\|baustellen-checkliste-r2` | amont | 0 fait lu par ses 3 site(s) |
| `U\|baustellen-checkliste\|baustellen-checkliste-r3` | amont | 0 fait lu par ses 4 site(s) |
| `U\|baustellen-checkliste\|baustellen-checkliste-r4` | amont | 0 fait lu par ses 2 site(s) |
| `U\|baustellen-checkliste\|baustellen-checkliste-r5` | amont | 0 fait lu par ses 2 site(s) |
| `U\|baustellen-checkliste\|baustellen-checkliste-r6` | amont | 0 fait lu par ses 3 site(s) |
| `U\|baustellen-checkliste\|baustellen-checkliste-r7` | amont | 0 fait lu par ses 3 site(s) |
| `U\|baustellen-checkliste\|baustellen-checkliste-r8` | amont | 0 fait lu par ses 2 site(s) |
| `U\|bericht-leser\|bl-r2` | amont | 0 fait lu par ses 9 site(s) |
| `U\|bericht-leser\|bl-r3` | amont | 0 fait lu par ses 5 site(s) |
| `U\|bericht-leser\|bl-r4` | amont | 0 fait lu par ses 4 site(s) |
| `U\|bilanz-listen\|bilanz-listen-r1` | amont | 0 fait lu par ses 4 site(s) |
| `U\|bilanz\|bilanz-r1` | amont | 0 fait lu par ses 3 site(s) |
| `U\|bilanz\|bilanz-r2` | amont | 0 fait lu par ses 4 site(s) |
| `U\|datencenter-dossiers\|dcd-r1` | amont | 0 fait lu par ses 4 site(s) |
| `U\|datencenter-dossiers\|dcd-r2` | amont | 0 fait lu par ses 3 site(s) |
| `U\|datencenter-fiche\|dcf-r1` | amont | 0 fait lu par ses 8 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r1` | amont | 0 fait lu par ses 3 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r10` | amont | 0 fait lu par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r11` | amont | 0 fait lu par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r12` | amont | 0 fait lu par ses 4 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r13` | amont | 0 fait lu par ses 4 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r14` | amont | 0 fait lu par ses 3 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r15` | amont | 0 fait lu par ses 3 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r16` | amont | 0 fait lu par ses 3 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r17` | amont | 0 fait lu par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r18` | amont | 0 fait lu par ses 4 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r19` | amont | 0 fait lu par ses 4 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r2` | amont | 0 fait lu par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r20` | amont | 0 fait lu par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r21` | amont | 0 fait lu par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r22` | amont | 0 fait lu par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r23` | amont | 0 fait lu par ses 3 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r24` | amont | 0 fait lu par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r25` | amont | 0 fait lu par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r26` | amont | 0 fait lu par ses 3 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r3` | amont | 0 fait lu par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r4` | amont | 0 fait lu par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r5` | amont | 0 fait lu par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r6` | amont | 0 fait lu par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r7` | amont | 0 fait lu par ses 2 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r8` | amont | 0 fait lu par ses 3 site(s) |
| `U\|dokument-ansicht\|dokument-ansicht-r9` | amont | 0 fait lu par ses 2 site(s) |
| `U\|import-vorschau\|iv-r1` | amont | 0 fait lu par ses 6 site(s) |
| `U\|import-vorschau\|iv-r2` | amont | 0 fait lu par ses 3 site(s) |
| `U\|import-vorschau\|iv-r3` | amont | 0 fait lu par ses 2 site(s) |
| `U\|josan-tiroir\|tiroir-r1` | amont | 0 fait lu par ses 6 site(s) |
| `U\|josan-tiroir\|tiroir-r2` | amont | 0 fait lu par ses 2 site(s) |
| `U\|kontrolle-vorbereiten\|kontrolle-vorbereiten-r1` | amont | 0 fait lu par ses 3 site(s) |
| `U\|kontrolle-vorbereiten\|kontrolle-vorbereiten-r2` | amont | 0 fait lu par ses 3 site(s) |
| `U\|kontrolle-vorbereiten\|kontrolle-vorbereiten-r3` | amont | 0 fait lu par ses 2 site(s) |
| `U\|kontrolle-vorbereiten\|kontrolle-vorbereiten-r4` | amont | 0 fait lu par ses 5 site(s) |
| `U\|kontrolle-vorbereiten\|kontrolle-vorbereiten-r5` | amont | 0 fait lu par ses 2 site(s) |
| `U\|kontrolle-vorbereiten\|kontrolle-vorbereiten-r6` | amont | 0 fait lu par ses 2 site(s) |
| `U\|kontrolle-vorbereiten\|kontrolle-vorbereiten-r7` | amont | 0 fait lu par ses 2 site(s) |
| `U\|kontrolle-vorbereiten\|kontrolle-vorbereiten-r8` | amont | 0 fait lu par ses 5 site(s) |
| `U\|kontrolle-vorbereiten\|kontrolle-vorbereiten-r9` | amont | 0 fait lu par ses 2 site(s) |
| `U\|kunden\|kunden-r1` | amont | 0 fait lu par ses 3 site(s) |
| `U\|kunden\|kunden-r2` | amont | 0 fait lu par ses 3 site(s) |
| `U\|kunden\|kunden-r3` | amont | 0 fait lu par ses 2 site(s) |
| `U\|kunden\|kunden-r4` | amont | 0 fait lu par ses 2 site(s) |
| `U\|kunden\|kunden-r5` | amont | 0 fait lu par ses 2 site(s) |
| `U\|kunden\|kunden-r6` | amont | 0 fait lu par ses 5 site(s) |
| `U\|kunden\|kunden-r7` | amont | 0 fait lu par ses 3 site(s) |
| `U\|lage\|lage-r1` | amont | 0 fait lu par ses 6 site(s) |
| `U\|lage\|lage-r2` | amont | 0 fait lu par ses 5 site(s) |
| `U\|lage\|lage-r3` | amont | 0 fait lu par ses 4 site(s) |
| `U\|ln-unterwegs\|uw-r1` | amont | 0 fait lu par ses 3 site(s) |
| `U\|ln-unterwegs\|uw-r2` | amont | 0 fait lu par ses 4 site(s) |
| `U\|ln-unterwegs\|uw-r3` | amont | 0 fait lu par ses 4 site(s) |
| `U\|ln-unterwegs\|uw-r4` | amont | 0 fait lu par ses 4 site(s) |
| `U\|ln-unterwegs\|uw-r5` | amont | 0 fait lu par ses 3 site(s) |
| `U\|ln-unterwegs\|uw-r6` | amont | 0 fait lu par ses 5 site(s) |
| `U\|lnw-bearbeiten\|lnwb-r1` | amont | 0 fait lu par ses 7 site(s) |
| `U\|lnw-bearbeiten\|lnwb-r2` | amont | 0 fait lu par ses 4 site(s) |
| `U\|lnw-bearbeiten\|lnwb-r3` | amont | 0 fait lu par ses 5 site(s) |
| `U\|ma-dokument\|mad-r1` | amont | 0 fait lu par ses 6 site(s) |
| `U\|ma-dokument\|mad-r2` | amont | 0 fait lu par ses 5 site(s) |
| `U\|ma-dokument\|mad-r3` | amont | 0 fait lu par ses 4 site(s) |
| `U\|ma-dokument\|mad-r4` | amont | 0 fait lu par ses 7 site(s) |
| `U\|menue\|menue-r1` | amont | 0 fait lu par ses 5 site(s) |
| `U\|menue\|menue-r2` | amont | 0 fait lu par ses 2 site(s) |
| `U\|menue\|menue-r3` | amont | 0 fait lu par ses 3 site(s) |
| `U\|nachweis-panel\|nw-r1` | amont | 0 fait lu par ses 3 site(s) |
| `U\|nachweis-panel\|nw-r2` | amont | 0 fait lu par ses 4 site(s) |
| `U\|nachweis-panel\|nw-r3` | amont | 0 fait lu par ses 4 site(s) |
| `U\|nachweis-panel\|nw-r4` | amont | 0 fait lu par ses 3 site(s) |
| `U\|nav-favoriten\|fav-r1` | amont | 0 fait lu par ses 4 site(s) |
| `U\|nav-favoriten\|fav-r2` | amont | 0 fait lu par ses 3 site(s) |
| `U\|nav-lupe\|lupe-r1` | amont | 0 fait lu par ses 2 site(s) |
| `U\|nav-lupe\|lupe-r2` | amont | 0 fait lu par ses 2 site(s) |
| `U\|nav-tasten\|tasten-r1` | amont | 0 fait lu par ses 3 site(s) |
| `U\|nav-tasten\|tasten-r2` | amont | 0 fait lu par ses 2 site(s) |
| `U\|navigation\|faden-r1` | amont | 0 fait lu par ses 2 site(s) |
| `U\|navigation\|faden-r2` | amont | 0 fait lu par ses 2 site(s) |
| `U\|navigation\|faden-r3` | amont | 0 fait lu par ses 2 site(s) |
| `U\|navigation\|nav-r1` | amont | 0 fait lu par ses 2 site(s) |
| `U\|navigation\|nav-r2` | amont | 0 fait lu par ses 2 site(s) |
| `U\|navigation\|nav-r3` | amont | 0 fait lu par ses 2 site(s) |
| `U\|pflichten-deckung\|pfl-r1` | amont | 0 fait lu par ses 4 site(s) |
| `U\|pflichten-deckung\|pfl-r2` | amont | 0 fait lu par ses 2 site(s) |
| `U\|pflichten-deckung\|pfl-r3` | amont | 0 fait lu par ses 4 site(s) |
| `U\|qm-uebersicht\|qm-ue-r1` | amont | 0 fait lu par ses 7 site(s) |
| `U\|qm-uebersicht\|qm-ue-r2` | amont | 0 fait lu par ses 6 site(s) |
| `U\|qm-uebersicht\|qm-ue-r3` | amont | 0 fait lu par ses 5 site(s) |
| `U\|qm-uebersicht\|qm-ue-r4` | amont | 0 fait lu par ses 5 site(s) |
| `U\|qm-uebersicht\|qm-ue-r5` | amont | 0 fait lu par ses 5 site(s) |
| `U\|qm-uebersicht\|qm-ue-r6` | amont | 0 fait lu par ses 2 site(s) |
| `U\|sakra-mappe\|sm-r2` | amont | 0 fait lu par ses 3 site(s) |
| `U\|sakra-mappe\|sm-r3` | amont | 0 fait lu par ses 2 site(s) |
| `U\|sakra-mappe\|sm-r4` | amont | 0 fait lu par ses 6 site(s) |
| `U\|schicht-detail\|sd-r1` | amont | 0 fait lu par ses 4 site(s) |
| `U\|schicht-detail\|sd-r2` | amont | 0 fait lu par ses 3 site(s) |
| `U\|schicht-detail\|sd-r3` | amont | 0 fait lu par ses 3 site(s) |
| `U\|schicht-detail\|sd-r4` | amont | 0 fait lu par ses 3 site(s) |
| `U\|stammdaten-kombinationen\|ko-r1` | amont | 0 fait lu par ses 4 site(s) |
| `U\|telefon-hochformat-474\|hoch474-abweichungen` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-abwesenheiten` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-antr` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-assistent` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-auditmappe` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-berichte` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-bestaetigungen` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-bilanz` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-cockpit` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-datencenter` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-defizit` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-diagnose` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-dokumentation` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-dokumente` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-durchfuehrung` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-entscheidungen` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-fahrgemeinschaft` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-finanzen` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-fuel` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-fzadac` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-fzereignis` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-fzfahrten` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-fzfuehrerschein` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-fzkosten` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-fzliste` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-fzpostfach` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-fzprotokoll` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-fzversicherung` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-fzwartung` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-fzzuord` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-gfcockpit` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-konto` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-koord` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-kosten` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-lage` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-ln` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-loehne` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-lohn` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-lohnauto` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-lohnmonat` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-material` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-matverfolgung` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-medizinisch` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-monat` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-msgs` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-notation` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-plan` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-postfach` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-projekte` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-psakleidung` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-qmcockpit` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-quartal` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-rentab` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-schulungen` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-showroom` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-speicher` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-stamm` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-statkosten` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-statzuord` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-todos` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-todosall` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-ueberwachung` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-unbest` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-unterkunft` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-urlaubverw` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-verlauf` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-wa` | amont | 0 fait lu par ses 3 site(s) |
| `U\|telefon-hochformat-474\|hoch474-wochenplan-reihe` | amont | 0 fait lu par ses 10 site(s) ; lu pour réécrire : lokal:josan:wochenplan:dichte @ src/legacy/App.jsx:6516 |
| `U\|telefon-hochformat-474\|hoch474-wochenplan-woche` | amont | 0 fait lu par ses 2 site(s) ; lu pour réécrire : lokal:josan:wochenplan:dichte @ src/legacy/App.jsx:6516 |
| `U\|telefon-hochformat-474\|hoch474-ziele` | amont | 0 fait lu par ses 3 site(s) |
| `U\|unterkunft-haeuser\|uh-r1` | amont | 0 fait lu par ses 2 site(s) |
| `U\|unterkunft-haeuser\|uh-r2` | amont | 0 fait lu par ses 4 site(s) |
| `U\|unterkunft-haeuser\|uh-r3` | amont | 0 fait lu par ses 3 site(s) |
| `U\|unterkunft-haeuser\|uh-r4` | amont | 0 fait lu par ses 4 site(s) |
| `U\|unterkunft-haeuser\|uh-r5` | amont | 0 fait lu par ses 5 site(s) |
| `U\|unterkunft-haeuser\|uh-r6` | amont | 0 fait lu par ses 2 site(s) |
| `U\|unterkunft-haeuser\|uh-r7` | amont | 0 fait lu par ses 2 site(s) |
| `U\|unterkunft-haeuser\|uh-r8` | amont | 0 fait lu par ses 2 site(s) |
| `U\|wochenplan-material\|ma-r1` | amont | 0 fait lu par ses 3 site(s) |
| `U\|wochenplan-zelle-zusatz\|wp-r1` | amont | 0 fait lu par ses 4 site(s) |

---

## Classe 3 · AMONT VIDE PARCE QUE TOUT CE QU'ELLE LIT VIENT DE SON PROPRE MODULE — 4 lignes

Ses unités lisent des faits, mais tous écrits dans son module, ou par aucune porte. Le lien est l'unité de mesure de la transversalité (concept, §3 bis) et un lien va d'un module à un AUTRE : il n'en entre donc aucun chez elle. Ce n'est pas un trou, c'est une fonction qui ne traverse rien.

| Fonction (Seitenabdeckung) | Côté | La preuve, mesurée |
|---|---|---|
| `BE\|lohn\|lohn-buero-abschluss` | amont | 1 fait(s) lu(s), tous de son module : kv:state:bueroabschluss |
| `BE\|lohn\|lohn-buero-eintragen` | amont | 1 fait(s) lu(s), tous de son module : kv:state:bueroabschluss |
| `BE\|lohn\|lohn-buero-pruefen` | amont | 1 fait(s) lu(s), tous de son module : kv:state:bueroabschluss |
| `BE\|mitarbeiter\|mitarbeiter-foto` | amont | 1 fait(s) lu(s), tous de son module : kv:foto:* |

---

## La signature

> **SIGNÉE.** Je, le propriétaire, ai lu les 591 lignes ci-dessus et je les accepte comme exclusions de la phase B du LAUF 4.
>
> Date : 2026-10-15 · Signature : **le propriétaire**, mot pour mot : « je resigne  pour la phase B » (à la fenêtre de coordination du LAUF 4 (Claude Code), sur la liste remesurée le 15.10.2026 : 591 lignes, porte B OUVERT 0).
>
> La signature vit dans `SIGNATURE_PHASE_B` (`scripts/v10/lauf4/liens.mjs`) et non
> dans ce fichier, qui se régénère : écrite ici, elle serait effacée à la première
> course. Elle ne couvre que **591** lignes : si la mesure en
> rend un autre nombre, ce bloc le dit et la signature est à redemander.

Si une seule ligne te paraît fausse, ne signe pas la liste : nomme la fonction, et elle
retourne au relevé. Une exclusion refusée n'est pas une exclusion à réécrire, c'est un lien
à trouver ou un geste à écrire.
