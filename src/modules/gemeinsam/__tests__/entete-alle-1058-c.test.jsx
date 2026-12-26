// n°1058-c · ENTÊTES : LN et Lage sur le modèle de Personal, sous `ui:entete_alle_1123` (AUS par défaut).
//  AN  : LN ne rend plus ses cartes de Bereiche (LnBereiche) ni le ModulKopf de la LN-Zentrale ; il annonce ses Bereiche
//        à la bande du Ressort (useModulBandMelden("ln", …)), chaque pastille ouvre le même onglet que la carte d'hier.
//        Lage ne rend plus son gros entête (header lage.kopf : date, KW, salut, phrase, « Aktualisiert ») ; il n'a aucun bouton.
//  AUS : les trois fichiers, une fois les ajouts de n°1058-c retirés, sont ceux de la base de1b1cdadb, octet pour octet (md5).
//  ROUGE sur de1b1cdadb (AN rend encore le gros entête ; aucune annonce), VERT avec le correctif. Données inventées.
import { LAGE_JSX_S5, ohneS5 } from "../../../__tests__/smart-lage-1223/_platz.js";
import { describe, it, expect, vi, afterEach, beforeAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { lmvVorA, lmvQuelle } from "../../ln/__tests__/_ln-struktur-a.js"; import { lmvVorC } from "../../ln/__tests__/_ln-struktur-c.js";   // M9 (03.12) LN-STRUKTUR A : la vue est en trois fichiers (vue + EintragKarte + BoxKarte)
import { vorMa3Zeilen } from "../../../__tests__/_ma3-nicht-gelesen-1223.js"; import { ohneVerbunden } from "../../../__tests__/smart-verbunden-1223/_komplementeVerbunden.js"; import { ohneProjektierungNeu } from "../../projektierung/__tests__/_komplementeNach1058c.js";
const AN = { "ui:entete_alle_1123": "an" };
const md5 = (s) => createHash("md5").update(s, "utf8").digest("hex");
const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const BASIS_MD5 = {   // git show de1b1cdadb:<fichier> | md5sum
  "../../ln/components/LnManagementView.jsx": "e7ef29dd76b1adf761fa23ac444d59ca",
  "../../ln/components/LnZentrale.jsx": "82ec49f933bcbd2025b9cacff5f7ac7e",
  "../../smart/components/Lage.jsx": "b8f67b2bf9ee4b1d5da9e0d821485ea4",   // K-ROUGES-R7D (20.12, REPLI entlasten-1215 : 601 → 600 lignes) : md5 mis à jour — l'import heuteBueroDazu du bas replié sur la ligne existante de c3oxUtc, aucun autre octet ; avant : cffaa03f8d6904cc36f4ef9229d744da · K-HEUTE-BUERO (19.12.2026, relecture K-REVUE-5 D2) : md5 mis à jour — l.432 enveloppée par heuteBueroDazu + 1 import en bas (concept:v2_heute_buero_1219, AUS : élément tel quel) ; avant : 1d196a3b3866385da5baef5b7355eef6
  "../../projektierung/components/ProjektierungBereich.jsx": "972eae110fb9ace0929b7c9291efcc35",   // réunion c4/app-gesamt-1223 : P2-PROJEKTIERUNG (dossier et quatre yeux) est nommé mot pour mot dans _komplementeNach1058c.js, l'empreinte d'avant tient · audit modA (08.12) : md5 mis à jour — la liste illisible et les réglages non lus se disent (hier : 03ed5cd1521eb58380a26be2bcd58718) · M9 (01.12) : md5 mis à jour — pdfZeigen rejoint l'import existant de ../ergebnis.js, réserve M3 (5) du lot g-2 (hier : 8e386b624b57939f37105e2ad6697253, avant : 838f0681319effa71a000c406dfe4445, base de1b1cdadb)
  "../../mitteilungen/components/MitteilungenZentrale.jsx": "730ec5c363e8cf220d74acdbc738fc90",
};
/** Retire exactement les ajouts de n°1058-c ; ce qui reste doit être la base. */
function ohne1058c(rel, s) { s = vorMa3Zeilen(rel, s); s = ohneVerbunden(s, rel.replace(/^(\.\.\/)+/, "src/modules/"));   // S4-VERBUNDEN (23.12) : ses compléments (liste fermée) ne sont pas de 1058-c
  if (rel.endsWith("LnManagementView.jsx")) {
    s = s.replace(/ {2}const lnBandAn = enteteVueAn\("ln"\);[^\n]*/, "");   // posée sur la ligne vide d'hier : LnManagementView a un nombre de lignes figé (hf15/hf16)
    s = s.replace(', LN_BEREICHE } from "../lnBereiche.js"; import { enteteVueAn, useModulBandMelden } from "../../gemeinsam/enteteModell.js";   /* n°1058-c · ui:entete_alle_1123 */', ' } from "../lnBereiche.js";');
    const i = s.indexOf("{lnBandAn ? null : <LnBereiche ");
    if (i >= 0) { const j = s.indexOf("/>}", i); s = s.slice(0, i) + s.slice(i + "{lnBandAn ? null : ".length, j) + "/>" + s.slice(j + 3); }
    // M9 (01.12) : la puce d'échéance de la Klärung (6a08989c66, L3 v2 C11, ln:klaerung_frist_1130) n'est pas de 1058-c : retirée aussi, comme c3ox dans Lage (hier : md5 cassé par ces deux ajouts).
    s = s.replace(' import KlaerungFristChip from "./KlaerungFristChip.jsx";   // L3 v2 (C11)', "");
    s = s.replace("<KlaerungFristChip k={k} />{/* L3 v2 (C11) : ln:klaerung_frist_1130 */}", "");
  }
  if (rel.endsWith("LnZentrale.jsx")) {
    s = s.replace(' && !enteteVueAn("ln") && <ModulKopf', " && <ModulKopf");
    s = s.replace(/ import \{ enteteVueAn \} from "\.\.\/\.\.\/gemeinsam\/enteteModell\.js";[^\n]*?\*\//, "");
  }
  if (rel.endsWith("Lage.jsx")) {
    s = s.replace("oeffner={kettenOeffner(drole)} drole={drole} name={name} />", "oeffner={kettenOeffner(drole)} />");   // 26.12, clé smart:kette_klar_1226 : la Kette sait qui la lit — pas de 1058-c : retiré aussi (paire exacte)
    s = s.replaceAll("Vorschau, Dossiers, Wily", "Vorschau, Dossiers, Josan").replaceAll("Deine Aufträge an Wily", "Deine Aufträge an Josan");   // 24.12 : l'assistant s'appelle Wily (F/WILY-1224.md) — pas de 1058-c
    // Z4 (26.12, clé smart:radar_1226) : la date de la mesure et le bon dossier sur la carte du Radar — paires exactes.
    s = s.replace('radarRecht, radarZiel } from "../radarRepository.js"; import { tagWort } from "../../../lib/smart/verbundenEins.js"; ', 'radarRecht } from "../radarRepository.js"; ');
    s = s.replace('{(radarZiel(x) || {}).am ? <> · {tt("geprüft am")} {tagWort(radarZiel(x).am, tt)}</> : null}', "");
    s = s.replace(', ...(radarZiel(x) ? { akteVon: radarZiel(x).akteVon } : {}) })}', " })}");
    s = ohneS5(s, LAGE_JSX_S5);   // S5-LAGE (23.12, ordre du Chef, 19:40), liste fermée
    // S5-LAGE (23.12, clé josan:zwilling_eins_1223, AUS : la porte du plan comme hier) : « Tagesplan öffnen » ouvre le jour — pas de 1058-c : retiré d'abord (paires exactes).
    for (const [neu, alt] of [["import { zwillingEinsAn } from \"../../planspielFassung/josan/schalter.js\"; import { herkunftVon }", "import { herkunftVon }"]]) s = s.replace(neu, () => alt);
    // C4 (23.12, serveur coupé) : une source tombée n'est pas zéro. Pas de 1058-c : défait d'abord (paires exactes).
    for (const [neu, alt] of [
      ["  const l = useLageEhrlich(lage);\n", "  const l = lage || null;\n"],
      ["? erledigenEhrlich(erledigen) : [];", "? erledigen : [];"],
      ["heutePlanUngelesen(h) ? <PlanNichtGelesen /> : <p", "<p"],
      ["{tt(m.laedt ? MORGEN_ABEND_TEXT.LAEDT : MORGEN_ABEND_TEXT.NICHT_GELESEN)}", "{tt(MORGEN_ABEND_TEXT.NICHT_GELESEN)}"],   // Z4 23.12 : « wird geladen » tant que la mesure n'est pas revenue
      ["{tt(k && k.laedt ? MORGEN_ABEND_TEXT.LAEDT : \"Die Warteschlange wurde nicht gelesen.\")}", "{tt(\"Die Warteschlange wurde nicht gelesen.\")}"],
      [" import { useLageEhrlich, erledigenEhrlich, heutePlanUngelesen } from \"../lageEhrlich.js\"; import PlanNichtGelesen from \"../../gemeinsam/PlanNichtGelesen.jsx\";", ""],
    ]) { const n = s.split(neu).length - 1; if (n !== 1) throw new Error(`C4 Lage.jsx : trouvé ${n} fois`); s = s.replace(neu, () => alt); }
    // A2-TERRAIN (23.12, lots 13 et 20) : « 1 Person fehlt » à côté de « unbestätigt », et la ligne d'une Baustelle qui ouvre sa carte — pas de 1058-c : défaits d'abord (paires exactes).
    { const n = s.split("function Heute({ h, onPlan, onGehZu }) {").length - 1; if (n !== 1) throw new Error(`A2 Lage.jsx : trouvé ${n} fois`); s = s.replace("function Heute({ h, onPlan, onGehZu }) {", () => "function Heute({ h, onPlan }) {"); }
    { const n = s.split("      ) : !h.schichten && !h.baustellen.length ? (").length - 1; if (n !== 1) throw new Error(`A2 Lage.jsx : trouvé ${n} fois`); s = s.replace("      ) : !h.schichten && !h.baustellen.length ? (", () => "      ) : !h.schichten ? ("); }
    { const n = s.split("              {b.fehlt ? <span className=\"sx-pille sx-pille-gelb\" data-anker=\"start.heute.fehlt\" title={tt(\"Abwesend gemeldet, noch kein Ersatz im Plan\")}><i aria-hidden=\"true\" />{b.fehlt} {tt(b.fehlt === 1 ? \"Person fehlt\" : \"Personen fehlen\")}{b.unbestaetigt ? <span data-anker=\"start.heute.unbestaetigt\"> · {b.unbestaetigt} {tt(\"unbestätigt\")}</span> : null}</span> : b.unbestaetigt").length - 1; if (n !== 1) throw new Error(`A2 Lage.jsx : trouvé ${n} fois`); s = s.replace("              {b.fehlt ? <span className=\"sx-pille sx-pille-gelb\" data-anker=\"start.heute.fehlt\" title={tt(\"Abwesend gemeldet, noch kein Ersatz im Plan\")}><i aria-hidden=\"true\" />{b.fehlt} {tt(b.fehlt === 1 ? \"Person fehlt\" : \"Personen fehlen\")}{b.unbestaetigt ? <span data-anker=\"start.heute.unbestaetigt\"> · {b.unbestaetigt} {tt(\"unbestätigt\")}</span> : null}</span> : b.unbestaetigt", () => "              {b.unbestaetigt"); }
    { const n = s.split("=\"button\" className=\"sx-zeile\" onClick={() => { const z = baustelleZiel(h, b); return z ? onGehZu(z) : onPlan(); }} title={b.namen.join(\", \")}>{inhalt}</b").length - 1; if (n !== 1) throw new Error(`A2 Lage.jsx : trouvé ${n} fois`); s = s.replace("=\"button\" className=\"sx-zeile\" onClick={() => { const z = baustelleZiel(h, b); return z ? onGehZu(z) : onPlan(); }} title={b.namen.join(\", \")}>{inhalt}</b", () => "=\"button\" className=\"sx-zeile\" onClick={onPlan} title={b.namen.join(\", \")}>{inhalt}</b"); }
    { const n = s.split("te ? <Heute h={heute} onPlan={planTuer} onGehZu={onGehZu} /> : null}").length - 1; if (n !== 1) throw new Error(`A2 Lage.jsx : trouvé ${n} fois`); s = s.replace("te ? <Heute h={heute} onPlan={planTuer} onGehZu={onGehZu} /> : null}", () => "te ? <Heute h={heute} onPlan={planTuer} /> : null}"); }
    { const n = s.split("import { lageSichtErlaubt, baustelleZiel } from \"../lageTuer.js\";   // audit mod").length - 1; if (n !== 1) throw new Error(`A2 Lage.jsx : trouvé ${n} fois`); s = s.replace("import { lageSichtErlaubt, baustelleZiel } from \"../lageTuer.js\";   // audit mod", () => "import { lageSichtErlaubt } from \"../lageTuer.js\";   // audit mod"); }
    // A1 (24.12) : quatre phrases de la page de démarrage (« und 72 weitere Fälle », « Zuerst von 169 Fällen ») — pas de 1058-c : retirées aussi (paires exactes).
    for (const [neu, alt] of [
      ["{namen}{g.zahl > 1 ? ` ${tt(\"und\")} ${g.zahl - 1} ${tt(g.zahl === 2 ? \"weiterer Fall\" : \"weitere Fälle\")}` : \"\"}", "{namen}{g.zahl > 1 ? ` · +${g.zahl - 1}` : \"\"}"],
      ["warnungen = [], offen = null })", "warnungen = [] })"], ["<MorgenAbend offen={offen} ma=", "<MorgenAbend ma="],
      ["{`${tt(\"Zuerst von\")} ${offen || z.zahl} ${tt(\"Fällen\")}`}", "{`${tt(\"Offene Aufgaben\")}: ${z.zahl}`}"],
    ]) { if (s.split(neu).length !== 2) throw new Error(`A1 Lage.jsx : ${neu.slice(0, 30)}`); s = s.replace(neu, () => alt); }
    // A2-TERRAIN (23.12, n° 63) : « entscheidet: … » sous un fait que le profil voit sans le trancher — pas de 1058-c : retiré aussi (paires exactes).
    for (const neu of ["import { werEntscheidet } from \"../../../lib/nurSehen.js\"; ", "{e.nurSehen ? <span className=\"sx-tun-sub\"><span>{werEntscheidet(e, tt).slice(3)}</span></span> : null}"]) { if (s.split(neu).length !== 2) throw new Error(`A2 Lage.jsx : ${neu.slice(0, 30)}`); s = s.replace(neu, () => ""); }
    // K7 (26.12, smart:vorschau_1226) : la Lage prête ses deux portes « Später » et « Dossier » à « Was kommt » — pas de 1058-c : retiré aussi (paires exactes).
    for (const neu of [" useVorschauTueren(onSpaeter, onDossier);", "import { useVorschauTueren } from \"../useKommt1226.js\"; "]) { if (s.split(neu).length !== 2) throw new Error(`K7 Lage.jsx : ${neu.slice(0, 30)}`); s = s.replace(neu, () => ""); }
    // S2-HANDELN (23.12, josan:zwilling_eins_1223, AUS : RelaisKarte comme hier) : le relais des deux côtés n'est pas de 1058-c ; retiré aussi (paires exactes).
    for (const [neu, alt] of [
      ["relaisLageLesen, josanRelaisAn } from \"../relaisRepository.js\"; import RelaisVoll from \"./RelaisVoll.jsx\";", "relaisLageLesen } from \"../relaisRepository.js\";"],
      ["{josanRelaisAn() ? <RelaisVoll r={relais} onGehZu={onGehZu} /> : <RelaisKarte r={relais} />}", "<RelaisKarte r={relais} />"],
    ]) s = s.replace(neu, () => alt);
    // S3-PROFILE et S5-LAGE (23.12, josan:zwilling_eins_1223, AUS) : « Dein Tag » n'est pas de 1058-c ; retiré aussi (paires exactes).
    for (const [neu, alt] of [
      ["enAbend.js\"; import ProfilTag from \"../profil/ProfilTag.jsx\";   // S3-PROFILE (23.12) : josan:zwilling_eins_1223 (AUS : « Heute zuerst » d'hier)", "enAbend.js\";"],
      ["  ohneTag = false, vorausblick ", "  vorausblick "],
      ["/header></>}{l.profilWelt && !ohneTag ? <ProfilTag drole={drole} lage={l} plan={vorausblick} radar={radar} jetzt={zeit} onGehZu={onGehZu} /> : null}", "/header></>}"],
      ["      {(ma && (teil || !l.profilWelt)) || (Array.isArray(warnungen) && warnungen.length) ? <MorgenAbend ma={l.profilWelt && !teil ? null : ma} onGehZu=", "      {ma || (Array.isArray(warnungen) && warnungen.length) ? <MorgenAbend ma={ma} onGehZu="],
    ]) s = s.replace(neu, () => alt);
    // S3-PROFILE (23.12, clé josan:zwilling_eins_1223) : « Dein Tag » du profil à la place de « Heute zuerst » — pas de 1058-c : retiré aussi (paires exactes).
    s = s.replace(' import ProfilTag from "../profil/ProfilTag.jsx";   // S3-PROFILE (23.12) : josan:zwilling_eins_1223 (AUS : « Heute zuerst » d\'hier)', "");
    s = s.replace("{(ma && !l.profilWelt) || (", "{ma || ("); s = s.replace("{l.profilWelt ? <ProfilTag drole={drole} lage={l} plan={vorausblick} radar={radar} jetzt={zeit} onGehZu={onGehZu} /> : null}\n", "\n");
    s = s.replace("<MorgenAbend ma={l.profilWelt ? null : ma} ", "<MorgenAbend ma={ma} ");
    // C2-VITESSE (23.12, clé perf:app_tempo_1223, AUS : l'enfant tel quel) : <NachZahlen> autour des blocs sous les chiffres — pas de 1058-c : retiré aussi.
    s = s.replaceAll('<NachZahlen an={drole === "chefin" || drole === "master"}>', "").replaceAll("</NachZahlen>", "").replace(' import NachZahlen from "../../../components/NachZahlen.jsx";', "");
    // N4 (13.12, clé zwilling:warum_erstes_1213, ligne 208) : « Seit wann » sur la Herkunft des comptes de la file — pas de 1058-c : retiré (paires exactes).
    s = s.replace(' import { warumErstesAn, erstesDerDimension, DIM_FILE } from "../warumErstes.js"; import { zustandStand } from "../../zwillingZustand/zustand.js";   // N4 13.12 · ligne 208', ""); s = s.replace(' import { lesbarAn, ungelesenVon, ungelesenText, NICHT_GELESEN } from "../../../lib/lesbarErledigt1215.js";', ""); s = s.replace("(ruhig === null ? zeilen.filter((z) => !z.fertig).length : ruhig ? 0 : 1) + ungelesenVon(zeilen).length;", "ruhig === null ? zeilen.filter((z) => !z.fertig).length : ruhig ? 0 : 1;"); s = s.replace(' : ungelesenVon(zeilen).length ? <span className="sx-pille" data-anker="start.erledigen.ungelesen" title={tt(ungelesenText(ungelesenVon(zeilen)))}>{tt(NICHT_GELESEN)}</span>', ""); s = s.replace(" || (lesbarAn() && (ungelesenVon(zeilen).length || !(k && k.gelesen)))", ""); s = s.replace(' import EntlastenFalte, { EntlastenGruppe, EntlastenGruss } from "../../../components/EntlastenFalte.jsx";', "").replace("<EntlastenGruss name={vn} jetzt={zeit} />", "null").replace(/<\/?EntlastenGruppe>|<EntlastenFalte id="lage\.[a-z-]+" titel=\{tt\("[^"]+"\)\}>|<\/EntlastenFalte>/g, "");   /* hotfix:entlasten_1215 (15.12) : plis et salut, pas de 1058-c — retirés (paires exactes) */
    s = s.replace(" {...(warumErstesAn() && DIM_FILE.includes(d.id) ? { erstes: () => erstesDerDimension(d.id, (zustandStand() || {}).fakten) } : {})} />", " />");
    s = s.replace(/import \{ enteteVueAn \} from "\.\.\/\.\.\/gemeinsam\/enteteModell\.js";[^\n]*\n/, "");
    s = s.replace('{enteteVueAn("lage") ? null : <><header ', "<header ").replace("</header></>}", "</header>");
    // audit modC (08.12, acb10eb60a) : « Wartet auf dein Ja » n'ouvre l'assistant que s'il est au menu vivant — pas de 1058-c : retiré aussi (paires exactes).
    s = s.replace('\nimport { lageSichtErlaubt } from "../lageTuer.js";   // audit modC 08.12 : import en bas (les lignes du haut sont citées par numéro)\n', "\n");
    s = s.replace('{geh ? <StartIcon name="rechts" className="sx-chevron" groesse={18} /> : null}', '<StartIcon name="rechts" className="sx-chevron" groesse={18} />');
    s = s.replace('onGehZu={lageSichtErlaubt(drole, "assistent") ? onGehZu : null} />', "onGehZu={onGehZu} />");
    // Z1 (13.12, clé zwilling:katalog_verteilung_1213) : « Alles erledigt » vrai (portes du plan ET file du Kompass) — pas de 1058-c : retiré aussi (paires exactes).
    // Z1 raccordement 7 (13.12, clé zwilling:raccord_7_1213) : l'accueil réunit Lage et Mein Zwilling — pas de 1058-c : retiré aussi (paires exactes).
    s = s.replace('\nimport ZwillingAccueil from "../../zwillingRegler/raccord7/ZwillingAccueil.jsx"; import { raccord7An } from "../../zwillingRegler/raccord7/schalter.js";   // Z1 raccordement 7 (13.12) : import en bas (les lignes du haut sont citées par numéro)\n', "\n");
    s = s.replace("      {raccord7An() ? <ZwillingAccueil drole={drole} kompass={k} onGehZu={onGehZu} /> : null}{/* Z1 raccordement 7 (13.12) : zwilling:raccord_7_1213 — Lage et Mein Zwilling, un seul accueil — AUS : rien */}\n", "");
    s = s.replace("      {regelkreisAn() ? <ProfilRegelkreis drole={drole} kompass={k} onGehZu={onGehZu} /> : null}{/* Z1 étape 4 (13.12) : zwilling:profil_regelkreis_1213 — AUS : rien */}\n", "");
    s = s.replace('import ProfilRegelkreis from "../../zwillingRegler/etape4/ProfilRegelkreis.jsx"; import { regelkreisAn, regelkreisRuhig } from "../../zwillingRegler/etape4/profilRegelkreis.js";   // Z1 étape 4 (13.12) ; correctif 13.12 : « ruhig » seulement si la boucle est vraie\n', "");
    s = s.replace("      {regelkreisAn() ? <ProfilRegelkreis drole={drole} kompass={k} lesen={l.regelkreisLesen || null} onGehZu={onGehZu} /> : null}{/* Z1 étape 4 (13.12) : zwilling:profil_regelkreis_1213 — AUS : rien */}\n", "");
    s = s.replace('import Vorausblick from "../../zwillingRegler/etape6/components/Vorausblick.jsx";   // Z1 étape 6 (13.12) : même clé\n', "");
    s = s.replace("  vorausblick = null,   // Z1 étape 6 (13.12) : les sources de l'hôte pour le Vorausblick (clé zwilling:ablauf_kontrolle_1213 ; absent : rien)\n", "");
    s = s.replace("      <Vorausblick quellen={vorausblick} />{/* Z1 étape 6 : Vorausblick, même clé — AUS ou sans sources : null */}\n", "");
    s = s.replace('import AblaufKontrolle from "../../zwillingRegler/etape6/components/AblaufKontrolle.jsx";   // Z1 étape 6 (13.12) : clé zwilling:ablauf_kontrolle_1213 (AUS : rien rendu)\n', "");
    s = s.replace("      <AblaufKontrolle />{/* Z1 étape 6 : zwilling:ablauf_kontrolle_1213 — AUS : null */}\n\n", "");
    s = s.replace('import { verteilungAn } from "../../zwillingRegler/stand.js";   // Z1 (13.12)\n', "");
    // Z1 raccordement 6 (13.12, clé zwilling:raccord_36_1213) : le Radar en carte courte — paires exactes.
    s = s.replace('import { useRadarLage, radarLageLesen, radarRecht } from "../radarRepository.js"; import { r36An } from "../../zwillingRegler/r36/schalter.js"; import RadarKurzKarte from "../../zwillingRegler/r36/RadarKurzKarte.jsx";   /* Z1 raccordement 6 (13.12) : le Radar en carte courte, clé zwilling:raccord_36_1213 (AUS : la carte d\'hier) */ ', 'import { useRadarLage, radarLageLesen } from "../radarRepository.js"; ');
    s = s.replace("{r36An() ? <RadarKurzKarte r={radar} recht={radarRecht(drole)} onGehZu={radarOeffnenErlaubt(drole) ? onGehZu : null} /> : <RadarKarte r={radar} onGehZu={radarOeffnenErlaubt(drole) ? onGehZu : null} />}", "<RadarKarte r={radar} onGehZu={radarOeffnenErlaubt(drole) ? onGehZu : null} />");
    // Z1 étape 3 (13.12, clé zwilling:stundenkette_1213) : la chaîne de l'heure en tête du Leitstand — paires exactes.
    s = s.replace(/import StundenKette from "\.\.\/\.\.\/zwillingRegler\/components\/StundenKette\.jsx";[^\n]*\n/, "");
    s = s.replace(/ {6}\{stundenKetteAn\(\) && [^\n]*\n/, "");
    // Z1 fix2 (13.12, clé zwilling:leitstand_voll_1213) : Leitstand et objectifs du ch. 11 — pas de 1058-c : retirés aussi (paires exactes).
    s = s.replace(/ {6}\{\(drole === "chefin" \|\| drole === "master"\) && leitstandAn\(\) [^\n]*\n/, "");
    s = s.replace(/ {6}\{leitstandAn\(\) \? <ProfilZieleVoll [^\n]*\n/, "");
    s = s.replace(/\nimport Leitstand from "\.\.\/\.\.\/zwillingRegler\/leitstand\/Leitstand\.jsx";[^\n]*\n/, "\n");
    s = s.replace("function Erledigen({ zeilen, onGehZu, ruhig = null }) {\n  const offen = ruhig === null ? zeilen.filter((z) => !z.fertig).length : ruhig ? 0 : 1;   // Z1 (13.12) : clé zwilling:katalog_verteilung_1213 — « Alles erledigt » seulement si TOUT est vrai (AUS : ruhig null, hier)",
      "function Erledigen({ zeilen, onGehZu }) {\n  const offen = zeilen.filter((z) => !z.fertig).length;");
    { const a = s.indexOf("  // Z1 · étape 1 (clé zwilling:katalog_verteilung_1213) : une seule vérité"); const e = "  const zuTun = nOffen > 0;";
      if (a >= 0) { const b = s.indexOf(e, a); s = s.slice(0, a) + "  const nOffen = zeilen.filter((z) => !z.fertig).length;\n" + s.slice(b); } }
    s = s.replace(' : ruhig === false ? tt("Noch nicht alles gemessen.") : tt("Alles im grünen Bereich.")}', ' : tt("Alles im grünen Bereich.")}');
    s = s.replace("<Erledigen zeilen={zeilen} onGehZu={onGehZu} {...(wahr ? { ruhig } : {})} />", "<Erledigen zeilen={zeilen} onGehZu={onGehZu} />");
    // M3 c3ox (29.11) : le jour de Berlin de « seit » (l.139) et son helper en fin de fichier ne sont pas de 1058-c : retirés aussi.
    s = s.replace(/anzeigeTag\(c3oxUtc\(e\.seit\)\) \/\* M3 c3ox \(29\.11\)[^\n]*?\*\//, "anzeigeTag(String(e.seit).slice(0, 10))");
    s = s.replace(/\n\n\/\/ M3 c3ox \(29\.11\) : un instant SANS fuseau[^\n]*\nfunction c3oxUtc\(x\) \{[^\n]*\}\n$/, "\n");
  }
  if (rel.endsWith("ProjektierungBereich.jsx")) {
    s = ohneProjektierungNeu(s);   // 23.12 : les ajouts voulus de la Projektierung, liste fermée mot pour mot
    // Z1 audit-fix 13.12 (audit B MOYEN) : liste non lue → la kennzahl dit « — » — pas de 1058-c : retiré aussi (paire exacte).
    s = s.replace('kennzahl={{ wert: listeNichtGelesen ? "—" : liste.length, label: "Projektierungen" }}   /* Z1 audit-fix 13.12 : liste non lue → « — », pas « 0 » */', 'kennzahl={{ wert: liste.length, label: "Projektierungen" }}');
    s = s.replace(' import { enteteVueAn, useModulBandMelden } from "../../gemeinsam/enteteModell.js";   /* n°1058-c · ui:entete_alle_1123 */', "");
    s = s.replace(/\n {2}\/\/ n°1058-c · ui:entete_alle_1123 \(AUS[^]*?\} : null\);/, "");
    s = s.replace('{bandAn ? null : <ModulKopf anker="projektierung"', '<ModulKopf anker="projektierung"').replace("]} />}", "]} />");
    s = s.replace(/\{bandAn \? null : <>(\{!faZiel && <Schritte [^\n]*?\/>\})<\/>\}/, "$1");
    // Z1 F5b (13.12) : le panneau Projektierung du Zwilling (clé zwilling:modul_verhalten_1213) n'est pas de 1058-c : retiré aussi, comme les ajouts Z1 de Lage.
    s = s.replace(/ import \{ ProjektierungZwillingPanel \} from "\.\.\/\.\.\/zwillingRegler\/verhalten\/ProjekteZwilling\.jsx";[^\n]*?\*\//, "");
    s = s.replace(/\{dossier && <ProjektierungZwillingPanel [^\n]*?\/>\}/, "");
    // LOT 60 (18.12, pont projekte, clé vernetzung:pont_1218) n'est pas de 1058-c : l'import de pontEnde et l'appel après le toast Lageplan, retirés aussi (paires exactes).
    s = s.replace(' import { pontEnde } from "../../../lib/vernetzung/pontHoerer.js";   // LOT 60 (vernetzung:pont_1218)', "");
    s = s.replace(' pontEnde("D2.projektierung.planLesen", String(d.dossier.id || ""));   // LOT 60 : le pont (clé AUS : rien)', "");
  }
  if (rel.endsWith("MitteilungenZentrale.jsx")) {
    s = s.replace(' import { enteteVueAn, useModulBandMelden } from "../../gemeinsam/enteteModell.js";   /* n°1058-c · ui:entete_alle_1123 (garde) */', "");
    s = s.replace(/ const bandAn = !imTeam && enteteVueAn\("msgs"\);[^\n]*/, "");
    s = s.replace("{!imTeam && !bandAn && <ModulKopf", "{!imTeam && <ModulKopf");
    s = s.replace('{bandAn ? null : <ModulBereiche anker="mitteilungen"', '<ModulBereiche anker="mitteilungen"').replace("onWahl={setBereich} />}", "onWahl={setBereich} />");
    // fix:kein_falsches_gruen_1219 (e4371fd176e, lot A, AUS) : « lecture tombée ≠ zéro » dans Mitteilungen — pas de 1058-c : retiré aussi (paires exactes, les 3 lignes d'e4371fd176e).
    s = s.replace("import { tt } from \"../../../i18n.js\"; import { keinFalschesGruenAn } from \"../../../lib/keinFalschesGruen1219.js\";", () => "import { tt } from \"../../../i18n.js\";");
    s = s.replace("  const teilGelesen = keinFalschesGruenAn() && schlange.ungelesen.length > 0; const gesamtText = teilGelesen ? (zahlen.gesamt ? `mind. ${zahlen.gesamt}` : \"nicht gelesen\") : zahlen.gesamt;   /* fix:kein_falsches_gruen_1219 : une source non lue → le compte n'est pas « 0 » */ const chips = [{ id: \"alle\", label: \"Alle\", n: gesamtText }, ...schlange.arten.map((a) => ({ id: a, label: ARTEN[a].label, n: zahlen.jeArt[a] || 0, ic: ARTEN[a].ic }))]", () => "  const chips = [{ id: \"alle\", label: \"Alle\", n: zahlen.gesamt }, ...schlange.arten.map((a) => ({ id: a, label: ARTEN[a].label, n: zahlen.jeArt[a] || 0, ic: ARTEN[a].ic }))]");
    s = s.replace("        kennzahl={{ wert: gesamtText, label: zahlen.gesamt === 1 && !teilGelesen ? \"wartet\" : \"warten\" }} />}", () => "        kennzahl={{ wert: zahlen.gesamt, label: zahlen.gesamt === 1 ? \"wartet\" : \"warten\" }} />}");
  }
  return s;
}

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  return F;
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("n°1058-c · AUS = la base, octet pour octet", () => {
  for (const rel of Object.keys(BASIS_MD5)) {
    it(`${rel.split("/").pop()} sans les ajouts de 1058-c = de1b1cdadb`, () => {
      // M9 (03.12) LN-STRUKTUR A : la vue d'avant l'extraction neutre (reconstruite à l'octet, banc ln-struktur-a-extraktion ①), puis les retraits de 1058-c
      expect(md5(ohne1058c(rel, rel.endsWith("LnManagementView.jsx") ? lmvVorA() : lies(rel)))).toBe(BASIS_MD5[rel]);
    });
  }
});

const JETZT = "2026-11-23T08:00:00.000Z";
async function lageHtml(karte) {
  await lade(karte);
  const Lage = (await import("../../smart/components/Lage.jsx")).default;
  const { lageFuer } = await import("../../../lib/smart/lage.js");
  return r(h(Lage, { drole: "einsatzleiter", jetzt: JETZT, name: "Testa Muster",
    lage: lageFuer("einsatzleiter", { jetzt: JETZT }, { jetzt: JETZT, aufschuebe: [], erlaubt: ["lage"], quellen: {} }) }));
}

describe("n°1058-c · Lage", () => {
  // 23.12 (réunion c638ec8f1d7) : l'écran et ses 1383 fichiers se préparent une fois AVANT le chronomètre (production 630a1ddafe2 : 996). Le délai du test
  // jugeait la machine (import à froid, 20,0 s seul sur la machine), jamais l'entête : mêmes mesures, même délai pour elles.
  beforeAll(async () => { await import("../../smart/components/Lage.jsx"); await import("../../../lib/smart/lage.js"); }, 120000);
  it("AUS : le gros entête est là (lage.kopf)", async () => {
    expect(await lageHtml({})).toContain('data-anker="lage.kopf"');
  });
  it("AN : plus de gros entête ; le reste de l'écran est celui d'AUS, sans un octet de plus", async () => {
    const aus = await lageHtml({});
    const an = await lageHtml(AN);
    expect(an).not.toContain('data-anker="lage.kopf"');
    expect(an).not.toContain('data-anker="start.gruss"');
    const kopf = aus.match(/<header class="lage-kopf sx-kopf" data-anker="lage.kopf">[^]*?<\/header>/)[0];
    expect(kopf).not.toMatch(/<button/);   // aucune cible perdue : l'entête n'a pas de bouton
    expect(an).toBe(aus.replace(kopf, ""));
  });
});

async function lnZentraleHtml(karte) {
  await lade({ "ui:zentrale_kopf": "an", "ui:zentrale_kopf_kompakt": "an", ...karte });
  const Z = (await import("../../ln/components/LnZentrale.jsx")).default;
  return r(h(Z, { boxen: [], lnState: {} }));
}

describe("n°1058-c · LN", () => {
  it("LN-Zentrale (onglet Ausgabe · Rückgabe) : AUS le ModulKopf, AN sans lui, le reste identique", async () => {
    const aus = await lnZentraleHtml({});
    const an = await lnZentraleHtml(AN);
    const kopf = aus.match(/<header class="mod-kopf" data-anker="ln-zentrale.kopf"[^]*?<\/header>/);
    expect(kopf).toBeTruthy();
    expect(kopf[0]).not.toMatch(/<button/);
    expect(an).toBe(aus.replace(kopf[0], ""));
  });

  it("l'écran LN : sous AN il annonce ses Bereiche et ne rend plus LnBereiche ; AUS la ligne d'hier", () => {
    const src = lmvVorC(lmvQuelle());   // M9 (03.12) LN-STRUKTUR A : la vue + ses deux cartes ; C : sans les gardes strukturAn (paires exactes)
    // LN-STRUKTUR C (ln:struktur_1203) : sous sa clé, la bande annonce les cinq zones ; sinon, la ligne d'hier, inchangée
    expect(lmvQuelle()).toContain("useModulBandMelden(\"ln\", lnBandAn ? { bereiche: strukturAn ? LN_ZONEN : ordreAn ? LN_ORDRE_GRUPPEN : LN_BEREICHE, aktiv: strukturAn ? zoneVonSeg(seg) : ordreAn ? gruppeVon(seg) : bereichVon(seg), onWahl: setSeg, da: ");
    expect(lmvQuelle()).toContain("{lnBandAn ? null : strukturAn ? null /* C-3 : les zones sont la barre ModulBereiche de LnStrukturKopf */ : <LnBereiche");   // C-3 (03.12) : sous ln:struktur, plus de cartes ; la bande (ou ModulBereiche) porte les zones
    expect(src).toMatch(/useModulBandMelden\("ln", lnBandAn \? \{ bereiche: ordreAn \? LN_ORDRE_GRUPPEN : LN_BEREICHE, aktiv: ordreAn \? gruppeVon\(seg\) : bereichVon\(seg\), onWahl: setSeg, da: /);
    expect(src).toContain("{lnBandAn ? null : <LnBereiche aktiv={ordreAn ? gruppeVon(seg) : bereichVon(seg)}");
    // l'annonce précède le seul retour anticipé (`if (!week) return …`) : le nombre de hooks ne dépend pas de la semaine
    expect(src.indexOf('useModulBandMelden("ln"')).toBeLessThan(src.indexOf('if (!week) return <div className="empty">'));
  });

  for (const [ordre, gruppenMod, ersterName] of [["LN-ORDRE AN (prod)", "lnOrdre.js", "ersterOrdreReiter"], ["LN-ORDRE AUS", "lnBereiche.js", "ersterReiter"]]) {
    it(`AN · ${ordre} : la bande porte chaque Bereich en pastille ; chaque clic ouvre l'onglet de la carte d'hier`, async () => {
      await lade(AN);
      const M = await import("../enteteModell.js");
      const Z = (await import("../ZentraleBand.jsx")).default;
      const mod = await import(`../../ln/${gruppenMod}`);
      const gruppen = mod.LN_ORDRE_GRUPPEN || mod.LN_BEREICHE;
      const erster = mod[ersterName];
      const da = (s) => s !== "dossier" && s !== "klassisch";   // ni dossier ni vue classique ouverts
      const gewaehlt = [];
      const mb = { bereiche: gruppen, aktiv: gruppen[1].id, onWahl: (s) => gewaehlt.push(s), da };
      M.modulBandMelden("ln", mb);
      const NAV = [["LEISTUNGSNACHWEISE", [["ln", "Leistungsnachweise", null]]]];
      const html = r(h(Z, { view: "ln", nav: NAV, go: () => {} }));
      for (const b of gruppen) expect(html).toContain(`data-anker="zentrale.leistungsnachweise.${b.id}"`);
      expect(html).toMatch(new RegExp(`class="zentrale-glied an"[^>]*data-anker="zentrale.leistungsnachweise.${gruppen[1].id}"`));
      expect(html).not.toContain("data-kompakt");
      expect(html).not.toContain("data-einzeln");
      for (const g of M.modulBandGlieder(mb)) g.waehle();
      expect(gewaehlt).toEqual(gruppen.map((b) => erster(b.id, da)));
      M.modulBandMelden("ln", null);
    });
  }
});

describe("n°1058-c · Projektierung (Ressort de repli du socle v2)", () => {
  it("l'écran : sous AN, annonce Schritte + Ressort de repli, ModulKopf et Schritte retirés ; AUS rien n'est annoncé", () => {
    const src = lies("../../projektierung/components/ProjektierungBereich.jsx");
    expect(src).toMatch(/useModulBandMelden\("projektierung", bandAn \? \{ bereiche: \[\.\.\.\(dossier \? \[\{ id: "liste", titel: "Alle Projektierungen"/);
    expect(src).toContain('zentrale: { id: "projekt", linie: "doc", titel: "Projektierung", satz: ');
    expect(src).toContain('{bandAn ? null : <ModulKopf anker="projektierung"');
    expect(src).toContain("{bandAn ? null : <>{!faZiel && <Schritte ");   // « {!faZiel && <Schritte » reste lisible (faFall.test.js)
    expect(src.indexOf('useModulBandMelden("projektierung"')).toBeLessThan(src.indexOf('<div className="pj" data-anker="projektierung"'));
  });
  it("AN : la bande Projektierung (titre en or, phrase, pastilles) ; « Alle Projektierungen » appelle zurListe, les Schritte leur onglet", async () => {
    await lade(AN);
    const M = await import("../enteteModell.js");
    const Z = (await import("../ZentraleBand.jsx")).default;
    const wahl = [];
    const bereiche = [{ id: "liste", titel: "Alle Projektierungen", segs: ["liste"] }, { id: "uebersicht", titel: "Ergebnis", segs: ["uebersicht"] },
      { id: "pruefung", titel: "Prüfen und freigeben", segs: ["dossier", "angaben"] }, { id: "werkzeuge", titel: "Alle Funktionen", segs: ["funktionen", "tabelle"] }];
    const mb = { bereiche, aktiv: "pruefung", da: (k) => k !== "liste", onWahl: (x) => wahl.push(x), zentrale: { id: "projekt", linie: "doc", titel: "Projektierung", satz: "PJ-1 · Entwurf · Version 2" } };
    M.modulBandMelden("projektierung", mb);
    const html = r(h(Z, { view: "projektierung", nav: [], go: () => {} }));
    expect(html).toContain('data-anker="zentrale.projekt"');
    expect(html).toContain(">Projektierung</h2>");
    expect(html).toContain("PJ-1 · Entwurf · Version 2");
    for (const b of bereiche) expect(html).toContain(`data-anker="zentrale.projekt.${b.id}"`);
    expect(html).toMatch(/class="zentrale-glied an"[^>]*data-anker="zentrale.projekt.pruefung"/);
    for (const g of M.modulBandGlieder(mb)) g.waehle();
    expect(wahl).toEqual(["liste", "uebersicht", "dossier", "funktionen"]);
    M.modulBandMelden("projektierung", null);
  });
  it("AUS : même annoncée, aucune bande pour Projektierung (la vue n'a pas de Zentrale)", async () => {
    await lade({});
    const M = await import("../enteteModell.js");
    const Z = (await import("../ZentraleBand.jsx")).default;
    M.modulBandMelden("projektierung", { bereiche: [], aktiv: "x", onWahl: () => {}, zentrale: { id: "projekt", linie: "doc", titel: "Projektierung", satz: "s" } });
    expect(r(h(Z, { view: "projektierung", nav: [], go: () => {} }))).toBe("");
  });
});

describe("n°1058-c · Mitteilungen (garde défensive)", () => {
  it("`msgs` n'est jamais rendu seul : App.jsx l'envoie à Team ; l'écran n'est monté qu'avec imTeam", () => {
    const app = lies("../../../legacy/App.jsx");
    expect(app).toContain('if(sitzung.ansicht==="msgs"&&allow.includes("showroom")){setView("showroom");');
    expect((app.match(/<MitteilungenZentrale /g) || []).length).toBe(1);
    expect(app).toContain("<MitteilungenZentrale imTeam ");
  });
  it("la garde : sous AN hors Team, annonce ses Bereiche et retire ModulKopf + ModulBereiche ; dans Team (imTeam) rien ne change", () => {
    const src = lies("../../mitteilungen/components/MitteilungenZentrale.jsx");
    expect(src).toContain('const bandAn = !imTeam && enteteVueAn("msgs"); useModulBandMelden("msgs", bandAn ? { bereiche: MZ_BEREICHE, aktiv: bereich, onWahl: setBereich } : null);');
    expect(src).toContain("{!imTeam && !bandAn && <ModulKopf");
    expect(src).toContain('{bandAn ? null : <ModulBereiche anker="mitteilungen"');
  });
});
