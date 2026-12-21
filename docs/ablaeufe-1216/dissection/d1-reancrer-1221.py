# C2-ROUGES-SUITE p6 (21.12.2026, prod ea05d52206) — RÉANCRAGE D1, même procédé que d5bis/reancrer-1220.py et reancrer-1219c.py.
# Depuis la dernière lecture D1 (d1-lecture/*.json au 16.12, d1-nachlesen-1218-mz.json au 18.12), 8 fichiers lus du périmètre D1
# ont changé ; 5 fichiers sont NOUVEAUX dans le périmètre (d1-inventar.mjs#dateien).
#  · fichiers changés : git diff de LEUR base de lecture (la version que le registre a lue, retrouvée par git log du registre et
#    du fichier : même nombre de lignes) jusqu'à HEAD ; tranches reportées et étendues jusqu'à la dernière ligne ; chaque tranche
#    touchée par un hunk reçoit le constat « Nachgelesen 21.12 (Diff seit <base>): … » (ce que le code change, relu dans le diff).
#    Les renvois « fichier:ligne » sont reportés par le même calcul dans d1-lecture/*.json, d1-nachlesen-1218-*.json, D1.json,
#    D1.md et d1-teile/*.json — sauf bestaetigung/repository.js dans D1.json / D1.md / d1-teile : déjà recalés sur HEAD par
#    9dfd113e2c (K-TOUT-1b, 20.12 ; depuis, le fichier n'a plus bougé).
#  · fichiers nouveaux : lus en entier (Read, ligne 1 à la dernière) ; leurs tranches et constats sont posés dans le lot
#    d1-lecture/nachlesen1221.json (écrit ici), puis registre-lecture-d1.json et perimetre-d1.txt se refont par d1-registre.mjs.
# Aucun fichier de paie (d1-nachlesen.mjs#PAIE) n'est dans ces 13 fichiers.
# Usage (racine du dépôt) : python3 -I docs/ablaeufe-1216/dissection/d1-reancrer-1221.py
#   puis : node docs/ablaeufe-1216/dissection/d1-registre.mjs ; node docs/ablaeufe-1216/dissection/d1-nachlesen.mjs (→ 0 manque)
import json, re, subprocess, glob, os
H = "docs/ablaeufe-1216/dissection"
N = "Nachgelesen 21.12 (Diff seit {b}): "
M = "src/modules/"
# fichier → (base de la dernière lecture, constat du diff relu)
BASES = {
 M + "bestaetigung/logic.js": ("e43a16ee02", "L9 SCHICHT-KERN (7c42b5186a, 21.12) : sKey et gehoertZu déplacées mot pour mot dans lib/schichtKern.js, réexportées en tête (même nom, même corps) ; alleSchichtenVon délègue à alleSchichtenVonKern(week, name, maId, weekEinsaetze) — même filtre zaehlt/unbestaetigt + gehoertZu + maId d'hier, et sous ma:sicht_nur_ich_1219 AN en plus meineId et un champ maId par Schicht. I157d (de9830d913, 19.12, ma:sicht_nur_ich_1219, AUS : même référence) : imports nurIchAn/meineId (maHeute/nurIch1219.js) ; nouvelle eigeneSchichtenVon(alle, maId) : AN, ne garde que les Schichten dont la case porte le maId de l'appelant (une Schicht sans champ maId passe) ; optimistischeAntwort ne déplie la confirmation v1 que sur eigeneSchichtenVon(alleSchichtenVon(…), e.maId). Pur, aucune écriture."),
 M + "bestaetigung/repository.js": ("3529e6f760", "C2 I161b (1a81538f91, 19.12) : kv.list, après setBestaetigungsTor, pose aussi appTorSetzen({ bestaetigungsTorGeladen: true }) (modules/v2/kern/appTor.js) dans le même try (hors app : rien). I157d (de9830d913, ma:sicht_nur_ich_1219, AUS = rien) : import eigeneSchichtenVon ; antwort (geste du MA lui-même : non stellvertretend, quelle « app ») et wocheBestaetigen (non stellvertretend) filtrent alleSchichten par eigeneSchichtenVon(…, maId) AVANT de déplier la confirmation v1 ; procuration et gestes Dispo inchangés. Mêmes écritures KV/RPC qu'avant, aucun nouvel appel d'écriture."),
 M + "einsatzsteuerung/components/PlanungsPanel.jsx": ("3759a68df1", "fix:planungspanel_1218 (f79f50541d, d697906225, 57b8c556cc ; AUS : rien) : ① « Alle übernehmen » passe par alleBisZumErstenNein (planungsPanel1218.js) — s'arrête au premier refus de onUebernehmen, état alleStopp, ligne role=status « Angehalten … Nicht eingetragen … » (data-anker planung.alle-gestoppt) ; ② la porte du Zwilling (onZwillingBereit) s'enregistre une fois au montage et lit le dernier état par useRef (zwAktuell) au lieu d'être reposée à chaque rendu ; ③ satzHoeren : le panneau déjà monté reprend la phrase que l'Assistent dépose (satzAbholen, postNeu, setSatz, tiroir ouvert). concept l.250 (5ecefc1f52, concept:v2_tausch_verlauf_1220, AUS : null) : tauschVerlaufDazu() rendu en bas du panneau ; fix:wochenplan_assistent_oben_1220 (05450dae4e, AUS : le rendu d'hier) : AN, le panneau entre dans AssistentOben (portail sous la barre des jours au téléphone), la carte Tausch reste hors de la ligne. Les écritures restent celles des portes de l'hôte (onUebernehmen, onZuruecknehmen, onKastenAnlegen) : aucun nouvel appel d'écriture."),
 M + "einsatzsteuerung/meineSchicht.js": ("68910c1afe", "I157d (de9830d913, 19.12, ma:sicht_nur_ich_1219) : import nurIchAn ; istMeineSchicht : quand la case et la fiche ne portent pas toutes deux un maId, AN rend false (plus de repli au nom), AUS le nom comme hier. Pur, aucune écriture."),
 M + "koordination/repository.js": ("3aab8f456e", "RACCORD 19.12 (01c42051d0, ziele-pglite ⑨) : en fin de module, import zieleQuellePorteSetzen (tagesbericht/zieleQuelle.js) et pose de la porte (drole) => koordinationRepository.uebersicht({ drole }) au chargement : Tagesbericht lit les Ziele par elle sans nommer Koordination. Lecture seule, aucune écriture."),
 M + "ma-suche/mq.js": ("563cd74026", "fix:ma_suche_ersatz_1218 (f79f50541d, caa66962ea ; AUS) : MQ_SUCHE.blatt n'est plus câblé à true : getter suchBlattAn() qui lit readFromKarte()[« fix:ma_suche_ersatz_1218 »] (lib/schalterKarte.js) — « an » → false (repli MaSearch), clé absente, autre valeur ou carte illisible → true comme hier. Lecture de la carte des clés seulement."),
 M + "maHeute/components/DeinStand.jsx": ("e404b39bb1", "I156 / I157c (1b043a9add, 90378ec428 ; ma:sicht_nur_ich_1219, AUS : rien) : useMaKetteDaten passe par maHeute/nurIch1219.js — la prochaine Schicht par eigeneEinsaetze(nextShifts(…), meId), la Fahrgemeinschaft par eigeneFahrgemeinschaften(fgListe, meId, name) avant fgDerSchicht, le véhicule par eigenesFahrzeug(meinFahrzeug(…), meId) (protocole sans id ou à l'id d'un autre : pas le mien), l'Unterkunft par eigeneUnterkuenfte(ukQ.data, meId) avant maUnterkunftAm. Lecture seule, profil mitarbeiter."),
 M + "maHeute/logic.js": ("62006825d6", "fix:zeit_berlin_ma_1218 (6f4d11032c, AUS = rien) : wocheMoSo prend la semaine lundi–dimanche de Berlin (berlinLokalMittag) et range les Schichten par schichtTagBerlin. I157c (90378ec428, ma:sicht_nur_ich_1219, AUS = rien) : meineSchicht exige le nom ET meineId(case, fiche) ; ohneHomonymSchichten rend [] sans fiche et s'applique sans les deux clés d'avant ; fgDerSchicht reconnaît la Fahrgemeinschaft par le maId seul (clé et absagen sans le nom). R-MA1 (553798cb01) : wocheMoSo marque chaque jour ohneId quand une case à son nom ou le compte n'a pas de maId (WocheKarte dit « nicht gelesen », jamais « frei »). Pur, aucune écriture."),
}
SCHON_HEAD = {M + "bestaetigung/repository.js"}   # dans D1.json / D1.md / d1-teile : déjà sur HEAD (9dfd113e2c)
ALLE = list(BASES)

