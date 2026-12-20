#!/usr/bin/env python3
# DISSECTION-5 (16.12.2026) — fabrique D5.json et D5.md à partir du CODE (aucun texte, tag ou ancien catalogue).
# Chaque geste nomme ses lignes par une règle (fichier + motif) résolue ICI, sur le code tel qu'il est ; chaque droit est
# une ligne trouvée de la même façon (roles.js, migrations). Toute occurrence d'écriture trouvée par les motifs de
# d5-muster.mjs doit tomber dans un geste ou une technique : sinon ce script échoue (le banc fait la même vérification).
# Usage : python3 docs/ablaeufe-1216/dissection/d5-erzeugen.py   (depuis la racine du dépôt)
import json, re, subprocess, glob, os, sys

ROOT = os.getcwd()
HIER = "docs/ablaeufe-1216/dissection"
BUERO = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn",
         "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"]
LEITUNG = ["chefin", "master"]

def lines(path):
    with open(path, encoding="utf-8", errors="replace") as f:
        return f.read().split("\n")

KOMMENTAR = re.compile(r"^\s*(//|\*|/\*|--)")

def finde(path, muster, alle=False, kommentar_ok=False):
    """path (ou préfixe de migration) + motif → 'chemin:ligne' (la première) ou la liste de toutes."""
    if not os.path.exists(path):
        cand = sorted(glob.glob(path + "*"))
        if not cand:
            sys.exit(f"introuvable : {path}")
        path = cand[-1]
    rx = re.compile(muster)
    out = []
    for i, l in enumerate(lines(path)):
        if rx.search(l) and (kommentar_ok or not KOMMENTAR.match(l)):
            out.append(f"{path}:{i + 1}")
            if not alle:
                return out[0]
    if not out:
        sys.exit(f"motif absent : {path} /{muster}/")
    return out

M = "supabase/migrations/"
def mig(prefix, muster):
    return finde(M + prefix, muster, kommentar_ok=True)
def roles(muster, k=False):
    return finde("src/lib/roles.js", muster, kommentar_ok=k)

# ---------------------------------------------------------------- les droits (lignes citées)
R = {
    "leitung": mig("20261213090000_zwilling_regler", r"function public\.zwilling_regler_leitung") + " (zwilling_regler_leitung : 'chefin' | 'master')",
    "nur_chefin_autonomie": mig("20261214120200_autopilot_autonomie", r"zwilling_regler_leitung\(ich\) is distinct from 'chefin'") + " (autonomie : seule la Geschäftsführung)",
    "nur_chefin_stufe5": mig("20261213775000_zwilling_stufe5", r"Nur die Geschäftsführung stellt") + " (Stufe 5 : seule la Geschäftsführung)",
    "darf_regeln": mig("20261213030000_zwilling_katalog_verteilung", r"function public\.zwilling_darf_regeln") + " (zwilling_darf_regeln : chefin, master)",
    "buero": mig("20261213030000_zwilling_katalog_verteilung", r"function public\.zwilling_buero_profile") + " (15 profils de bureau, via zwilling_konto_profile)",
    "leitstand_garde": mig("20261213140000_zwilling_leitstand_voll", r"function public\.zwilling_leitstand_garde") + " (tout compte de bureau)",
    "zustand_garde": mig("20261213050000_zwilling_ein_zustand", r"function public\.zwilling_zustand_garde") + " (tout compte de bureau)",
    "ereignis_profile": mig("20261213170000_zwilling_concept_reste", r"function public\.zwilling_ereignis_profile") + " (destinataires par genre d'événement)",
    "messung_darf": mig("20261213630000_zwilling_messung_alles", r"function public\.zwilling_messung_darf") + " (son propre profil seulement)",
    "verteil_profile": mig("20261213121300_zwilling_nur_hauptprofil", r"function public\.zwilling_verteil_profile") + " (profils du compte)",
    "autopilot_darf": mig("20261214120400_autopilot_lecteur", r"function public\.autopilot_darf"),
    "n3_darf": mig("20261213660000_n3_prognose_ist", r"function public\.n3_prognose_ist_darf") + " (bureau de la Disposition)",
    "netz_leitung": mig("20261201001100_netz_motor_lauf", r"create or replace function public\.netz_motor_leitung") + " (tagesbericht_ablauf_konto = 'leitung' : Geschäftsführung)",
    "config_write": mig("20260718990000_seed_config", r"'administrator',\s+'config\.write'") + " (config.write : administrator = master, geschaeftsfuehrung = chefin)",
    "szenario_entwurf": mig("20261213640800_q6_ereignis_simulation", r"p_modus = 'entwurf' and public\.zwilling_regler_leitung") + " (Entwurf : Leitung ; Übung : tout le bureau)",
    "szenario_verwerfen": mig("20261213090000_zwilling_regler", r"Nur wer es angelegt hat, oder die Leitung") + " (l'auteur ou la Leitung)",
    "kette": roles(r"^\s*kette:\s*\{") + " (kette : master, chefin, einsatzleiter, teamleiter)",
    "erfahrung": roles(r"^\s*erfahrung:\s*\{") + " (erfahrung : master, chefin, teamleiter)",
    "plan": roles(r"^export const DISPO_PLAN_SCHREIBT") + " (plan : master, chefin, einsatzleiter)",
    "meldungen": roles(r"^\s*meldungen:\s*\{") + " (meldungen : tous les profils)",
    "koordination": roles(r"^\s*koordination:\s*\{") + " (koordination : tous les profils)",
    "dateien": roles(r"^\s*dateien:\s*\{") + " (dateien : master, chefin, teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, verwaltung, lohn)",
    "dokument_senden": roles(r"^\s*\"dokument-senden\":") + " (tous sauf qm)",
    "ln_anforderung": roles(r"^\s*ln_anforderung:\s*\{") + " (master, chefin, lnb, teamleiter)",
    "notation": roles(r"^\s*notation:\s*\{") + " (notation : master, chefin, einsatzleiter)",
    "entscheidung": roles(r"^\s*entscheidung:\s*\{") + " (master, chefin, teamleiter ; la porte lit la vue « entscheidungen »)",
    "fahrgemeinschaft": roles(r"^\s*fahrgemeinschaft:\s*\{") + " (master, chefin, einsatzleiter, fuhrpark, fahrgemeinschaft)",
    "verwaltung": roles(r"^\s*verwaltung:\s*\{ label: \"Personalakte") + " (master, chefin, verwaltung)",
    "diagnose": roles(r"CORRECTION 3 : « diagnose »", True) + " (vue diagnose : Administrator)",
    "papierkorb": finde("src/modules/papierkorb/logic.js", r"export const darfPapierkorbWiederherstellen") + " (sonder.vollzugriff master/chefin + schreiben.dateien)",
    "vorhersage": finde("src/modules/zwillingRegler/verhalten/vorhersageRepository.js", r"export const darfVorhersageFesthalten") + " (master, chefin)",
    "planspiel": finde("src/modules/planspiel1215/gesten/rechte.js", r"export const LEITUNG") + " (master, chefin)",
    "postfach": finde("src/modules/ln/postfachFile.js", r"export const POSTFACH_BEREICH") + " (domaine dateien)",
    "backfill": finde("supabase/functions/backfill/index.ts", r"Auth : master/chefin uniquement", kommentar_ok=True),
    "selbst_zusatz": finde("src/modules/zwillingRegler/selbst/SelbstWahl.jsx", r"basculé d'un clic par la Geschäftsführung", kommentar_ok=True),
    "ma": finde("src/modules/ma/MaPlan.jsx", r"lnPlanVerbinden\("),
}

# ---------------------------------------------------------------- les gestes
Z = "src/modules/zwillingRegler/"
G = []
def geste(id, titel, schreibt, ecran, ausloeser, profil, recht, regeln, folge=(), peutAussi=(), signale=(), fuer=None, notiz=None, aktiv=True):
    G.append(dict(id=id, titel=titel, schreibt=schreibt, ecran=ecran, ausloeser=ausloeser, profil=profil, recht=recht,
                  peutAussi=list(peutAussi), folge=list(folge), signale=list(signale), fuer=fuer, notiz=notiz, aktiv=aktiv, _regeln=regeln))

VL = "Verlauf de l'app (logEreignis)"
# ---- zwillingRegler : Verteilung
geste("zwillingRegler.katalog_zeile_setzen", "Profile einer Katalogzeile festlegen", "RPC zwilling_katalog_setzen → zwilling_katalog (update) + zwilling_katalog_verlauf ; " + VL,
      "Zwilling › Regler › Verteilung (VerteilungRegler.jsx, « Speichern » d'une ligne)", "clic", "chefin", R["darf_regeln"],
      [(Z + "laden.js", r"zwilling_katalog_setzen|export async function zeileSetzen|await logEreignis"), (Z + "components/VerteilungRegler.jsx", r"await setzen\(\{ id: z\.id|await speichern\(\[\.\.\.wahl\]")],
      folge=["zwillingZustand.fakten_lesen_klingel"], peutAussi=["master"],
      signale=["zwilling_katalog_verlauf (serveur)", finde(Z + "laden.js", r"await logEreignis") + " Verlauf « zwilling_katalog_zeile »", "les étapes de la ligne arrivent dans « Mein Zwilling » des profils choisis (zwilling_meine_ablaeufe)"])
geste("zwillingRegler.vertretung_setzen", "Vertretung eines Profils festlegen", "RPC zwilling_vertretung_setzen → zwilling_vertretung + zwilling_katalog_verlauf ; " + VL,
      "Regler › Verteilung (VerteilungRegler.jsx « Alle Vorschläge » / Vertretung), Eine Seite (EineSeite.jsx), Einstellen (q6/Einstellen.jsx), Planspiel (geste vertretung)", "clic", "chefin", R["darf_regeln"],
      [(Z + "laden.js", r"zwilling_vertretung_setzen|export async function vertretungSetzen"), (Z + "components/VerteilungRegler.jsx", r"await vSetzen\("), (Z + "eineSeite/EineSeite.jsx", r"await vSetzen\("), (Z + "q6/Einstellen.jsx", r"await vertretungSetzen\(")],
      peutAussi=["master"], signale=["zwilling_katalog_verlauf (serveur)", "Verlauf « zwilling_vertretung »", "les étapes du profil absent vont au profil remplaçant (zwilling_vertreten_von)"])
geste("zwillingRegler.traeger_setzen", "Träger (Konten) eines Profils festlegen", "RPC zwilling_profil_traeger_setzen → zwilling_profil_traeger + _verlauf ; " + VL,
      "Regler › Verteilung › Träger (VerteilungRegler.jsx TraegerTab « Speichern » / « Wahl aufheben »), Eine Seite", "clic", "chefin", R["darf_regeln"],
      [(Z + "traeger.js", r"export async function traegerSetzen|zwilling_profil_traeger_setzen|await logEreignis"), (Z + "components/VerteilungRegler.jsx", r"await setzen\(\{ profil, konten \}|speichern\(p\.profil"), (Z + "eineSeite/EineSeite.jsx", r"await tSetzen\(")],
      peutAussi=["master"], signale=["zwilling_profil_traeger_verlauf (serveur)", "Verlauf « zwilling_profil_traeger »", "le compte choisi porte désormais « Mein Zwilling » du profil"])
