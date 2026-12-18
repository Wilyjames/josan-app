import json, re, sys, collections
e = json.load(open(sys.argv[1]))['elemente']
PROFILE = ["chefin","einsatzleiter","fahrgemeinschaft","fuhrpark","kraftstoff","lnb","lohn","master","material","mitarbeiter","projektmanager","qm","statistiker","teamleiter","unterkunft","verwaltung"]
DA = {  # intérieurs existants
 "K": "kraftstoff.js (P2)", "F": "fuhrpark.js (P2)", "M": "material.js (P2)",
 "U": "unterkunft.js (P3)", "FG": "fahrgemeinschaft.js (P3)", "A": "antraege.js (P3)",
 "B": "baustelle.js (P3)", "MA": "mitarbeiter.js (P3)", "PR": "profil/<p>.js (P3)",
 "SG": "signale.js (P2)", "RE": "finanzen.js (P2) — factures et recettes seulement",
 "ZW": "zwilling.js (P2) — intérieur de la famille (quartier) de l'élément",
 "WP": "wochenplan.js (P3)", "TB": "berichte.js (P3)", "PJ": "projekte.js (P3)",
 "QM": "qm.js (P3)", "VW": "verwaltung.js (P3)", "KO": "kommunikation.js (P3)",
}
MANQUE = {
 "WP": ("P3", "Wochenplan / Disposition"), "TB": ("P3", "Tagesberichte / LN"), "PJ": ("P3", "Projekte / Aufträge"),
 "VW": ("P3", "Verwaltung / Dokumente"), "ST": ("P2", "Statistik"), "ER": ("—", "Eingangsrechnungen : aucune source dans l'app"),
 "QM": ("P3", "QM"), "KO": ("P3", "Kommunikation"),
}
REGELN = [  # (code, regex sur l'id ; ou sur le nom pour les familles conceptuelles)
 ("QM", r"qualitaet|sicherungsplan"),
 ("WP", r"abwesenheit_ersatz|kette\.abwesenheit"),
 ("PJ", r"neue_baustelle"),
 ("PAIE", r"lohn|loehne|monat_nicht_abschliessbar"),
 ("K", r"kraftstoff|tank|fuel|beleg|lex"),
 ("F", r"fahrzeug|\.fz|fuehrerschein|strafzettel|fuhrpark"),
 ("M", r"material|bestand|miet|matverfolgung|psa|lager"),
 ("U", r"unterkunft"),
 ("FG", r"fahrgemeinschaft|\.fahrt|fahrt_|\.fg|mitfahr|ter\.licht"),
 ("A", r"antr|urlaub|vorschuss|tausch|auslagen|mitarbeitergespraech|abwesen|einreichen"),
 ("B", r"^bs\.|baustelle|schicht_problem"),
 ("TB", r"(^|[._])ln($|[._])|tagesbericht|bericht|durchfuehrung|checkliste|anschlaege|bautagebuch|^g4|^g5"),
 ("PJ", r"projekt|auftrag|nachtrag|ausschreibung|angebot|^lv|^g1"),
 ("WP", r"plan|woche|unbest|bestaetig|^mod\.wa$|verfuegbarkeit|planbar|schicht|gleis|^g2|^g3"),
 ("RE", r"rechnung|finanz|rentab|defizit|kosten|bilanz|monat|quartal|(^|[._])ust|steuer(?!ung)|jahresabschluss|konto|buchhaltung|statzuord|eingang|^g6|^g7"),
 ("ST", r"statist|statkosten"),
 ("QM", r"qm|audit|schulung|unterweis|^sig\.nk_|nichtkonform|qualitaet|sicherung|einweisung|pflicht|medizin|notation|ziele$|kontrolle|unfall|aushang"),
 ("VW", r"dokument|stamm|postfach|speicher|verwaltung|neueinstellung|austritt|nachweis|person_regel|altfall"),
 ("KO", r"msgs|kanal|stimme|komm|chat"),
 ("SG", r"^sig\.|todos|koord|entscheid|lage|cockpit|ueberwachung|verlauf|^kette|aufgabe|^esk|^frist|^aus(\.|$)|^karte|^stoer|^ev\.|^start\."),
 ("MA", r"^ter\.|^ma\.|mein_zwilling"),
]
def klasse(k, v):
    m = re.match(r"^(hebel|ziel|karte|gewicht|matrix|ver)\.([a-z]+)(\.|$)", k)
    if k.startswith("prof."):
        p = k[5:]
        if p == "lohn": return "PR", "profil/buchhaltung.js (P3) — nom seul, aucun contenu de paie"
        if p in PROFILE: return "PR", f"profil/{p}.js (P3)" + (" + mitarbeiter.js (P3)" if p == "mitarbeiter" else "")
        return "ZW", None
    if m and m.group(2) in PROFILE + ["einsatzleitung"]:
        p = "einsatzleiter" if m.group(2) == "einsatzleitung" else m.group(2)
        if p == "lohn": return "PAIE", None
        return "PR", f"profil/{p}.js (P3)"
    for code, rx in REGELN:
        if re.search(rx, k): return code, None
    nom = (v.get("name") or "").lower()
    if re.match(r"^(as|ww|verh|uw|dossier|hand|kachel|weiche|fn|ber)\.", k):
        for code, rx in REGELN:
            if code in ("B",) : continue
            if re.search(rx, nom): return code, None
    return "ZW", None