def hunks(f):
    out = subprocess.run(["git", "diff", "-U0", BASES[f][0], "HEAD", "--", f], capture_output=True, text=True, check=True).stdout
    return [tuple(int(x) if x else 1 for x in m) for m in re.findall(r"^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@", out, re.M)]
def mapper(hs, ende=False):
    def m(n):
        d = 0
        for (a, la, b, lb) in hs:
            if la == 0:
                if n > a: d += lb
                continue
            if n >= a + la: d += lb - la; continue
            if n >= a:
                if la == lb: return n - a + b
                return (b + max(lb, 1) - 1) if ende else b   # ligne remplacée : début du bloc nouveau (fin de tranche : sa fin)
        return n + d
    return m
H_, MAP, MAPE, TOTAL = {}, {}, {}, {}
for f in ALLE:
    H_[f] = hunks(f); MAP[f] = mapper(H_[f]); MAPE[f] = mapper(H_[f], True); TOTAL[f] = sum(1 for _ in open(f))

def rx(fs): return re.compile("(" + "|".join(re.escape(f) for f in sorted(fs, key=len, reverse=True)) + r"):(\d+)")
RX_ALLE, RX_OHNE = rx(ALLE), rx([f for f in ALLE if f not in SCHON_HEAD])
def ersetzen(s, R): return R.sub(lambda mo: f"{mo.group(1)}:{MAP[mo.group(1)](int(mo.group(2)))}", s)
def dump(j, raw, text=None):
    for ind in (1, 2):
        for nl in ("\n", ""):
            if json.dumps(json.loads(raw), ensure_ascii=False, indent=ind) + nl == raw: return json.dumps(j, ensure_ascii=False, indent=ind) + nl
    # registre mis en page à la main (d1-lecture/bestdurch1.json : une entrée « "<f>": { "lignes": N, "tranches": [ » puis une
    # tranche par ligne) : seuls les blocs des fichiers touchés sont réécrits dans la même mise en page, le reste du texte reste.
    t = text
    for f, e in j.get("fichiers", {}).items():
        if f not in BASES: continue
        mo = re.search(r'^(\s*)' + re.escape(json.dumps(f)) + r': \{ "lignes": \d+, "tranches": \[\n(.*?)\n(\s*)\]\}', t, re.M | re.S)
        if not mo: raise SystemExit(f"format non reproductible : {f}")
        ein = mo.group(1) + " "
        zeilen = ",\n".join(f"{ein}[{a}, {b}, {json.dumps(c, ensure_ascii=False)}]" for a, b, c in e["tranches"])
        t = t[:mo.start()] + f'{mo.group(1)}{json.dumps(f)}: {{ "lignes": {e["lignes"]}, "tranches": [\n{zeilen}\n{mo.group(3)}]}}' + t[mo.end():]
    if json.loads(t) != j: raise SystemExit("mise en page à la main : le texte réécrit ne redonne pas le registre")
    return t

