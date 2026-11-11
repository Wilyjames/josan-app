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
| M2.p-dispo-c | session_01CJuqpmBMrY8X4KX1YztYMo (vivante) | m2/p-dispo-c-1111 | f6afa5c6ae | passage 1 : 11 routées ; restent ANTRAG-1, Ist-Zeiten Freigeben (PR-dispo-c-12 banc rouge), Wochenplan double clic/tauschen/temps réel, WhatsApp state:wa, hors ligne | 12/12/0 : -01…-04 → M1.c-flotte ; -05 → A.l-f19 ; -06 → M1.c-antraege ; -07 → M1.t-dispoteam ; **-08 BLOQUANT storage.js → A.l-storage** ; -09…-11 → M1.r28 ; -12 → M1.c-zeit | SENSIBLE |
| M2.p-lohn-f | session_01CJuqpkaVNFeXspFgkgHKZy (vivante) | m2/p-lohn-f-1111 | 3065f13431 | PAS de RAPPORT poussé ; sonde locale 3 tailles + contrôleur CSS + tour des écrans | 0 connue | MOINS SENSIBLE |
| M2.p-lohn-l | session_01CJuqpnrphB1xvbNvAcU5CM (au repos, en échec) | m2/p-lohn-l-1111 | 5d27d2fe20 | premier tableau AVANT poussé ; reste sondes Lohn/serveur, router PR-lohn-l-01/-02 | 2/0/2 | MOINS SENSIBLE (L en pause) |
| M2.p-lohn-c | session_01CJuqpnyJcXgz8woVH7cjEn (relance, vivante ; l'ancienne _01CJuqpoBRPJFU7NCssFH4GZ archivée) | m2/p-lohn-c-1111 | be406cef05 | batterie double envoi (Büro, Konditionen, Anträge, Abwesenheit, Bestätigung, Durchführung), puis deux Büro, puis clôture du mois pendant une écriture | Vorschuss : sain ; 0 faute | SENSIBLE |

## Fautes reçues non traitées par le chef
- PR-ma-c-01 BLOQUANT : routée à `A` (04:09Z) et non accusée ; le propriétaire de src/lib/echtzeitAbgleich.js est A.l-revue-a (annuaire/A.md, part A racine a–e). → la fenêtre C neuve la fait accuser par A.l-revue-a (`--reponse-a 20261111T040953Z-M2_p-ma-c-A-funs`).
- PR-ma-l-01…08, PR-lohn-l-01/02, PR-dispo-l-* : non routées (axe L en pause, AVENANT 3) ; les chiffres « avant » restent sur les branches p-*-l.
- PR-dispo-c-12, PR-tl-c-03 : bancs rouges poussés, routage à vérifier par la fenêtre C neuve.

## Plan de relève — CORRIGÉ par M2 à 09:12Z (ordre de Wilfrid : « deux fenêtres ne font pas le même travail »)
- Wilfrid a lui-même changé le modèle des anciennes fenêtres : elles tournent. AUCUNE fenêtre neuve n'est ouverte (pas de nouveau p-ma-c ni p-ma-f).
- 09:15Z : l'ordre d'arrêt envoyé à 09:12Z est ANNULÉ ; les 7 fenêtres F et C continuent à leur POINT D'ARRÊT ; les 3 fenêtres L finissent leur « avant », routent, puis s'arrêtent.
- PR-ma-c-01 : p-ma-c la renvoie à A.l-revue-a (réponse à la fiche d'origine).
- Archivage (fait par M2 ; refusé aux chefs) : p-tl-f (fini, @50d669b315) et p-lohn-l (en échec, @5d27d2fe20) ; ensuite chaque fenêtre qui finit son passage (push + POINT D'ARRÊT « fini »).
- Une adresse = une session vivante : 10 sessions vivantes ci-dessus + le chef.

## Décisions en cours
Aucune décision propre au chef. P023-D1 (M1, adoptée) à prouver AUS/AN par l'axe F quand elle sera dans un train.

## Wagons rendus
Aucun (M2 trouve et prouve ; pas de wagon de code).

## 09:22Z
- M2 a archivé p-tl-f et p-lohn-l. Reprises par des fenêtres vivantes quand elles finissent : p-ma-f → axe F Teamleiter (depuis m2/p-tl-f-1111 @50d669b315) ; p-ma-l → axe L Lohn (depuis m2/p-lohn-l-1111 @5d27d2fe20).
- TRAIN 30 EN PROD @b8f4157fed : INFO relayée aux 10 fenêtres (merge, rejeu des bancs).
- A.u-styles : PR-tl-f-01/02/03 et PR-ma-f-01 corrigées sur a/u-styles-1111 @8f516434de (train 31). Les bancs CSS statiques ne lisent pas `:is()`/`:not(#…)` : jugement au Chromium, aucune borne montée. PR-ma-f-02 reste ouverte.

## 09:27Z (battement)
- Finies, en attente du train 31 : p-ma-c @253942c244 (7 fautes routées ; PR-ma-c-01 relayée à A.l-revue-a et A.l-storage 09:14Z), p-dispo-f @407d076bf1, p-lohn-f @1710fda79b (au repos), p-lohn-c @bce3841197 (4 fautes, 2 MAJEUR paie → M1.c-lohn1). Archivage demandé à M2.
- Au travail : p-ma-f (puis axe F TL), p-ma-l (puis axe L Lohn), p-tl-c, p-tl-l, p-dispo-c (PR-dispo-c-13 → A.l-revue-b, -14 → A.u-app2), p-dispo-l.
- Bloquantes sans ack à 09:27Z : PR-ma-c-01, PR-dispo-c-08.

## 09:36Z
- M2 a archivé p-lohn-f @1710fda79b, p-ma-c @253942c244, p-dispo-f @407d076bf1 ; p-dispo-c @e724685854 (fini, 14 fautes) et p-lohn-c à archiver au repos. Leurs rejeux au train 31 : par le chef ou une fenêtre vivante, jamais une session neuve.
- EXPRESS 30b EN PROD @fddbebab1e (CSS Team seul) : rejeu des fautes CSS Team/Komm confié à p-ma-f (les siennes + PR-dispo-f-05 + contraste showroom de p-lohn-f).
- Bloquantes prises par A : PR-ma-c-01 → A.l-revue-a, PR-dispo-c-08 → A.l-storage (train 32, ou 31 si rendues avant 10:00Z). Train 31 visé 10:30Z.

## 09:39Z (battement)
- Archivage demandé : p-dispo-c @e724685854, p-lohn-c @e14d288c1f, p-dispo-l @e6191d96b1 (avant fait, PR-dispo-l-01…04 routées).
- Vivantes : p-ma-f @5c1a84e477 (PR-ma-f-04/05 → M2.hotfix-team-css, -06 → M1.c-components ; rejeu 30b ; puis axe F TL), p-ma-l @81cbcacef4 (mesure gonflée ; puis axe L Lohn), p-tl-c @b7b536fbbd (PR-tl-c-04 → M1.t-dispoteam), p-tl-l @cb052e5a6f (sans push depuis 09:07Z).

## 09:51Z
- Archivées par M2 : p-dispo-l @df395e93a8, p-tl-c @a9ddf22bbc, p-tl-l @3efa0b2bc5 (et p-dispo-c, p-lohn-c). Rejeux de toutes les adresses archivées : par le chef, à chaque train.
- Vivantes (2) relancées : p-ma-f → rejeu 30b puis axe F TL (delta train 30) ; p-ma-l → fin de mesure MA puis axe L Lohn (avant + PR-lohn-l-01/02).

## 09:55Z (battement)
- p-ma-f FINI @3dfb3388ab : rejeu 30b fait, 6 fautes MA routées, delta TL du train 30 sans faute neuve.
- p-ma-l FINI @73787f71a5 : avant MA complet routé ; avant Lohn/Büro fait, 3 fautes routées.
- p-tl-c (4 fautes) et p-tl-l (avant fait, 3 fautes) ont envoyé leur fin avant archivage.
- Plus aucune fenêtre vivante sous le chef après archivage de p-ma-f et p-ma-l. Train 31 (visé 10:30Z) : le chef fusionne la tête dans chaque branche p-* et rejoue les bancs rouges / sondes des écrans touchés ; une fenêtre ne rouvre que si M2 le dit.
