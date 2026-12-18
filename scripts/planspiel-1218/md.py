import json, sys, collections
rows = json.load(open(sys.argv[1])); out = sys.argv[2]
NAME = {"K":"Kraftstoff","F":"Fuhrpark","M":"Material","U":"Unterkunft","FG":"Fahrgemeinschaft","A":"Anträge","B":"Baustelle","MA":"Mitarbeiter","PR":"Profil",
 "WP":"Wochenplan / Disposition","TB":"Tagesberichte / LN","PJ":"Projekte / Aufträge","VW":"Verwaltung / Dokumente","RE":"Kunden / Rechnungen / Finanzen","ST":"Statistik","QM":"QM",
 "SG":"Signale / Koordination","KO":"Kommunikation","ZW":"Zwilling (Maschinerie)","PAIE":"Paie"}
WER = {"WP":"P3","TB":"P3","PJ":"P3","VW":"P2","RE":"P2","ST":"P2","QM":"P2","SG":"P2","KO":"P2","ZW":"P2"}
L = []; w = L.append
by = collections.defaultdict(list)
for r in rows: by[r[4]].append(r)
st = collections.Counter(r[6] for r in rows)
w("# PLANSPIEL — inventaire des éléments cliquables et de leur intérieur (LOT 4 PLANSPIEL-2, 18.12.2026)")
w("")
w("Ordre de la Chefin (18.12) : « Chaque élément du Planspiel est un Planspiel en lui-même. » Pour chaque élément cliquable de la ville : l'intérieur (`src/modules/planspiel1215/lesen/innen/*`) qui le sert, ou **MANQUE** avec le propriétaire du lot qui le comblera.")
w("")
w("## 1. Méthode (vérifiable)")
w("")
w("- Source : `origin/reprise/pose-1217-l` @ 657fa6e8c1. La ville = `host/planspiel.gen.js` (généré par `scripts/planspiel-1215/app-bauen.mjs`). Les éléments = `lesen/fiche.gen.json#elemente` : **%d éléments**." % len(rows))
w("- Ce qui est cliquable (lu dans `planspiel.gen.js`) : `klick` → `PL.ruf(\"geh\", id)` ouvre la fiche d'un élément ; `PL.ruf(\"haus\", id)` montre sa maison. `viertelBauen()` : chaque élément non-lieu est une **maison** dans son quartier (`heim`) ; les **quartiers** sont les éléments typés (`typ` : profil, mensch, bahnhof, baustelle, bedingung, sammel, organ, turm, boden, kanal, aussen) ; les lignes du catalogue des Entscheidungen (`PL.kat()`) sont des maisons des quartiers de profil (`prof.<v0>`). Tout est donc cliquable : quartiers, maisons, lignes du catalogue.")
w("- Classement : script de règles explicites (mots-clés sur l'id, puis sur le nom pour les familles conceptuelles `as.` `ww.` `verh.` `uw.` `dossier.` `hand.` `kachel.` `weiche.` `fn.` `ber.`), relu à la main sur un échantillon par classe. Un classement automatique : à corriger élément par élément si un intérieur le contredit.")
w("- Régénérer : `git show origin/reprise/pose-1217-l:src/modules/planspiel1215/lesen/fiche.gen.json > f.json && python3 -I scripts/planspiel-1218/inventar.py f.json rows.json && python3 -I scripts/planspiel-1218/md.py rows.json docs/plan-1217/PLANSPIEL-INNEN-INVENTAR.md`.")
w("- Intérieurs existants (contrat `lesen/innen/_innen.js`) :")
w("  - PLANSPIEL-2 (`reprise/planspiel2-innen-1218` @ 190b33b7d6) : `kraftstoff.js`, `fuhrpark.js`, `material.js` ;")
w("  - PLANSPIEL-3 (`reprise/planspiel3-profile-1218` @ 1a0fa52ff9) : `baustelle.js`, `mitarbeiter.js`, `unterkunft.js`, `fahrgemeinschaft.js`, `antraege.js`, `profil/<16 profils>.js` (`profil/buchhaltung.js` = profil lohn : nom seul).")
w("  - Rien encore sur `pose-1217-l` : les intérieurs ne sont pas fusionnés dans la pose.")
w("")
w("## 2. Résumé")
w("")
w("| Statut | Éléments |"); w("|---|---|")
w("| servi par un intérieur existant | %d |" % st["DA"]); w("| **MANQUE** | %d |" % st["MANQUE"]); w("| paie : aucun intérieur, jamais | %d |" % st["PAIE"])
w("")
w("| Domaine | Éléments | Intérieur | Lot |"); w("|---|---|---|---|")
for c in ["K","F","M","U","FG","A","B","MA","PR","WP","TB","PJ","VW","RE","ST","QM","SG","KO","ZW","PAIE"]:
    n = len(by[c]);
    if not n: continue
    if c in WER: w("| %s | %d | **MANQUE** | %s |" % (NAME[c], n, WER[c]))
    elif c == "PAIE": w("| Paie | %d | aucun (paie intouchable) | — |" % n)
    else: w("| %s | %d | %s%s | fait |" % (NAME[c], n, by[c][0][5].split(" — ")[0] if c != "PR" else "profil/<p>.js (P3)", (" — partiel pour %d écran(s), voir §4" % sum(1 for r in by[c] if "partiel" in r[5])) if any("partiel" in r[5] for r in by[c]) else ""))