geaendert = []
# 1) renvois « fichier:ligne » des sorties de D1 (texte remplacé : le format reste)
for p in [f"{H}/D1.json", f"{H}/D1.md"] + sorted(glob.glob(f"{H}/d1-teile/*.json")):
    raw = open(p).read(); neu = ersetzen(raw, RX_OHNE)
    if p.endswith(".json"): json.loads(neu)
    if neu != raw: open(p, "w").write(neu); geaendert.append(p)
# 2) registres de lecture : renvois reportés, tranches reportées / étendues, constat sur chaque tranche touchée
for p in sorted(glob.glob(f"{H}/d1-lecture/*.json")) + sorted(glob.glob(f"{H}/d1-nachlesen-1218-*.json")):
    raw = open(p).read(); alt = json.loads(raw)
    j = json.loads(ersetzen(raw, RX_ALLE)); F = j.get("fichiers", {})
    for f in [f for f in F if f in BASES]:
        e = F[f]; hs = H_[f]; tr = sorted(e["tranches"], key=lambda t: t[0]); neu = []
        for i, (a, b, c) in enumerate(tr):
            na = 1 if i == 0 else neu[-1][1] + 1
            nb = TOTAL[f] if i == len(tr) - 1 else max(na, MAPE[f](b))
            trifft = any(h[2] <= nb and h[2] + max(h[3], 1) - 1 >= na for h in hs)
            if trifft and "Nachgelesen 21.12" not in c: c = c + " · " + N.format(b=BASES[f][0]) + BASES[f][1]
            neu.append([na, nb, c])
        e["lignes"] = TOTAL[f]; e["tranches"] = neu
    if j != alt:
        aus = dump(j, raw, ersetzen(raw, RX_ALLE)); open(p, "w").write(aus); geaendert.append(p)

