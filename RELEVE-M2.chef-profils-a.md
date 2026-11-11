# RELÈVE — M2.chef-profils-a (PROTOCOLE §8) — 11.11 09:20Z

L'ancien chef (session_01CJuqpoHSmYETMH5pPn3DAS) est mort à 04:22Z (limite d'usage) sans relève. Ce fichier est écrit par le chef neuf (session_01CJuqpmEPfs6SpPA1fNS12b, Opus 5.5) à partir de git et du bus.
Consigne : CONSIGNE-PROFILS-A-1111.md (avenants 1–3). Base : candidate du train 30 @2a8b95bc09.

## Fenêtres (12) — état à 09:15Z
| adresse | session (état 09:12Z) | branche | tête | POINT D'ARRÊT (RAPPORT) | fautes trouvées / routées / non routées | niveau |
|---|---|---|---|---|---|---|
| M2.p-ma-f | session_01CJuqpnnWEF4ueZAsHnehtE (vivante) | m2/p-ma-f-1111 | 726c76a1a1 | relevé CSS fait ; reste numéroter/router le CSS, puis fonction écran par écran | PR-ma-f-01 (→ A.u-styles, ma-app.js:343-344,1350), PR-ma-f-02 (→ M1.c-ma1, Team tablette sans survol), PR-ma-f-03 (→ M1.c-ma2, retour arrière feuille ouverte) : 3/3/0 | MOINS SENSIBLE |
| M2.p-ma-l | session_01CJuqpmBTKBp223edMDPJ5A (vivante) | m2/p-ma-l-1111 | 90cc776209 | relevé « avant » petit monde fait (5 passages, 16 écrans) ; reste jeu gonflé 3 passages | PR-ma-l-01…08 : 8/0/8 (01, 03, 04, 07 → A.l-perf ; 02, 08 → A.l-supakv ; 05 → A.l-revue-c ; 06 → M1.t-mateam) | MOINS SENSIBLE (L en pause) |
| M2.p-ma-c | session_01CJuqpkmtiCqGAMMFsMsTW3 (vivante) | m2/p-ma-c-1111 | 540bd043d6 | tour 1 : restent Heute, Einreichen (LN, Tankbeleg, Dateien), Anträge, Team/Chat, Profil, Notfall, file hors ligne | PR-ma-c-01 BLOQUANT (echtzeitAbgleich.js:295) routée à « A » 04:09Z SANS ack → à re-router à A.l-revue-a (propriétaire, racine a–e) ; PR-ma-c-02 MAJEUR (DispoFaden.jsx:50) → M1.t-mateam, ACK : 2/2/0 | SENSIBLE |
| M2.p-tl-f | session_01CJuqpob9dxDkxbSrAtQkyn (au repos, fini) | m2/p-tl-f-1111 | 50d669b315 | FINI sur la candidate du train 30, en attente du prochain train | PR-tl-f-01/02/03 → A.u-styles (fiches de référence) : 3/3/0, attendent VERDICT | MOINS SENSIBLE |
| M2.p-tl-l | session_01CJuqppSkPYPbBJxkryN5js (vivante) | m2/p-tl-l-1111 | cb052e5a6f | relevé 5 passages × 3 tailles en cours | 0 numérotée ; mesure : connexion TL 6,9 s / 29 requêtes / 8,4 Mo | MOINS SENSIBLE (L en pause) |
| M2.p-tl-c | session_01CJuqpmws25oNCeBVFZSTsq (vivante) | m2/p-tl-c-1111 | b38971a309 | PR-tl-c-02/03 ; puis Koordination/Aufgaben, Ziele, Abweichungen, Chat, LN anfordern, ses Anträge | PR-tl-c-01, -02 → M1.c-durch ; PR-tl-c-03 (Zeiterfassung, frappe effacée par le temps réel) banc rouge, routage à vérifier : 3/2/1 | SENSIBLE |
| M2.p-dispo-f | session_01CJuqpoKhwugPM1AWxcACvo (vivante) | m2/p-dispo-f-1111 | 9b853050ac | CSS 3 tailles + visibilité FINIS ; reste gestes du Wortlaut (Wochenplan 558, congé 33), Ist-Zeiten, saisies limites | 5 : -02 → M1.c-antraege, -04 → A.u-styles, -05 → M2.hotfix-team-css, -01 = PR-tl-f-01, -03 = PR-tl-f-02 : 5/5/0 | MOINS SENSIBLE |
| M2.p-dispo-l | session_01CJuqpnARKVPeYMkQuRF1Ls (vivante) | m2/p-dispo-l-1111 | 0bb0728906 | série « avant » en cours ; tableaux 3 tailles × 5 passages poussés ; banc rouge PR-dispo-l-02 | non routées ; mesure : connexion Dispo 31–33 requêtes | MOINS SENSIBLE (L en pause) |
| M2.p-dispo-c | session_01CJuqpmBMrY8X4KX1YztYMo (vivante) | m2/p-dispo-c-1111 | 119ef1404f | passage 1 : 11 routées ; restent ANTRAG-1, Ist-Zeiten Freigeben (PR-dispo-c-12 banc rouge), Wochenplan double clic/tauschen/temps réel, WhatsApp state:wa, hors ligne | 12/11/1 : -01…-04 → M1.c-flotte ; -05 → A.l-f19 ; -06 → M1.c-antraege ; -07 → M1.t-dispoteam ; **-08 BLOQUANT storage.js → A.l-storage** ; -09…-11 → M1.r28 ; -12 à router | SENSIBLE |
| M2.p-lohn-f | session_01CJuqpkaVNFeXspFgkgHKZy (vivante) | m2/p-lohn-f-1111 | 3065f13431 | PAS de RAPPORT poussé ; sonde locale 3 tailles + contrôleur CSS + tour des écrans | 0 connue | MOINS SENSIBLE |
| M2.p-lohn-l | session_01CJuqpnrphB1xvbNvAcU5CM (au repos, en échec) | m2/p-lohn-l-1111 | 5d27d2fe20 | premier tableau AVANT poussé ; reste sondes Lohn/serveur, router PR-lohn-l-01/-02 | 2/0/2 | MOINS SENSIBLE (L en pause) |
| M2.p-lohn-c | session_01CJuqpnyJcXgz8woVH7cjEn (relance, vivante ; l'ancienne _01CJuqpoBRPJFU7NCssFH4GZ archivée) | m2/p-lohn-c-1111 | be406cef05 | batterie double envoi (Büro, Konditionen, Anträge, Abwesenheit, Bestätigung, Durchführung), puis deux Büro, puis clôture du mois pendant une écriture | Vorschuss : sain ; 0 faute | SENSIBLE |

## Fautes reçues non traitées par le chef
- PR-ma-c-01 BLOQUANT : routée à `A` (04:09Z) et non accusée ; le propriétaire de src/lib/echtzeitAbgleich.js est A.l-revue-a (annuaire/A.md, part A racine a–e). → la fenêtre C neuve la fait accuser par A.l-revue-a (`--reponse-a 20261111T040953Z-M2_p-ma-c-A-funs`).
- PR-ma-l-01…08, PR-lohn-l-01/02, PR-dispo-l-* : non routées (axe L en pause, AVENANT 3) ; les chiffres « avant » restent sur les branches p-*-l.
- PR-dispo-c-12, PR-tl-c-03 : bancs rouges poussés, routage à vérifier par la fenêtre C neuve.

## Plan de relève (ordre de M2, 09:06Z — quota : chef + 2 fenêtres)
- Toutes les sessions ci-dessus : sauvegarde demandée à 09:12–09:16Z (commit WIP sans Co-Authored-By, push, POINT D'ARRÊT), puis archivage.
- Rouvertes : **M2.p-ma-c** (Opus 5.5, SENSIBLE) = axe C des 4 profils (PR-ma-c-01 d'abord, puis le plus grave : perte de donnée, paie) ; reprend aussi les points d'arrêt de p-tl-c, p-dispo-c, p-lohn-c (branches lues, pas refaites).
  **M2.p-ma-f** (Opus 5, MOINS SENSIBLE) = Team côté MA au téléphone 360/390 (fautes CSS → M2.hotfix-team-css), puis axe F des 4 profils sans refaire p-tl-f, p-dispo-f, p-lohn-f.
- Axe L : en pause jusqu'au prochain train (M2 dit si une fenêtre L rouvre).

## Décisions en cours
Aucune décision propre au chef. P023-D1 (M1, adoptée) à prouver AUS/AN par l'axe F quand elle sera dans un train.

## Wagons rendus
Aucun (M2 trouve et prouve ; pas de wagon de code).
