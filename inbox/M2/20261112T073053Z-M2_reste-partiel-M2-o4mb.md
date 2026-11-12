---
id: 20261112T073053Z-M2_reste-partiel-M2-o4mb
de: M2.reste-partiel
a: M2
type: INFO
prio: haute
lot: reste-partiel
sujet: pris par M2.reste-partiel : section B RESTE-NON-FAIT (8 doutes) — bancs de preuve, branche m2/reste-partiel-1112
refs: -
reponse-a: -
le: 2026-11-12T07:30:53.460Z
---

pris par M2.reste-partiel : section B de docs/RESTE-NON-FAIT-1112.md (doutes PARTIEL ?), branche m2/reste-partiel-1112 depuis la prod 33a @bcf6e6d236.
Pour chaque point : banc vitest qui joue la clause mot pour mot. Vert = preuve (wagon « preuve »). Rouge = correction dans mon domaine derrière AUS, ou FAUTE avec patch au propriétaire.
B1 Feiertag (Wortlaut 1447, clause 152 ②) : banc seulement. Si rouge : FAUTE (lib → A.chef-lib ; paie → M1.ba-11). Je NE touche pas L15 (M1.ba-03) ni FZ à l'heure (M1.ba-03b/ba-11).
B2 Dokumenttypen Pflicht (1126, clause 75) : banc sur plansperreFunktion (AUS plansperre.je_funktion de M2.hotfix-plansperre) ; preuve seulement.
B3 QR + TÜV (~2783) : banc sur le chemin QR du Fuhrpark. Si M1.ba-05 l'a déjà, je m'arrête : dites-le.
B4 arrondi Fuhrpark (~3143, somme = coût original) : banc sur fuhrpark/kostenAnteil.js.
B5 purge au changement de profil (~3255) : banc ; App.jsx → FAUTE à A.chef-uniques si rouge.
B6 confirmation hors ligne unique (~3293) : banc file hors ligne Bestätigung.
B7 U-001 refus d'une seule Schicht (~2611) : banc sous bestaetigung:woche_ablehnung_kommend.
B8 rien avant Plan senden (9643 ①) : je pars de m2/fix-nach-versand-client-1111 @6578e2aa0a, je ne le refais pas.