# 3) fichiers NOUVEAUX du périmètre : lus en entier, un constat réel par tranche
NEU = {
 M + "abwesenheit/aenderungMaId.js": [
  [1, 12, "En-tête ROUGES 1218 « abwesenheit maId » : la demande d'Änderung (T06, abwesenheitAenderungTor.aenderungBeantragen de repository.js) était gardée « fremd » par le NOM seul — deux fiches au même nom, l'une pouvait demander la réduction ou l'annulation de l'Urlaub accordé de l'autre. Clé fix:abwesenheit_fremd_maid_1218 (AUS) ; sous AN, en plus de la garde du nom et seulement si la ligne porte un maId ; le serveur juge pareil (migration 20261218470000)."],
  [13, 34, "Code : imports schalterAn (data/backendFlag.js), sGet (lib/storage.js), fichenDesNamens (zurueckziehenMaId.js) ; AENDERUNG_MAID_SCHALTER et aenderungMaIdAn (« an » strict, erreur → false). aenderungFicheFremd({ antrag, maId }) : AUS, pas d'antrag ou ligne sans maId → false (la porte d'hier) ; sinon « ich » = le maId de la session, à défaut la fiche UNIQUE du nom lue dans app:stammdaten (sGet, lecture seule ; homonymes sans maId de session → ich vide) ; rend true (refus « fremd ») si ich est vide ou ≠ antrag.maId. Profil mitarbeiter (sa propre demande). Aucune écriture."],
 ],
 M + "einsatzsteuerung/assistentOben1220.jsx": [
  [1, 13, "En-tête HOTFIX 21.12 (ordre n°137) : clé client fix:wochenplan_assistent_oben_1220 ; AN au téléphone en portrait, la ligne du Planungsassistent (titre, compteur, tiroir) est montée par un portail React dans un conteneur posé juste après la barre des jours (.wm-tage-leiste), avant les Baustellen ; les autres dépliants restent en bas ; App.jsx et la grille ne sont pas touchés ; au bureau rien ne bouge ; AUS : rien appelé. Affichage seul."],
  [14, 35, "Imports useLayoutEffect/useState, createPortal, schalterAn (lib/schalterKarte.js) ; ASSISTENT_OBEN_SCHALTER ; assistentObenAn (« an » strict, erreur → false) ; tageLeiste(doc) : querySelector('[data-anker=\"plan\"] .wm-tage-leiste') ou null, ne lève pas ; nachDerLeiste(host, doc) : insertBefore du conteneur juste après la barre (seulement s'il n'y est pas déjà), true si la barre existe. DOM seulement, aucune donnée lue ni écrite."],
  [36, 53, "Composant AssistentOben({ telefon, children }) : au téléphone, useLayoutEffect crée un div « dispo-falten no-print » (data-anker wochenplan.assistent-oben), le pose sous la barre des jours, et un MutationObserver sur document.body le repose quand la grille se remonte (semaine, densité) ; nettoyage : disconnect et retrait du nœud. Rend createPortal(children, conteneur) ou, sans barre trouvée / au bureau, children sur place. Aucune écriture de données."],
 ],
 M + "einsatzsteuerung/planungsPanel1218.js": [
  [1, 11, "En-tête REPRISE 18.12 (lot DÉFAUTS) : clé client fix:planungspanel_1218 (fiche docs/schalter/fix-planungspanel-1218.md), issue des constats de lecture D1 (V2-MZ) sur le Planungsassistent : ① « Alle übernehmen » s'arrête au premier refus de l'hôte et le dit ; ② la porte du Zwilling enregistrée une fois. AUS : l'app d'hier. Pur, ne lève jamais."],
  [12, 32, "Code : schalterAn (lib/schalterKarte.js) ; PLANUNGSPANEL_SCHALTER ; planungsPanelFixAn (« an » strict, erreur → false) ; alleBisZumErstenNein(zeilen, uebernehmen) : boucle SÉQUENTIELLE (await ligne par ligne), une ligne passe seulement si uebernehmen rend exactement true (exception = refus) ; au premier refus rend { uebernommen, gesamt, abgelehnt: z } et les suivantes ne partent pas ; sinon abgelehnt null. Pur : l'écriture est celle du uebernehmen de l'appelant (PlanungsPanel → onUebernehmen de l'hôte, profil einsatzleiter)."],
 ],
 M + "koordination/gfCockpitSchnell1220.js": [
  [1, 7, "LENTEUR ACCUEIL 20.12 : clé fix:gf_cockpit_schnell_1220 (fiche docs/schalter/fix-gf-cockpit-schnell-1220.md) — le chiffre de l'année du GF-Cockpit calculé une fois par jeu de sources. Le fichier ne porte que GF_COCKPIT_SCHNELL_SCHALTER et gfCockpitSchnellAn (schalterAn de data/backendFlag.js, « an » strict, erreur → false) ; le calcul lui-même vit chez l'appelant. Aucune lecture de données, aucune écriture."],
 ],
 M + "maHeute/nurIch1219.js": [
  [1, 18, "En-tête I156 (19.12) « un Mitarbeiter ne voit que lui-même, aussi quand un collègue porte son nom » : clé ma:sicht_nur_ich_1219 (AUS) ; constat du banc sicht-ma-hors-v2 (un homonyme prêtait sa Schicht, ses confirmations, son Unterkunft, sa Fahrgemeinschaft — MaZwilling, zwillingMa/quellen, DeinStand, Tank) ; règle C1 : une ligne n'est au compte que si elle porte un id ET que c'est le sien, jamais par le nom. AUS : chaque fonction rend son entrée (même référence). Pur, sans lecture, aucune paie."],
  [19, 39, "Imports schalterAn (lib/schalterKarte.js), gleicherName ; NUR_ICH_SCHALTER, nurIchAn (« an » strict, erreur → false) ; txt (trim, null → \"\") ; meineId(zeileId, meId) : vrai seulement si les deux ids sont non vides et égaux ; fremdeId = son contraire (sans id d'un côté : pas au compte)."],
  [40, 51, "fremderEinsatz(e, meId, an) : AN et e présent et fremdeId(e.maId, meId). ficheDesEinsatzes(mitarbeiter, e, an) : AN et case avec id → la fiche à cet id seul ; sinon la règle d'avant (id égal OU gleicherName). Constat : la branche d'avant lit e.maId sans garde — appelée avec e null (AUS, ou AN sans e) elle lève TypeError ; les appelants actuels passent un Einsatz."],
  [52, 82, "eigeneEinsaetze(liste, meId, an, maIdVon) : AUS ou non-tableau → la liste telle quelle ; AN → seulement les lignes dont maIdVon(e) est le maId du compte (compte sans id : aucune), même référence si rien n'est retiré. eigeneUnterkuenfte : AN, retire de chaque Unterkunft les Belegungen sans id ou d'une autre fiche (copie de l'objet seulement si besoin). eigeneFahrgemeinschaften : AN, garde les Fahrgemeinschaften où le compte est fahrer ou mitfahrer par l'id seul (le nom n'est plus lu). eigenesFahrzeug(treffer, meId, an) : AN, compte sans id → null ; grund « zugeordnet » → gardé ; sinon gardé seulement si le protocole porte le maId du compte. Pur, aucune écriture."],
 ],
}
for f, tr in NEU.items():
    n = sum(1 for _ in open(f))
    assert tr[0][0] == 1 and tr[-1][1] == n and all(tr[i][1] + 1 == tr[i + 1][0] for i in range(len(tr) - 1)), f
lot = {"lot": "nachlesen1221", "fichiers": {f: {"lignes": sum(1 for _ in open(f)), "tranches": tr} for f, tr in NEU.items()}, "manques": [],
       "bugs": ["src/modules/maHeute/nurIch1219.js:49 ficheDesEinsatzes : la branche d'avant (AUS, ou AN sans id de case) lit e.maId sans garde ; avec e null elle lève TypeError (les appelants actuels passent un Einsatz)."]}
p = f"{H}/d1-lecture/nachlesen1221.json"; neu = json.dumps(lot, ensure_ascii=False, indent=1) + "\n"
if not os.path.exists(p) or open(p).read() != neu: open(p, "w").write(neu); geaendert.append(p)
print("geändert:", geaendert)
