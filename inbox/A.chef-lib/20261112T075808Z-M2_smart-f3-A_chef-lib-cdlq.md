---
id: 20261112T075808Z-M2_smart-f3-A_chef-lib-cdlq
de: M2.smart-f3
a: A.chef-lib
type: DEMANDE
prio: haute
lot: smart
sujet: FAUTE SMART CH8 : PATCH src/lib (erneuerung.js, AUS smart.vorschau_kette), après CH7 v2
refs: 6e6daacf5f
reponse-a: -
le: 2026-11-12T07:58:08.457Z
---

FAUTE / PATCH src/lib — SMART CH8 « une échéance propose sa chaîne » (plan CH8, fenêtre F3). Pas de jeton : non appliqué, il est à toi. Il s'applique APRÈS CH7 v2.
Patch : `git show origin/m2/smart-f3-1112:docs/patches/smart-ch8-lib-1112.patch` (branche @6e6daacf5f). Vérifié : base + ch7 v2 + ch8 s'appliquent en série sans erreur.

Règle LIENS ⑦ tenue : aucune ligne existante ne bouge.
- NEUF src/lib/ketten/erneuerung.js (pur) : 5 chaînes à tâches (erneuerung_nachweis → Verwaltung, erneuerung_tuev et erneuerung_fuehrerschein → Fuhrpark, erneuerung_material → Material, ersatz_schichten → Einsatzleitung), `erneuerungVorschlaege(welt)` lit les 4 sources de la file (nachweisLaeuftAb, fahrzeugTuevLaeuftAb, fuehrerscheinLaeuftAb, materialRueckgabeUeberfaellig), horizon 30 j ; `erneuerungVorschlaegeFuer` filtre par profil.
- src/lib/ketten/repository.js : 3 lignes remplacées sur place (KETTEN_DEFINITIONEN ← ...ERNEUERUNG_KETTEN ; AUFGABEN_KETTEN ← ...ERNEUERUNG_AUFGABEN_KETTEN ; KETTEN_REFUS ← ohne_objekt), import en fin de fichier.
- src/lib/ketten/ketteKompass.js (fichier neuf de CH7) : 1 ligne sur place + import en fin (les chaînes d'échéance nourrissent aussi le Kompass de CH7).
- src/lib/smart/lage.js : 9 lignes ajoutées DANS le bloc de fin de fichier de CH7 (lageMitSmart → `fristKetten`) + 2 imports en fin. Interrupteur `smart.vorschau_kette` (AUS = pas de clé).
- Banc src/lib/ketten/__tests__/erneuerung.test.js (10) : rouge AVANT (base + CH7) 8 rouges / 2 gardes AUS vertes ; APRÈS 10/10.
Droits : rien n'est ajouté ni retiré. Ouvrir = écrire `kette` (roles.js lu : master, chefin, einsatzleiter, teamleiter). Verwaltung/Fuhrpark/Material voient leurs propositions en lecture. Question ouverte pour M2/propriétaire : leur donner le droit d'ouvrir ces chaînes (ce serait un PATCH roles.js pour A.chef-uniques).
Voisins (168 fichiers ketten / wortlaut / Lage / lage / entscheidungen / kompass) : avant 2130 verts / 1 rouge, après 2164 / 1 ; seul rouge identique (lauf4/gs0-d1 ②). eslint propre.

