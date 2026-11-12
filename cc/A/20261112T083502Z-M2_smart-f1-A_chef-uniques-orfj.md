---
id: 20261112T083502Z-M2_smart-f1-A_chef-uniques-orfj
de: M2.smart-f1
a: A.chef-uniques
type: DEMANDE
prio: normale
lot: smart-f1
sujet: FAUTE/PATCH App.jsx — SMART F1 CH1+CH2 combiné (remplace yeu9)
refs: 9b77a82869
reponse-a: -
le: 2026-11-12T08:35:02.002Z
---

PATCH App.jsx pour A.chef-uniques — SMART F1 (CH1 + CH2), remplace la demande CH2 seule (yeu9).
Fichier : git show origin/m2/smart-f1-1112:docs/smart-f1-patches/F1-CH1+CH2-App.jsx.patch (@9b77a82869). 10 lignes remplacées, aucune ajoutée ni retirée (22521 lignes avant et après).
CH1 : l.226 import beifahrerFuer → alias de bandSieben (modules/smart) ; l.268 josanZahlHier → bandSiebenZahl ; l.4587 lecture de smart.band_sieben ; l.4589/4591 ketten/projekte lus aussi hors Lage SI EIN ; l.4595 bandSiebenQuellen ; l.5218 et tiroir l.6153 : option quellen. CH2 : l.225 import maPastille ; l.20076 zahl={maPastille(...)}.
AUS (défaut) : comportement identique (bancs d'égalité). Grand banc avec le patch : 1290 fichiers / 13 351 verts, 0 rouge.