# ---- zwillingRegler : Regler (Soll, Fristen, Autonomie)
geste("zwillingRegler.frist_setzen", "Frist eines Elements setzen oder entfernen", "RPC zwilling_frist_setzen → zwilling_frist + zwilling_regler_verlauf ; " + VL,
      "Regler › Fristen (leitstand/ReglerVoll.jsx, reglerPremium/FristenPremium.jsx), Planspiel (geste fristen)", "clic", "chefin", R["leitung"],
      [("src/modules/zwillingRegler/etape7/stand.js", r"zwilling_frist_setzen|await logEreignis"), (Z + "leitstand/ReglerVoll.jsx", r"P\.fristSetzen\("), (Z + "reglerPremium/FristenPremium.jsx", r"P\.fristSetzen\(")],
      peutAussi=["master"], signale=["zwilling_regler_verlauf (serveur)", "Verlauf « zwilling_frist »", "la Frist agit dans les étapes ouvertes (zwilling_fristen_wirksam) → « Mein Zwilling » des profils porteurs"])
geste("zwillingRegler.regler_soll_setzen", "Soll eines Ziels setzen (oder wieder ableiten)", "RPC zwilling_regler_soll_setzen → zwilling_regler_soll + zwilling_regler_verlauf ; " + VL,
      "Regler › Ziel (etape7/ReglerSeite.jsx, reglerPremium/ZielDetailPremium.jsx), Eine Seite (EineSeite.jsx)", "clic", "chefin", R["leitung"],
      [(Z + "etape7/stand.js", r"zwilling_regler_soll_setzen"), (Z + "etape7/ReglerSeite.jsx", r"P\.sollSetzen\("), (Z + "reglerPremium/ZielDetailPremium.jsx", r"P\.sollSetzen\("), (Z + "eineSeite/EineSeite.jsx", r"P\.sollSetzen\(")],
      peutAussi=["master"], signale=["zwilling_regler_verlauf (serveur)", "Verlauf « zwilling_regler_soll »"])
geste("zwillingRegler.leitstand_soll_setzen", "Soll der Stundenkette (gesamt / Glied / Bedingung) setzen", "RPC zwilling_leitstand_soll_setzen → zwilling_soll_setzen → zwilling_soll + zwilling_soll_verlauf ; " + VL,
      "Leitstand (Leitstand.jsx, LeitstandPremium ×2, ReglerF2b.jsx), Tempo (q5t7/TempoKarte.jsx), Einstellen (q6/Einstellen.jsx), Soll-Ziele (eineSeite/SollZiele.jsx Bedingung), Planspiel (geste soll)", "clic", "chefin", R["darf_regeln"],
      [(Z + "leitstand/laden.js", r"zwilling_leitstand_soll_setzen|await logEreignis"), (Z + "leitstand/Leitstand.jsx", r"P\.sollSetzen\("), (Z + "leitstandPremium/LeitstandPremium.jsx", r"P\.sollSetzen\("), (Z + "premium/LeitstandPremium.jsx", r"P\.sollSetzen\("),
       (Z + "leitstand/ReglerF2b.jsx", r"P\.sollSetzen\("), (Z + "q5t7/TempoKarte.jsx", r"P\.sollSetzen\("), (Z + "q6/Einstellen.jsx", r"LP\.sollSetzen\("), (Z + "eineSeite/sollZiele.js", r"lp\.sollSetzen\("), (Z + "eineSeite/SollZiele.jsx", r"P\.bedingungSetzen\("), ("src/modules/planspiel1215/gesten/soll.js", r"P\.sollSetzen\(")],   # 18.12 B : « alle bestätigen » du Planspiel, le même setter par Bahnhof
      peutAussi=["master"], signale=["zwilling_soll_verlauf (serveur)", "Verlauf « zwilling_soll »"])
geste("zwillingRegler.stundenkette_soll_setzen", "Soll der Stundenkette (Etappe 3) setzen", "RPC zwilling_soll_setzen → zwilling_soll + zwilling_soll_verlauf ; " + VL,
      "Regler › Kettenziele (etape7/KettenZiele.jsx, components/StundenKette.jsx)", "clic", "chefin", R["darf_regeln"],
      [(Z + "stundenKetteLaden.js", r"zwilling_soll_setzen|await logEreignis")], peutAussi=["master"], signale=["zwilling_soll_verlauf (serveur)", "Verlauf « zwilling_soll »"])
geste("zwillingRegler.profilziel_soll_setzen", "Soll eines Profilziels setzen", "RPC zwilling_profilziel_soll_setzen → zwilling_profilziel_soll + zwilling_regler_verlauf",
      "Soll-Ziele (eineSeite/SollZiele.jsx, ligne d'un profil)", "clic", "chefin", R["leitung"],
      [(Z + "eineSeite/sollZiele.js", r"zwilling_profilziel_soll_setzen"), (Z + "eineSeite/SollZiele.jsx", r"P\.profilSetzen\(")], peutAussi=["master"], signale=["zwilling_regler_verlauf (serveur)"])
geste("zwillingRegler.autonomie_setzen", "Autonomiestufe einer Katalogzeile setzen", "RPC zwilling_autonomie_setzen → zwilling_autonomie + zwilling_regler_verlauf (+ zwilling_stufe5) ; " + VL,
      "Regler › Autonomie (etape7/ReglerSeite.jsx, reglerPremium/AutonomiePremium.jsx, boutons Stufe n)", "clic", "chefin", R["nur_chefin_autonomie"],
      [(Z + "etape7/stand.js", r"zwilling_autonomie_setzen"), (Z + "etape7/ReglerSeite.jsx", r"P\.autonomieSetzen\("), (Z + "reglerPremium/AutonomiePremium.jsx", r"P\.autonomieSetzen\(")],
      signale=["zwilling_regler_verlauf (serveur)", "Verlauf « zwilling_autonomie »"], notiz="La porte refuse le master (« Nur die Geschäftsführung »).")
geste("zwillingRegler.selbststaendigkeit_setzen", "Selbstständigkeit 1–5 (global oder Bereich) setzen", "RPC zwilling_selbststaendigkeit_setzen → zwilling_selbststaendigkeit + zwilling_regler_verlauf",
      "Regler › Selbstständigkeit (selbst/SelbstWahl.jsx, boutons 1–5 et par Bereich), Planspiel (geste selbst)", "clic", "chefin", R["nur_chefin_autonomie"],
      [(Z + "selbst/selbst.js", r"zwilling_selbststaendigkeit_setzen"), (Z + "selbst/SelbstWahl.jsx", r"P\.setzen\(|onClick=\{\(\) => setzen\(s\.n\)|data-stufe=\{s\.n\}"), ("src/modules/planspiel1215/gesten/selbst.js", r"P\.setzen\(")],
      folge=["autopilotPlanung.tausch_auto_umsetzen"], signale=["zwilling_regler_verlauf (serveur, art autonomie)", "les niveaux relus par autopilot_stufen_lesen (src/lib/autopilot/autopilot.js)"])
geste("zwillingRegler.selbst_zusatz_kippen", "Zusatzschalter einer Selbstständigkeit kippen", "porte setzen() du module qui s'inscrit (maHeute/autopilotTerrain/selbst.js) — écriture hors périmètre",
      "Regler › Selbstständigkeit (SelbstWahl.jsx, Zusatz)", "clic", "chefin", R["selbst_zusatz"], [(Z + "selbst/SelbstWahl.jsx", r"await s\.setzen\(!an\)")],
      notiz="Droit et écriture dans le module inscrit (maHeute) : à recouper avec la dissection qui couvre maHeute.")
geste("zwillingRegler.stufe5_setzen", "Stufe 5 (lernt selbst) mit Grenzen einschalten", "RPC zwilling_stufe5_setzen → zwilling_stufe5 + zwilling_autonomie + zwilling_regler_verlauf ; " + VL,
      "Regler › Stufe 5 (stufe5/Stufe5Zeile.jsx)", "clic", "chefin", R["nur_chefin_stufe5"],
      [(Z + "stufe5/stand.js", r"zwilling_stufe5_setzen|async setzen\(|await logEreignis"), (Z + "stufe5/Stufe5Zeile.jsx", r"P5\.setzen\(")], signale=["zwilling_regler_verlauf", "Verlauf « zwilling_autonomie »"])
geste("zwillingRegler.stufe5_rueckgaengig", "Anpassung des Zwillings (Stufe 5) zurücknehmen", "RPC zwilling_stufe5_rueckgaengig → zwilling_frist / zwilling_stufe5 + zwilling_regler_verlauf ; " + VL,
      "Regler › Stufe 5 (Stufe5Zeile.jsx « Zurücknehmen »)", "clic", "chefin", R["leitung"],
      [(Z + "stufe5/stand.js", r"zwilling_stufe5_rueckgaengig"), (Z + "stufe5/Stufe5Zeile.jsx", r"P5\.zurueck\(")], peutAussi=["master"], signale=["zwilling_regler_verlauf", "Verlauf « zwilling_frist »"])
# ---- zwillingRegler : Szenarien
SZ = [(Z + "etape7/stand.js", r"zwilling_szenario_speichern"), (Z + "etape7/ReglerSeite.jsx", r"P\.speichern\("), (Z + "reglerPremium/ZielDetailPremium.jsx", r"P\.speichern\("), (Z + "reglerPremium/SzenarienPremium.jsx", r"P\.speichern\(")]
geste("zwillingRegler.szenario_ueben", "Szenario als Übung speichern", "RPC zwilling_szenario_speichern (modus training) → zwilling_szenario ; " + VL,
      "Regler › Szenarien / Ziel / Simulator (« Als Übung speichern » : ReglerSeite, ZielDetailPremium, SzenarienPremium, ReglerF2b, Übungswelt)", "clic", "chefin", R["szenario_entwurf"],
      SZ + [(Z + "leitstand/ReglerF2b.jsx", r"P\.speichern\("), (Z + "leitstand/uebungswelt.js", r"P\.speichern\(")], peutAussi=[p for p in BUERO if p != "chefin"],
      signale=["Verlauf « zwilling_szenario » (gespeichert)"], notiz="Une Übung n'agit sur rien : tout compte de bureau peut l'enregistrer (zwilling_regler_garde).")
geste("zwillingRegler.szenario_entwurf", "Szenario als Entwurf speichern", "RPC zwilling_szenario_speichern (modus entwurf) → zwilling_szenario ; " + VL,
      "Regler › Szenarien, Vergleich (reglerPremium/VergleichPremium.jsx), Ausfall übernehmen (q6/AusfallUebernehmen.jsx), Fahrgemeinschaft übernehmen (q6/fgUebernehmen.js)", "clic", "chefin", R["szenario_entwurf"],
      SZ + [(Z + "reglerPremium/VergleichPremium.jsx", r"P\.speichern\("), (Z + "q6/AusfallUebernehmen.jsx", r"p\.speichern\("), (Z + "q6/fgUebernehmen.js", r"P\.speichern\(")],
      folge=["zwillingRegler.szenario_annehmen", "zwillingRegler.szenario_uebernehmen", "zwillingRegler.szenario_verwerfen"], peutAussi=["master"], signale=["Verlauf « zwilling_szenario »"])