w("")
w("Partage des MANQUE (ordre COORD 18.12) : **PLANSPIEL-3** = Wochenplan/Disposition, Tagesberichte/LN, Projekte/Aufträge ; **PLANSPIEL-2** = Verwaltung/Dokumente, Kunden/Rechnungen/Finanzen, Statistik, QM, Signale/Koordination, Kommunikation, Zwilling (Maschinerie).")
w("")
def tab(titre, filt):
    sel = [r for r in rows if filt(r)]
    w("## " + titre + " (%d)" % len(sel)); w("")
    w("| Élément | Nom | Quartier | Intérieur |"); w("|---|---|---|---|")
    for r in sorted(sel): w("| `%s` | %s | %s | %s |" % (r[0], (r[1] or "—").replace("|","/"), r[3] or "—", ("**" + r[5] + "**") if r[6] == "MANQUE" else r[5]))
    w("")
tab("3. Les quartiers (lieux typés de la ville)", lambda r: bool(r[2]))
tab("4. Les écrans de l'app (`mod.*`, quartier « Fenster der App »)", lambda r: r[0].startswith("mod."))
tab("5. Les Signale (`sig.*`)", lambda r: r[0].startswith("sig."))
tab("6. Les Abläufe (`abl.*`) et les Vorgänge (`dossier.*`)", lambda r: r[0].startswith("abl.") or r[0].startswith("dossier."))
w("## 7. Les autres familles (maisons) — décompte par intérieur"); w("")
fam = collections.defaultdict(collections.Counter)
for r in rows:
    if r[2] or r[0].split(".")[0] in ("mod","sig","abl","dossier"): continue
    fam[r[0].split(".")[0]][r[4]] += 1
w("| Famille | Éléments | Intérieur (nombre) |"); w("|---|---|---|")
for f, c in sorted(fam.items(), key=lambda x: -sum(x[1].values())):
    w("| `%s.*` | %d | %s |" % (f, sum(c.values()), " · ".join("%s %d%s" % (NAME[k], n, " (MANQUE)" if k in WER else "") for k, n in c.most_common())))
w("")
w("Lignes du catalogue des Entscheidungen (`PL.kat()`, maisons sans id dans les quartiers de profil) : servies par `profil/<p>.js` (P3) ; celles du profil lohn : nom seul.")
w("")
w("## 8. Plan des MANQUE")
w("")
w("PLANSPIEL-3 : `wochenplan.js` (Wochenplan / Disposition, Bahnhöfe g2–g3, « Die nächsten Tage »), `tagesberichte.js` (Tagesberichte / LN, g4–g5), `projekte.js` (Projekte / Aufträge, g1, LV).")
w("")
w("PLANSPIEL-2, dans cet ordre (un fichier, une clé AUS `planspiel:innen_<x>_1218`, un PRÊT par intérieur) :")
w("1. `signale.js` — Signale / Koordination : la file des signaux et leurs destinataires, Ausnahmen, Ketten, Aufgaben, Eskalation (lecteur existant `lesen/signale.js` comme source) ;")
w("2. `qm.js` — QM : Nichtkonformitäten, Audits, Schulungen, Unterweisungen, Einweisungen, Pflichten vor Einsatz (aucun motif, aucun détail médical : « fällig » / « erledigt » seulement) ;")
w("3. `finanzen.js` — Kunden / Rechnungen / Finanzen + Statistik : Ausgangs- et Eingangsrechnungen, Mahnungen, Storno, Bahnhöfe g6–g7 (aucun montant de paie ; les montants de facture seulement si l'écran d'origine les montre au profil) ;")
w("4. `verwaltung.js` — Verwaltung / Dokumente : Stammdaten, Postfach, Dokumente, Nachweise (échéances), Neueinstellung, Austritt ;")
w("5. `kommunikation.js` — Kommunikation : Dispoteam (msgs), Kanäle, Stimme ;")
w("6. `zwilling.js` — la machinerie du Zwilling, un intérieur par quartier (Organe `org.*`, Regler `zw.tuerme`, `netz`, `kat`, `ort.zeit`, `ort.umsetzung`, `rk.stoerung`, `ort.fenster`) : sources = lecteurs existants (`regelkreis.js`, `pupitre.js`, `ablaeufe.js`, `laeuft.js`, `signale.js`).")
w("")
w("Paie (%d éléments) : aucun intérieur, jamais ; un clic y montre le nom seul." % len(by["PAIE"]))
w("")
w("## 9. Annexe — chaque élément, par intérieur"); w("")
for c in ["K","F","M","U","FG","A","B","MA","PR","WP","TB","PJ","VW","RE","ST","QM","SG","KO","ZW","PAIE"]:
    if not by[c]: continue
    w("**%s%s (%d)** : %s" % (NAME[c], " — MANQUE " + WER[c] if c in WER else "", len(by[c]), ", ".join("`%s`" % r[0] for r in sorted(by[c]))))
    w("")
open(out, "w").write("\n".join(L) + "\n")
print(len(L))
