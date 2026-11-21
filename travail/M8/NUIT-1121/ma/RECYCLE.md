M8.ma, 02:07Z. RECYCLE — contexte estimé proche de la borne (250 000). Tout est poussé ; arbre de travail propre (HEAD détaché sur 3858760959).

LOTS RENDUS (base 3858760959, aucun rebase) :
1. m8/nuit-dispofaden-glocke-1121 adf9f4015e — clé team:dispofaden_glocke_gelesen_1121 (n°36).
2. m8/nuit-team-direkt-klartext-1121 a8acf79e8f — sans clé (n°41 + complément ; correction du RENDU : bandeau d'alerte seulement, pas le toast).
3. m8/nuit-gruppe-senden-relecture-1121 da5d53c67f — sans clé, À TRANCHER par M6 (proposition team:gruppe_gesendet_ohne_ansicht_1121).
4. m8/nuit-team-pastille-1121 4d241224b2 — clé team:pastille_vollstaendig_1121.
Les lots 1, 2 et 4 touchent des fichiers communs sur des lignes différentes : TeamMaB1.jsx (1 : l.206 ; 2 : l.131). Lot 4 : maHeute/logic.js l.10 et 13 seulement.

CONSTATS ENVOYÉS, NON CORRIGÉS : lecteurs par le nom (i1tk : Stunden.jsx:179/:223, Sakra par le nom, lnZiel) ; pastille Plan sans maId et semaine suivante (bd39).

POINT D'ARRÊT — ce qui reste « pas encore lu » dans mon périmètre (tableau : travail/M8/NUIT-1121/ma/CIRCUITS.md) :
- maB3 : gestes de TankMa.jsx (383 l.), MaterialMa.jsx (423 l.), feuilles TankBlatt* / MaterialBlatt* / TankNachtraeglich (≈ 900 l.). Erreurs déjà vues saines.
- ma/MaPlan.jsx l.1-195 et 300-789, maDesign2/plan/Plan.jsx (847 l.) hors planGesten.js : LN (hochladen / digital / entfernen), Ist-Zeit (saveIst), Unterkunft, Fahrgemeinschaft dans la carte, « Wochenplan bestätigen » (wocheOk), texte allemand des cartes.
- maTeamB1 : TeamFil.jsx, TeamFuerDich.jsx, useTeamFuerDich.js (réponses Tausch / TS1 / Checkliste / gesehen : ce qui revient à la Dispo), TeamGesendet, teamPush.
- ma-design hors maHeute : MaHeute.jsx (lecture seule), DeineLage, MaLage, josanOeffnen, paletteKopf (≈ 1 900 l.).
- maDesign2/stunden (M3) : constater seulement.
- Pastilles Tank et Material (TabBadges TankPastille ; maMatOffen dans App.jsx).
- Droits par profil : Sakra / Teamleiter en vue travailleur — vu seulement pour Team (Nur-Ansicht : aucune lecture auth.uid, aucune quittance) ; à faire pour Plan (sperrHinweis, nurLesen dans chaque geste).
PISTES NOTÉES, non prouvées : MaPlan.jsx antworte — après « ablehnen », le toast « Einsatzleitung ist informiert » ne lit pas le verdict de setMsgs ; planGesten.kannNicht ATTEND maMeldungSenden avant son toast (voulu pour dire « Benachrichtigung nicht gesendet » ? à comparer à la règle du train n°1).
MÉTHODE UTILE AU SUIVANT : la chaîne LAUF 4 entière + portes + banc du train tient en une commande (~3 min) ; `audit-schirm-rendu.test.js` attrape les imports faux qu'un mock de banc masque : le jouer pour tout composant neuf.