geste("zwillingRegler.szenario_annehmen", "Szenario annehmen (Werte übernehmen)", "RPC zwilling_szenario_annehmen → zwilling_szenario + zwilling_regler_verlauf + zwilling_katalog_verlauf ; " + VL,
      "Regler › Ziel (ReglerSeite.jsx, ZielDetailPremium.jsx « Übernehmen »), Szenarienliste", "clic", "chefin", R["leitung"],
      [(Z + "etape7/stand.js", r"zwilling_szenario_annehmen"), (Z + "etape7/ReglerSeite.jsx", r"P\.annehmen\(|q6UebernehmenArt\(s\.art\)"), (Z + "reglerPremium/ZielDetailPremium.jsx", r"P\.annehmen\("), (Z + "reglerPremium/SzenarienPremium.jsx", r"PLAN_ARTEN\.includes\(s\.art\)")],
      peutAussi=["master"], signale=["zwilling_regler_verlauf", "Verlauf « zwilling_szenario » (angenommen)"])
geste("zwillingRegler.szenario_uebernehmen", "Plan-Szenario übernehmen (Rückfrage, dann Ja)", "RPC zwilling_szenario_uebernehmen → zwilling_szenario + zwilling_regler_verlauf ; " + VL,
      "Regler › Szenarien (SzenarienPremium.jsx), Ausfall übernehmen (AusfallUebernehmen.jsx), Fahrgemeinschaft übernehmen (FgSzenarioUebernehmen.jsx)", "clic", "chefin", R["leitung"],
      [(Z + "etape7/stand.js", r"zwilling_szenario_uebernehmen"), (Z + "reglerPremium/SzenarienPremium.jsx", r"P\.uebernehmen\("), (Z + "q6/AusfallUebernehmen.jsx", r"p\.uebernehmen\("), (Z + "q6/fgUebernehmen.js", r"P\.uebernehmen\(")],
      folge=["zwillingRegler.plan_aktionen_anwenden", "zwillingRegler.fg_vorschlaege_speichern", "zwillingRegler.szenario_angewendet"], peutAussi=["master"], signale=["zwilling_regler_verlauf", "Verlauf « zwilling_szenario » (plan)"])
geste("zwillingRegler.plan_aktionen_anwenden", "Aktionen des Szenarios in den Wochenplan schreiben", "planungRepository.writeWeekZusammengefuehrt (Wochenplan)",
      "Regler › Szenarien (SzenarienPremium.jsx, après le Ja)", "autre geste (szenario_uebernehmen)", "chefin", R["plan"] + " ∩ " + R["leitung"],
      [(Z + "q6/planUebernehmen.js", r"export async function aktionenAnwenden|R\.writeWeekZusammengefuehrt\("), (Z + "reglerPremium/SzenarienPremium.jsx", r"await aktionenAnwenden\(")],
      folge=["zwillingRegler.szenario_angewendet", "zwillingZustand.ereignis_melden"], peutAussi=["master"], signale=["le plan modifié est relu par les profils du plan (Einsatztabelle)"])
geste("zwillingRegler.szenario_angewendet", "Anwendung eines übernommenen Szenarios bestätigen", "RPC zwilling_szenario_angewendet → zwilling_regler_verlauf",
      "Regler › Szenarien, Fahrgemeinschaft übernehmen", "autre geste (plan_aktionen_anwenden / fg_vorschlaege_speichern)", "chefin", R["leitung"],
      [(Z + "etape7/stand.js", r"zwilling_szenario_angewendet"), (Z + "reglerPremium/SzenarienPremium.jsx", r"P\.angewendet\("), (Z + "q6/fgUebernehmen.js", r"P\.angewendet\(")], peutAussi=["master"], signale=["zwilling_regler_verlauf"])
geste("zwillingRegler.szenario_verwerfen", "Szenario verwerfen", "RPC zwilling_szenario_verwerfen → zwilling_szenario (update) ; " + VL,
      "Regler › Szenarien (ReglerSeite.jsx, SzenarienPremium.jsx « Verwerfen ») ; Ausfall/Fahrgemeinschaft (abandon)", "clic", "chefin", R["szenario_verwerfen"],
      [(Z + "etape7/stand.js", r"zwilling_szenario_verwerfen"), (Z + "etape7/ReglerSeite.jsx", r"\(s\.meins \|\| darf\)"), (Z + "reglerPremium/SzenarienPremium.jsx", r"\(s\.meins \|\| darf\)")],
      peutAussi=["master"] + [p for p in BUERO if p not in LEITUNG], signale=["Verlauf « zwilling_szenario » (verworfen)"], notiz="Un autre profil du bureau ne peut écarter que SES Übungen.")
geste("zwillingRegler.fg_vorschlaege_speichern", "Fahrgemeinschaften aus dem Szenario als Vorschläge ablegen", "fgVorschlagRepository.speichern (Vorschläge Fahrgemeinschaft)",
      "Fahrgemeinschaft übernehmen (q6/FgSzenarioUebernehmen.jsx : Fragen, puis Ja)", "clic", "chefin", R["fahrgemeinschaft"] + " ∩ " + R["leitung"],
      [(Z + "q6/fgUebernehmen.js", r"export async function fgFragen|export async function fgJa|R\.speichern\("), (Z + "q6/FgSzenarioUebernehmen.jsx", r"await fg(Fragen|Ja)\(")],
      folge=["zwillingRegler.szenario_angewendet"], peutAussi=["master"], fuer="fahrgemeinschaft",
      signale=["les Vorschläge apparaissent chez le profil fahrgemeinschaft (FgVorschlaege) : suite hors périmètre"])
# ---- zwillingRegler : Leitstand automatique, Messung, Lernen
geste("zwillingRegler.vorwarnung_melden", "Vorwarnung vor einer Frist melden", "RPC zwilling_vorwarnung_melden → zwilling_fakten",
      "Leitstand (ouverture : leitstandLesen)", "ouverture d'écran (automatique, clé zwilling:q6_konzept_1213)", "chefin", R["leitstand_garde"],
      [(Z + "leitstand/laden.js", r"zwilling_vorwarnung_melden|porten\.vorwarnungMelden\(\)")], peutAussi=[p for p in BUERO if p != "chefin"],
      signale=["un fait « Vorwarnung » dans la file : « Mein Zwilling » des profils porteurs (frist aujourd'hui/demain)"])
geste("zwillingRegler.kette_woche_schreiben", "Abgeschlossene Vorwoche der Kette festhalten", "RPC zwilling_kette_woche_schreiben → zwilling_kette_woche",
      "Leitstand (ouverture : vorwocheSichern, le premier compte qui ouvre)", "ouverture d'écran (automatique)", "chefin", R["leitstand_garde"],
      [(Z + "leitstand/laden.js", r"zwilling_kette_woche_schreiben|porten\.historieSchreiben\(")], folge=["server.cron.zwilling-kette-woche-mahnen"], peutAussi=[p for p in BUERO if p != "chefin"])
geste("zwillingRegler.prognose_schreiben", "Prognose der nächsten Woche festhalten", "RPC zwilling_prognose_schreiben → zwilling_prognose_woche",
      "Leitstand (ouverture : prognoseSichern)", "ouverture d'écran (automatique)", "chefin", R["leitstand_garde"],
      [(Z + "leitstand/laden.js", r"zwilling_prognose_schreiben|porten\.prognoseSchreiben\(")], peutAussi=[p for p in BUERO if p != "chefin"])
geste("zwillingRegler.autonomie_melden", "Ausgeführte Aktion der Liste als Beleg melden", "RPC zwilling_autonomie_melden → zwilling_autonomie_beleg",
      "Leitstand / Profilziele (Leitstand.jsx, ProfilZieleVoll.jsx, LeitstandPremium ×2 : première action de la liste exécutée)", "autre geste (action exécutée)", "chefin", R["leitstand_garde"],
      [(Z + "leitstand/laden.js", r"zwilling_autonomie_melden"), (Z + "leitstand/Leitstand.jsx", r"P\.autonomieMelden\("), (Z + "leitstand/ProfilZieleVoll.jsx", r"P\.autonomieMelden\("), (Z + "leitstandPremium/LeitstandPremium.jsx", r"P\.autonomieMelden\("), (Z + "premium/LeitstandPremium.jsx", r"P\.autonomieMelden\(")],
      peutAussi=[p for p in BUERO if p != "chefin"], signale=["le beleg nourrit la mesure de l'autonomie (zwilling_autonomie_lesen)"])
geste("zwillingRegler.messung_geste_setzen", "Messgeste des eigenen Profils setzen", "RPC zwilling_messung_geste_setzen → zwilling_messung_geste",
      "Messung (messung/MessungGesten.jsx)", "clic", "chefin", R["messung_darf"],
      [(Z + "messung/laden.js", r"zwilling_messung_geste_setzen"), (Z + "messung/MessungGesten.jsx", r"P\.gesteSetzen\(")], peutAussi=[p for p in BUERO if p != "chefin"], notiz="Chaque profil pour lui-même (profil principal).")
geste("zwillingRegler.messung_stunden_setzen", "Gemessene Stunden beim Server ablegen", "RPC zwilling_messung_stunden_setzen → zwilling_fakt_stunden + _verlauf",
      "Bande du Zwilling (conceptReste/bandReste.js → useStundenAbgleich)", "ouverture d'écran (automatique)", "chefin", R["verteil_profile"],
      [(Z + "messung/laden.js", r"zwilling_messung_stunden_setzen"), (Z + "messung/stundenAbgleich.js", r"p\.stundenSetzen\(")], peutAussi=[p for p in BUERO if p != "chefin"])
geste("zwillingRegler.prognose_ist_merken", "Prognose-Schnappschuss des Tages ablegen", "RPC n3_prognose_ist_merken → n3_prognose_ist",
      "Vorausblick (q2rest/prognoseIstLaden.js, une fois par jour)", "ouverture d'écran (automatique)", "chefin", R["n3_darf"],
      [(Z + "q2rest/prognoseIstLaden.js", r"n3_prognose_ist_merken")], peutAussi=[p for p in BUERO if p != "chefin"])
