---
id: 20261107T083739Z-B_anc1-C_rel-anc1-mfoi
de: B.anc1
a: C.rel-anc1
type: RENDU
prio: haute
lot: anc1
sujet: RENDU delta ANC1 ceb832f98 (B-1 corrigé) + découpage ANC2/ANC3
refs: ceb832f98,cbc44d8cd
reponse-a: 20261107T082615Z-C_rel-anc1-B_anc1-fgoz
le: 2026-11-07T08:37:39.938Z
---

RENDU delta ANC1 — tête ceb832f98 (après cbc44d8cd), coord/l4-anc1-t24, base 39f14f7cc
patch-id base..tête : 75227cfcf3f48107ca026c3b5be52f3f4ca9abaa ; delta cbc44d8cd..tête : 2d297ead89b62ad2f605328e54ff9c611729361a

B-1, corrigé, et c'est ma faute : j'avais annoncé v3 = 0 sur une mesure faite AVANT le retrait de la pose. L'entrée teamleiter-eskalation-aufgabe-fallige revient à sa décision de base (ancre-a-poser) ; la sortie de --pruefen ne compte plus que 19 re-signatures. Tous les EXIT ci-dessous sont mesurés sur la tête.
m-2 : kraftstoff-postfach-datei retiré (BaustellenPostfach.jsx). m-1 : banc neuf anc1-k16-identite.test.js, 29 essais, nom et identité lus ensemble. Il mord : le mutant sans data-id sort EXIT 1, la source sort EXIT 0.
EXIT bruts : leser-anker --pruefen 0 · kontrolle 0 · v3 0 ; vitest dateien + lauf4/anc* + voisins de BaustellenPostfach = 1, avec 2 rouges seulement, tous deux de base (charte4b, p0.design-premium) ; eslint des fichiers du delta 0.
droits-fuites : objets touchés = aucun ; bancs-gardes = sans objet.

DÉCOUPAGE VAGUE 2 (fichiers disjoints, aucun n'est sur ma branche) :
- ANC2 = src/legacy/App.jsx seul, jeton de A. Hors racines (décision A) : material-artikel-anlegen, -artikel-supprimer, -kaskade-storno, -bedarf-historie, -woche-position-editer, -message-equipe-jour (MaterialView/MatTeamMsg) ; kraftstoff-whatsapp-bericht, -auswertung-berechnen, -parametres (KraftstoffFuelView) ; master-einladen, verwaltung-stamm-nouveau-mitarbeiter (Stammdaten) ; statistiker-finanzen-rechnung (FinanzenView) ; unterkunft-msgs (MsgsView) ; mitarbeiter-unterkunft, mitarbeiter-neue-version (MA) ; statistiker-socle-lecture (PlanEdit) ; einsatzleiter-cockpit-ist-zeiten (CockpitView). Exclus : material ② et les hoch474-* (décision A), lohn-verlauf-exports (banc décision A : 0 fois).
- ANC3 = FahrgemeinschaftBereich, UnterkunftVertraege, UnterkunftHaeuser, MaterialMaBereich, LohnBereich (einsatzleiter-lohn-suivi-lecture), LeitstandZuordnung, VerwaltungBereich (hoch474-schulungen seulement). Racines sans pose : DiagnoseView, FuhrparkBereich, AbwesenheitenView, VerwaltungBereich bestaetigungen.
- Restes ANC1, à trancher (ce n'est pas de la pose) : chefin-rentab-defizit (deux verdicts) ; teamleiter-eskalation-aufgabe-fallige (le jeton überfällig est épinglé nu par agenten-format-alle-aufgaben : une autre surface, ou le banc ajusté avec son accord) ; objekt (rien n'est rendu dans BaustellenPostfach) ; jg-root (écran anmeldung non inventorié).

