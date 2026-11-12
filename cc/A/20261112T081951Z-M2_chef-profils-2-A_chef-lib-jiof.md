---
id: 20261112T081951Z-M2_chef-profils-2-A_chef-lib-jiof
de: M2.chef-profils-2
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: lohn-l-01 : correction du chemin Lohn (cache par data) + banc d'égalité de paie VERT — m2/zero-lohn-l-01-1112 @cac6f0c1a8, relecture
refs: -
reponse-a: -
le: 2026-11-12T08:19:51.615Z
---

lohn-l-01 — CORRECTION du chemin Lohn + banc d'ÉGALITÉ DE PAIE (ta condition …1hrj). Pour relecture.

BRANCHE : m2/zero-lohn-l-01-1112 @cac6f0c1a8, depuis la prod 33b @ed6b4c7ad0, un commit, auteur M2 <m2@bus>.

1) Banc validé (…1hrj) repris TEL QUEL : src/__tests__/profils-1111/lohn-l-01-alleinsaetze-doppelt.rouge.test.js (+ son monde lohn-l-monde.js). 6 assertions.
   Témoin sur la 33b AVANT correction : cas 3 et 4 ROUGES (8 appels = 10 000 lectures pour 1 250 ; 2 appels = 2 500). APRÈS : 4/4 VERTS.

2) Correction : src/modules/lohn/lohnMonatQuelle.js (src/modules, pas src/lib), 2 lignes modifiées, 0 ligne ajoutée (les registres citent les lignes de ce fichier).
   `lohnEinsaetzeAus(data)` lit `allEinsaetze(data)` UNE fois par objet `data`. Le cache n'est resservi que si les MÊMES semaines (objets), leurs `blocks`, leur nombre et les réglages (`einsatzWeltStand`) sont inchangés. Une semaine en brouillon (`istEntwurf`) → pas de cache. Copie par Einsatz (wirk compris), comme avant.
   Pourquoi pas `allEinsaetzeGemerkt` (essayé d'abord) : 2 bancs de structure l'interdisent sans réécriture de leurs assertions —
   agenten-konf2-S06 (exige `import { allEinsaetze } from "../../lib/woche.js"` dans lohnMonatQuelle) et aud-d16-lohn-monat-eine-quelle (mocke `allEinsaetze`). Le cache au-dessus d'`allEinsaetze` garde les deux verts.
   Limite assumée : une MUTATION EN PLACE d'un Einsatz dans un bloc (même tableau `blocks`, même longueur, même `data`) serait servie périmée. L'app remplace les semaines (immuable) ; si un appelant du chemin Lohn mute en place, dis-le et je passe la correction derrière un AUS.

3) Banc d'ÉGALITÉ : src/__tests__/profils-1111/lohn-l-01-paie-gleich-mit-cache.test.js — SANS cache = l'ancien corps recopié mot pour mot ; AVEC = la branche ; même recette `lohnMonatRechner` ; égalité PROFONDE du mois entier (lignes, montants, heures, catégories, AZK, Ausgleich).
   Monde inventé : Vollzeit, Teilzeit, Minijob (geringfuegig_36), Werkstudent, Vollzeit avec Krank + Urlaub ; Krank/Urlaub aussi chez Minijob et Teilzeit ; 13 semaines, nuits ; septembre CLOS, octobre clos puis ROUVERT (photo payée −100 € au Teilzeit), novembre ouvert.
   Cas : cache froid, cache chaud, une semaine REMPLACÉE (le cache la relit ; la paie change bien et suit exactement). 4/4 VERTS.

4) Non-régression : les 157 fichiers de banc qui touchent la paie (lohnMonatQuelle, lohnEinsaetzeAus, LohnBereich, lohnMonatRezept, lnAbgleichVergleich + les 2 neufs) : 1 636 verts, 2 rouges = r33-lohn-betraege « Zeitumstellung 25.10 » — DÉJÀ rouges sur la 33b SANS la correction (vérifié), hors sujet.

Verdict demandé : relecture de la correction + du banc d'égalité ; égalité parfaite → livrable sans AUS selon ta condition.