# ---- zwillingRegler : gestes vers d'autres modules
geste("zwillingRegler.plan_lv_melden", "Nach dem Plan-Senden: geplante Stunden gegen LV-Rest melden", "notificationsRepository.sendeAlle (cloches plan_lv → dispo:projektmanager)",
      "Wochenplan (PlanSendenKnopf → planGesendetMelden)", "autre geste (plan gesendet)", "einsatzleiter", R["plan"],
      [(Z + "q5t7/planLv.js", r"export async function planLvMelden|sendeAlle\("), ("src/modules/zwillingZustand/planAenderung.js", r"planLvMelden\(week\)")],
      peutAussi=["master", "chefin"], fuer="projektmanager", signale=[finde(Z + "q5t7/planLv.js", r"an: \"dispo:projektmanager\"") + " cloche « Plan gesendet · geplante Stunden und LV-Rest »"])
geste("zwillingRegler.notation_fakt_vorschlagen", "Fakt für die Bewertung vorschlagen", "notationRepository.faktVorschlagen",
      "Notation › Fakten (q2/NotationFakten.jsx « Vorschlagen »)", "clic", "einsatzleiter", R["notation"],
      [(Z + "q2/NotationFakten.jsx", r"notationRepository\.faktVorschlagen\(")], peutAussi=["master", "chefin"])
geste("zwillingRegler.datencenter_anfrage_schliessen", "Anfrage durch eingegangenes Dokument erledigen", "datencenter bearbStatusSetzen (bearbeitet) + notificationsRepository.zurueckziehenAlle",
      "Zwilling · Datencenter (verhalten/AlarmZwilling.jsx)", "clic", "verwaltung", R["dateien"],
      [(Z + "verhalten/AlarmZwilling.jsx", r"dz\.bearbStatusSetzen\(|zurueckziehenAlle\(\[anfrage\.id\]\)")],
      peutAussi=["master", "chefin", "teamleiter", "einsatzleiter", "lnb", "kraftstoff", "fuhrpark", "lohn"], signale=["la cloche de la demande est retirée chez son destinataire"])
geste("zwillingRegler.anforderung_erfuellt", "Offene Dokument-Anforderungen schließen, wenn das Dokument da ist", "notificationsRepository.zurueckziehenAlle + Verlauf « anforderung_erfuellt »",
      "Verwaltung (verwaltung/repository.js, après l'enregistrement d'un document)", "autre geste (document enregistré)", "verwaltung", R["verwaltung"],
      [(Z + "q2/anforderungErfuellt.js", r"repo\.zurueckziehenAlle\(")], peutAussi=["master", "chefin"])
geste("zwillingRegler.vorhersage_festhalten", "Vorhersage der Wochen festhalten", "KV state:zwilling-vorhersage (sSet) + Verlauf « zwilling_vorhersage_festgehalten »",
      "Zwilling · Diagnose (verhalten/DiagnoseZwilling.jsx « Vorhersage festhalten »)", "clic", "chefin", R["vorhersage"],
      [(Z + "verhalten/DiagnoseZwilling.jsx", r"vorhersageRepository\.festhalten\("), (Z + "verhalten/vorhersageRepository.js", r"await sSet\(|await logEreignis\(")], peutAussi=["master"])
geste("zwillingRegler.entscheidung_zuruecknehmen", "Entscheidung (oder Aufschub) zurücknehmen", "koordinationRepository.entscheidungZuruecknehmen / entscheidungAufschubZuruecknehmen",
      "Zwilling · Gedächtnis › Rückweg (verhalten/GedaechtnisZwilling.jsx)", "clic", "chefin", R["entscheidung"],
      [(Z + "verhalten/GedaechtnisZwilling.jsx", r"koordinationRepository\.entscheidung(Aufschub)?Zuruecknehmen\(")], peutAussi=["master", "teamleiter"],
      signale=["le cas redevient ouvert ; Verlauf écrit par la porte koordination"])
geste("zwillingRegler.papierkorb_wiederherstellen", "Gelöschtes Objekt aus dem Papierkorb wiederherstellen", "RPC papierkorb_wiederherstellen (event_log + objet) via papierkorbGanzZurueck",
      "Zwilling · Gedächtnis › Rückweg (verhalten/GedaechtnisZwilling.jsx)", "clic", "chefin", R["papierkorb"],
      [(Z + "verhalten/GedaechtnisZwilling.jsx", r"papierkorbGanzZurueck\(\{ roh")], peutAussi=["master"], signale=["Verlauf « papierkorb_wiederhergestellt »"])
geste("zwillingRegler.natur_alle_bestaetigen", "Alle Karten einer Natur bestätigen", "netz annehmen (proposition) ou leitungRepo.entscheiden (geste du moteur), une carte après l'autre",
      "Netz-Cockpit (tagesbericht/NetzCockpit.jsx « Alle bestätigen »)", "clic", "chefin", R["netz_leitung"],
      [(Z + "ablaeufeNeu/schalter.js", r"leitungRepo\.entscheiden\(")], peutAussi=["master"], notiz="Écran hors périmètre (tagesbericht) ; la boucle d'écriture est ici.")
geste("zwillingRegler.band_unterschrift_anfordern", "Fehlende LN-Unterschrift automatisch anfordern (Bande, Stufe ≥ Sammel)", "notificationsRepository.sende (cloches ln_unterschrift_angefordert) ; Rückgängig : zurueckziehenAlle ; Verlauf « band_handeln »",
      "LN-Postfach, bande du Zwilling (etape5/ZwillingModulBand.jsx → useBandHandeln)", "ouverture d'écran (automatique, niveau d'autonomie de la ligne ≥ BAND_HANDELN_STUFE)", "lnb", R["postfach"] + " ; " + R["dateien"],
      [(Z + "verhalten/bandHandlungLn.js", r"m\.repo\.sende\(|zurueckziehenAlle\(gesendet\)|repo\.zurueckziehenAlle\(ctx\.ids\)")],
      peutAussi=["master", "chefin", "teamleiter", "einsatzleiter", "kraftstoff", "fuhrpark", "verwaltung", "lohn"], fuer="destinataires du document (dokumentEmpfaenger)",
      signale=["cloche « Unterschrift angefordert » chez les destinataires", "Verlauf band_handeln (gehandelt / zurück)"])
geste("zwillingRegler.band_ln_anfordern", "LN automatisch anfordern (erste Anforderung, Bande)", "mgmt.lnAnfordern (lnAnfrageRepository.anfordern) ; Rückgängig : lnAnfrageRepository.erledigen",
      "LN-Management › Zeitraum, bande du Zwilling", "ouverture d'écran (automatique)", "lnb", R["ln_anforderung"],
      [(Z + "verhalten/bandHandlungLn.js", r"await e\.anfordern\(\)|await repo\.erledigen\(")], peutAussi=["master", "chefin", "teamleiter"], fuer="verantwortliche der Box",
      signale=["cloche LN angefordert chez les responsables de la box"])
# ---- zwillingZustand
ZZ = "src/modules/zwillingZustand/"
geste("zwillingZustand.fakten_lesen_klingel", "Gemeinsame Schlange lesen (Klingel der neuen Fakten)", "RPC zwilling_fakten_lesen → zwilling_fakt_klingel (insert)",
      "toute vue avec la coque du Zwilling (useZwillingZustand)", "ouverture d'écran (automatique) / Echtzeit", "chefin", R["zustand_garde"],
      [(ZZ + "laden.js", r"zwilling_fakten_lesen")], peutAussi=[p for p in BUERO if p != "chefin"], signale=["la Klingel des faits neufs de SES profils (« Mein Zwilling »)"])
geste("zwillingZustand.assistent_melden", "Befunde eines Assistenten in die Schlange melden", "RPC zwilling_fakten_melden (quelle assistent) → zwilling_fakten",
      "écrans des assistants (LnPostfach, LnPruefPanel, MaterialWaechter, LvWaechter, VerwaltungBereich… via useAssistentMelden)", "ouverture d'écran (automatique, à chaque changement)", "chefin", R["zustand_garde"],
      [(ZZ + "laden.js", r"p_quelle: \"assistent\"")], folge=["zwillingZustand.fakten_lesen_klingel"], peutAussi=[p for p in BUERO if p != "chefin"],
      signale=["le fait part aux profils de sa ligne de catalogue → « Mein Zwilling »"])
geste("zwillingZustand.kompass_melden", "Kompass-Messung in die Schlange melden (≤ 1/Minute)", "RPC zwilling_fakten_melden (quelle kompass) → zwilling_fakten",
      "toute vue (lib/entscheidungen.js → zustandBeobachten)", "événement (mesure changée, au plus une fois par minute)", "chefin", R["zustand_garde"],
      [(ZZ + "zustand.js", r"zwilling_fakten_melden")], folge=["zwillingZustand.fakten_lesen_klingel"], peutAussi=[p for p in BUERO if p != "chefin"])
geste("zwillingZustand.ereignis_melden", "Ereignis (Krankmeldung, Planänderung, neuer Auftrag …) melden", "RPC zwilling_ereignis_melden → zwilling_fakten",
      "Plan senden (planAenderung.js), Projekte anlegen (n3Emittenten1213.js), assistants (ereignisEinmal)", "autre geste", "einsatzleiter", R["zustand_garde"] + " ; routage " + R["ereignis_profile"],
      [(ZZ + "laden.js", r"zwilling_ereignis_melden")], folge=["zwillingZustand.fakten_lesen_klingel"], peutAussi=[p for p in BUERO if p != "einsatzleiter"],
      fuer="profils du genre (zwilling_ereignis_profile)", signale=["un fait adressé d'un coup à tous les profils de l'événement"])
geste("zwillingZustand.ausfall_melden", "Ausfall einer Schicht melden", "RPC zwilling_ausfall_melden → zwilling_fakten",
      "Bestätigung (rueckRepository.abwesenheitAbgleichen → pont ausfall.js)", "autre geste (absence confirmée)", "einsatzleiter", R["zustand_garde"],
      [(ZZ + "laden.js", r"zwilling_ausfall_melden")], folge=["zwillingRegler.szenario_entwurf"], peutAussi=["master", "chefin"],
      fuer="einsatzleiter (p_handelt)", signale=["fait « Ausfall » dans « Mein Zwilling » d'einsatzleiter ; Ersatz-Optionen (zwilling_ersatz_offene)"],
      notiz="Garde serveur « Nur wer den Plan führt » : relue sur le message d'erreur, ligne exacte à recouper.")
geste("zwillingZustand.ln_plan_verbinden", "Nach LN-Upload im Plan: LN-Management melden, Anforderung schließen", "ln meldeEingereicht (cloche) + lnAnforderungSchliessen",
      "App Mitarbeiter › Plan (ma/MaPlan.jsx, dépôt d'un LN)", "autre geste (dépôt réussi)", "mitarbeiter", R["ma"],
      [(ZZ + "uploadsVerbunden1214.js", r"export async function lnPlanVerbinden|await m\(\{ key|await s\(\{ fileId")], fuer="lnb", signale=["cloche « LN eingereicht » au LN-Management"])
geste("zwillingZustand.abweichung_foto_ablegen", "Foto einer gemeldeten Abweichung ablegen", "files.saveFile (magasin des fichiers)",
      "App Mitarbeiter › Abweichung melden (audit/MaAbweichungMelden.jsx)", "clic", "mitarbeiter", finde("src/modules/audit/components/MaAbweichungMelden.jsx", r"abweichungFotoAblegen"),
      [(ZZ + "uploadsVerbunden1214.js", r"await s\(id, fertig\)")])
