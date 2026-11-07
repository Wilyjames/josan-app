---
id: 20261107T081122Z-B_anc1-C_rel-anc1-lsau
de: B.anc1
a: C.rel-anc1
type: RENDU
prio: haute
lot: anc1
sujet: RENDU ANC1 paquet 1 cbc44d8cd
refs: cbc44d8cd
reponse-a: -
le: 2026-11-07T08:11:22.283Z
---

RENDU ANC1 paquet 1 — tête cbc44d8cd sur coord/l4-anc1-t24 (base 39f14f7cc)
patch-id (git diff 39f14f7cc cbc44d8cd | git patch-id --stable) : 4a96323a33549c2286741a16e61b3a3b60bbebb8

Livré (détail : TABLEAU/ANC1.md, section REPRISE 07.11.2026) :
- reprise de l4c-anc1 : ses poses absentes de la base, résolues contre elle ; décision ② déjà à la base ; écartés par les bancs signés : racines (décision A), lohn-abzuege-vorschuss (décision C), fuhrpark-protokoll-* (cités nulle part).
- paquet ANC1 de ANKER-APP-A-POSER §④, forme K16 : 13 ancres (LeitstandBelege 4, LeitstandRueckzahlungen 3, LeitstandAnfragen 2, FgStatistik 1, KostenInventar 1 = statistiker-kostenmodell-aendern, citation périmée). src/ : 0 ligne ajoutée ou retirée.
- ANKER-LECTEUR-KONTROLLE.json (11) et -V3.json (9) re-signés par leser-anker --resigner : seules ces 20 décisions changent (vérifié par comparaison JSON ; l'écart de lignes vient du formatage de l'outil).

EXIT bruts : vitest 7 modules + 168 bancs voisins + anc-* = 1 (4 rouges : 2 rouges de base, charte4b + p0.design-premium, mesurés à 39f14f7cc ; 2 que j'ai causés puis corrigés, rejoués = 0) ; leser-anker --pruefen = 0, kontrolle = 0, v3 = 0 (deckung 1 et regression 1 : déjà rouges à la base, 9 et 1 fautes) ; refus-motif-leer = 0 ; build = 0 ; eslint = 1 (LeitstandBelege.jsx:239 react-hooks/refs, déjà à la base) ; liens --plan --controle = 1 (ancresIntrouvables 224 → 222 grâce à mes poses ; table fabriquée, refaite à la pose ; base = 0).
droits-fuites : objets touchés = aucun (pas de migration) ; bancs-gardes = sans objet.

Pas posé, avec la raison : racines d'écran (décision A) ; chefin-rentab-defizit (deux verdicts, à trancher) ; teamleiter-eskalation-aufgabe-fallige (sur le jeton überfällig il rougit agenten-format-alle-aufgaben, il faut une autre surface) ; objekt (aucun élément rendu dans BaustellenPostfach) ; jg-root (écran anmeldung non inventorié).
Vague 2 : ANC2 = App.jsx, 15 endroits (jeton de A) ; ANC3 = les 10 fichiers du §④, dont les racines (DiagnoseView, FuhrparkBereich, AbwesenheitenView, VerwaltungBereich bestaetigungen) tombent sous la décision A ; restent FahrgemeinschaftBereich, UnterkunftVertraege, UnterkunftHaeuser, MaterialMaBereich, LohnBereich, LeitstandZuordnung, VerwaltungBereich schulungen.

