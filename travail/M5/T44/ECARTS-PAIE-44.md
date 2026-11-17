# ECARTS-PAIE-44 — écarts ATTENDUS AUS → AN, clés de paie du train 44

M5 · 2026-11-16 15:14Z. Décisions T44.2 (M6, 15:03Z, tracées dans DECISIONS). Lu par git et bancs sur le gel 4672bbf22b. Aucun nom, aucun montant réel.

| clé | valeur AN | lecteur / effet (fichier:ligne) | écart attendu | montant ? | condition dans un mois témoin | banc |
|---|---|---|---|---|---|---|
| `zeit:zf_mineurs` (P17) | `an` | lohnSchalter1114.js:29 ; **ZF-m2** nachweis.js l.1170-1174 ; aussi ZF-m1 abwesenheit/logic.js:696, ZF-m3 src/modules/zeitbefund/components/Zeiterfassung.jsx:375, ZF-m5 abwesenheit/wirkung.js:152 | un Krank qui couvre un samedi ou un dimanche PLANIFIÉ compte ce jour comme Krank payé : la **ligne Krank monte d'un jour dans le Nachweis ET dans le Lohn-Monat** (même kategorienAusDaten : lohnMonatQuelle.js l.76, lohnMonatRezept.js l.80), donc aussi dans DATEV ; le total aussi. Un Ausfall encore OUVERT compte comme planifié. Week-end non planifié : inchangé. Jour de semaine : inchangé. | oui (monte) | un Krank sur un samedi/dimanche où la personne avait une Schicht planifiée | src/modules/lohn/__tests__/zf-m2-krank-wochenende-geplant.test.js (6 tests, rouge d'abord : 2 rouges si la ligne 1174 est neutralisée) — branche m5/t44-p17-festsatz-1116, tête **69f7c845bd** (banc depuis 483ed810a7, fiche à jour en 69f7c845bd) |
| `lohn_nachweis_festsatz_zeile` | `an` | nachweisFestsatz.js l.24-31, appel nachweis.js:523, ligne imprimée nachweisVorlage.js:179 | la part payée à un taux EXPLICITE quitte la ligne Grundlohn et va sur la ligne de sa fonction ; le total est inchangé | non (le total ne change pas) | une fonction payée à un taux explicite dans le mois | festsatz-zwei-saetze-eine-funktion.test.js 10/10 + festsatz-zwei-saetze-papier.test.js 6/6 (rouge d'abord : 4/6 rouges sans correctif) — tête **eb5ae0c339**. RESTE ÉTEINTE jusqu'à une vague du 44 avec mois témoin + capture au propriétaire |

## festsatz : le banc des deux taux était ROUGE AVANT le correctif (limite connue confirmée) — vert à eb5ae0c339
- Le monde du banc : une même fonction, d'abord au taux implicite, puis à un taux explicite par une Kondition datée « fest », dans le même mois.
- **Ce qui est vert, 8 tests sur 10 :**
  - le total est identique en AUS et en AN ;
  - les heures fest sont justes ;
  - le Grundlohn est juste ;
  - la somme des lignes est égale au total ;
  - aucune heure n'est perdue ni doublée.
- **Ce qui est ROUGE :** sous AN, la ligne de la fonction (lohnkosten.funktionen[f], celle qu'imprime nachweisVorlage.js:179) compte TOUTES les heures de la fonction, les heures au taux implicite comprises.
  - Sans Zusatz, la somme reste juste, mais la ligne imprime heures × taux faux.
  - Avec un Zusatz, la somme garde aussi le Zusatz des heures implicites.
- Le total reste juste, parce que le Grundlohn compense. Mais le document remis au salarié est FAUX ligne par ligne.
- Le banc est commité tel quel (identique à l'octet à travail/M5/T44/festsatz-zwei-saetze-ROUGE.test.js.txt) et VERT à eb5ae0c339.

Relecture paiea39-r (15:21Z) : 483ed810a7 SÛR, ECARTS-PAIE-44 JUSTE (hskx 15:17Z) ; ajouts a), b) et chemin complet FAITS. Festsatz : correctif derrière la clé, OUI de M6 (31o0 15:16Z), en cours.

## festsatz : correctif option (1) FAIT (15:41Z)
- Commit 68e945a40c (correctif, 3 fichiers de production derrière la clé, et 2 bancs). Fiche mise à jour en eb5ae0c339.
- Sous AN, quand une fonction a des heures aux deux taux, la ligne de la fonction ne porte que les heures explicites. Une ligne « <code> (implizit) » porte les heures implicites et LEUR Zusatz, au PDF et à l'écran. Somme des lignes imprimées = total.
- Écart attendu, nouveau sous AN : cette ligne « (implizit) » en plus. L'en-tête « Zus. Lohnk. Stunden » compte maintenant les heures implicites qui portent un Zusatz. Total, Lohn-Monat et DATEV : inchangés.
- AUS : identique octet pour octet, sur le calcul, le texte du PDF et le HTML de l'écran (18 cas, même sha256).
- src/modules/lohn : 3477 verts, 0 rouge, 0 test disparu.

Relecture paiea39-r (15:56Z) : correctif festsatz SÛR (86se 15:50Z) ; 6 rouges sur 16 sans correctif, 25 verts avec. Le contrôle AUS octet pour octet (18 cas) n'est pas dans les bancs commités : AUS est garanti par le code (sortie l.57 si !an).

## T44 férié du lieu de travail — option A (M5, 16.11.2026 18:17Z) · branche m5/t44-feiertag-arbeitsort @b2f29002e3 · interrupteur lohn:feiertag_arbeitsort (AUS)
- Sous AN, au premier Land ≠ HE saisi sur un chantier : le FZ (8102) **monte** les jours fériés légaux de ce Land absents de la liste de la maison ; il **baisse** les jours de la liste de la maison qui ne sont ni légaux dans ce Land ni ajoutés par la maison (ex. Fronleichnam à HH).
- Touchés : Nachweis (Zuschlag), Lohn-Monat / Brutto, DATEV 8102, Urlaubsentgelt (moyenne des Zuschläge), Statistik ; le LN seulement sous lnw:zuschlaege_wie_paie AN.
- RÈGLE DE PAIE DÉCIDÉE PAR M5 (à voir par M6 au CTRL) : un jour AJOUTÉ par la maison à sa liste vaut sur tous les chantiers ; un jour RETIRÉ par la maison ne retire rien à la loi d'un autre Land.
- Mois passés : inchangés (le Land est daté, à partir du 1er du mois en cours ; pas de saisie rétroactive).
- Sans Land saisi (prod d'aujourd'hui) : 0 écart.

## P1 P54 (b) plancher des congés — ABANDONNÉ (M6 eszw, réponse du propriétaire : « 12 jours, réglable ») — clé lohn:urlaub_mindest_teilzeit jamais allumée
### (texte d'origine, M5, 16.11.2026 20:54Z) · m3/t44-p1-p54b-1116 @5d9a910bde · interrupteur lohn:urlaub_mindest_teilzeit (AUS)
- Règle (DÉCIDÉ M5, e4y7) : droit annuel = max(droit d'aujourd'hui, 20), dans l'unité de l'app (1 jour = 1 jour du lundi au vendredi, pour tous ; verwaltung/logic.js:1093). 20 = 4 semaines (BUrlG §3). null reste null. Jamais d'arrondi vers le bas.
- Sous AN, le droit MONTE pour : tout Teilzeit au défaut (12 → 20) ; toute saisie à la main sous 20, **Vollzeit compris** (conforme à la loi). Vollzeit au défaut (24) et saisies ≥ 20 : inchangés.
- Montants touchés : Resturlaub, Urlaubsabgeltung à la sortie, Urlaubsentgelt des jours pris ; gris du champ dans les Stammdaten (vertragsAnspruch).
- La bascule va au propriétaire (argent).
- Hors lot, au DIAG : les Minijobs (droit null aujourd'hui) ont aussi droit à 4 semaines selon le BUrlG ; et la question de l'unité (« Arbeitstage pro Woche ») reste posée au propriétaire (fgcy).

## P1 P54 (c) congés par défaut en paramètre — REMPLACÉ par P54 (d) (M6 6dh3)
### (texte d'origine, M5, 16.11.2026 23:18Z) · clé lohn:urlaub_standard_parameter (AUS) · règle M5 (P54c relue)
- AUS, ou paramètre vide : 24 (Vollzeit) / 12 (Teilzeit), à l'octet. Aucun écart.
- AN : le paramètre (Lohn-Einstellungen, daté « gültig ab », lu au 1er janvier de l'année du compte) remplace 24 / 12.
  · Sous verwaltung:urlaub_saisie_fest AUS : le droit des personnes SANS saisie change → Resturlaub, Urlaubsabgeltung, Urlaubsentgelt.
  · Sous verwaltung:urlaub_saisie_fest EIN (la prod) : seulement le gris du champ « Urlaub/J. » et la valeur proposée. Le droit reste « nicht erfasst » sans saisie.
- La saisie de la personne garde la priorité. Minijob : null.
- Hors lot (DIAG) : abwesenheit/resturlaub.js:30 lit le défaut sans passer par saisie_fest (incohérent sous EIN, défaut d'avant).

## P1 P54 (d) « Urlaubsregel » réglable (M5, 16.11.2026 23:31Z) · clé lohn:urlaub_regel (AUS) · relecture légale M5 (6dh3)
- AUS : 24 / 12 et décompte lun–ven, à l'octet. Règle a avec les défauts sous AN = aujourd'hui, sauf « nicht erfasst » (voir plus bas).
- Tout changement de règle ou de paramètre change le droit à congés des personnes SANS saisie à la main → Resturlaub, Urlaubsabgeltung à la sortie, Urlaubsentgelt.
- Règles b et c, avec le décompte par jours de la personne (d2) : une semaine de congé coûte les jours travaillés de la personne, pas 5. Le Resturlaub de tout Teilzeit avec des cases change d'unité ; les soldes existants sont à convertir ou à figer au 31.12 (décision à prendre avant d2).
- Sous verwaltung:urlaub_saisie_fest EIN (la prod) : les personnes « nicht erfasst » reçoivent le droit de la règle (reco M5). Changement visible à l'allumage : à montrer au propriétaire.
- Date d'effet par Lohn-Einstellungen (gültig ab), lue au 1er janvier de l'année du compte : aucune année passée réécrite.
- Minijob : droit légal aussi (BUrlG) ; option « einbeziehen », cochée par défaut recommandée.
- (d1, relecture paiea39-r ogny / cen2, DÉCIDÉ M5 00:10Z) : le droit se lit à l'ANNÉE DU COMPTE Urlaub (les lecteurs la passent) ; une version gültig ab 2027-01 ne change jamais le Resturlaub ni l'Abgeltung de 2026. L'Untergrenze ne relève que le DÉFAUT ; une saisie à la main garde la priorité, même sous 4 semaines (risque légal → Hinweis dans un lot suivant). Sous lohn:einstellungen AUS, lohn:urlaub_regel AN donne 24 / 12, et le point C agit quand même.

## P1 P54 (d2) jours de la personne + conversion des soldes (M5, 17.11.2026 01:02Z) · sous lohn:urlaub_regel (AUS) · DÉCIDÉ M5 (l2lg)
- Le décompte d'un compte Urlaub suit l'UNITÉ du compte (marqueur einheit : absent = lun–ven). Sous AN sans conversion, rien ne change pour un compte.
- La conversion (option 3, recompte exact depuis tageListe, année en cours et report seulement) change le solde visible des Teilzeit avec cases. Exemple de fiche : 3 j/sem, 12 jours, 1 semaine prise → solde de 7 (lun–ven) à 9 (jours de la personne) = de 1,4 à 3 semaines. C'est du congé dû rendu, en HAUSSE pour la personne.
- Touchés : Resturlaub, Urlaubsabgeltung, Urlaubsentgelt (jours pris comptés par jours de la personne).
- Mesure en lecture seule → montrée au propriétaire → écrite par l'app, en une fois, tracée. Jamais une année close. anspruch saisi à la main et comptes sans dates : intouchés, signalés.
- stundenkontoGutschrift.js (crédit AZK) : HORS d2, garde la liste lun–ven ; son passage aux jours de la personne (le /5 en dur) = lot suivant, écart nommé (bug 03-M1).

## P2 t45 crédit du compte d'heures selon les jours de la personne (M5, 17.11.2026 01:35Z) · sous lohn:gutschrift_personentage (AUS) · après d2 · DÉCIDÉ M5 (6lsr)
- Un jour d'absence (férié, congé, maladie) crédite à l'AZK le temps que la personne aurait travaillé ce jour-là : h/AT pour un jour qu'elle travaille, 0 sinon (EFZG § 2 et § 4 ; au congé, le temps prévu).
- Temps plein lun–ven : AUCUN écart.
- Temps partiel ou semaine décalée, semaine mixte seulement :
  - (A) absence un jour travaillé : AZK en HAUSSE pour la personne ;
  - (B) absence lun–ven un jour NON travaillé : AZK en BAISSE (le crédit h/5 offert disparaît) ;
  - (C) absence un samedi travaillé : AZK en HAUSSE (aujourd'hui, rien n'est crédité).
- Affichage calculé à la lecture, sans réécriture. Une mesure en lecture seule est montrée au propriétaire avant AN. Sans contrat (fehlt), on garde /5.
- Hors lot : le ÷5 du Büro (buero.js, bueroKalender.js), noté au DIAG.
- (complément 02:01Z) Il faut 3 clés AN pour que le crédit change : lohn:urlaub_regel, lohn:urlaub_regel_tage et lohn:gutschrift_personentage. Une semaine se calcule avec le régime de jours du LUNDI (liste et diviseur). Code @3462987975 éteint ; cueillette après d2 complet (b7eu).
- (complément P54 (d2), 03:10Z, aaui) Le recompte de la conversion = les jours DATÉS de l'année du compte seulement, recomptés en jours de la personne ; la partie saisie à la main reste. Les samedis des anciennes demandes n'ont jamais été réservés : le recompte est un MINORANT, écart favorable à la personne, non corrigé. Un compte incohérent est non convertible et signalé. Sous AN, un compte non converti garde la porte d'hier (un samedi seul est refusé, jamais inscrit à 0).