# ---- ketten
K = "src/lib/ketten/repository.js"
geste("ketten.vorbereiten", "Handlungskette öffnen (Dossier vorbereiten)", "KV state:ketten (sSet) ; Verlauf domaine kette",
      "Ersatz-/Aufgabenkette (modules/ketten/components/ErsatzKetteHost.jsx « Kette öffnen » / « Ersatz wählen »), depuis Wochenplan, Akte, Verwaltung, Erneuerung", "clic", "einsatzleiter", R["kette"],
      [(K, r"await sSet\(KETTEN_KEY", r"^\s+async vorbereiten\("), (K, r"logEreignis\(\{ domaene: \"kette\""), ("src/modules/ketten/components/ErsatzKetteHost.jsx", r"kettenRepository\.vorbereiten\(")],
      folge=["ketten.starten", "ketten.freigeben"], peutAussi=["master", "chefin", "teamleiter"], signale=["Verlauf « kette » (spure)"])
geste("ketten.starten", "Kette starten", "KV state:ketten ; Verlauf", "ErsatzKetteHost.jsx (« Starten »)", "clic", "einsatzleiter", R["kette"],
      [("src/modules/ketten/components/ErsatzKetteHost.jsx", r"kettenRepository\.starten\(")], folge=["ketten.freigeben"], peutAussi=["master", "chefin", "teamleiter"])
geste("ketten.freigeben", "Ketten-Schritt freigeben (Ja)", "KV state:ketten ; cloches kette_freigabe_noetig (sendeAlle) quand le bereich d'une étape n'est pas le sien",
      "ErsatzKetteHost.jsx (« Ja » d'une étape)", "clic", "einsatzleiter", R["kette"] + " ; par étape : darfSchreiben(bereich)",
      [(K, r"await sSet\(KETTEN_KEY", r"^\s+async freigeben\("), (K, r"^\s+await notificationsRepository\.sendeAlle\(liste\)"), ("src/modules/ketten/components/ErsatzKetteHost.jsx", r"kettenRepository\.freigeben\(")],
      folge=["ketten.schritt_ausfuehren", "ketten.freigeben"], peutAussi=["master", "chefin", "teamleiter"], fuer="profils du bereich de l'étape (schreibRollen)",
      signale=[finde(K, r"typ: \"kette_freigabe_noetig\"") + " cloche « Freigabe für einen Ketten-Schritt nötig » aux profils du bereich"])
geste("ketten.schritt_ausfuehren", "Freigegebenen Schritt ausführen", "KV state:ketten ; RPC zwilling_eine_hand_messen ; puis la porte de l'étape (voir ketten.schritt.*)",
      "ErsatzKetteHost.jsx (« Ausführen »)", "clic", "einsatzleiter", R["kette"],
      [(K, r"await sSet\(KETTEN_KEY", r"^\s+async schrittAusfuehren\("), ("src/lib/ketten/eineHand.js", r"zwilling_eine_hand_messen"), ("src/modules/ketten/components/ErsatzKetteHost.jsx", r"kettenRepository\.schrittAusfuehren\(")],
      folge=["ketten.schritt.plan_ersetzen", "ketten.schritt.bestaetigung_anfordern", "ketten.schritt.informationen", "ketten.schritt.dokumente_pruefen", "ketten.schritt.aufgabe"], peutAussi=["master", "chefin", "teamleiter"])
geste("ketten.schritt.plan_ersetzen", "Schritt « Plan ersetzen »: Ersatz in den Wochenplan schreiben", "planungRepository.writeWeekZusammengefuehrt", "ErsatzKetteHost.jsx (étape 1 de l'absence)", "autre geste (schritt_ausfuehren)", "einsatzleiter", R["plan"],
      [(K, r"const bericht = await planungRepository\.writeWeekZusammengefuehrt\(txt\(ktx\.weekTag\)")], peutAussi=["master", "chefin"])
geste("ketten.schritt.bestaetigung_anfordern", "Schritt « Bestätigung anfordern »: Glocke an den Ersatz", "notificationsRepository.sende", "ErsatzKetteHost.jsx (étape 2)", "autre geste", "einsatzleiter", R["meldungen"],
      [(K, r"const n = await notificationsRepository\.sende\(")], peutAussi=[p for p in BUERO if p != "einsatzleiter"], fuer="mitarbeiter (Ersatz)")
geste("ketten.schritt.informationen", "Schritt « Informationen »: Glocken an die Beteiligten", "notificationsRepository.sendeAlle", "ErsatzKetteHost.jsx (étape 3)", "autre geste", "einsatzleiter", R["meldungen"],
      [(K, r"const raus = await notificationsRepository\.sendeAlle\(")], peutAussi=[p for p in BUERO if p != "einsatzleiter"])
geste("ketten.schritt.dokumente_pruefen", "Schritt « Dokumente prüfen »: Ablage nachführen", "dokumentAblage.nachfuehren", "ErsatzKetteHost.jsx (étape 4)", "autre geste", "einsatzleiter", R["dateien"],
      [(K, r"await dokumentAblage\.nachfuehren\(")], peutAussi=["master", "chefin", "teamleiter", "lnb", "kraftstoff", "fuhrpark", "verwaltung", "lohn"])
geste("ketten.schritt.aufgabe", "Aufgabe eines Schritts beim Träger anlegen", "todoRepository.todoSpeichern (la tâche chez le profil porteur)",
      "ErsatzKetteHost.jsx / AufgabenKetteBlock.jsx (étapes à tâche : absence 5–6, Baustellenende, neuer Auftrag, Aufnahme, Audit-Probe, Erneuerung)", "autre geste", "einsatzleiter", R["koordination"] + " ; kundeninformation : " + R["dokument_senden"],
      [(K, r"const t = await todoRepository\.todoSpeichern\(")], peutAussi=[p for p in BUERO if p != "einsatzleiter"], fuer="traeger de l'étape (définitions src/lib/ketten/*.js)",
      signale=["la tâche apparaît dans la liste du profil porteur (« Mein Zwilling » / Aufgaben)"])
geste("ketten.schritt_zurueckziehen", "Ausgeführten Schritt zurückziehen", "KV state:ketten ; inverse : plan réécrit, cloche retirée (zurueckziehen) ou tâches effacées (todoLoeschen)",
      "ErsatzKetteHost.jsx (« Zurückziehen »), ersatzAbgelehnt.js", "clic", "einsatzleiter", R["kette"],
      [(K, r"writeWeekZusammengefuehrt|zurueckziehen\(nid\)|todoLoeschen\(|await sSet\(KETTEN_KEY", r"^\s+async schrittZurueckziehen\("),
       ("src/modules/ketten/components/ErsatzKetteHost.jsx", r"kettenRepository\.schrittZurueckziehen\("), ("src/lib/ketten/ersatzAbgelehnt.js", r"kettenRepository\.schrittZurueckziehen\(")], peutAussi=["master", "chefin", "teamleiter"])
geste("ketten.abbrechen", "Kette abbrechen", "KV state:ketten ; Verlauf", "ErsatzKetteHost.jsx (« Kette abbrechen »)", "clic", "einsatzleiter", R["kette"],
      [(K, r"await sSet\(KETTEN_KEY", r"^\s+async abbrechen\("), ("src/modules/ketten/steuerung.js", r"export async function abbrechenGeste|kettenRepository\.abbrechen\(")], peutAussi=["master", "chefin", "teamleiter"])
geste("ketten.schritt_wiederholen", "Schritt wiederholen", "kettenRepository.schrittWiederholen (KV state:ketten)", "ErsatzKetteHost.jsx (« Wiederholen »)", "clic", "einsatzleiter", R["kette"],
      [("src/modules/ketten/steuerung.js", r"export async function wiederholenGeste|kettenRepository\.schrittWiederholen\(")], peutAussi=["master", "chefin", "teamleiter"])
geste("ketten.ersatz_abgelehnt_weiter", "Abgelehnten Ersatz durch den nächsten ersetzen", "schritt_zurueckziehen puis vorbereiten (KV state:ketten)", "ErsatzKetteHost.jsx (ErsatzAbgelehnt)", "clic", "einsatzleiter", R["kette"],
      [("src/lib/ketten/ersatzAbgelehnt.js", r"export async function ersatzAbgelehntWeiter|kettenRepository\.vorbereiten\("), ("src/modules/ketten/components/ErsatzKetteHost.jsx", r"<ErsatzSimulation")],
      folge=["ketten.schritt_zurueckziehen", "ketten.vorbereiten"], peutAussi=["master", "chefin", "teamleiter"])
# ---- erfahrung
E = "src/lib/erfahrung/repository.js"
EA = "src/modules/erfahrung/components/ErfahrungAbschnitt.jsx"
geste("erfahrung.lehre_schreiben", "Lehre festhalten", "KV (LEHREN_KEY, sSet) ; Verlauf domaine erfahrung", "ErfahrungAbschnitt (LN, Material, Unterkunft : « + Lehre festhalten »)", "clic", "teamleiter", R["erfahrung"],
      [(E, r"await sSet\(LEHREN_KEY, \[\.\.\.alt, lehre\]\)|logEreignis\(\{ domaene: \"erfahrung\""), (EA, r"lehrenRepository\.lehreSchreiben\(")], folge=["erfahrung.lehre_schliessen"], peutAussi=["master", "chefin"])
geste("erfahrung.lehre_schliessen", "Lehre schließen", "KV (LEHREN_KEY) ; cloche lehre_geschlossen au profil de l'auteur", "ErfahrungAbschnitt (« Schließen »)", "clic", "teamleiter", R["erfahrung"],
      [(E, r"notificationsRepository\.sende\("), (E, r"await sSet\(LEHREN_KEY", r"^\s+async lehreSchliessen\("), (EA, r"lehrenRepository\.lehreSchliessen\(")], folge=["erfahrung.lehre_wiederoeffnen"], peutAussi=["master", "chefin"], fuer="profil de l'auteur (autorRolle)",
      signale=[finde(E, r"typ: geschlossen \?") + " cloche « Eine Lehre wurde geschlossen / wieder geöffnet »"])
geste("erfahrung.lehre_wiederoeffnen", "Lehre wieder öffnen", "KV (LEHREN_KEY) ; cloche lehre_wiedergeoeffnet", "ErfahrungAbschnitt (« Wieder öffnen »)", "clic", "teamleiter", R["erfahrung"],
      [(E, r"await sSet\(LEHREN_KEY", r"^\s+async lehreWiederoeffnen\("), (E, r"notificationsRepository\.sende\("), (EA, r"lehrenRepository\.lehreWiederoeffnen\(")], peutAussi=["master", "chefin"], fuer="profil de l'auteur")
