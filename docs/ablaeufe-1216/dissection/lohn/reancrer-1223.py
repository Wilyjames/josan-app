# GARDES Z2 (23.12.2026, demandé par COORD4) — RÉANCRAGE D-LOHN de deux fichiers, base 630a1ddafe2 : le procédé de reancrer-1222.py, tel quel.
# Seul le diff des deux fichiers a été lu (lignes d'écran de S6 ; une ligne de garde). Aucune formule, aucun montant, aucune personne. Documentation seulement.
# Usage (racine du dépôt), UNE fois : python3 -I docs/ablaeufe-1216/dissection/lohn/reancrer-1223.py ; puis node …/lohn/zusammenfuehren.mjs
ALT = open("docs/ablaeufe-1216/dissection/lohn/reancrer-1222.py").read()
def setze(s, alt, neu):
    assert s.count(alt) == 1, alt
    return s.replace(alt, neu)
def lauf(ordner, name, befund):
    s = setze(ALT, 'F = "src/lib/woche.js"', f'F = "{ordner}{name}"')
    s = setze(s, 'B = "7c42b5186a"', 'B = "630a1ddafe2"')
    s = setze(s, 'KERN = {"src/lib/schichtKern.js:178": "src/lib/schichtKern.js:289"}', 'KERN = {"§": "§"}')
    # « fichier:56-100 » : le début et la fin ; le nom court d'un fichier à nom unique suit aussi
    kurz = "?" if name != "buero.js" else ""
    s = setze(s, 'RX = re.compile(re.escape(F) + r":(\\d+)(?!\\d)")', f'RX = re.compile(r"(?<![\\w/])(?:{ordner}){kurz}" + re.escape("{name}") + r":(\\d+)(?:-(\\d+))?(?!\\d)")')
    s = setze(s, 'lambda mo: ziel(int(mo.group(1)))', 'lambda mo: mo.group(0).split(":")[0] + ":" + ziel(int(mo.group(1))).split(":")[1] + ("-" + ziel(int(mo.group(2))).split(":")[1] if mo.group(2) else "")')
    s = s.replace("Nachgelesen 22.12", "Nachgelesen 23.12")
    a, b = s.index("BEFUND = ("), s.index("SONDER = {}")
    exec(s[:a] + "BEFUND = TEXT\n" + s[b:], {"TEXT": befund})
lauf("src/modules/lohn/components/", "PruefassistentPanel.jsx", "S6-PLANEN, clé josan:zwilling_eins_1223 : AN, le panneau montre la Vorschau du mois, un champ de question, un geste par cause et la mémoire des chantiers ; ils lisent les lignes et les points que ce panneau a déjà. AUS, rien n'est rendu. Aucune formule, aucun montant ne change.")
lauf("src/modules/lohn/", "buero.js", "vierAugenFehler refuse aussi le Zwilling comme deuxième personne (4687fb83808). Une garde de plus, aucune formule, aucun montant ne change.")
