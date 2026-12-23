# GARDES Z2 23.12.2026 (tête Zwilling et Josan) — RÉANCRAGE D1, base 630a1ddafe2 (production h96) : le procédé de d1-reancrer-1223.py, tel quel,
# avec d'autres fichiers. Les cinq diffs ont été lus en entier le 23.12. Aucun fichier de paie ouvert.
# Usage (racine du dépôt), UNE fois : python3 -I docs/ablaeufe-1216/dissection/d1-reancrer-1223b.py ; puis node …/d1-registre.mjs ; node …/d1-nachlesen.mjs
import re
B = "630a1ddafe2"
E, K = "src/modules/einsatzsteuerung/components/", "clé josan:zwilling_eins_1223 : "
BASES = {
 E + "AssistentPanel.jsx": (B, K + "AN, l'hôte donne `machbar` et useTagUrteile juge les candidats (véhicule, trajet, lit) ; qui ne peut pas venir sort de la liste et sa raison se lit dessous (KommtNicht) ; AUS, machbar = null, la liste d'hier. Aucune écriture nouvelle, onEinplanen reste le seul geste."),
 E + "PlanungsPanel.jsx": (B, K + "AN, le Vorschlag et l'Ersatz passent par le juge et se calculent par morceaux (inRuhe) ; le champ comprend d'autres phrases (SatzAntwort) et leurs gestes passent par les portes de l'hôte (onUebernehmen, onKastenAnlegen, onDuplizieren, onWocheKopieren, onStrategie). Le relais peut partir par josanRelaisStellen (josanRelaisAn). AUS, le code d'hier."),
 E + "PlanungsVergleich.jsx": (B, K + "AN, variantes et « was wäre wenn » se calculent par morceaux avec le juge ; kilomètres et nuits se lisent, sinon « nicht gelesen » ; « Merken » garde une variante (useGemerkt). AUS, « nicht berechnet » comme hier. Rien n'est écrit dans le plan."),
 "src/modules/ma-design/MaHeuteTor.jsx": (B, K + "AN et avec les données, MaAbend (« Geändert », le soir) se pose au-dessus de la page ; AUS, la page d'hier seule. Affichage, aucune écriture."),
 "src/modules/maDesign2/stil.js": (B, "deux règles de style pour les avatars d'une même équipe (écart et anneau, thème clair). Aucun code."),
}
src = open("docs/ablaeufe-1216/dissection/d1-reancrer-1223.py").read()
a, b = src.index("BASES = {"), src.index("SCHON_HEAD = set()")
body = src[:a] + "BASES = NEU\n" + src[b:]
assert body.count('"Nachgelesen 23.12" not in c') == 1
exec(body.replace('"Nachgelesen 23.12" not in c', '"Diff seit 630a1ddafe2" not in c'), {"NEU": BASES})
