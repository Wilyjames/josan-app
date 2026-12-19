# I110 : fabrique 05-profils-serveur-stichprobe.patch et 05-ohne-wirkung-vorschlag.patch
# (une ligne « **Profil** : … » insérée après le titre, comme erzeugen2.mjs ; que des ajouts).
import difflib, os, sys, re
W = sys.argv[1]; OUT = sys.argv[2]
M = "supabase/migrations/"
SERVER = {
 "zwilling-regler-schnell-1216.md": f"nur Büro — reiner Server-Schalter ohne Bildschirm: `zwilling_autonomie_einheitlich` ruft zuerst `zwilling_leitstand_garde()` auf, die jedes Konto ohne Büro-Profil mit 42501 „Nur für das Büro“ abweist; `zwilling_netz_stufe` ist nur für `service_role` freigegeben. Mitarbeiter: keine Wirkung. Beleg: `{M}20261216100200_zwilling_regler_schnell.sql:56` (`zwilling_leitstand_garde`), `{M}20261213140000_zwilling_leitstand_voll.sql:65` (`Nur für das Büro`).",
 "glocke-dm-zurueckziehen.md": f"jedes aktive Büro-Konto, das `glocke_zurueckziehen` aufruft — unter „an“ zieht es fremde `dm:`/`dg:`-Glocken nicht mehr zurück; Mitarbeiter-Sitzungen sind schon ohne Schalter auf eigene Glocken begrenzt. Beleg: `{M}20261111423120_s_komm_konto_inaktiv_und_dm_glocke.sql:119` (`komm_schalter_an('glocke:dm_zurueckziehen')`), `{M}20261111423120_s_komm_konto_inaktiv_und_dm_glocke.sql:110` (`app_state_ma_sitzung`).",
 "rechte-rt-sitzung.md": "alle Sitzungen, auch vor der Anmeldung — Build-Schalter `VITE_RECHTE_RT_SITZUNG` beim Laden jeder Seite, ohne Profil-Garde (kein Server-Schalter). Beleg: `src/lib/rechte.js:214` (`VITE_RECHTE_RT_SITZUNG`).",
 "sakra-schreiben-fest.md": f"Sakra-Kanal: wer Nachrichten anlegen darf (Recht `ln.kanal.select` oder eigenes Mitarbeiter-Konto); unter „an“ darf nur `ln.bearbeiten` anheften. Beleg: `{M}20261111421800_s_chantier_sakra_schreiben_fest_schalter.sql:55` (`ln.kanal.select`), `{M}20261111421800_s_chantier_sakra_schreiben_fest_schalter.sql:57` (`ln.bearbeiten`).",
 "material-rueckgabe-ganze-stueck.md": f"Mitarbeiter (nur die eigene Rückgabe) und jedes Büro-Profil mit Schreibrecht auf `state:material` — alle, die `material_rueckgabe_einreichen` aufrufen. Beleg: `{M}20261111307000_material_rueckgabe_stueck_ganz.sql:82` (`app_state_ma_sitzung`), `{M}20261111307000_material_rueckgabe_stueck_ganz.sql:113` (`app_state_schreibbar('state:material')`).",
 "dokumente-cas-fiche-runbook.md": f"nur Konten, die die ganze Liste `state:dokumente` lesen (Büro mit Leserecht); Mitarbeiter-Konten lesen eine Projektion und sind nicht betroffen. Beleg: `{M}20261031022000_ext28_d2_cas_je_fiche.sql:121` (`app_state_lesbar`), `{M}20261031022000_ext28_d2_cas_je_fiche.sql:59` (`dokumente:cas`).",
 "glocke-keine-auferstehung-1064.md": f"jedes aktive Konto, das `glocke_senden` aufruft (Büro und Mitarbeiter) — der Schalter selbst kennt keine Profil-Grenze. Beleg: `{M}20261123190000_glocke_garde_auferstehung.sql:95` (`Kein aktives Profil`), `{M}20261123190000_glocke_garde_auferstehung.sql:248` (`glocke:keine_auferstehung_1064`).",
 "eigen-eintrag-chats-autor.md": f"jede angemeldete Sitzung, die einen Tankbeleg-Faden schreibt: Büro als Seite „kraftstoff“, Mitarbeiter als Seite „ma“; Server-Sitzungen werden nicht geprüft. Beleg: `{M}20261121120000_n143_fuelreq_chats_garde.sql:91` (`app_state_ma_sitzung`), `{M}20261121120000_n143_fuelreq_chats_garde.sql:41` (`eigen_eintrag.chats_autor`).",
 "kraftstoff-ma-doppel-lesen.md": f"nur Mitarbeiter-Sitzungen (ihre Sicht auf `state:fuelreq`); Büro-Profile unverändert. Beleg: `{M}20261111429410_m2_kraftstoff_ma_doppel_lesen.sql:90` (`app_state_ma_sitzung`).",
 "app-state-fileindex-dispo-eng.md": f"nur Büro-Sitzungen mit bekanntem Dispo-Profil; Mitarbeiter und Server-Sitzungen unverändert. Beleg: `{M}20261113432770_app_state_fileindex_dispo_eng.sql:114` (`app_state_ma_sitzung`), `{M}20261113432770_app_state_fileindex_dispo_eng.sql:116` (`app_state_dispo_profil`).",
}
OHNE = {
 "planspiel-ablauf-innen-1218.md": "ohne Wirkung — kein Bildschirm liest den Schlüssel: die Leser `src/modules/planspiel1215/lesen/innen/ablauf.js:24` und `src/modules/planspiel1215/liste/stadt.js:7` hat kein Modul der App importiert (nur Bänke). Vorschlag: Schlüssel aus dem Plan nehmen oder Leser anschließen.",
 "planspiel-liste-1218.md": "ohne Wirkung — kein Bildschirm liest den Schlüssel: `src/modules/planspiel1215/liste/tor.js:6` wird nur von `liste/PlanspielListe.jsx` importiert, das nur `liste/schicht.js` lädt, und `schicht.js` hat keinen Importeur in der App. Vorschlag: Schlüssel aus dem Plan nehmen oder Leser anschließen.",
 "zwilling-verteilung-1204.md": "ohne Wirkung — `src/modules/tagesbericht/zwillingVerteilung.js:19` wird nur von `verteilungAn`/`verteilungHier` derselben Datei gelesen, und keine Datei der App ruft sie auf (alle anderen `verteilungAn` kommen aus `zwillingRegler/stand.js`, anderer Schlüssel). Vorschlag: Schlüssel aus dem Plan nehmen.",
 "dispo-import-alias-aus-daten.md": "kein Profil — kein Bildschirm: der Schlüssel wirkt nur im Betriebs-Skript des Wochen-Imports (`scripts/dispo/woche-ersetzen.mjs`, `scripts/dispo/woche-ersetzen-tabellen.mjs` über `namenTabellenAusZeilen`). Beleg: `src/lib/dispo/wocheErsetzenPlan.js:396` (`IMPORT_NAMEN_KEY`).",
 "bestaetigung-homonyme-getrennt.md": "ohne Wirkung — Vorschlag, nie gesetzt: kein Leser in `src/`, keine Migration (laut Fiche: Nummer reserviert, nicht benutzt). Vorschlag: Schlüssel aus dem Plan nehmen.",
 "statistik-quartal-sprung.md": "ohne Wirkung — der Leser `quartalSprungAn`, den die Fiche in `src/legacy/App.jsx` nennt, ist im Code nicht mehr vorhanden; keine Datei liest den Schlüssel. Vorschlag: Leser wieder einsetzen (Konto 1) oder Schlüssel aus dem Plan nehmen.",
 "ma-status-ehrlich.md": "ohne Wirkung — der Schlüssel steht nur in einem Kommentar (`src/modules/maDesign2/plan/planGesten.js:91`); kein Code und keine Migration liest ihn. Vorschlag: Leser nachliefern (Konto 1) oder Schlüssel aus dem Plan nehmen.",
}
FRANZ = re.compile(r"\b(le|la|les|du|une|et|pour|qui|sont|aucun|aucune|seulement|écran|profils?\s+du)\b", re.I)
def patch(table, name):
    out = []
    for fiche, text in table.items():
        p = os.path.join(W, "docs/schalter", fiche)
        alt = open(p, encoding="utf-8").read()
        assert not re.search(r"^\*\*Profil\*\* : ", alt, re.M), f"{fiche} : Profil déjà là"
        assert not FRANZ.search(re.sub(r"`[^`]*`", "", text)), f"{fiche} : mot français"
        # en FIN de fiche, hors des 12 lignes de tête lues par kopfSchluessel (pruefen.mjs) ; jetons en forme de clé sans backticks
        text = re.sub(r"`([a-z][a-z0-9_]*[:.][a-z0-9_.:]+)`", r"\1", text)
        base = alt if alt.endswith("\n") else alt + "\n"
        neu = base + "\n**Profil** : " + text + "\n"
        assert len(alt.split("\n")) > 12, f"{fiche} : fiche courte, la ligne tomberait dans la tête"
        d = difflib.unified_diff(alt.splitlines(True), neu.splitlines(True), f"a/docs/schalter/{fiche}", f"b/docs/schalter/{fiche}", n=3)
        out.append(f"diff --git a/docs/schalter/{fiche} b/docs/schalter/{fiche}\n" + "".join(d))
    open(os.path.join(OUT, name), "w", encoding="utf-8").write("".join(out))
    print(name, len(table))
patch(SERVER, "05-profils-serveur-stichprobe.patch")
patch(OHNE, "05-ohne-wirkung-vorschlag.patch")