# ---- diagnose
geste("diagnose.divergenz_aufheben", "Divergenz-Marke aufheben", "RPC divergenz_marke_aufheben → divergenz_marken (update)", "Diagnose (DivergenzAufheben.jsx)", "clic", "master", R["config_write"] + " ; " + R["diagnose"],
      [("src/modules/diagnose/divergenzAufheben.js", r"\.rpc\(DIVERGENZ_AUFHEBEN_RPC")], peutAussi=["chefin"])
geste("diagnose.meldungen_zurueckziehen", "Benachrichtigungen ohne Empfänger zurückziehen", "notificationsRepository.zurueckziehenAlle", "Diagnose › Reparatur (DiagnoseView.jsx)", "clic", "master", R["diagnose"],
      [("src/modules/diagnose/components/DiagnoseView.jsx", r"notificationsRepository\.zurueckziehenAlle\(ids\)")])
geste("diagnose.backfill", "Backfill KV → Tabellen auslösen", "fonction serveur backfill (tables du plan, fahrzeug_*, notifications…)", "Diagnose (DiagnoseView.jsx « Backfill »)", "clic", "master", R["diagnose"] + " ; " + R["backfill"],
      [("src/modules/diagnose/components/DiagnoseView.jsx", r"functions\.invoke\(\"backfill\"")], folge=["server.edge.backfill"])
# ---- autopilotPlanung
geste("autopilotPlanung.tausch_auto_umsetzen", "Genehmigten Tausch automatisch im Plan eintragen", "sonstigeAntraege tauschUmsetzen (plan) + RPC autopilot_planung_melden → autopilot_planung_spur",
      "Anträge › Tausch (useTauschAutoUmsetzen)", "événement (Antrag genehmigt, niveau ≥ 4)", "einsatzleiter", R["autopilot_darf"] + " ; " + R["plan"],
      [("src/modules/autopilotPlanung/tauschAuto.js", r"autopilot_planung_melden|sa\.tauschUmsetzen\(")], peutAussi=["master", "chefin"], aktiv=False,
      notiz=finde("src/modules/autopilotPlanung/tauschAuto.js", r"^export const TAUSCH_AUTO_FREIGEGEBEN = false") + " : éteint (décision du 14.12), ne part jamais aujourd'hui.")
# ---- planspiel1215
geste("planspiel1215.einstellen_ja", "Im Planspiel einstellen (Probe, dann « Ja, so einstellen »)", "délègue au geste existant : leitstand_soll_setzen, selbststaendigkeit_setzen, frist_setzen, vertretung_setzen, netz_steuern",
      "Planspiel › Einstellen (host/einstellen/steuerung.js, gestenBruecke.js)", "clic", "chefin", R["planspiel"],
      [("src/modules/planspiel1215/host/einstellen/steuerung.js", r"\.ja\(\s*(eingabe|eintrag\.rueck)"), ("src/modules/planspiel1215/host/gestenBruecke.js", r"f\.g\.ja\(")],
      folge=["zwillingRegler.leitstand_soll_setzen", "zwillingRegler.selbststaendigkeit_setzen", "zwillingRegler.frist_setzen", "zwillingRegler.vertretung_setzen", "planspiel1215.netz_steuern"], peutAussi=["master"])
geste("planspiel1215.netz_steuern", "Netz steuern (simulieren, dann übernehmen)", "RPC netz_steuerung_simulation_melden → netz_steuerung_simulationen ; netz_steuerung_anwenden → netz_steuerung_versionen",
      "Planspiel › Einstellen (geste netzSteuerung)", "clic", "chefin", R["netz_leitung"],
      [("src/modules/planspiel1215/gesten/netzSteuerung.js", r"repo\.simulationMelden\(|repo\.anwenden\("), ("src/modules/planspiel1215/host/pupitre/MotorPult.jsx", r"\(\) => setzen\(s\.key, n\)")], peutAussi=["master"])   # 18.12 B : P3 Motor einstellen — le brouillon, puis Übernehmen (netzJa → ce geste)

# ---------------------------------------------------------------- tâches planifiées et fonctions serveur
def cron_liste():
    mig_files = sorted(glob.glob(M + "*.sql"))
    T = {f: open(f, encoding="utf-8", errors="replace").read() for f in mig_files}
    ev = {}
    for f in mig_files:
        t = T[f]; evs = []
        for m in re.finditer(r"cron\.schedule\s*\(", t):
            s2 = re.sub(r"\s+", " ", t[m.end():m.end() + 700])
            n = re.match(r"\s*'([^']+)'\s*,\s*'([^']+)'\s*,\s*(.*)", s2)
            if not n: continue
            cmd = [a or b for a, b in re.findall(r"public\.(\w+)\s*\(|functions/v1/([\w-]+)", n.group(3)[:500])]
            evs.append((m.start(), n.group(1), ("S", n.group(2), cmd[:1]), f, t[:m.start()].count("\n") + 1))
        for m in re.finditer(r"cron\.unschedule\s*\(\s*'([^']+)'", t):
            evs.append((m.start(), m.group(1), ("U",), f, t[:m.start()].count("\n") + 1))
        for p, n, e, ff, l in sorted(evs): ev[n] = (e, ff, l)
    def body(fn):
        last = None
        for f in mig_files:
            for m in re.finditer(r"create\s+(or\s+replace\s+)?function\s+(public\.)?" + fn + r"\s*\(", T[f], re.I): last = (f, m.start())
        if not last: return None, ""
        f, p = last; t = T[f]; e = re.search(r"\n\$\w*\$\s*;", t[p:])
        return f"{f}:{t[:p].count(chr(10)) + 1}", t[p:p + (e.end() if e else 3000)]
    out = []
    for n, (e, f, l) in sorted(ev.items()):
        if e[0] != "S": continue
        fn = e[2][0] if e[2] else None
        wo, b = body(fn) if fn else (None, "")
        w = sorted(set(x.lower() for t2 in re.findall(r"insert\s+into\s+(?:public\.)?(\w+)|update\s+(?:public\.)?(\w+)\s+set", b) for x in t2 if x))
        an = sorted(set(re.findall(r"'dispo:(\w+)'", b)))
        ruft = sorted(set(re.findall(r"public\.(\w+(?:senden|melden|ticken|sende|glocke\w*|glocken\w*|notify\w*|setzen))\s*\(", b)) - {fn})
        out.append(dict(job=n, cron=e[1], fn=fn, plan=f"{f}:{l}", wo=wo, schreibt=w, an=an, ruft=ruft))
    return out

for c in cron_liste():
    G.append(dict(id="server.cron." + c["job"], titel=f"Zeitplan {c['job']} ({c['cron']})",
                  schreibt=("RPC " + str(c["fn"]) + " → " + (", ".join(c["schreibt"]) or "via " + (", ".join(c["ruft"]) or "fonctions appelées"))),
                  ecran="aucun (pg_cron)", ausloeser=f"tâche planifiée « {c['cron']} » (UTC)", profil="system",
                  recht=f"pg_cron {c['plan']} (security definer, aucun profil)", peutAussi=[], folge=[], signale=(["cloches dispo:" + p for p in c["an"]] + (["via " + r for r in c["ruft"]] if c["ruft"] else [])),
                  fuer=(", ".join(c["an"]) or None), notiz=None, aktiv=True, wo=[x for x in [c["plan"], c["wo"]] if x], _regeln=[]))

EDGE = {
    "admin-accounts": ("profiles (insert/update/delete), invitations, verlauf_anhaengen", "Stammdaten › Konten, Diagnose (liste)", "master", ["chefin", "verwaltung"], r"\[\"master\", \"chefin\", \"verwaltung\"\]"),
    "assistent-ki": ("aucune table métier (edge_drossel_zaehlen : compteur)", "aucun appelant trouvé dans src/ (doute)", "system", [], r"rollen_von"),
    "backfill": ("tables du plan, fahrzeug_*, notification_upsert, schicht_konversation_sichern (KV → tables)", "Diagnose (DiagnoseView.jsx)", "master", ["chefin"], r"Auth : master/chefin"),
    "kartenlink": ("compteur edge_drossel_zaehlen seulement", "lib/kartenlink.js", "system", [], r"edge_drossel_zaehlen"),
    "konfig": ("RPC konfig_read_from_setzen (clés read_from), profiles.update", "data/backendFlag.js (réglages)", "master", ["chefin"], r"konfig_read_from_setzen"),
    "ks-schaetz-waechter": ("RPC ks_schaetz_glocken_fuehren (cloches Kraftstoff)", "aucun appelant trouvé dans src/ ni cron (doute)", "system", [], r"ks_schaetz_glocken_fuehren"),
    "lexoffice-tankbeleg": ("RPC kraftstoff_lexoffice_* (résultats, catégories)", "kraftstoff/lexofficeStatus.js + migration 20261201005100 (net.http_post)", "kraftstoff", ["master", "chefin"], r"kraftstoff_lexoffice_ergebnis"),
    "ln-mail": ("RPC ln_mail_eingang_ablegen, ln_mail_glocke…", "projekte/lnVersand/lnVersandDaten.js + cron ln-mail", "lnb", ["master", "chefin"], r"ln_mail_glocke"),
    "netz-vorschlaege": ("RPC tagesbericht_netz_vorschlaege_schreiben", "migration 20261128900300 (déclencheur serveur)", "system", [], r"tagesbericht_netz_vorschlaege_schreiben"),
    "notify": ("RPC notification_upsert_gruppe (cloches)", "notifications/repository.js, notifyForm.js", "chefin", [p for p in BUERO if p != "chefin"], r"notification_upsert_gruppe"),
    "push-dispatch": ("push_subscriptions.update, push_ergebnis_melden, web push", "migration 20260925090000 (push-uhr, chaque minute)", "system", [], r"push_ergebnis_melden"),
    "tagesbericht-anhang-loeschen": ("RPC tagesbericht_anhang_loeschauftraege_* (suppression des pièces)", "aucun appelant trouvé dans src/ (doute)", "system", [], r"tagesbericht_anhang_loeschauftraege_holen"),
}
for n, (w, quelle, prof, auch, rx) in EDGE.items():
    G.append(dict(id="server.edge." + n, titel=f"Fonction serveur {n}", schreibt=w, ecran=quelle, ausloeser="appel de l'app ou du serveur", profil=prof,
                  recht=finde(f"supabase/functions/{n}/index.ts", rx, kommentar_ok=True), peutAussi=auch, folge=[], signale=[], fuer=None, notiz=None, aktiv=True, wo=[], _regeln=[]))

# ---------------------------------------------------------------- résolution des lignes
for g in G:
    if g.get("_regeln"):
        wo = []
        for r in g["_regeln"]:
            if len(r) == 2:
                wo += finde(r[0], r[1], alle=True)
            else:   # (fichier, motif, début de méthode) : seulement dans le corps de cette méthode
                f, rx, start = r
                z = lines(f); i0 = next(i for i, l in enumerate(z) if re.search(start, l))
                i1 = next((i for i in range(i0 + 1, len(z)) if re.match(r"^\s{2}async \w+\(|^export ", z[i])), len(z))
                hit = [f"{f}:{i + 1}" for i in range(i0, i1) if re.search(rx, z[i]) and not KOMMENTAR.match(z[i])]
                if not hit: sys.exit(f"motif absent : {f} /{rx}/ dans /{start}/")
                wo += hit
        g["wo"] = sorted(set(wo), key=lambda s: (s.rsplit(":", 1)[0], int(s.rsplit(":", 1)[1])))
    g.pop("_regeln", None)

