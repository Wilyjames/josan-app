ÉTAPE 0 — R12 (n°27) et n°34, clés de la prod ALLUMÉES (2026-11-21T10:01Z). Verdicts INCHANGÉS : les deux ABSORBÉS, sans réécriture.
- R12 : les 4 bancs de l'ancienne tête rejoués sur 726322de76 avec une carte de banc qui allume les 97 clés « lohn:* » de src/lib/echtzeitKarte.js (toutes « an », lohn:einstellungen = « ein ») → MÊMES 7 rouges / 35 + le banc du panneau inexécutable (lohn/lohnEinstellungen.js n'existe pas en prod : aucune clé ne le fait exister). Aucun de ces rouges n'est caché derrière une clé AUS.
  Ils restent classés comme dans pqxd, avec fichier:ligne :
  · 4 = oracle d'avant le Stichtag LN-ABGLEICH, qui n'est PAS une clé mais une décision datée du propriétaire (« tte les regle c est ab 01.09 », src/__tests__/_ln-abgleich-aus.js:3 ; setLnAbgleichStandard, src/lib/lnAbgleich.js) ; la prod a recalé ces mêmes bancs par cet import (k1-azk-einstellungen.test.js:1, k3-zuschlag-saetze.test.jsx:1) ;
  · 2 = FEHLER 6 voulu (Vertrag avant Standard), épinglé par la prod : k1-azk-einstellungen.test.js ②b/②c ;
  · 1 = forme seule : le data-anker posé depuis sur une section en lecture seule (LohnBereich.jsx:2427) ; la version prod du banc l'accepte, k3-zuschlag-saetze.test.jsx:202 ;
  · le panneau : la prod a le sien, src/modules/lohn/einstellungen/LohnEinstellungen.jsx, derrière lohn:einstellungen (déjà « ein » en prod) ; €/h des Zuschläge : lib/lohn.js:159 (K1-LOHN-ZUSCHLAG), sans clé.
  → ABSORBÉ ; aucune clé à allumer pour lui (rien de n°27 n'attend derrière une clé AUS).
- n°34 : mon banc a conclu VERT sur la prod, pas rouge ; l'étape « clés AN avant de conclure rouge » ne s'applique donc pas. Le banc pose lui-même sa carte (schreib_zeile.<domaine> AUS puis « ein ») et vérifie les deux. → ABSORBÉ (ai8w), banc @9b3cc6a9bc.
Aucune écriture en base.
