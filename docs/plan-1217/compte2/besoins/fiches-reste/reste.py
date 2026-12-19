# I125 : patch besoins pour les fiches du COMPTE 1 (format §2bis : Profil allemand, Empfehlung: an, Rückweg avec
# « app identique » + ce qui reste en base, Lohn/Projekte manuell, valeurs par défaut sourcées).
# Les ajouts vont en FIN de fiche (hors des 12 lignes de tête de kopfSchluessel) ; une précision de Rückweg va dans
# son paragraphe (ligne juste après). Usage : python3 reste.py <docs/schalter> <sortie.patch>
import difflib, os, re, sys
SRC, OUT = sys.argv[1], sys.argv[2]
LOHN = "**Lohn/Projekte : manuell, auf Wunsch des Chefs.**"
M = "supabase/migrations/"
def vw(q): return f"**Valeurs par défaut** : aucune valeur à régler — la clé seule (source : {q})."
F = {
 "concept-v2-buero-listen-1219.md": dict(
   repl=[("**Empfehlung: aus** jusqu'à la relecture du contenu réel en staging (ordre COORD) ; puis an.",
          "**Empfehlung: an** — après la relecture du contenu réel en staging (ordre COORD) ; jusque-là, la clé reste AUS.")],
   rw="(app identique : même objet, même référence ; rien n'est écrit en base.)",
   end=[LOHN, vw("`src/modules/v2/anschluss/bueroListen.js`")]),
 "fix-planspiel-namen-recht-1219.md": dict(
   rw="(app identique ; client seulement : rien n'est écrit, aucune donnée ne reste en base.)",
   end=["**Empfehlung: an** — ferme une ouverture de noms par liste écrite à la main ; le droit `ansicht.plan` décide.", vw("`src/modules/planspiel1215/host/namenRecht.js`")]),
 "fix-quellen-widerspruch-1219.md": dict(
   rw="(app identique ; client seulement : rien n'est écrit, aucune donnée ne reste en base.)",
   end=["**Empfehlung: an** — aucun écran n'appelle encore le détecteur : sans effet visible tant qu'il n'est pas monté.", LOHN, vw("`src/modules/v2/zeit/widerspruch.js`")]),
 "fix-schluss-veraltet-1219.md": dict(
   rw="(app identique ; client seulement : rien n'est écrit, aucune donnée ne reste en base.)",
   end=["**Empfehlung: an** — aucun écran n'appelle encore `abhaengigeSchluesse` : sans effet visible tant qu'il n'est pas monté.", LOHN, vw("`src/modules/v2/zeit/lage.js`, règle ch. 13.3")]),
 "fix-v2-dossier-garde-1219.md": dict(rw="(app identique.)"),
 "fix-v2-eskalation-katalog-1219.md": dict(
   rw="(app identique ; client seulement : rien n'est écrit, aucune donnée ne reste en base.)",
   end=["**Profil** : jedes Büro-Profil, das die V2-Signale „Schicht ohne Besetzung“ und „Schwere Meldung“ in „Mein Zwilling“ bekommt; der Träger kommt aus dem Signal-Katalog. Kein neues Recht, nie eine Person, nie Lohn. Mitarbeiter-Konten: nichts.",
        "**Empfehlung: an** — porteur et escalade suivent le catalogue des signaux au lieu de la liste copiée.", LOHN, vw("`src/modules/signale1216/signalPlan.js`")]),
 "fix-v2-leitung-kennung-1219.md": dict(
   rw="(app identique ; aucune donnée ne reste en base, rien n'est écrit.)",
   end=["**Profil** : die 15 Büro-Profile, die die Leitungs-Karte des V2-Terrains sehen (mit `concept:v2_ecran_terrain_1217` und `concept:v2_echte_daten_1217`); nur der Text der Gründe ändert sich. Mitarbeiter-Konten: nichts.",
        vw("`src/modules/v2/ansicht/terrain/kennungNamen.js`")]),
 "fix-v2-signal-domaenen-1219.md": dict(
   rw="(app identique ; client seulement : rien n'est écrit, aucune donnée ne reste en base.)",
   end=["**Profil** : jedes Büro-Profil, das V2-Signale der Bereiche Fahrzeug, Bett, Material und Büro bekommt; still (kein Ton, kein Push). Mitarbeiter-Konten: nichts.",
        "**Empfehlung: an** — les signaux de ces quatre domaines arrivent dans le canal calme, sans son ni Push.", LOHN, vw("`src/modules/v2/anschluss/signale.js`")]),
 "fix-v2-signal-was-text-1219.md": dict(
   rw="(app identique ; client seulement : rien n'est écrit, aucune donnée ne reste en base.)",
   end=["**Profil** : jedes Büro-Profil, das V2-Signale liest — nur der Text „was“ wird deutsch. Mitarbeiter-Konten: nichts.",
        "**Empfehlung: an** — texte en allemand, rien d'autre ne change.", LOHN, vw("`src/modules/v2/anschluss/signale.js`")]),
 "perf-planspiel-vorladen-1219.md": dict(
   end=["**Profil** : jedes Profil mit dem Reiter „Planspiel“ in „Mein Zwilling“ (mit `concept:planspiel_1215`); nur die Ladezeit ändert sich, kein sichtbarer Unterschied.",
        "**Empfehlung: an** — le code de la ville est prêt avant le clic ; un échec est avalé.",
        "**Rückweg** : clé AUS dans `app_config.read_from` → au prochain chargement de Mein Zwilling rien n'est planifié (app identique) ; aucune donnée, aucune migration, rien n'est écrit.",
        vw("`src/modules/planspiel1215` (préchargement)")]),
 # ② clé fausse : le code lit planung:woche_archivieren = "an" (deux migrations, client, edge konfig)
 "plan-woche-archivieren.md": dict(
   repl=[("# Schalter `plan.woche_archivieren` (M2", "# Schalter `planung:woche_archivieren` (M2"),
         ("- `app_config.read_from[\"plan.woche_archivieren\"] = \"ein\"` → EIN (serveur ET client lisent la même valeur).",
          "- `app_config.read_from[\"planung:woche_archivieren\"] = \"an\"` → EIN (serveur ET client lisent la même valeur ; I125 : la fiche disait `plan.woche_archivieren` = « ein », que le code ne lit pas — `" + M + "20261112402100_t21_plan_woche_archivieren.sql:119`, `" + M + "20261113432890_a2m_plan_woche_archiv_garde.sql:32`, `src/lib/gesperrteSchalter.js:19`)."),
         ("update public.app_config set value = value || '{\"plan.woche_archivieren\": \"ein\"}' where key = 'read_from';",
          "update public.app_config set value = value || '{\"planung:woche_archivieren\": \"an\"}' where key = 'read_from';"),
         ("update public.app_config set value = value - 'plan.woche_archivieren' where key = 'read_from';",
          "update public.app_config set value = value - 'planung:woche_archivieren' where key = 'read_from';")],
   end=["**Profil** : Archivieren nur Administrator und Geschäftsführung (Recht `sonder.vollzugriff`); wer `plan.write` hat, kann eine archivierte Woche nicht mehr schreiben; alle Leser des Wochenplans sehen sie nicht mehr. Mitarbeiter-Konten: nichts Neues. Beleg: `" + M + "20261112402100_t21_plan_woche_archivieren.sql:122` (`sonder.vollzugriff`).",
        "**Empfehlung: an** — décision du propriétaire (option B) ; la semaine 2056 vide est le seul cas connu.",
        "**Rückweg** : clé ≠ « an » → la RPC répond `{ok:false, grund:\"aus\"}` et n'écrit rien (app identique) ; une semaine déjà archivée reste archivée en base (`plan_wochen.deleted_at`) : la rendre passe par le Papierkorb (Administrator/Geschäftsführung).",
        vw("migration `20261112402100`")]),
 # ② le nom de fichier garde l'ancienne clé (cité par ETAT-CIBLE.json et des bancs) ; la clé lue est autopilot:plan_1214
 "autopilot-planung-1214.md": dict(
   end=["**Schlüssel** : `autopilot:plan_1214` — der Dateiname trägt noch den alten Namen `autopilot:planung_1214` (I125 : nicht umbenannt, `ETAT-CIBLE.json` und Bänke verweisen darauf); gelesen über `src/lib/autopilot/autopilot.js:14` (`autopilotDomaeneSchalter(\"plan\")`).",
        "**Profil** : die Disposition (Schichttausch genehmigen) und jedes Profil mit Wochenplan, auf dem der genehmigte Tausch erscheint; die Stufe setzt die Leitung im Regler. Mitarbeiter-Konten: sehen nur das Ergebnis im Plan.",
        "**Empfehlung: an** — seulement avec `zwilling:autopilot_1214` et le niveau posé par la Leitung ; la décision du Tausch reste humaine.",
        "**Rückweg** : les deux clés AUS → l'app d'aujourd'hui, à l'octet (app identique) ; un Tausch déjà inscrit reste dans le plan (données) ; serveur : inverse `supabase/rollback/20261214130000_autopilot_planung_inverse.sql`.",
        LOHN, vw("`src/modules/autopilotPlanung/schalter.js`")]),
 # ③ fiches muettes / mal classée : Profil tiré du SQL / du code
 "zwilling-regler-schnell-1216.md": dict(
   end=["**Profil** : nur Büro — reiner Server-Schalter ohne Bildschirm; die Lesung ruft zuerst die Leitstand-Garde auf, die jedes Konto ohne Büro-Profil mit 42501 „Nur für das Büro“ abweist; `zwilling_netz_stufe` nur `service_role`. Mitarbeiter: keine Wirkung. Beleg: `" + M + "20261216100200_zwilling_regler_schnell.sql:56` (`zwilling_leitstand_garde`), `" + M + "20261213140000_zwilling_leitstand_voll.sql:65` (`Nur für das Büro`).",
        "**Empfehlung: an** — mêmes réponses AUS/AN ligne par ligne (banc ①), moins de travail.",
        "**Rückweg** : clé AUS → les corps d'hier mot pour mot (app identique) ; lecture seule : aucune donnée écrite, rien ne reste en base ; inverse serveur `supabase/rollback/20261216100200_zwilling_regler_schnell_inverse.sql`.",
        LOHN, vw("migration `20261216100200`")]),
 "glocke-keine-auferstehung-1064.md": dict(
   end=["**Profil** : jedes aktive Konto, das `glocke_senden` aufruft (Büro und Mitarbeiter) — der Schalter selbst kennt keine Profil-Grenze. Beleg: `" + M + "20261123190000_glocke_garde_auferstehung.sql:95` (`Kein aktives Profil`), `" + M + "20261123190000_glocke_garde_auferstehung.sql:248` (`glocke:keine_auferstehung_1064`).",
        "**Empfehlung: an** — une cloche retirée ne revient plus sur un renvoi identique.",
        "**Rückweg** : clé ≠ « an » → la branche d'aujourd'hui (app identique) ; les cloches déjà retirées restent retirées en base (`zurueckgezogen_am`), rien d'autre n'est écrit ; inverse `supabase/rollback/20261123190000_glocke_garde_auferstehung_inverse.sql`.",
        vw("migration `20261123190000`")]),
 "rechte-rt-sitzung.md": dict(
   end=["**Profil** : alle Sitzungen, auch vor der Anmeldung — Build-Schalter `VITE_RECHTE_RT_SITZUNG` beim Laden jeder Seite, ohne Profil-Garde (kein Server-Schalter). Beleg: `src/lib/rechte.js:214` (`VITE_RECHTE_RT_SITZUNG`).",
        "**Empfehlung: an** — après la preuve (seul A bascule) : plus de canal temps réel ouvert sans session.",
        "**Rückweg** : variable absente ou ≠ « an » → le canal `rechte_rt` s'ouvre comme aujourd'hui (app identique) ; client seulement : aucune donnée, aucune migration, rien n'est écrit.",
        LOHN, vw("`src/lib/rechte.js`")]),
 # ④ clés vraiment mortes : « ohne Wirkung », aucun code supprimé
 "planspiel-ablauf-innen-1218.md": dict(
   rw="(app identique ; rien n'est écrit, aucune donnée ne reste en base.)",
   end=["**Profil** : ohne Wirkung — kein Bildschirm liest den Schlüssel: die Leser `src/modules/planspiel1215/lesen/innen/ablauf.js:24` und `src/modules/planspiel1215/liste/stadt.js:7` hat kein Modul der App importiert (nur Bänke). Kein Code entfernt.",
        "**Empfehlung: an** — sans effet tant qu'aucun écran ne lit la clé ; à brancher ou à retirer du plan (décision compte 1).",
        LOHN, vw("`src/modules/planspiel1215/lesen/innen/ablauf.js`")]),
 "planspiel-liste-1218.md": dict(
   rw="(app identique ; rien n'est écrit, aucune donnée ne reste en base.)",
   end=["**Profil** : ohne Wirkung — `src/modules/planspiel1215/liste/tor.js:6` wird nur von `liste/PlanspielListe.jsx` importiert, das nur `liste/schicht.js` lädt, und `schicht.js` hat keinen Importeur in der App. Kein Code entfernt.",
        "**Empfehlung: an** — sans effet tant que `liste/schicht.js` n'est pas monté ; à brancher ou à retirer du plan (décision compte 1).",
        LOHN, vw("`src/modules/planspiel1215/liste/tor.js`")]),
 "zwilling-verteilung-1204.md": dict(
   end=["**Profil** : ohne Wirkung — `src/modules/tagesbericht/zwillingVerteilung.js:19` wird nur von `verteilungAn`/`verteilungHier` derselben Datei gelesen, und keine Datei der App ruft sie auf (die Montagezeile in `NetzCockpit.jsx`, die diese Fiche nennt, ist nicht mehr da; alle anderen `verteilungAn` kommen aus `zwillingRegler/stand.js`, anderer Schlüssel). Kein Code entfernt.",
        "**Empfehlung: an** — sans effet tant que la carte n'est pas remontée ; à rebrancher ou à retirer du plan (décision compte 1).",
        "**Rückweg** : clé AUS → aucune carte, aucun appel (app identique) ; client seulement : rien n'est écrit, aucune donnée ne reste en base.",
        LOHN, vw("`src/modules/tagesbericht/zwillingVerteilung.js`")]),
}
FRANZ = re.compile(r"\b(le|la|les|du|une|et|pour|qui|sont|aucun|aucune|seulement|écran|profils?\s+du)\b", re.I)
out = []
for fiche, op in F.items():
    p = os.path.join(SRC, fiche); alt = open(p, encoding="utf-8").read(); neu = alt
    for a, b in op.get("repl", []):
        assert neu.count(a) == 1, (fiche, a[:60]); neu = neu.replace(a, b)
    if "rw" in op:
        L = neu.split("\n"); i = next(k for k, l in enumerate(L) if re.match(r"^\*\*Rückweg\*\*\s*:\s*\S", l))
        j = i + 1
        while j < len(L) and L[j].strip() and not re.match(r"^(\*\*[^*]+\*\*\s*:|#)", L[j]): j += 1
        L.insert(j, op["rw"]); neu = "\n".join(L)
    if op.get("end"):
        for z in op["end"]:
            if z.startswith("**Profil**"): assert not FRANZ.search(re.sub(r"`[^`]*`", "", z)), fiche
        neu = neu.rstrip("\n") + "\n\n" + "\n\n".join(op["end"]) + "\n"
    d = difflib.unified_diff(alt.splitlines(True), neu.splitlines(True), f"a/docs/schalter/{fiche}", f"b/docs/schalter/{fiche}", n=3)
    out.append(f"diff --git a/docs/schalter/{fiche} b/docs/schalter/{fiche}\n" + "".join(d))
open(OUT, "w", encoding="utf-8").write("".join(out)); print(len(F), "fiches")