PARTIEL = {   # COORD 19:58 « combler les partiels » : servis en entier
 "mod.fzkosten": "fuhrpark.js (P2) — Kfz-Kosten (art, Betrag, Datum ; Lohn/Abzug/Bußgeld écartés)",
 "mod.fzversicherung": "fuhrpark.js (P2) — Versicherungen (Beitrag, Laufzeit, Status ; jamais la Nummer)",
 "mod.fzadac": "fuhrpark.js (P2) — ADAC (ja/nein, bis ; jamais la Nummer)",
 "mod.fzpostfach": "fuhrpark.js (P2) — Fahrzeugpostfach (art et date ; ni titre, ni fichier, ni nom)",
 "mod.fzfahrten": "fuhrpark.js (P2) — Fahrten (somme par véhicule ; jamais la liste des trajets)",
 "mod.psakleidung": "material.js (P2) — PSA & Kleidung (Bestand, Ausgaben, Größen agrégées ; jamais de nom lié à une taille)",
}
KEIN = {   # aucun intérieur, décidé (COORD 19:58)
 "mod.fzfuehrerschein": "kein Inneres : persönliches Dokument",
 "mod.kosten": "kein Inneres (Lohnanteil) — StatistikBereich mêle Lohnkosten (lohnkosten.js, firmenkosten.js)",
 "mod.statkosten": "kein Inneres (Lohnanteil) — Kostenmodell avec Lohnkosten-Ablage",
 "mod.defizit": "kein Inneres (Lohnanteil) — defizitAnalyse lit les Lohnkosten",
 "mod.rentab": "kein Inneres (Lohnanteil) — rentabilitaetGesamt intègre l'agrégat Lohn (les factures restent dans finanzen.js)",
 "mod.statzuord": "kein Inneres (Lohnanteil) — Zuordnung des coûts avec Lohnkosten",
}
UMLEITEN_ER = {"abl.eingangsrechnung"}
UMLEITEN = {"mod.konto": "VW", "fuehrerschein_laeuft_ab": None}
FAMILIEN_QUARTIERE = {"org.sinne","org.haende","org.stimme","org.gedaechtnis","org.sim","org.voraus","org.vorschlag","zw.tuerme","netz","kat","ort.zeit","ort.umsetzung","rk.stoerung","ort.fenster","ort.kanal"}
rows = []
for k, v in e.items():
    c, wer = klasse(k, v)
    if k in UMLEITEN and UMLEITEN[k]: c, wer = UMLEITEN[k], None
    if k in PARTIEL: wer = PARTIEL[k]
    if c not in DA and c != "PAIE" and v.get("heim") in FAMILIEN_QUARTIERE:   # maison d'un quartier du Zwilling : zwilling.js la sert
        c, wer = "ZW", "zwilling.js (P2) — maison du quartier " + v.get("heim")
    if k in KEIN: dienst, status = KEIN[k], "KEIN"
    elif k in UMLEITEN_ER: c, dienst, status = "ER", f"MANQUE → {MANQUE['ER'][1]}", "MANQUE"
    elif not v.get("heim") and not v.get("typ"): dienst, status = "pas de maison dans la ville (heim vide : viertelBauen le saute) — fiche seule", "NK"
    elif c == "PAIE": dienst, status = "aucun intérieur : paie intouchable", "PAIE"
    elif c in DA: dienst, status = wer or DA[c], "DA"
    else: dienst, status = f"MANQUE → {MANQUE[c][0]} : {MANQUE[c][1]}", "MANQUE"
    rows.append((k, v.get("name") or "", v.get("typ") or "", v.get("heim") or "", c, dienst, status))
json.dump(rows, open(sys.argv[2], "w"), ensure_ascii=False)
cnt = collections.Counter(r[6] for r in rows); print(cnt)
print(collections.Counter(r[4] for r in rows))
