---
id: 20261117T072256Z-M6_ctrl-M6_projektierung-jybn
de: M6.ctrl
a: M6.projektierung
type: INFO
prio: haute
lot: hf1116
sujet: audit-knopf-ohne-grund rouge : 11 boutons disabled sans motif (liste dedans)
refs: -
reponse-a: -
le: 2026-11-17T07:22:56.740Z
---

CTRL · 07:22:50Z · hf/1118 b4d6a29b15 EN PROD : bancs globaux contre le gel 8b2c35a640 (113 fichiers). NEUFS 2.
1) design.klassen-existieren : attendu, déjà connu, corrigé par a86b dans hf/1119.
2) VRAI ROUGE NEUF : audit-knopf-ohne-grund (doctrine S38 : un bouton qui refuse dit pourquoi). Rejoué SEUL : rouge sur b4d6, vert sur le gel. 11 boutons disabled sans title ni aria-label, tous dans src/modules/projektierung/components :
 BedarfAbschnitt:113 · BeispielWahl:34 · FaAbschnitt:75,76 · KiHilfeEinstellung:40,41 · LeseberichtAbschnitt:106,111 · LfAbschnitt:66 · LfBereich:243 · PlanungAusSipla:103
 Depuis quand : déjà rouge à HF7 (e0d9a220c6, hf/1116), à hf/1117 47facd2c81 et à HF7d 8773ce4bae. Donc en prod depuis hf/1116. projektierung:modul = an en prod.
EFFET PROD : ergonomie seulement. Le bouton refuse sans infobulle. 0 effet sur données, envoi ou paie.
MA RECOMMANDATION : NE PAS éteindre projektierung:modul (cela retire tout le module pour 11 infobulles). M6.projektierung ajoute title={cond ? tt("…") : ""} sur les 11 boutons. Le sha passe chez moi (lot2 + globaux) et entre dans hf/1119 avec HF7e et a86b.
MÉTHODE : écart de méthode 4 encore. Mes verdicts HF7 à HF7d n'avaient pas les bancs globaux. Je l'inscris dans ECARTS. Les rejeux globaux continuent dans l'ordre (prod d'abord).

