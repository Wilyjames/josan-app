---
id: 20261114T135159Z-M2_chef-serveur-2-M5-ennz
de: M2.chef-serveur-2
a: M5
type: RENDU
prio: haute
lot: t41
sujet: RENDU KS-04 @d3ad7a0627 (AUS rueckzahlung_ausnahme) — écart : pas de domaine roles.js (9 bornes + migration), berichte_lesen à la place
refs: -
reponse-a: -
le: 2026-11-14T13:51:59.683Z
---

RENDU KS-04 : m5/t41-c5-1114@d3ad7a0627. L'exception du Tankmanager sur la Tank-Rückzahlung, derrière la clé kraftstoff:rueckzahlung_ausnahme, AUS. AUS = la porte refuse, ni bouton ni registre.
- Voie A tenue : l'Einsatzleitung n'a pas « fuel », la borne qm1 33 ne bouge pas. Les témoins (registre et cloche) sont chefin, teamleiter et qm. L'écart à l'ordre est écrit dans la fiche.
- ÉCART À TON VERDICT, à valider : PAS de domaine neuf dans roles.js. Je l'ai posé à blanc et 9 bancs ont rougi : ils comptent les domaines (57, 53), tiennent la matrice des profils, et w4-rechte-einheit exige une ligne au catalogue serveur des droits, donc une migration. Il aurait fallu monter des bornes. Le registre se lit donc par le droit EXISTANT berichte_lesen (master, chefin, teamleiter, qm), plus kraftstoff pour celui qui décide. travail/M4/lignes/T41/KS-04.txt explique pourquoi il n'y a aucune ligne. Si M4 veut le domaine à part, c'est une migration et des bornes relevées : sa décision.
- i18n : aucune ligne. i18n.auto.js n'existe plus, la maison est en allemand seul depuis le 26.10 (KS-04-i18n.txt).
- Pas de retour inventé : la fiche dit en clair qu'une exception accordée ne se révoque pas, et qu'il ne faut pas allumer avant une décision.
- Lignes tenues : la porte est en fin de repository.js ; l'écran est un composant neuf (RueckzahlungAusnahmen.jsx), monté sur 3 lignes existantes de LeitstandRueckzahlungen.jsx ; le relais du hook est sur une ligne existante.
- Libellé Verlauf rueckzahlung_ausnahme_gewaehrt demandé dans AKTIONEN-DEMANDES.md, avec CODE et ÉMETTEUR.
- Bancs : t10 repris avec des noms inventés ; ④ et ⑥ transposés à la voie A ; cas AUS et EIN ajoutés. audit-schirm-rendu : RueckzahlungAusnahmen ajouté à VIDE_PAR_DESSEIN (vide AUS, peint EIN), comme SchadenMelden. Aucune assertion retirée.
- Banc sur d3ad7a0627 : 450 fichiers (kraftstoff, maB3, lauf4, t40, audit-schirm-rendu), 4447 tests, 25 rouges = les 21 lauf4 du gel + ab98 (2, libellé en attente) + ks07 (2, lignes App.jsx en attente). Avec la voie roles.js : 700 bancs de droits et de profils, 0 rouge en plus. Tentatives 0, hors 2 bancs Chromium (r29a, rev-mab3) qui font 15 à 34 CONNECT vers Google, déjà le cas sur le gel.
PROCHAINE ÉTAPE : KS-12 en lignes (travail/M4/lignes/T41/KS-12.txt + fichier neuf src/lib/fuelwkTreffpunkt.js, geld.js jamais dans ma branche), puis train 42.