# ---------------------------------------------------------------- techniques (hors catalogue)
TECH = [
    ("localStorage SCHLEIFE_SPEICHER (q1Konzept/regelschleife.js)", "mémoire du poste de la boucle de réglage, sans effet métier", Z + "q1Konzept/regelschleife.js", r"localStorage\.setItem"),
    ("localStorage MERK_SCHLUESSEL (prognoseIstLaden.js)", "marqueur « déjà photographié aujourd'hui » (anti-doublon local)", Z + "q2rest/prognoseIstLaden.js", r"localStorage\.(setItem|removeItem)"),
    ("sessionStorage simAbsicht / weitere / ablaeufeNeu", "onglet à rouvrir, intention de simulation (préférence d'affichage)", Z + "q6/simAbsicht.js", r"sessionStorage\.(setItem|removeItem)"),
    ("sessionStorage q6/weitere.js", "passage d'une saisie entre deux onglets (affichage)", Z + "q6/weitere.js", r"sessionStorage\.(setItem|removeItem)"),
    ("sessionStorage SIM_KEY (ablaeufeNeu/schalter.js)", "onglet de la Steuerung à ouvrir (affichage)", Z + "ablaeufeNeu/schalter.js", r"sessionStorage\.setItem"),
    ("Planspiel : moteur d'exercice local (planspiel.gen.js MOTOR, localStorage)", "Übung dans le navigateur : n'écrit rien dans l'app (le vrai geste passe par planspiel1215.einstellen_ja)", "src/modules/planspiel1215/host/planspiel.gen.js", r"localStorage\.setItem|function speichern\(s, v, warum, geste\)|M\.speichern\(|window\.ZS_STELL = "),
    ("Journal des erreurs client (errorLog.js)", "journalisation technique « client_fehler » au Verlauf système", "src/modules/diagnose/errorLog.js", r"logEreignis\("),
]
techniques = []
for titel, grund, f, rx in TECH:
    techniques.append(dict(titel=titel, grund=grund, wo=finde(f, rx, alle=True)))

# ---------------------------------------------------------------- Abläufe (enchaînés par les appels, coupés au changement de profil)
def s(geste_id, profil=None, teile=None, frist=None, fuer=None):
    g = next(x for x in G if x["id"] == geste_id)
    d = dict(geste=geste_id, profil=profil or g["profil"], ecran=g["ecran"])
    if teile: d["teile"] = teile
    if frist: d["frist"] = frist
    if fuer or g.get("fuer"): d["fuer"] = fuer or g.get("fuer")
    return d
A = []
def ablauf(id, titel, schritte): A.append(dict(id=id, titel_de=titel, schritte=schritte))
ablauf("D5-A01", "Verteilung nach Katalog einstellen", [s("zwillingRegler.katalog_zeile_setzen", teile=["zwillingRegler.vertretung_setzen", "zwillingRegler.traeger_setzen"])])
ablauf("D5-A02", "Ziele und Fristen des Reglers festlegen", [s("zwillingRegler.regler_soll_setzen", teile=["zwillingRegler.frist_setzen", "zwillingRegler.leitstand_soll_setzen", "zwillingRegler.stundenkette_soll_setzen", "zwillingRegler.profilziel_soll_setzen"])])
ablauf("D5-A03", "Selbstständigkeit des Zwillings einstellen", [s("zwillingRegler.selbststaendigkeit_setzen", teile=["zwillingRegler.autonomie_setzen", "zwillingRegler.selbst_zusatz_kippen"]), s("zwillingRegler.stufe5_setzen"), s("zwillingRegler.stufe5_rueckgaengig")])
ablauf("D5-A04", "Szenario durchspielen und annehmen", [s("zwillingRegler.szenario_entwurf", teile=["zwillingRegler.szenario_verwerfen"]), s("zwillingRegler.szenario_annehmen")])
ablauf("D5-A05", "Plan-Szenario übernehmen", [s("zwillingRegler.szenario_entwurf"), s("zwillingRegler.szenario_uebernehmen"), s("zwillingRegler.plan_aktionen_anwenden"), s("zwillingRegler.szenario_angewendet")])
ablauf("D5-A06", "Fahrgemeinschaft aus dem Szenario übernehmen", [s("zwillingRegler.szenario_entwurf"), s("zwillingRegler.szenario_uebernehmen"), s("zwillingRegler.fg_vorschlaege_speichern"), s("zwillingRegler.szenario_angewendet")])
ablauf("D5-A07", "Szenario als Übung durchspielen", [s("zwillingRegler.szenario_ueben", teile=["zwillingRegler.szenario_verwerfen"])])
ablauf("D5-A08", "Ausfall einer Schicht → Ersatz über den Regler", [s("zwillingZustand.ausfall_melden")])
ablauf("D5-A09", "Ausfall übernehmen (Leitung)", [s("zwillingRegler.szenario_entwurf"), s("zwillingRegler.szenario_uebernehmen"), s("zwillingRegler.plan_aktionen_anwenden")])
ablauf("D5-A10", "Leitstand öffnen: Woche sichern, Prognose, Vorwarnung", [s("zwillingRegler.kette_woche_schreiben", teile=["zwillingRegler.prognose_schreiben", "zwillingRegler.vorwarnung_melden"])])
ablauf("D5-A11", "Kette der Woche: Mahnung", [s("server.cron.zwilling-kette-woche-mahnen")])
ablauf("D5-A12", "Aktion aus dem Leitstand ausführen und belegen", [s("zwillingRegler.autonomie_melden")])
ablauf("D5-A13", "Eigene Messung pflegen", [s("zwillingRegler.messung_geste_setzen", teile=["zwillingRegler.messung_stunden_setzen"])])
ablauf("D5-A14", "Vorausblick: Prognose gegen Ist", [s("zwillingRegler.prognose_ist_merken")])
ablauf("D5-A15", "Fakten in die gemeinsame Schlange", [s("zwillingZustand.assistent_melden", teile=["zwillingZustand.kompass_melden"]), s("zwillingZustand.fakten_lesen_klingel")])
ablauf("D5-A16", "Plan gesendet → Planänderung und LV-Rest", [s("zwillingZustand.ereignis_melden", teile=["zwillingRegler.plan_lv_melden"])])
ablauf("D5-A17", "Ereignis an alle betroffenen Profile", [s("zwillingZustand.ereignis_melden"), s("zwillingZustand.fakten_lesen_klingel", profil="projektmanager")])
ablauf("D5-A18", "Abwesenheit: Ersatzkette", [s("ketten.vorbereiten"), s("ketten.starten"), s("ketten.freigeben"), s("ketten.schritt_ausfuehren", teile=["ketten.schritt.plan_ersetzen", "ketten.schritt.bestaetigung_anfordern", "ketten.schritt.informationen", "ketten.schritt.dokumente_pruefen", "ketten.schritt.aufgabe"])])
ablauf("D5-A19", "Ersatzkette vom Teamleiter geöffnet: Freigabe nötig", [s("ketten.vorbereiten", profil="teamleiter"), s("ketten.freigeben", profil="teamleiter", fuer="einsatzleiter (bereich plan : DISPO_PLAN_SCHREIBT ∩ kette)")])
ablauf("D5-A19B", "Ersatzkette: Einsatzleitung gibt den Plan-Schritt frei und führt ihn aus", [s("ketten.freigeben", profil="einsatzleiter"), s("ketten.schritt_ausfuehren", profil="einsatzleiter", teile=["ketten.schritt.plan_ersetzen"])])
ablauf("D5-A20", "Ersatzkette korrigieren", [s("ketten.schritt_zurueckziehen", teile=["ketten.abbrechen", "ketten.schritt_wiederholen", "ketten.ersatz_abgelehnt_weiter"])])
for code, titel, opener in [("baustellenende", "Baustellenende", "teamleiter"), ("neuer_auftrag", "Neuer Auftrag", "einsatzleiter"), ("aufnahme", "Aufnahme eines Mitarbeiters", "einsatzleiter"),
                            ("audit_probe", "Audit-Probe", "teamleiter"), ("erneuerung", "Erneuerung (Nachweis, TÜV, Führerschein, Material, Ersatz-Schichten)", "einsatzleiter")]:
    ablauf(f"D5-A2{['baustellenende','neuer_auftrag','aufnahme','audit_probe','erneuerung'].index(code)+1}", f"Aufgabenkette {titel}",
           [s("ketten.vorbereiten", profil=opener), s("ketten.schritt_ausfuehren", profil=opener), s("ketten.schritt.aufgabe", profil=opener, fuer=f"traeger des étapes ({code})")])
ablauf("D5-A26", "Erfahrung: Lehre festhalten, schließen, wieder öffnen", [s("erfahrung.lehre_schreiben"), s("erfahrung.lehre_schliessen"), s("erfahrung.lehre_wiederoeffnen")])
ablauf("D5-A27", "Diagnose: Reparaturen", [s("diagnose.divergenz_aufheben", teile=["diagnose.meldungen_zurueckziehen", "diagnose.backfill"])])
ablauf("D5-A28", "Rückweg: Entscheidung zurücknehmen oder wiederherstellen", [s("zwillingRegler.entscheidung_zuruecknehmen", teile=["zwillingRegler.papierkorb_wiederherstellen"])])
ablauf("D5-A29", "Vorhersage festhalten", [s("zwillingRegler.vorhersage_festhalten")])
ablauf("D5-A30", "Netz: alle Karten bestätigen / steuern", [s("zwillingRegler.natur_alle_bestaetigen", teile=["planspiel1215.netz_steuern"])])
ablauf("D5-A31", "Planspiel: einstellen", [s("planspiel1215.einstellen_ja")])
ablauf("D5-A32", "Bande handelt: LN-Unterschrift oder LN anfordern", [s("zwillingRegler.band_unterschrift_anfordern", teile=["zwillingRegler.band_ln_anfordern"])])
ablauf("D5-A33", "Bewertung: Fakt vorschlagen", [s("zwillingRegler.notation_fakt_vorschlagen")])
ablauf("D5-A34", "Datencenter: Anforderung erledigt", [s("zwillingRegler.datencenter_anfrage_schliessen", teile=["zwillingRegler.anforderung_erfuellt"])])
ablauf("D5-A35", "Mitarbeiter: LN aus dem Plan hochladen, Abweichung mit Foto", [s("zwillingZustand.ln_plan_verbinden", teile=["zwillingZustand.abweichung_foto_ablegen"])])
ablauf("D5-A36", "Tausch automatisch im Plan (ausgeschaltet)", [s("autopilotPlanung.tausch_auto_umsetzen")])
n = 37
for g in G:
    if g["id"].startswith("server.cron.") and g["id"] != "server.cron.zwilling-kette-woche-mahnen":
        ablauf(f"D5-A{n}", g["titel"], [s(g["id"])]); n += 1

