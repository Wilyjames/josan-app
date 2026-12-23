# C2-ROUGES-SUITE 23.12.2026 (h96) — die Schreibstellen der neuen Dateien (Plan 1222), am Code gelesen, in D5-erzeugt.json.
# Wiederholbar : eine id, die schon da ist, wird ersetzt. Danach : node …/d5bis/zusammenfuehren.mjs
import json
p = "docs/ablaeufe-1216/dissection/d5bis/D5-erzeugt.json"
raw = open(p).read(); d = json.loads(raw)
H = "src/modules/planspiel1215/host/"
def g(id, titel, schreibt, ecran, recht, wo, folge=(), signale=(), profil="chefin", notiz=None):
    return {"id": id, "titel": titel, "schreibt": schreibt, "ecran": ecran, "ausloeser": "clic", "profil": profil, "recht": recht, "peutAussi": [], "folge": list(folge), "signale": list(signale), "fuer": None, "notiz": notiz, "aktiv": True, "wo": wo}
S = H + "plan1222/regler/schreiben.js"; HP = H + "plan1222/hand/planPorten.js"
NEU = [
 g("plan1222.regler_schreiben", "Einen Regler im Planspiel setzen", "je Sorte die Funktion der App : bedingungSetzen, profilSetzen, traegerSetzen, zeileSetzen (keine eigene Tabelle)", "Planspiel › Einstellen", f"{S}:130", [f"{S}:{n}" for n in (66, 73, 76, 77)], notiz="Der Server urteilt ; die Seite liest den Wert vorher neu."),
 g("plan1222.einfach_uebernehmen", "Entwurf übernehmen oder rückgängig machen", "über die Porten des Einstellens (plan1222/regler/schreiben.js)", "Planspiel › Einstellen (einfach)", f"{H}einstellen/einfach1222/lage.js:88", [f"{H}einstellen/einfach1222/lage.js:{n}" for n in (92, 107)]),
 g("plan1222.hand_einplanen", "Person einplanen oder herausnehmen (Glocke, Verlauf)", "Wochenplan über planSchreibenTuer / planZuruecknehmenTuer ; Verlauf ; Glocke « Aus Schicht entfernt » nur nach einer Zusage", "Planspiel › Plan (Hand)", f"{HP}:25", [f"{HP}:{n}" for n in (18, 55)], signale=[f"{HP}:55 Glocke « schicht_entfernt »"], profil="einsatzleiter"),
 g("plan1222.auftrag_an_disposition", "Machbarkeit eines Auftrags an die Disposition geben", "Glocke an die Einsatzleitung, ohne Namen", "Planspiel › Neuer Auftrag", f"{H}plan1222/projekt/auftragNachweis1222.js:65", [f"{H}plan1222/projekt/auftragNachweis1222.js:63"], signale=[f"{H}plan1222/projekt/auftragNachweis1222.js:63 Glocke « mitteilung »"], profil="einsatzleiter"),
 g("plan1222.autopilot_stufe", "Autopilot-Stufe in der Stadt setzen", "RPC zwilling_autonomie_setzen über reglerPorten().autonomieSetzen", "Planspiel › Stadt › Autopilot", f"{H}plan1222/ville-autopilot/lesen.js:37", [f"{H}plan1222/ville-autopilot/VilleAutopilot.jsx:57", f"{H}plan1222/ville-autopilot/lesen.js:37"]),
]
TECH = [
 {"titel": "localStorage planspiel:ville_modi_besuch_1222 (ville-modi/stadt.jsx)", "grund": "Abdruck « seit deinem letzten Besuch » dieses Geräts, ohne fachliche Wirkung", "wo": [H + "plan1222/ville-modi/stadt.jsx:28"]},
 {"titel": "P.zurueck in belegeHoeren (ville-uploads/hoeren.js)", "grund": "hört, wenn die Seite wieder sichtbar wird (visibilitychange) ; schreibt nichts, nur der Name gleicht einer Porte", "wo": [H + "plan1222/ville-uploads/hoeren.js:28"]},
 {"titel": "P.zurueck in hoeren (wirtschaft/frisch.js)", "grund": "hört, wenn die Seite wieder sichtbar wird (visibilitychange), und liest die Kosten neu ; schreibt nichts, nur der Name gleicht einer Porte", "wo": [H + "plan1222/wirtschaft/frisch.js:47"]},
]
ids = {x["id"] for x in NEU}; tit = {x["titel"] for x in TECH}
d["gestes"] = [x for x in d["gestes"] if x["id"] not in ids] + NEU
d["techniques"] = [x for x in d["techniques"] if x["titel"] not in tit] + TECH
F = "src/modules/zwillingRegler/etape7/stand.js:62"
treffer = [x for x in d["gestes"] if "zwilling_frist_setzen" in x["schreibt"] and any("etape7/stand.js" in w for w in x["wo"])]
assert treffer, "Geste der Frist nicht gefunden"
for x in treffer:
    if F not in x["wo"]: x["wo"].append(F)
for ind in (1, 2):
    for nl in ("\n", ""):
        if json.dumps(json.loads(raw), ensure_ascii=False, indent=ind) + nl == raw:
            open(p, "w").write(json.dumps(d, ensure_ascii=False, indent=ind) + nl); print("ok", len(NEU), len(TECH), [x["id"] for x in treffer]); raise SystemExit
raise SystemExit("Format")