# ---------------------------------------------------------------- contrôle : chaque occurrence d'écriture est couverte
hits = json.loads(subprocess.check_output(["node", HIER + "/d5-pruefen.mjs", "--liste"], text=True))
gedeckt = set(w for g in G for w in g.get("wo", [])) | set(w for t in techniques for w in t["wo"])
fehlt = [h for h in hits if h["wo"] not in gedeckt]
if fehlt:
    for h in fehlt: print("NON COUVERT", h["wo"], h["t"][:100])
    sys.exit(1)
for a in A:
    for st in a["schritte"]:
        for t in [st["geste"]] + st.get("teile", []):
            assert any(g["id"] == t for g in G), t
for g in G:
    for f in g["folge"]: assert any(x["id"] == f for x in G), (g["id"], f)

zaehlung = {}
for g in G:
    zaehlung.setdefault(g["profil"], 0); zaehlung[g["profil"]] += 1
schritt_zaehlung = {}
for a in A:
    for st in a["schritte"]:
        schritt_zaehlung.setdefault(st["profil"], 0); schritt_zaehlung[st["profil"]] += 1
doc = dict(_was="DISSECTION-5 (16.12.2026) — gestes qui écrivent, Abläufe et techniques du périmètre D5, relevés dans le code. Fabriqué par d5-erzeugen.py ; vérifié par tests/ablaeufe-1216/d5-abdeckung.test.mjs.",
           perimetre=["src/modules/zwillingRegler", "zwillingZustand", "zwillingMa", "zwillingRechner", "ketten", "autopilotPlanung", "planspiel1215", "erfahrung", "diagnose",
                      "src/lib/autopilot", "src/lib/zwilling", "src/lib/ketten", "src/lib/erfahrung", "supabase/functions", "crons des migrations"],
           gestes=G, ablaeufe=A, techniques=techniques, zaehlung_gestes=dict(sorted(zaehlung.items())), zaehlung_schritte=dict(sorted(schritt_zaehlung.items())),
           occurrences=len(hits))
json.dump(doc, open(HIER + "/D5.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"gestes {len(G)} · ablaeufe {len(A)} · techniques {len(techniques)} · occurrences {len(hits)}")
print(zaehlung)

# ---------------------------------------------------------------- D5.md
MODULE = [("zwillingRegler", "zwillingRegler (Regler, Leitstand, Verteilung, Messung, Szenarien, Bande)"), ("zwillingZustand", "zwillingZustand (file unique des faits)"),
          ("ketten", "ketten (src/modules/ketten + src/lib/ketten)"), ("erfahrung", "erfahrung (src/modules/erfahrung + src/lib/erfahrung)"), ("diagnose", "diagnose"),
          ("autopilotPlanung", "autopilotPlanung (+ src/lib/autopilot)"), ("planspiel1215", "planspiel1215"), ("server.cron", "Tâches planifiées (pg_cron, migrations)"), ("server.edge", "Fonctions serveur (supabase/functions)")]
def kurz(w): return w.replace("src/modules/", "m/").replace("src/lib/", "l/").replace("supabase/migrations/", "mig/")
L = ["# DISSECTION-5 — gestes qui écrivent, Abläufe et signaux (périmètre D5)", "",
     "Relevé dans le CODE (16.12.2026), rien d'un texte, d'un tag ou d'un ancien catalogue. Fabriqué par `d5-erzeugen.py` (les lignes sont résolues sur le code), "
     "vérifié par `tests/ablaeufe-1216/d5-abdeckung.test.mjs` : chaque appel d'écriture trouvé par les motifs de `d5-muster.mjs` figure dans `D5.json`.", "",
     f"**{len(G)} gestes · {len(A)} Abläufe · {len(techniques)} techniques · {len(hits)} occurrences d'écriture couvertes.**", "",
     "Périmètre : src/modules/zwillingRegler, zwillingZustand, zwillingMa, zwillingRechner, ketten, autopilotPlanung, planspiel1215, erfahrung, diagnose ; src/lib/autopilot, zwilling, ketten, erfahrung ; supabase/functions ; crons des migrations. "
     "Paie : non lue (zwillingZustand/lohnPruefung.js compris), ABL garde les titres existants.", "",
     "Le responsable d'un pas est le PROFIL que le droit du code admet (ligne citée). « system » = pg_cron ou fonction serveur sans profil ; « mitarbeiter » = l'app du terrain.", ""]
L += ["## Décompte par profil", "", "| profil | gestes (responsable) | pas d'Abläufe |", "|---|---|---|"]
for p in sorted(set(list(zaehlung) + list(schritt_zaehlung))):
    L.append(f"| {p} | {zaehlung.get(p, 0)} | {schritt_zaehlung.get(p, 0)} |")
L.append("")
for key, titel in MODULE:
    gs = [g for g in G if g["id"].startswith(key + ".")]
    if key == "ketten": pass
    L += [f"## {titel}", ""]
    if not gs:
        L += ["Aucun geste d'écriture.", ""]; continue
    if key.startswith("server."):
        L += ["| geste | quand | écrit | profil / destinataires | lignes |", "|---|---|---|---|---|"]
        for g in gs:
            L.append(f"| `{g['id']}` | {g['ausloeser']} | {g['schreibt']} | {g['profil']}{(' → ' + g['fuer']) if g.get('fuer') else ''}{(' (aussi : ' + ', '.join(g['peutAussi']) + ')') if g['peutAussi'] else ''} | {' · '.join(kurz(w) for w in g['wo']) or kurz(g['recht'])} |")
        L.append("")
    else:
        for g in gs:
            L += [f"### `{g['id']}` — {g['titel']}{'' if g['aktiv'] else ' (INACTIF)'}", "",
                  f"- écrit : {g['schreibt']}", f"- écran : {g['ecran']}", f"- déclencheur : {g['ausloeser']}",
                  f"- profil : **{g['profil']}** — droit : `{kurz(g['recht'])}`" + (f" ; peutAussi : {', '.join(g['peutAussi'])}" if g['peutAussi'] else ""),
                  f"- lignes : {' · '.join(kurz(w) for w in g['wo'])}"]
            if g.get("fuer"): L.append(f"- pour : {g['fuer']}")
            if g["folge"]: L.append(f"- suivants : {', '.join('`' + f + '`' for f in g['folge'])}")
            if g["signale"]: L.append(f"- signaux : {' ; '.join(kurz(x) for x in g['signale'])}")
            if g.get("notiz"): L.append(f"- note : {kurz(g['notiz'])}")
            L.append("")
    ab = [a for a in A if any(st["geste"].startswith(key + ".") for st in a["schritte"])]
    if ab:
        L += ["**Abläufe**", ""]
        for a in ab:
            L.append(f"- {a['id']} « {a['titel_de']} » : " + " → ".join(f"`{st['geste']}` ({st['profil']}{(' → ' + st['fuer']) if st.get('fuer') else ''}){(' + teile ' + ', '.join(st['teile'])) if st.get('teile') else ''}" for st in a["schritte"]))
        L.append("")
L += ["## Modules sans geste d'écriture", "",
      "- `src/modules/zwillingMa` : lectures seules (quellen.js lit notifications, Anträge, Kraftstoff, Fuhrpark, Material ; ZwillingMaAnsicht.jsx appelle admin-accounts en `action: list`, lecture).",
      "- `src/modules/zwillingRechner` : calcul pur (rejeuRechner.js, cache en mémoire).",
      "- `src/lib/zwilling` : calcul pur (simulateurs, registres) ; signalRegister.js NOMME les sources serveur (fuhrpark_adac_ticken, material_miete_ende_ticken) sans les appeler.",
      "- `src/lib/autopilot` : lecture `autopilot_stufen_lesen` seulement.", ""]
L += ["## Techniques (hors catalogue)", "", "| quoi | pourquoi hors catalogue | lignes |", "|---|---|---|"]
for t in techniques: L.append(f"| {t['titel']} | {t['grund']} | {' · '.join(kurz(w) for w in t['wo'])} |")
L += ["", "## Doutes (tranchés, à recouper par ABL)", "",
      "1. **Freigabe d'une Kette** : `glockeFuerFehlendeFreigabe` sonne chez tous les profils du bereich de l'étape (`schreibRollen`), mais le dépôt des Ketten est gardé par `torWache(\"kette\")` (master, chefin, einsatzleiter, teamleiter). Un profil du bereich sans le droit `kette` (ex. verwaltung pour `dateien`) reçoit la cloche et ne peut pas donner le Ja. Tranché : le pas suivant est porté par le profil qui a LES DEUX droits (D5-A19B : einsatzleiter pour `plan`).",
      "2. **Ausfall** : la garde serveur `zwilling_ausfall_melden` dit « Nur wer den Plan führt » ; profil tranché einsatzleiter (p_handelt), peutAussi master/chefin. Ligne exacte de la garde à recouper.",
      "3. **Netz-Leitung** (`netz_motor_leitung`) : `tagesbericht_ablauf_konto() = 'leitung'` ; tranché chefin, peutAussi master (le master n'est pas prouvé ici).",
      "4. **Vue diagnose** : « EXCLUSIF Administrator » (roles.js) ; la porte config.write admet aussi chefin. Tranché master, peutAussi chefin pour la Divergenz.",
      "5. **Szenario speichern** : Übung = tout compte de bureau ; Entwurf = Leitung (chefin/master). Deux gestes distincts sur les mêmes lignes d'appel (le modus est une variable de l'écran).",
      "6. **Gestes automatiques à l'ouverture d'écran** (vorwarnung, kette_woche, prognose, assistent, kompass, fakten_lesen, messung_stunden, prognose_ist) : le droit est « tout compte de bureau » ; responsable noté chefin, peutAussi les 14 autres — c'est le compte qui ouvre l'écran qui écrit.",
      "7. **Fonctions serveur sans appelant dans src/** : assistent-ki, ks-schaetz-waechter, tagesbericht-anhang-loeschen (aucun `invoke` ni cron trouvé) — peut-être appelées hors app ; laissées « system ».",
      "8. **selbst_zusatz_kippen** : la porte d'écriture vient de maHeute/autopilotTerrain (hors périmètre) ; le geste est relevé ici parce que l'écran est SelbstWahl.",
      "9. **tausch_auto_umsetzen** : codé mais éteint (`TAUSCH_AUTO_FREIGEGEBEN = false`) — gardé, marqué INACTIF.",
      "10. **Crons** : 50 tâches actives (dernier schedule/unschedule par nom dans l'ordre des migrations). Les destinataires viennent des littéraux `'dispo:<profil>'` du corps ; quand le corps délègue (e6_glocke_setzen, *_glocke), le destinataire n'est pas lu ici.",
      ""]
open(HIER + "/D5.md", "w", encoding="utf-8").write("\n".join(L))
