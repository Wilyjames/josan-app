// ============================================================
//  V2 · §4.2 (22.12.2026, clé concept:v2_parcours_1222, AUS) — LA LISTE FERMÉE des lignes complétées dans les fichiers que
//  d'autres bancs figent à l'octet. Paires exactes [aujourd'hui, avant], chacune trouvée EXACTEMENT une fois, sinon erreur.
//  Les gardes restent entières : elles comparent le fichier SANS ces ajouts. Aucune ligne ajoutée (sauf ZwillingModulBand.jsx : son enveloppe, 7 lignes, retirée mot pour mot).
//  Les autres lots du 22.12 posés sur les mêmes fichiers figés sont nommés ici aussi ; dans App.jsx, « Übernehmen » et le Lesejournal ont leur liste dans ohneReiterEmoji (à composer).
// ============================================================
import { ohneZahlOeffnet } from "../zahl-oeffnet-1224/_app.js";
import { ohneDatumApp, ohneDatumBand } from "../datum-sichtbar-1225/_komplemente.js";   // kein rohes Datum auf dem Schirm (25.12) : sa propre liste fermée
import { ohneAbsageApp } from "../alarm-wahr-personen-1224/_absageApp.js";
import { ohneFadenApp } from "../../modules/wilyTeam1224/__tests__/_komplementeApp.js";   // « Frag Wily » dans Team (24.12, team:wily_faden_1224, AUS) : sa propre liste fermée
import { ohnePlattformApp } from "../../modules/wilyPlattform1224/__tests__/_komplementeApp.js";   // la plateforme « Smart + Wily » (24.12, josan:wily_plattform_1224, AUS) : sa propre liste fermée
import { LAGE_APP_WAHR } from "../smart-lage-1223/_wahr.js"; import { LAGE_APP_PLATZ, LEITSTAND_PLATZ } from "../smart-lage-1223/_platz.js"; import { LAGE_APP } from "../smart-lage-1223/_komplemente.js";   // S5-LAGE (23.12, josan:zwilling_eins_1223, AUS) : sa propre liste fermée
import { STEUERUNG_APP } from "../zwilling-steuerung-1223/_komplemente.js";   // Z2-STEUERUNG (23.12, zwilling:nach_planspiel_1223, AUS) : sa propre liste fermée
import { RECHTE_COCKPIT } from "../planspiel-rechte-1223/_komplemente.js";   // RECHTE-1223 (23.12, planspiel:rechte_1223, AUS) : NetzCockpit.jsx, sa propre liste fermée
import { LOHN_BAND } from "../zwilling-lohn-1223/_komplemente.js";   // Z1 (23.12, zwilling:nach_planspiel_1223, AUS) : le bandeau du Lohn, sa propre liste fermée
import { PLANEN_KOMPLEMENTE_APP } from "../../modules/planenSmart/__tests__/_komplemente.js";   // S6-PLANEN 23.12, mêmes règles
import { TEXTE_APP } from "../texte-1223/_komplemente.js";   // S2-HANDELN (23.12) : cinq textes corrigés
import { ASSISTENT_FRAGE } from "../smart-assistent-1223/_komplemente.gen.js";   // S1, S2, S7 (23.12) : AssistentFrage.jsx, liste générée
import { vorAutomatik } from "../c4-abnahme3-1223/_komplemente.js";   // 23.12 : la porte des automates, sa propre liste fermée
// 26.12.2026 (Z4, echtzeit:tabellen_1226, AUS : tabRunde reste à 0) : ce que le réseau change ailleurs relit le Netz-Cockpit ; trois lignes complétées, aucune ajoutée
const KLINGEL_COCKPIT = Object.freeze([
  Object.freeze([' import { useTabellenRunde } from "../../../lib/useTabellenRunde.js";', ""]),
  Object.freeze(["  const tabRunde = useTabellenRunde(/^netz_|^tagesbericht_(netz|absagen|ablaeufe|funktion|personen|zuordnungen)/); useEffect(() => {", "  useEffect(() => {"]),
  Object.freeze(["  }, [laden, start, tabRunde]);", "  }, [laden, start]);"]),
]);
// 24.12.2026 (gelesen-2) : pendant la première lecture, ou après une lecture tombée, le Netz-Cockpit ne dit ni « 0 », ni « Gerade läuft kein Ablauf », ni « Nichts hängt »
const GELESEN_COCKPIT = Object.freeze([
  Object.freeze(["import { keinFalschesGruenAn } from \"../../../lib/keinFalschesGruen1219.js\"; ", ""]),
  Object.freeze([" laufendLaedt = false,", ""]),
  Object.freeze(["const unklar = !keinFalschesGruenAn() ? null : daten === null || laufendLaedt ? \"laedt\" : sicht && sicht.gelesen && (!sicht.gelesen.warten || !sicht.gelesen.laufen) ? \"nicht\" : null; ", ""]),
  Object.freeze(["`${unklar || \"\"}|${sicht.zahlen.erledigt}", "`${sicht.zahlen.erledigt}"]),
  Object.freeze(["onZahlen({ ...sicht.zahlen, ...(unklar ? { unklar } : {}) })", "onZahlen({ ...sicht.zahlen })"]),
  Object.freeze(["unklar === \"laedt\" ? leereZeile(\"🔄\", T.laufen_titel, \"–\", \"Wird geladen …\", \"laufen\") : ", ""]),
  Object.freeze(["unklar ? leereZeile(\"🚧\", T.probleme_titel, \"–\", unklar === \"laedt\" ? \"Wird geladen …\" : \"Nicht alles gelesen — ob etwas hängt, ist gerade unbekannt.\", \"probleme\") : ", ""]),
]);
export const PARCOURS_KOMPLEMENTE = Object.freeze({
  // 24.12, Punkt 11 : « Heute nichts für dich » widersprach « Bei dir : 25 Zeilen » ; der Satz sagt jetzt, dass nur keine FUNKTION da ist
  "src/modules/tagesbericht/components/MeinZwilling.jsx": Object.freeze([
    Object.freeze(["hältst oder vertrittst, stehen hier ihre Schritte. Deine übrigen Aufgaben zeigt die Lage unter „Bei dir“.\";", "hältst oder vertrittst, erscheint hier, was bei dir liegt.\";"]),
    Object.freeze(["data-anker=\"mein-zwilling.leer\" aria-label={tt(\"Heute keine Funktion\")}>", "data-anker=\"mein-zwilling.leer\" aria-label={tt(\"Heute nichts für dich\")}>"]),
    Object.freeze(["<h3>{tt(\"Heute keine Funktion\")}</h3>", "<h3>{tt(\"Heute nichts für dich\")}</h3>"]),
  ]),
  // fa24d6f58a3 (23.12, sans clé) : « Ursprung » en mots de tous les jours (« Gemeldet von », « Quelle »), rien de vide ; quatre morceaux, mot pour mot
  "src/modules/smart/components/DossierSchirm.jsx": Object.freeze([
    Object.freeze(["import { melderWort, quelleWort, schichtWort } from \"../../../lib/smart/quellenWorte.js\";", "import { quelleWort, schichtWort, herkunftTeile } from \"../../../lib/smart/quellenWorte.js\";"]),
    Object.freeze(["import { DROLE_LABEL } from \"../../../lib/roles.js\"; import { berlinZeit, berlinDatum } from \"../../../lib/dates.js\";", "import { berlinZeit, berlinDatum } from \"../../../lib/dates.js\";"]),
    Object.freeze(["  if (dossierLinkGesperrt(akte, profil)) return <DossierGesperrt onListe={onListe} />;   const { kopf, ursprung, folgen, kette, beteiligte, abschluss, verlauf, aufschub } = dossier; const herkunftOrt = ursprung.gelesen ? [...(ursprung.zustaendig ? [DROLE_LABEL[ursprung.zustaendig] || ursprung.zustaendig] : []), ...ursprung.quellen.map(quelleWort)] : [];   // AUDIT2-1113 A2-outils-08", "  if (dossierLinkGesperrt(akte, profil)) return <DossierGesperrt onListe={onListe} />;   const { kopf, ursprung, folgen, kette, beteiligte, abschluss, verlauf, aufschub } = dossier;   // AUDIT2-1113 A2-outils-08"]),
    Object.freeze(["            {/* 23.12 : en mots de tous les jours, et rien de vide. La provenance d'une règle (« Konzept SMART, Lot J ») est l'affaire du code :\n                elle reste dans la file, plus à l'écran. L'heure n'existe que si l'objet la portait. */}\n            <dt>{tt(\"Gemeldet von\")}</dt><dd>{ursprung.autor || tt(melderWort(ursprung.gelesen_quelle))}</dd>\n            {herkunftOrt.length ? <><dt>{tt(herkunftOrt.length > 2 ? \"Quellen\" : \"Quelle\")}</dt><dd>{herkunftOrt.map((w) => tt(w)).join(\", \")}</dd></> : null}\n            {ursprung.schicht ? <><dt>{tt(\"Ebene\")}</dt><dd>{tt(schichtWort(ursprung.schicht))}</dd></> : null}\n            {ursprung.zeit ? <><dt>{tt(\"Gemeldet am\")}</dt><dd>{berlinZeit(ursprung.zeit)}</dd></> : null}", "            <dt>{tt(\"Ebene\")}</dt><dd>{ursprung.schicht ? tt(schichtWort(ursprung.schicht)) : \"—\"}</dd>\n            <dt>{tt(\"Herkunft\")}</dt>\n            <dd>{ursprung.herkunft\n              ? herkunftTeile(ursprung.herkunft).map((h, i) => (\n                <span key={i} className=\"ds-herkunft-teil\">{i ? \" · \" : \"\"}{tt(h.wort)}{h.zahl ? <> <span className=\"ds-zahl\">{h.zahl}</span></> : null}{h.zusatz ? ` ${h.zusatz}` : \"\"}</span>\n              ))\n              : \"—\"}</dd>\n            <dt>{tt(\"Quellen\")}</dt><dd>{ursprung.quellen.length ? ursprung.quellen.map((q) => tt(quelleWort(q))).join(\" · \") : \"—\"}</dd>\n            <dt>{tt(\"Gelesen aus\")}</dt><dd>{ursprung.gelesen_quelle ? tt(quelleWort(ursprung.gelesen_quelle)) : \"—\"}</dd>\n            {/* L'auteur et l'heure n'existent que si l'objet les portait :\n                aucune date n'est calculée à partir de rien. */}\n            <dt>{tt(\"Erfasst von\")}</dt><dd>{ursprung.autor || tt(\"nicht angegeben\")}</dd>\n            {/*  BUGS-947/S188-1 : l heure de la maison (Europe/Berlin), comme\n                 partout ailleurs sur cette page — et non l horodatage brut. */}\n            <dt>{tt(\"Erfasst am\")}</dt><dd>{ursprung.zeit ? berlinZeit(ursprung.zeit) : tt(\"nicht angegeben\")}</dd>"]),
  ]),
  // 6085a7fa674 (24.12) : l'exemple dans le champ vide de Josan vient du plan d'aujourd'hui (beispielSatz) ; deux mots
  "src/modules/assistent/components/AssistentFrageSpaet.jsx": Object.freeze([
    // la voix au choix de l'appareil (24.12., stimmeGeraet.js, FONCTIONS-2) : le même essai du micro, par l'autre fichier
    Object.freeze(['import { dikatVerfuegbarWahl } from "../stimmeGeraet.js";', 'import { dikatVerfuegbar } from "../stimme.js";']),
    Object.freeze(["const kannDiktieren = dikatVerfuegbarWahl() === true;", "const kannDiktieren = dikatVerfuegbar() === true;"]),
    Object.freeze([" import { beispielSatz } from \"../platzhalter.js\";", ""]),
    Object.freeze(["tt(beispielSatz(liste[0], props.welt))", "tt(FRAGEN[liste[0]].beispiel)"]),
    // Zug 47 (fa36e90dc31) : der Fußsatz kurz, der ganze Satz bleibt im title
    Object.freeze(['<p className="ja-fuss" title={tt("Erkennung in der App; unverstandene Sätze formuliert eine KI um. Die Antwort entsteht aus den Daten der App.")}>', '<p className="ja-fuss">']),
    Object.freeze(["{tt(\"Antworten aus den Daten der App. Unklare Sätze formuliert eine KI um.\")}", "{tt(\"Erkennung in der App; unverstandene Sätze formuliert eine KI um. Die Antwort entsteht aus den Daten der App.\")}"]),
  ]),
  // ressourcen:info_1223 (23.12, AUS) : qui, combien et depuis quand sont dans la ligne du Zwilling ; éteinte, les mots d'hier au caractère
  "src/modules/kraftstoff/components/KraftstoffLeitstand.jsx": Object.freeze([
    // Zug 49 (d118abb4281, Chef) : die Woche im Kopf gilt in jedem Reiter
    Object.freeze(["import { kopfWocheVon, useWochenFilter, useWechsel } from \"../kopfWoche1225.js\"; ", ""]),
    Object.freeze(["KraftstoffLeitstand({ kopfWoche = null, wer,", "KraftstoffLeitstand({ wer,"]),
    Object.freeze(["  const kopf = kopfWocheVon(kopfWoche), wochenFilter = useWochenFilter(kopf); useWechsel(kopf ? kopf.key : \"\", () => { if (kopf) modulNav.setKw(kopf.key); });   // 25.12.2026 (Chef) : die Woche im Kopf gilt in jedem Reiter\n", ""]),
    Object.freeze(["<KraftstoffPostfach wochenFilter={wochenFilter} ", "<KraftstoffPostfach "]),
    Object.freeze(["<LeitstandAnfragen wochenFilter={wochenFilter} ", "<LeitstandAnfragen "]),
    Object.freeze(["mitarbeiter={mitarbeiter} wochenFilter={wochenFilter} onLexoffice=", "mitarbeiter={mitarbeiter} onLexoffice="]),
    Object.freeze(["drole={drole} wochenFilter={wochenFilter} durchfuehrungNicht", "drole={drole} durchfuehrungNicht"]),
    Object.freeze(["<LeitstandZuordnung wochenFilter={wochenFilter} ", "<LeitstandZuordnung "]),
    Object.freeze(["<Wochenprognose kopf={kopf} ", "<Wochenprognose "]),
    Object.freeze(["<VerbrauchWoche kopf={kopf} ", "<VerbrauchWoche "]),
    Object.freeze([" ar={ar} kopf={kopf} ", " ar={ar} "]),
    Object.freeze(["<LeitstandLexoffice lt={lt} wochenFilter={wochenFilter} ", "<LeitstandLexoffice lt={lt} "]),
    Object.freeze(["<LeitstandBericht kopf={kopf} ", "<LeitstandBericht "]),
    Object.freeze(["{seg === \"einstellungen\" && kopf && kopf.andere && <p className=\"hint no-print\" role=\"status\" data-anker=\"kraftstoff.woche-ohne-datum\">{tt(\"Die Einstellungen gelten für alle Wochen.\")}</p>}", ""]),
    // kraftstoff:nicht_durchgefuehrt_lesen_1224 (24.12, AUS) : une seule lecture du constat ; éteinte, la lecture d'hier
    Object.freeze([" import { nichtDurchgefuehrtAn, nichtDurchgefuehrtLeser } from \"../nichtDurchgefuehrt1224.js\";", ""]),
    Object.freeze(["  // 24.12 (kraftstoff:nicht_durchgefuehrt_lesen_1224, AUS) : une seule lecture du constat, partagée avec les Fragen.\n  // AN et lecture tombée : ni chiffre ni « alles sauber », l'écran dit « nicht gelesen ».\n  const durchfuehrungNicht = nichtDurchgefuehrtLeser(durchQ.data);\n  const durchNichtGelesen = nichtDurchgefuehrtAn() && durchFehlt;\n\n", "  const durchfuehrungNicht = ({ tag, bi, d, pi, name }) => {\n    const wk = (durchQ.data || {})[`${tag}_${name}`];\n    const rec = wk && wk.schichten && wk.schichten[`b${bi}:t${d}:p${pi}`];\n    return !!(rec && rec.status === \"nicht_durchgefuehrt\");\n  };\n"]),
    Object.freeze([" : durchNichtGelesen ? { satz: tt(DURCH_UNGELESEN), kennzahl: { wert: \"—\", label: \"offen\" } } : {})} />", " : {})} />"]),
    Object.freeze(["belege: durchNichtGelesen ? null : zuPruefen", "belege: zuPruefen"]),
    Object.freeze([" nichtGelesen={durchNichtGelesen}", ""]),
    // kraftstoff:teil_rueckforderung_1224 (24.12, AUS) : les cas passent par faelleHeute ; éteinte, c'est rueckzahlungsFaelle
    Object.freeze(["import { tankbelegeLeitstand, belegFehlt,", "import { tankbelegeLeitstand, rueckzahlungsFaelle, belegFehlt,"]),
    Object.freeze([" import { faelleHeute } from \"../teilRueckforderung1224.js\";", ""]),
    Object.freeze(["const rueckFaelle = faelleHeute({", "const rueckFaelle = rueckzahlungsFaelle({"]),
  ]),
  "src/legacy/App.jsx": Object.freeze([
    // C2-EINSTELLEN W8 (standardwerte:rechnen_1223, AUS : aucun champ *Standard, budgetStandard rend 0) : un prix, un minimum ou un budget absent prend le Standardwert, marqué.
    ["{a.mindest??(a.mindestStandard?`${a.mindestStandard} (Standardwert)`:\"–\")}</td>", "{a.mindest??\"–\"}</td>"],
    ["{a.preis?euro(a.preis):a.preisStandard?`${euro(a.preisStandard)} (Standardwert)`:\"–\"}</td>", "{a.preis?euro(a.preis):\"–\"}</td>"],
    ["  const budgetStd=+sd.fuelBudget?0:budgetStandard(monthSum,selM),budget=+sd.fuelBudget||budgetStd;", "  const budget=+sd.fuelBudget||0;"],
    ["l={budget?`Budget ${euro(budget)}${budgetStd?\" (Standardwert)\":\"\"}`:\"Budget (Parameter)\"}", "l={budget?`Budget ${euro(budget)}`:\"Budget (Parameter)\"}"],
    ["t+=`\\n${tt(\"Budget\")}${budgetStd?` (${tt(\"Standardwert\")})`:\"\"} ${euro(budget)}:", "t+=`\\n${tt(\"Budget\")} ${euro(budget)}:"],
    [" import { budgetStandard } from \"../modules/standardwerte/katalog.js\"; import { useStandardwerte } from \"../modules/standardwerte/repository.js\";", ""],
    ["const stdWerte=useStandardwerte(),inventar=useMemo(()=>lagerInventar(mat.inventar,verlauf,{bewegungen:mat.bewegungen}),[mat.inventar,mat.bewegungen,verlauf,stdWerte]);", "const inventar=useMemo(()=>lagerInventar(mat.inventar,verlauf,{bewegungen:mat.bewegungen}),[mat.inventar,mat.bewegungen,verlauf]);"],
    // C2-EINSTELLEN K2 (23.12.2026, glocke:weg_ehrlich_1223, AUS : sicheresZiel) : la cloche ouvre la chose dont elle parle ; le menu réel (lot 3 d'A5).
    [" import { glockeWegAn, glockeOeffnen, glockeNachWechsel, glockeNachWechselMerken } from \"../modules/notifications/glockeWeg.js\";", ""],
    ["onOpen={glockeKlick} droles={props.droleList} onAnderes={(n,p)=>{if(n)glockeNachWechselMerken(p,n);props.onProfilWaehlen(p);}}/>", "onOpen={(n)=>oeffneZiel(sicheresZiel(n,{art:\"dispo\",drole}))}/>"],
    ["const glockeKlick=(n)=>glockeWegAn()?glockeOeffnen(n,{drole,menu:allow,droles:props.droleList,hauptprofil:props.account&&props.account.drole,name:(v)=>NAVG.flatMap(g=>g[1]).find(x=>x[0]===v)?.[1]},{oeffne:oeffneZiel,wechsle:props.onProfilWaehlen,toast:props.toast,frage,tt}):(glockeNeuLesen(n,{abfragen:queryClient}),oeffneZiel(sicheresZiel(n,{art:\"dispo\",drole,menu:allow})));useEffect(()=>{const n=glockeNachWechsel(drole);if(n)glockeKlick(n);},[drole]);", ""],
    ["onProfilWaehlen={chooseDrole} vertretung={vertretungHeute} ", ""],
    // K3 (rollen:vertretung_menue_1223, AUS : la liste du compte, le même tableau) : le profil remplacé aujourd'hui.
    [" import { useVertretungHeute, mitVertretung } from \"../modules/vertretung/vertretungHeute.js\"; import VertretungStreifen from \"../modules/vertretung/VertretungStreifen.jsx\";", ""],
    ["const droleListEigen=useMemo(()=>droleListe(account),[account]);const vertretungHeute=useVertretungHeute(account,droleListEigen);const droleList=useMemo(()=>mitVertretung(droleListEigen,vertretungHeute),[droleListEigen,vertretungHeute]);", "const droleList=useMemo(()=>droleListe(account),[account]);"],
    ["droleList:droleListEigen,akte", "droleList,akte"],
    ["<VertretungStreifen vertretung={props.vertretung} drole={drole} eigenes={props.account&&(props.droleList||[]).includes(props.account.drole)?props.account.drole:(props.droleList||[])[0]} onWechsel={props.onProfilWaehlen}/>", ""],
    [" import WirkungAuswahl from \"../modules/zwillingRegler/vorSpeichern/WirkungAuswahl.jsx\"; import { frischDann } from \"../modules/zwillingRegler/vorSpeichern/wirkungAuswahl1222.js\";", ""],
    ["frischDann(week,()=>uebAusfuehren(bg),(t)=>toast(tt(t),\"warn\"))", "uebAusfuehren(bg)"],
    ["frischDann(week,()=>dupAusfuehren(bg),(t)=>toast(tt(t),\"warn\"))", "dupAusfuehren(bg)"],
    ["<WirkungAuswahl week={week} bogen={bg} art=\"ueb\" gesperrt={(d)=>!!monatUrteil(d)}/>", ""],
    ["<WirkungAuswahl week={week} bogen={bg} art=\"dup\" gesperrt={(d)=>!!monatSperrt(d)}/>", ""],
    ...LAGE_APP_WAHR,
    ...LAGE_APP_PLATZ,
    ...LAGE_APP,
    ...STEUERUNG_APP,
    ...PLANEN_KOMPLEMENTE_APP,
    ...TEXTE_APP,
  ].map((p) => Object.freeze(p))),
  // PLAN 1222 T11 (6b81a9ad37d, « Im Planspiel zeigen » ; planLinkAn AUS : <Band/> seule, la bande d'avant) : l'import, le nom de la bande, l'enveloppe.
  // fix:planspiel_stand_heute_1222 (AUS : heuteLaden rend null) et PLAN 1222 T11 (plan_konzept AUS : planZielDa rend false, l'onglet « zwilling »).
  "src/modules/planspiel1215/host/PlanspielTor.jsx": Object.freeze([
    // 7920a623274 (Chef, 23.12) : « Leitwerk » remplace « Planspiel » dans ce qui se lit ; un seul mot dans ce fichier
    ["onClick={() => setReiter(\"planspiel\")}>{tt(\"Leitwerk\")}</button>", "onClick={() => setReiter(\"planspiel\")}>{tt(\"Planspiel\")}</button>"],
    ["import { planZielDa } from \"./plan1222/profile/planZiel.js\"; ", ""],
    ["import { heuteLaden } from \"./plan1222/heute/platz.js\"; ", ""],
    [", heuteLaden(datenLaden)]).then(([gen, alt, heute]) => {", "]).then(([gen, alt]) => {"],
    [" if (heute && !app.heute) app.heute = heute;   // PLAN 1222 (fix:planspiel_stand_heute_1222 ; AUS : null, rien)", ""],
    ["useState(() => (planZielDa() ? \"planspiel\" : \"zwilling\"));   // PLAN 22.12 : « Im Planspiel zeigen » d'un écran ; AUS : toujours « zwilling »", "useState(\"zwilling\");"],
  ].map((p) => Object.freeze(p))),
  "src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx": Object.freeze([
    ...LOHN_BAND,
    ["import { planLinkAn } from \"../../planspiel1215/host/plan1222/profile/planZiel.js\"; import PlanLink from \"../../planspiel1215/host/plan1222/profile/PlanLink.jsx\"; import { MODUL_KARTE } from \"./modulKarte.js\";   // PLAN 22.12 (planspiel:plan_konzept_1222 ; AUS : la bande seule)\n", ""],
    ["\nfunction Band({ view", "\nexport default function ZwillingModulBand({ view"],
    ["\n/** La bande, puis « Im Planspiel zeigen » (PLAN 22.12, T11) : chaque écran connaît son lieu dans la ville. Clé AUS : la bande d'hier. */\nexport default function ZwillingModulBand(p = {}) {\n  const link = !!MODUL_KARTE[p.view] && p.view !== \"mein_zwilling\" && (p.an === undefined ? modulBandAn() : !!p.an) && planLinkAn(p.drole);\n  const band = <Band {...p} />;\n  return link ? <>{band}<PlanLink view={p.view} /></> : band;\n}\n", ""],
  ].map((p) => Object.freeze(p))),
  "src/modules/tagesbericht/components/NetzCockpitLesen.jsx": Object.freeze([[' import { useTabellenRunde } from "../../../lib/useTabellenRunde.js";', ""], ["  const tabRunde = useTabellenRunde(/^netz_|^tagesbericht_(netz|funktion|personen)/); useEffect(() => {", "  useEffect(() => {"], ["  }, [repo, stamm, start, tabRunde]);", "  }, [repo, stamm, start]);"]].map((x) => Object.freeze(x))),   // 26.12 (Z4, echtzeit:tabellen_1226)
  "src/modules/tagesbericht/components/NetzCockpit.jsx": Object.freeze([...KLINGEL_COCKPIT, ...RECHTE_COCKPIT, ...GELESEN_COCKPIT, Object.freeze([" import KommAutopilotKarte from \"./KommAutopilotKarte.jsx\";", ""]), Object.freeze(["{sicht.autopilot ? <><AutopilotKarte autopilot={sicht.autopilot} /><KommAutopilotKarte /></> : null}", "{sicht.autopilot ? <AutopilotKarte autopilot={sicht.autopilot} /> : null}"])]),   // Z1 25.12 : die Karte bekommt ihren Schirm
  "src/modules/ln/components/LnManagementView.jsx": Object.freeze([
    [" import ZeitbefundZumLn from \"./ZeitbefundZumLn.jsx\";   // V2 §4.2 [T10] concept:v2_parcours_1222 (AUS : null)", ""],
    ["<ZeitbefundZumLn weeks={data && data.weeks} ist={props.ist} lnState={props.lnState} wi={wi} setWi={props.setWi} setSeg={setSeg} zumLn={(k) => { setSeg(\"offen\"); if (k) zuSchirm(\"ln\", \"tag:\" + k, { extra: { seg: \"offen\" }, aktuelleView: \"ln\" }); }} />", ""],
  ].map((p) => Object.freeze(p))),
  "src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx": Object.freeze([
    Object.freeze(["s.wochen >= 2 && s.wochen < 8 ? `In den letzten ${s.wochen} Wochen nie erreicht` : ", ""]),   // Regler (c8516c6904d, 24.12.2026) : la phrase dit le vrai nombre de semaines
    Object.freeze(["`${[\"\", \"\", \"Zwei\", \"Drei\"][s.gehaltenWochen] || \"Vier\"} Wochen gehalten — enger möglich`", "\"Vier Wochen gehalten — enger möglich\""]),   // Regler (c8516c6904d, 24.12.2026) : la phrase dit le vrai nombre de semaines
    Object.freeze(['${s.wochen >= 2 && s.wochen < 4 ? ` (${tt("aus")} ${s.wochen} ${tt("Wochen")})` : ""}', ""]),   // Regler (07df0378a08, 24.12.2026) : « erreichbar » dit de combien de semaines il vient, à deux ou trois semaines
    // A3 (23.12) : la source tombée se dit, la phrase d'avant sinon
    Object.freeze([' import { leerSatz, QUELLE } from "../../../lib/planUngelesen.js";', ""]),
    Object.freeze(['tt(leerSatz("Noch keine Schicht ist zu Ende.", QUELLE.plan))', 'tt("Noch keine Schicht ist zu Ende.")']),
    Object.freeze(['tt(leerSatz("Noch kein Verlust zu verteilen."))', 'tt("Noch kein Verlust zu verteilen.")']),
    // Z4 23.12 : les Fälle pas encore lus ne se disent plus « keine » / « alle in Ordnung »
    Object.freeze([`titel={tt(faelle == null ? "Die Fälle sind nicht gelesen — keine Ausnahme wird geschätzt." : "Keine Ausnahme mit Handlung offen")}`, `titel={tt("Keine Ausnahme mit Handlung offen")}`]),
    Object.freeze([`tt(faelle == null ? "nicht gelesen" : "Alle in Ordnung")`, `tt("Alle in Ordnung")`]),
    Object.freeze([`{bedRuhig.length && faelle != null ? (`, `{bedRuhig.length ? (`]),
    ...LEITSTAND_PLATZ,
    // LAGE KLAR (23.12, défaut signalé par le Chef, sans clé) : « nicht gemessen » devient la valeur et sa raison ; fiche docs/plan-1217/planspiel-direkt-1223/prets/C2-NICHT-GELESEN.md
    ["(gliedKlar(g, std) || {}).satz || \"Für diesen Schritt gibt es in diesem Zeitraum noch keine Stunden", "\"Dieses Glied wird in diesem Zeitraum nicht gemessen — es zählt weder als Verlust noch als erfüllt"],
    ["lässt sich setzen, sobald hier die ersten Stunden stehen", "erst, wenn dieses Glied gemessen wird"],
    ["Schicht ist zu Ende", "beauftragte Stunde gemessen"],
    ["leer={r.leer} ganz={r.ganz} onGehZu={onGehZu} ", ""],
    ["filter((k) => !(r.leer && k.wert == null)).", ""],
    ["lanz} onGehZu={onGehZu} /> : ", "lanz} /> : "],
    ["t((gliedKlar(g, std) || {}).satz || \"n", "t(\"n"],
    ["tt((gliedKlar(g, std) || {}).wert || \"—\")", "\"—\""],
    ["(gliedKlar(g, std) || { kurz: \"nicht gemessen\" }).kurz", "\"nicht gemessen\""],
    ["gliedKlar } from \"../leitstand/lageKlar1223.js\"; import { ", ""],
    [" import GliedHerkunft from \"../leitstand/GliedHerkunft.jsx\"; import { parcoursAn } from \"../../../lib/parcours1222.js\";   // V2 §4.2 [T11] concept:v2_parcours_1222 (AUS : rien)", ""],
    ["{parcoursAn() ? <GliedHerkunft offen={offen} setOffen={setOffen} zeitraum={zeitraum} setZeitraum={setZeitraum} glieder={kette.glieder} zeitraumName={(k) => (ZEITRAEUME.find((x) => x.key === k) || freiZeitraum(k, heute) || { label: \"anderer Zeitraum\" }).label} /> : null}", ""],
  ].map((p) => Object.freeze(p))),
  "src/modules/zwillingRegler/premium/LeitstandPremium.jsx": Object.freeze([
    ["selSoll.wochen >= 2 && selSoll.wochen < 8 ? `In den letzten ${selSoll.wochen} Wochen nie erreicht — Soll prüfen oder die Ursache beheben.` : ", ""],   // Regler (c8516c6904d, 24.12.2026) : la phrase dit le vrai nombre de semaines
    ["`${[\"\", \"\", \"Zwei\", \"Drei\"][selSoll.gehaltenWochen] || \"Vier\"} Wochen gehalten — Vorschlag: enger stellen auf`", "\"Vier Wochen gehalten — Vorschlag: enger stellen auf\""],   // Regler (c8516c6904d, 24.12.2026) : la phrase dit le vrai nombre de semaines
    ['${selSoll.wochen >= 2 && selSoll.wochen < 4 ? ` (${tt("aus")} ${selSoll.wochen} ${tt("Wochen")})` : ""}', ""],   // Regler (07df0378a08, 24.12.2026) : « erreichbar » dit de combien de semaines il vient
    [" import GliedHerkunft from \"../leitstand/GliedHerkunft.jsx\"; import { parcoursAn } from \"../../../lib/parcours1222.js\";   // V2 §4.2 [T11] concept:v2_parcours_1222 (AUS : rien)", ""],
    ["{parcoursAn() ? <GliedHerkunft offen={offen} setOffen={setOffen} zeitraum={zeitraum} setZeitraum={setZeitraum} glieder={kette.glieder} zeitraumName={(k) => (ZEITRAEUME.find((x) => x.key === k) || freiZeitraum(k, heute) || { label: \"anderer Zeitraum\" }).label} /> : null}", ""],
  ].map((p) => Object.freeze(p))),
  // SMART-JOSAN 23.12.2026 (ordre du Chef ; josan:zwilling_eins_1223 et les clés de S2-HANDELN, AUS) : EIN KOPF (S7), catalogue des questions (S1), Josan handelt (S2).
  // Liste écrite par scripts/smart-assistent-1223/komplemente.mjs, mot pour mot ; ses paires retirées, le fichier est celui d'avant à l'octet.
  "src/modules/assistent/components/AssistentFrage.jsx": ASSISTENT_FRAGE,
});

/** P7-LOHN (23.12.2026) : « Meine Lohnabrechnungen » pas lues ≠ aucune ; l'import du Rechnungsausgang attend la réponse du serveur ;
 *  lohn:vertrag_ab_datum_1223 (AUS : le jour du clic). Même règle que ci-dessus : paires exactes, une fois chacune. */
export const P7_KOMPLEMENTE = Object.freeze({
  "src/legacy/App.jsx": Object.freeze([
    ["abrechnungenAnzeigen, abrechnungenUngelesen, ABRECHNUNGEN_UNGELESEN_TEXT }", "abrechnungenAnzeigen }"],
    ["{setRechnregS(v);return spiegelSchreiben(\"state:rechnreg\",v);}", "{setRechnregS(v);spiegelSchreiben(\"state:rechnreg\",v);}"],
    ["const[lohnGefragt,setLohnGefragt]=useState(false);", ""],
    ["if(lebt){setVomServer(r);setLohnGefragt(true);}}).catch(()=>{if(lebt)setLohnGefragt(true);});", "if(lebt)setVomServer(r);}).catch(()=>{});"],
    ["abrechnungenUngelesen({gefragt:lohnGefragt,vomServer,anzahl:meine.length})?tt(ABRECHNUNGEN_UNGELESEN_TEXT):", ""],
    ["vertragWechsel, vertragsart } from \"../lib/vertrag.js\"; import { vertragAbFragen } from \"../modules/lohn/vertragAbFrage.js\"; import { vertragNochBis } from \"../modules/lohn/vertragAbDatum.js\";", "vertragWechsel } from \"../lib/vertrag.js\";"],
    ["onChange={async e=>{const v3=e.target.value,alt3=m.vertrag;const vab=await vertragAbFragen({ma:m,neuLabel:(vertragsart(v3)||{}).label,heute:ft3Heute(ft3()),frage});if(!vab.ab){if(vab.fehler)frage({titel:tt(\"Vertrag nicht geändert\"),text:vab.fehler,okLabel:tt(\"OK\")});return;}if(!ft3())journal(\"vertragsart_geaendert\",{mitarbeiter:m.name},m.vertrag,v3);", "onChange={e=>{const v3=e.target.value,alt3=m.vertrag;if(!ft3())journal(\"vertragsart_geaendert\",{mitarbeiter:m.name},m.vertrag,e.target.value);"],
    ["vertragWechsel(m,v3,vab.ab)", "vertragWechsel(m,e.target.value,ft3Heute(ft3()))"],
    ["{(()=>{const nb=vertragNochBis(m,heuteIso());return nb?<small className=\"hint\">{tt(\"bis\")} {nb.text}: {(vertragsart(nb.vertrag)||{}).label||nb.vertrag}</small>:null;})()}", ""],
  ].map((p) => Object.freeze(p))),
  "src/modules/ma-profil/ProfilMaquette.jsx": Object.freeze([
    ["abrechnungenAnzeigen, abrechnungenUngelesen, ABRECHNUNGEN_UNGELESEN_TEXT }", "abrechnungenAnzeigen }"],
    [" const [lohnGefragt, setLohnGefragt] = useState(false);", ""],
    ["if (lebt) { setVomServer(r); setLohnGefragt(true); } }).catch(() => { if (lebt) setLohnGefragt(true); });", "if (lebt) setVomServer(r); }).catch(() => {});"],
    ["!viewAs && abrechnungenUngelesen({ gefragt: lohnGefragt, vomServer, anzahl: meine.length }) ? tt(ABRECHNUNGEN_UNGELESEN_TEXT) : ", ""],
  ].map((p) => Object.freeze(p))),
});
/** Une révision d'avant ou au milieu du lot P7 : les ajouts présents (une fois) sont retirés, les absents ignorés. */
const P7_ERST = ['if(vab.fehler)toast(vab.fehler,"warn");return;}', 'if(vab.fehler)frage({titel:tt("Vertrag nicht geändert"),text:vab.fehler,okLabel:tt("OK")});return;}'];   // la PREMIÈRE écriture (lot 7), corrigée au lot 17
export const ohneP7Vorhandene = (pfad, quelle) => (P7_KOMPLEMENTE[pfad] || []).reduce((t, [neu, alt]) => { const x = t.split(neu); return x.length === 2 ? x.join(alt) : t; }, quelle.replace(P7_ERST[0], () => P7_ERST[1]));

/** MA-3 · MEINE SACHEN (23.12.2026, c4/ma-sachen-1223) : corrections SANS clé des écrans du Mitarbeiter, prouvées par ma-profil/__tests__/ma-sachen-1223.
 *  Absente (révision d'avant), une paire ne retire rien ; trouvée deux fois, elle lève. */
export const MA3_APP = Object.freeze([
  // MA-3, 24.12 : « Antworten » auf eine Rückfrage zu Vorschuss oder Tausch (antraege/components/RueckfrageAntworten.jsx), zuerst zurückgenommen
  Object.freeze(["onTeam={(z)=>{setAntrOeffne(null);if(z)setTeamZiel(z===\"dispo\"?{dispo:true}:teamAbteilungZiel(z));}} zurueckZuTeam", "onTeam={()=>setAntrOeffne(null)} zurueckZuTeam"]),
  Object.freeze([" ansicht={bereich} onAntworten={antworten}", " ansicht={bereich}"]),
  Object.freeze([" nurLesen={nurLesen} onAntworten={antworten} onOeffnen={setBereich}", " onOeffnen={setBereich}"]),
  Object.freeze(["const antworten=(a)=>{setBereich(null);if(a.typ===\"vorschuss\")onTeam&&onTeam(\"lohn\");else if(zumChat)zumChat();else onTeam&&onTeam(\"dispo\");};", ""]),
  // MA-3, 23.12 : « nicht geladen » au lieu de « nichts da » (lib/planUngelesen.js), à retirer d'abord
  Object.freeze(["PlanUngelesenBand from \"../components/PlanUngelesenBand.jsx\"; import { heuteZeigenSetzen, keineWocheText, planWochenFehlen, wocheNichtGelesen, WOCHE_NICHT_GELADEN_TEXT } from \"../lib/planUngelesen.js\"; import ", ""]),
  Object.freeze(["PlanUngelesenBand from \"../components/PlanUngelesenBand.jsx\"; import { keineWocheText, planWochenFehlen, wocheNichtGelesen, WOCHE_NICHT_GELADEN_TEXT } from \"../lib/planUngelesen.js\"; import ", ""]),   // la première forme (711de9ae90a)
  Object.freeze(["if(planWochenFehlen([]))return <PlanUngelesenBand/>;", ""]),
  Object.freeze(["}>{tt(keineWocheText()", "}>{tt(\"Keine Woche vorhanden.\""]),
  Object.freeze(["heuteZeigenSetzen(()=>{const j=weekIndexForDate({weeks:(frisch.current&&frisch.current.weeks)||[]},today0());if(j>=0)setWi(j);});", ""]),
  Object.freeze(["if(wocheNichtGelesen(w.tag)){toast(tt(WOCHE_NICHT_GELADEN_TEXT),\"warn\");return \"frage\";}   // MA-3 23.12 : eine nicht gelesene Woche wird nie leer angelegt", ""]),
  Object.freeze(["if(wocheNichtGelesen(w.tag)){toast(tt(WOCHE_NICHT_GELADEN_TEXT),\"warn\");return;}", ""]),
  Object.freeze(["<PlanUngelesenBand weeks={data.weeks} view={view} woche={week&&week.tag}>", ""]),   // 25.12 (netz:letzter_stand_1225) : le bandeau sait sur quel écran il est
  Object.freeze(["</PlanUngelesenBand>", ""]),
  Object.freeze(["if(!week&&planWochenFehlen([]))return <Empty>{tt(keineWocheText())}</Empty>;", ""]),
  Object.freeze(["n<Empty>{tt(keineWocheText()", "n<Empty>{tt(\"Keine Woche vorhanden.\""]),
  Object.freeze(["v>:<Empty>{tt(keineWocheText()", "v>:<Empty>{tt(\"Keine Woche vorhanden.\""]),
  Object.freeze(["/>:<Empty>{tt(keineWocheText()", "/>:<Empty>{tt(\"Keine Woche vorhanden.\""]),
  Object.freeze(["&<Empty>{tt(keineWocheText()", "&<Empty>{tt(\"Keine Woche vorhanden.\""]),
  Object.freeze(["eamZiel({dispo:true});setT", ""]),
  Object.freeze(["te onTeam={zuTeam} ", "te "]),
  Object.freeze([" {tt(\"Tippe oben an, was du brauchst. Hier siehst du dann die Antwort.\")}", ""]),
  Object.freeze([" import MaSonstigeKurz from \"../modules/antraege/components/MaSonstigeKurz.jsx\";", ""]),
  Object.freeze([":null}<MaSonstigeKurz me={me} mitarbeiter={data.stammdaten.mitarbeiter} onOeffnen={setBereich} leer={meine.length?null:<Empty quelle={[\"state:antraege\",\"state:sonstige_antraege\"]}>{tt(\"Noch keine Anträge.\")}</Empty>}/>", ":<Empty quelle={[\"state:antraege\",\"state:sonstige_antraege\"]}>{tt(\"Noch keine Anträge.\")}</Empty>}"]),
  Object.freeze(["useEffect(()=>{setFehler(\"\");},[von,bis,detail,betrag]);", ""]),
  Object.freeze(["if(zielTab===\"antr\"&&z&&(z.bereich||(z.modal&&!nurLesen)))setAntrOeffne({...z,t:Date.now()});", ""]),
]);

/** MA-3 (même lot) : ProfilMaquette.jsx, mot pour mot. */
export const MA3_PROFIL = Object.freeze([
  // MA-3, 23.12 : « nicht geladen » au lieu de « nichts da » (lib/planUngelesen.js), à retirer d'abord
  Object.freeze([" } from \"../lohn/meineAbrechnungen.js\"; import { NichtGeladen } from \"../ma-design/NichtGeladen.jsx\"; import { lohnStand, verfNichtGeladen } from \"../ma-design/nichtGeladenStand.js\";   // MA-3 (23.12) : nicht geladen ≠ nichts da", ", abrechnungenUngelesen, ABRECHNUNGEN_UNGELESEN_TEXT } from \"../lohn/meineAbrechnungen.js\";"]),
  Object.freeze(["onTeam = null, ", ""]),
  Object.freeze(["undefined);   // MA-3 (23.12) : undefined = wird geladen", "null); const [lohnGefragt, setLohnGefragt] = useState(false);"]),
  Object.freeze(["setVomServer(r); }).catch(() => { if (lebt) setVomServer(null", "{ setVomServer(r); setLohnGefragt(true); } }).catch(() => { if (lebt) setLohnGefragt(true"]),
  Object.freeze([" const lohnLage = viewAs ? \"da\" : lohnStand(vomServer, meine.length);", ""]),
  Object.freeze(["{l.fileId ? null : <span className=\"mx-mst p\" data-wert=\"ohne-datei\" style={{ whiteSpace: \"normal\", display: \"inline-block\" }}>{tt(\"Datei nicht mehr vorhanden\")}</span>}", ""]),
  Object.freeze(["null}{!l.fileId && onTeam && !viewAs && !nurLesen ? <button className=\"mx-mini\" data-anker=\"ma-lohn-nachfragen\" onClick={() => onTeam(\"lohn\")}>{tt(\"Nachfragen\")}</button> : null", "<span className=\"mx-mst p\" data-wert=\"ohne-datei\">{tt(\"Datei nicht mehr vorhanden\")}</span>"]),
  Object.freeze(["lohnLage === \"laedt\" ? <div className=\"mx-none\">{tt(\"Wird geladen …\")}</div> : lohnLage === \"fehlt\" ? <NichtGeladen was=\"lohn\" onErneut={() => meineLohnabrechnungen().then(setVomServer)} /> : <div className=\"mx-none\">{", "<div className=\"mx-none\">{!viewAs && abrechnungenUngelesen({ gefragt: lohnGefragt, vomServer, anzahl: meine.length }) ? tt(ABRECHNUNGEN_UNGELESEN_TEXT) : "]),
  Object.freeze(["> : <span className=\"mx-mst p\" data-wert=\"ohne-datei\" style={{ whiteSpace: \"normal\", display: \"inline-block\" }}", "> : <span className=\"mx-mst p\" data-wert=\"ohne-datei\""]),
  Object.freeze(["(leseFehlerFuer([\"state:qualis\"]) ? <NichtGeladen was=\"nachweise\" quelle=\"state:qualis\" /> : <div className=\"mx-none\">{tt(\"Deine Nachweise werden geladen …\")}</div>)", "<div className=\"mx-none\">{tt(QUALIS_UNGELESEN_TEXT)}</div>"]),
  Object.freeze(["{verfNichtGeladen(verf, me.id) ? <div className=\"mx-pfs-b\"><NichtGeladen was=\"verfuegbarkeit\" quelle=\"state:verf\" /></div> : ", ""]),
  Object.freeze(["\n      </div>}", "\n      </div>"]),
  Object.freeze([", DOK_UNLESBAR", ""]),
  Object.freeze([" import { NICHTS_GEAENDERT_TEXT, pushGrundText, meldungTag } from \"./profilTexte1223.js\";   // MA-3 (23.12)", ""]),
  Object.freeze(["{ fehlerZeigen: true }", ""]),
  Object.freeze(["const nichtsGeaendert = () => (nurLesen ? sperrHinweis() : profilWarten.wartende().then((w) => w.some((x) => !x.fehler), () => false).then((foto) => toast(tt(foto ? WARTET_TEXT : wortOderWartet(NICHTS_GEAENDERT_TEXT, \"app:stammdaten\")))));   // MA-3 : « Speichern » répond toujours, même sans changement · MA-TELEFON : ce qui attend sur le téléphone n'est pas « schon so gespeichert »\n  ", ""]),
  Object.freeze(["=== (me.start", "!== (me.start"]),
  Object.freeze([" return nichtsGeaendert(); speichern({ start", " speichern({ start"]),
  Object.freeze(["=== (me.tel |", "!== (me.tel |"]),
  Object.freeze([" return nichtsGeaendert(); speichern({ tel", " speichern({ tel"]),
  Object.freeze(["=== (me.geburtstag", "!== (me.geburtstag"]),
  Object.freeze([" return nichtsGeaendert(); speichern({ geburtstag", " speichern({ geburtstag"]),
  Object.freeze(["=== (me.notfallName", "!== (me.notfallName"]),
  Object.freeze(["&& t === (me.", "|| t !== (me."]),
  Object.freeze([" return nichtsGeaendert(); speichern({ notfallName", " speichern({ notfallName"]),
  Object.freeze(["pushGrundText(push)), \"warn\");   // MA-3 : la cause, et ce qu'on peut faire", "\"Aktivierung fehlgeschlagen\"), \"warn\");"]),
  Object.freeze(["pushGrundText(r.grund)", "\"Aktivierung fehlgeschlagen\""]),
  Object.freeze(["!viewAs && meineDok === DOK_UNLESBAR ? <div className=\"mx-none\" data-wert=\"unlesbar\">{tt(\"Deine Dokumente von der Verwaltung konnten gerade nicht gelesen werden — es können also welche da sein.\")}</div> : ", ""]),
  Object.freeze(["{tt(\"Dir ist gerade kein Fahrzeug zugeordnet.\")}", "— kein Fahrzeug —"]),
  Object.freeze(["meldungTag(x.", "dateLabel(x."]),
  Object.freeze(["{tt(\"Zeitraum\")}", "📆"]),
  Object.freeze(["{tt(\"Adresse\")}", "📍"]),
  Object.freeze(["{tt(\"Kontakt\")}", "☎"]),
  Object.freeze(["{tt(\"Baustelle\")}", "🏗"]),
  Object.freeze(["fgMeine.length || nurLesen ? ", ""]),
  Object.freeze([" : \"Mit wem du fährst, wann und wo ihr euch trefft. Du kannst nicht mitfahren? Schreib der Disposition im Team.\"", ""]),
  Object.freeze(["Diese Seite erklären", "Ersteinrichtung ansehen (erste Anmeldung)"]),
]);
// C2-SPERRE lot 1 (65c634ae928, ordre du Chef 23.12 : « sans la Sperre il ne doit y avoir aucun blocage », sans clé) : le Wochenplan dit « Nachweis abgelaufen »
// en ambre, et rouge seulement si une Sperre activée ferme cette fonction. Prouvé par src/__tests__/c2-sperre-1223. Même règle qu'A1_APP.
export const SPERRE_APP = Object.freeze([
  Object.freeze(["nachweisMarke } from \"../modules/verwaltung/sperreFrage1223.js\"; import { p", "p"]),
  Object.freeze(["te(),maFunktionen:vw.maFunktionen}),", "te()}),"]),
  Object.freeze(["vw.maFunktionen,q", "q"]),
  Object.freeze(["gth?tt(\"Nachweis abgelau", "gth?tt(\"Zert. abgelau"]),
  Object.freeze(["(n)&&<span className=\"wchip amber\"", "(n)&&<span className=\"wchip red\""]),
  Object.freeze(["amber\" data-anker=\"plan-nachweis-erinnerung\" title={nachweisMarke(exp,[]).titel}>{tt(\"Nachweis abgelaufen\")}</span>}{/* 23.12 : ce candidat a passé la porte — un rappel, jamais du rouge */", "red\" title={exp.join(\", \")}>{tt(\"⚠ Zert.\")}</span>"]),
  Object.freeze(["(()=>{const nm=nmw?nachweisMarke(exp,tuer(personDerZelle(data.stammdaten,pd).ma,dd,pd.funktion,nmw,clean(pd.zweitfunktion),nachtEnde(bi,d)).gruende):null;return nm?<span className={\"wchip \"+nm.klasse} data-anker={nm.gesperrt?\"plan-nachweis-gesperrt\":\"plan-nachweis-erinnerung\"} title={nm.titel}>{tt(nm.wort)}</span>:null;})()/* 23.12 (ordre du Chef) : rouge seulement si une Sperre activée ferme CETTE fonction ce jour-là */", "exp.length>0&&<span className=\"wchip red\" title={exp.join(\", \")}>⚠ {tt(\"Zert. abgelaufen\")}</span>"]),
]);

/** C2-ROLLEN16 (23.12) : l'alerte « Nachweis » mène à un écran du menu — une ligne d'App.jsx, retirée mot pour mot. */
export const ROLLEN16_APP = Object.freeze([
  // nav:mitte_je_profil_1223 (AUS : la barre et le menu d'hier) : la place du milieu au téléphone
  Object.freeze([" import { mitteFuer, verdraengt } from \"../lib/mobbarMitte1223.js\";", ""]),
  Object.freeze([" const mitte=mitteFuer(drole);   // nav:mitte_je_profil_1223", ""]),
  Object.freeze(["{aktuell:view,mitte,\n", "{aktuell:view,\n"]),
  Object.freeze([",mitte]); const menueVorn=useMemo(()=>{if(!mobbarSchmal||!mitte)return[];const o={aktuell:\"lage\",anzahl:2};return verdraengt(mobbarAnsichten(NAVS,nutzung,o),mobbarAnsichten(NAVS,nutzung,{...o,mitte}));},[NAVS,nutzung,mobbarSchmal,mitte]);   // nav:mitte_je_profil_1223", "]);"]),
  Object.freeze(["{menueVorn.map(([id,lbl,ic])=><button key={\"vorn-\"+id} type=\"button\" className=\"tut-tor no-print\" style={{order:0}} data-anker={\"menue-vorn-\"+id} onClick={()=>{if(go(id))setMenuOpen(false);}}>{ic}<span>{tt(ohneKlammer(lbl).name)}</span></button>)}", ""]),
  Object.freeze(["import{useProjektierungSchalter}from\"../modules/projektierung/schalter.js\";const PlanspielFreigabe=faul(()=>import(\"../modules/planspielFassung/freigabe/PlanspielFreigabe.jsx\"));import FreigabeTuer from \"../modules/planspielFassung/freigabe/FreigabeTuer.jsx\";import{menueMitFreigabe as projektierungMenue,navMitFreigabe as projektierungNav}from\"../modules/planspielFassung/freigabe/schalter.js\";", "import{useProjektierungSchalter,projektierungMenue,projektierungNav}from\"../modules/projektierung/schalter.js\";"]),   // écran /planspiel_freigabe (planspiel:rechte_1223)
  Object.freeze(["{view===\"planspiel_freigabe\"&&<PlanspielFreigabe tt={tt}/>}{view===\"stamm\"&&<FreigabeTuer drole={drole} onZiel={oeffneZiel} tt={tt}/>}", ""]),
  Object.freeze(["qq.ausDokument&&ansichtenVon(drole).includes(\"dokumente\")?\"dokumente\":\"stamm\"", "qq.ausDokument?\"dokumente\":\"stamm\""]),
  Object.freeze(["   /* C2-ROLLEN16 23.12. : wer die Dokumente nicht öffnen darf (Einsatzleitung), kommt zur Person in den Stammdaten */", ""]),
]);

// A1-WOCHENPLAN (23.12, c4/app-a1-wochenplan-1223) : corrections SANS clé du Wochenplan, prouvées par einsatzsteuerung/__tests__/a1-wochenplan-1223.test.jsx.
// À part : un commit d'avant n'en porte qu'une partie. Une paire absente ne retire rien ; trouvée deux fois, elle lève ; un mot hors de la liste reste un écart.
export const A1_APP = Object.freeze([
  // 24.12 : au bureau aussi, une page s'ouvre en haut (lib/reiterOben.js) ; sans clé, un défaut mesuré.
  Object.freeze(["useSeiteOben(view);", ""]),
  Object.freeze(['ersatz={allow.includes("antr")&&allow.includes("plan")?ersatzLage({antraege:(props.antraege||[]).filter(seesAntrag),einsaetze:()=>gemerkt(data,"antraege.ersatz",(d=data)=>allEinsaetze(d)),wochen:data&&data.weeks}):null} ', ""]),
  Object.freeze(["<EinBlock view={view} menue={zaehler(view).zahl}/>", "<EinBlock view={view}/>"]),
  Object.freeze(["import { useSeiteOben } from \"../lib/reiterOben.js\"; ", ""]),
  // 24.12 : une Krankmeldung pour aujourd'hui passe en premier, et la Lage la dit (antraege:krank_zuerst_1224, AUS : l'ordre et la phrase d'hier).
  Object.freeze(['const list=krankZuerst(antraege.filter(a=>a.status===st&&sees(a)),{einsaetze:gemerkt(data,"antraege.ersatz",(d=data)=>allEinsaetze(d)),wochen:data&&data.weeks});', 'const list=antraege.filter(a=>a.status===st&&sees(a));']),
  Object.freeze(['import { krankZuerst, ersatzLage } from "../modules/abwesenheit/ersatzSchichten.js";', '']),
  // 24.12 : les avertissements de la Planungsqualität comptent dans le bloc unique (seite:ein_block_1224)
  Object.freeze([' punkte={zeilen}', ""]),
  // A1 (23.12) : « 435:00 h geplant » et « 397:30 h geplant » pour la même semaine — un seul compte, ce qui tombe à part
  Object.freeze(["🕒 {fmtH(wst.geplant)} {tt(\"h geplant\")}{wst.ausfall>0?<span data-anker=\"wochenplan.stunden-ausfall\" title={tt(\"Abwesend, abgelehnt oder Ausfall. Im geschätzten Lohn sind diese Stunden mitgerechnet.\")}> · {fmtH(wst.ausfall)} {tt(\"h fallen aus\")}</span>:null} {tt(\"· Lohn ≈\")} <b>", "🕒 {fmtH(EV.reduce((s,x)=>s+x.net,0))} {tt(\"h geplant · Lohn ≈\")} <b>"]),
  Object.freeze(["const EV=E.filter(x=>x.wirk.zaehlt||x.unbestaetigt),wst=wochenStunden(week,EV,planAusschluss({statusMap:best.statusMap,antraege,freigaben:vw.urlaubFreigaben,monday:week&&week.monday}));   /* A1 23.12 : « geplant » compte comme la Tagesübersicht et la Wochenbilanz (absents et refus à part) ; le montant ne change pas */", "const EV=E.filter(x=>x.wirk.zaehlt||x.unbestaetigt);"]),
  Object.freeze(["import { schichtZahlen, wochenStunden } from", "import { schichtZahlen } from"]),
  // A1 24.12 (seite:ein_block_1224, AUS : la ligne de Josan d'hier) : tout le bas de page dans un bloc.
  Object.freeze([" import EinBlock from \"../modules/gemeinsam/EinBlock.jsx\";", ""]),
  Object.freeze(["</DispoFalte></div><EinBlock view={view}/>", "</DispoFalte></div>"]),
  Object.freeze(["{konflikteDerWoche(planKonflikte,week.tag).length>0&&<div data-anker=\"plan-konflikte-tuer\"><PlanKonflikte konflikte={konflikteDerWoche(planKonflikte,week.tag)} woche={week}", "{planKonflikte&&planKonflikte.tag===week.tag&&<div data-anker=\"plan-konflikte-tuer\"><PlanKonflikte konflikte={planKonflikte.liste} woche={week}"]),
  Object.freeze(["aufFehler:(e,k,w)=>{console.warn(\"[plan] Woche nicht gespeichert\",e);const zurueck=planAbgelehnt(e)?abgelehntZurueck({tag:k,abgelehnt:w,gespeichert:planBasis(k),datei:saveT.current,setData}):\"\";if(zurueck)setTimeout(()=>toast(zurueck,\"warn\"),0);", "aufFehler:(e,k)=>{console.warn(\"[plan] Woche nicht gespeichert\",e);"]),
  Object.freeze(["setCc([]);erstNachAntwort(lauf,toast,tt(\"Private Nachricht gesendet\"),\"state:dispomsgs\").then(ok=>{if(!ok)setTxt(x=>x||t);});", "setCc([]);toast&&toast(tt(\"Private Nachricht gesendet\"));"]),
  Object.freeze(["    const lauf=setDispoMsgs(q=>[...(q||[]),{id:uid(),from:account.email,fromName:meName,to:tos", "    setDispoMsgs(q=>[...(q||[]),{id:uid(),from:account.email,fromName:meName,to:tos"]),
  Object.freeze(["setTxt(\"\");erstNachAntwort(lauf,toast,tt(\"An das Team gesendet\"),\"state:showroom\").then(ok=>{if(!ok)setTxt(x=>x||t);});setView(\"feed\");return;}", "setTxt(\"\");toast&&toast(tt(\"An das Team gesendet\"));setView(\"feed\");return;}"]),
  Object.freeze(["if(team){const lauf=setShowroom(q=>[", "if(team){setShowroom(q=>["]),
  Object.freeze(["setShowroomS(n);return spiegelSchreiben(\"state:showroom\",n);};", "setShowroomS(n);spiegelSchreiben(\"state:showroom\",n);};"]),
  Object.freeze(["schreibFehlerSatz(e,tt(schreibFehlerText(e)))),\"err\");return false;});};   /* 03.11 Dispo-Team", "schreibFehlerSatz(e,tt(schreibFehlerText(e)))),\"err\");});};   /* 03.11 Dispo-Team"]),
  Object.freeze(["return dispoNachrichtenRepository.uebernehmen(alt,n).then(z=>{if(Array.isArray(z)){if(frisch.current)frisch.current.dispoMsgs=z;setDispoMsgsS(z);}return true;}).catch(e=>{", "dispoNachrichtenRepository.uebernehmen(alt,n).then(z=>{if(Array.isArray(z)){if(frisch.current)frisch.current.dispoMsgs=z;setDispoMsgsS(z);}}).catch(e=>{"]),
  Object.freeze(["am Kasten eingetragen`", "am Kasten gespeichert`"]),
  Object.freeze(["else erstNachAntwort(lauf,toast,ft3()?`${tt(\"Material-Mitteilung gesendet\")}: ${add.length} MA (${tt(DAYS_S[+md])})`:`Material-Mitteilung an ${add.length} MA (${DAYS_S[+md]}) gesendet`).then(ok=>{if(!ok)setTxt(x=>x||t);});};", "else toast(ft3()?`${tt(\"Material-Mitteilung gesendet\")}: ${add.length} MA (${tt(DAYS_S[+md])})`:`Material-Mitteilung an ${add.length} MA (${DAYS_S[+md]}) gesendet`);};"]),
  Object.freeze(["const lauf=ft3()?setMsgs(p=>[...(p||msgs||[]),...add]):setMsgs([...msgs,...add]);setTxt(\"\");", "if(ft3())setMsgs(p=>[...(p||msgs||[]),...add]);else setMsgs([...msgs,...add]);setTxt(\"\");"]),
  Object.freeze(["    const an=lnNotify(r,false,motiv);\n    lnLog(r,\"ln_abgelehnt\",motiv);\n    if(an)erstNachAntwort(an,toast,tt(\"Abgelehnt — Uploader informiert\"));else toast(tt(\"Abgelehnt\"));};", "    lnNotify(r,false,motiv);\n    lnLog(r,\"ln_abgelehnt\",motiv);\n    toast(tt(\"Abgelehnt — Uploader informiert\"));};"]),
  Object.freeze(["lnAblehnungZaehlen(r,motiv);}else if(await setRec(r.bi,r.d,rec3)===false)return;", "lnAblehnungZaehlen(r,motiv);}else setRec(r.bi,r.d,rec3);"]),
  Object.freeze(["return ft3()?setMsgs(p=>[...(p||msgs||[]),n3]):setMsgs([...msgs,n3]);};", "if(ft3())setMsgs(p=>[...(p||msgs||[]),n3]);else setMsgs([...msgs,n3]);};"]),
  Object.freeze(["    lnLog(r,\"ln_akzeptiert\");\n    };", "    lnLog(r,\"ln_akzeptiert\");\n    toast(tt(\"LN geprüft — LN-Haken gesetzt\"));};"]),
  Object.freeze(["\"warn\");if(!await erstNachAntwort(setRec(r.bi,r.d,{...(r.rec||{}),st:\"geprueft\",pruefTs:new Date().toISOString(),pruefer:DROLE_LABEL[drole]||\"LN\"}),toast,tt(\"LN geprüft — LN-Haken gesetzt\"),\"state:ln\"))return;", "\"warn\");setRec(r.bi,r.d,{...(r.rec||{}),st:\"geprueft\",pruefTs:new Date().toISOString(),pruefer:DROLE_LABEL[drole]||\"LN\"});"]),
  Object.freeze(["const pruefen=async(r)=>{if(lnMonatStop(r))return;if(nurLesenStop(r))return;\n", "const pruefen=(r)=>{if(lnMonatStop(r))return;if(nurLesenStop(r))return;\n"]),
  Object.freeze(["    else if(st===\"whatsapp\")lnLog(r,\"ln_erhalten\");\n    };", "    else if(st===\"whatsapp\")lnLog(r,\"ln_erhalten\");\n    toast(tt(\"LN-Status gespeichert\"));};"]),
  Object.freeze(["    if(!await erstNachAntwort(setRec(r.bi,r.d,rec),toast,tt(\"LN-Status gespeichert\"),\"state:ln\"))return;\n    updateWeek(weekTag,w=>{w.blocks[r.bi].days[r.d].ln=(st", "    setRec(r.bi,r.d,rec);\n    updateWeek(weekTag,w=>{w.blocks[r.bi].days[r.d].ln=(st"]),
  Object.freeze(["const setStatus=async(r,st)=>{", "const setStatus=(r,st)=>{"]),
  Object.freeze(["    lnLog(r,\"ln_erhalten\");\n    };", "    lnLog(r,\"ln_erhalten\");\n    toast(tt(\"LN als per WhatsApp erhalten markiert ✓\"));};"]),
  Object.freeze(["const waErhalten=async(r)=>{if(lnMonatStop(r))return;if(nurLesenStop(r))return;\n    if(!await erstNachAntwort(setRec(r.bi,r.d,{st:\"whatsapp\",wer:(r.rec&&r.rec.wer)||\"\",ts:new Date().toISOString()}),toast,tt(\"LN als per WhatsApp erhalten markiert ✓\"),\"state:ln\"))return;", "const waErhalten=(r)=>{if(lnMonatStop(r))return;if(nurLesenStop(r))return;\n    setRec(r.bi,r.d,{st:\"whatsapp\",wer:(r.rec&&r.rec.wer)||\"\",ts:new Date().toISOString()});"]),
  Object.freeze(["[lnKey(week.tag,bi,d)]:rec}));return setLnState({...lnState,", "[lnKey(week.tag,bi,d)]:rec}));setLnState({...lnState,"]),
  Object.freeze(["if(add.length){erstNachAntwort(setMsgs(p=>msgsErinnerungErneuern(p||msgs||[],add)),toast,ft3()?`${tt(\"Nachricht gesendet\")}: ${sakName||add.length+\" \"+tt(\"Teammitglieder\")}`:`Nachricht an ${sakName||add.length+\" Teammitglieder\"} gesendet`);}", "if(add.length){setMsgs(p=>msgsErinnerungErneuern(p||msgs||[],add));toast(ft3()?`${tt(\"Nachricht gesendet\")}: ${sakName||add.length+\" \"+tt(\"Teammitglieder\")}`:`Nachricht an ${sakName||add.length+\" Teammitglieder\"} gesendet`);}"]),
  Object.freeze(["    const lauf=setMsgs(p=>msgsErinnerungErneuern(p||msgs||[],add));if(ft3()&&!add.length)toast(tt(\"Kein Mitarbeiter gefunden\"),\"warn\");else erstNachAntwort(lauf,toast,ft3()?`${add.length} ${tt(\"Erinnerung(en) gesendet\")}`:`${add.length} Erinnerung(en) gesendet`);};", "    setMsgs(p=>msgsErinnerungErneuern(p||msgs||[],add));if(ft3()&&!add.length)toast(tt(\"Kein Mitarbeiter gefunden\"),\"warn\");else toast(ft3()?`${add.length} ${tt(\"Erinnerung(en) gesendet\")}`:`${add.length} Erinnerung(en) gesendet`);};"]),
  Object.freeze([" import { planAbgelehnt } from \"../data/repositories/planung.js\"; import { abgelehntZurueck } from \"../lib/planAbgelehntZurueck.js\"; import { konflikteDerWoche } from \"../lib/planAntwortUebernehmen.js\";", ""]),
  Object.freeze([" import { erstNachAntwort } from \"../modules/ln/erstNachAntwort.js\";", ""]),
  Object.freeze([" import { baustelleKarteAn } from \"../modules/einsatzsteuerung/baustelleSchalter1223.js\";", ""]),
  Object.freeze(["{openBi===bi&&baustelleKarteAn()&&<BaustelleKarte week={week} bi={bi} data={data} drole={drole} statusMap={best.statusMap} statusLaedt={best.laedt} nichtGesendet={mae&&vw.urlaubFreigabenStand!==\"laedt\"?nichtGesendet:null} ausser={planAusser} waState={waState} lnState={lnState} rechnreg={rechnreg} oeffneZiel={oeffneZiel} tagZeigen={()=>setKastenTag(null)} zusatzOeffnen={(d)=>setZDetail({bi,d})} toast={toast}/>}", ""]),
  Object.freeze(["data-tag-i={d} className=\"k2-day\"", "className=\"k2-day\""]),
  Object.freeze(["const BaustelleKarte=faul(()=>import(\"../modules/einsatzsteuerung/components/BaustelleKarte.jsx\"));", ""]),
  Object.freeze(["warnGruende, warnTitel, warnWort, lueckenWort, confTitel } from \"../modules/einsatzsteuerung/karteGruende1223.js\"; import { ", ""]),
  Object.freeze(["import { useVorausNachholen } from \"../modules/zwillingRegler/q2/vorausNachholen1223.js\"; import { prognoseArt } from \"../modules/zwillingRegler/q2/bandPrognose.js\"; ", ""]),
  Object.freeze(["nachGsmrAbgleich, kastenForm as form } from \"../modules/rueckgaengig/gsmrGleich.js\"; import { useBogenEscape } from \"../modules/einsatzsteuerung/bogenEscape1223.js\"; import { ", ""]),
  Object.freeze([",{ErsatzOben} from \"../modules/abwesenheit/components/ErsatzSuchenLinks.jsx\";", " from \"../modules/abwesenheit/components/ErsatzSuchenLinks.jsx\";"]),   // avant la paire suivante, qui contient la même ligne d'import
  Object.freeze(["import { inSichtHalten } from \"../lib/navigation/inSichtHalten.js\";import { leererSatz } from \"../modules/lohn/leererSatz1224.js\";import { zielImFeld } from \"../lib/navigation/zielImFeld1224.js\";import ErsatzSuchenLinks from \"../modules/abwesenheit/components/ErsatzSuchenLinks.jsx\";import { schichtZahlen } from \"../lib/schichtZahlen1223.js\";import { materialDesTages } from \"../lib/planMaterial1223.js\";import { neueLuecken, mieteBekannt, mitLuecken, unvollstaendig, lueckenNamen, lueckeMerken } from \"../modules/einsatzsteuerung/kostenLuecken1223.js\";", ""]),
  Object.freeze([", zwillingBlaseNachruecken } from \"../modules/einsatzsteuerung/zwillingBlase.js\"; import { kastenMerken, zwillingZellen } from \"../modules/einsatzsteuerung/zwillingAbschluss1223", " } from \"../modules/einsatzsteuerung/zwillingBlase"]),
  Object.freeze(["     verankerRef.current=weeks;setWi", "     setWi"]),
  Object.freeze(["    verankerRef.current=weeks;setWi(weeks.findIndex(x=>x.tag===t", "    setWi(weeks.findIndex(x=>x.tag===t"]),
  Object.freeze(["useVorausNachholen({weeks:data&&data.weeks,sd:data&&data.stammdaten,verf:props.verf,antraege:props.antraege,qualis:props.qualis,vw:vwSchale},view!==\"lage\"&&!!prognoseArt(view)&&allow.includes(\"lage\")&&zwillingVorausblickAn());", ""]),
  Object.freeze(["p} antraege={props.antraege}/>", "p}/>"]),
  Object.freeze([" oeffneZiel={allow.includes(\"plan\")?oeffneZiel:null}", ""]),
  Object.freeze(["abwC=useAbwesenheitsPruefer(antraege||[],{monday:week&&week.monday}),bilC=useMemo(()=>wochenBilanz(week,bestC.statusMap,abwC),[week,bestC.statusMap,abwC]),SZ=useMemo(()=>schichtZahlen(week,(e)=>abwC(e)||(bestC.statusMap&&(bestC.statusMap.get(e.id)||{}).st===\"abgelehnt\")),[week,abwC,bestC.statusMap]);   /* A1 23.12 : les mêmes nombres que la Wochenbilanz */", "bilC=useMemo(()=>wochenBilanz(week,bestC.statusMap),[week,bestC.statusMap]);"]),
  Object.freeze(["${tt(\"bestätigt\")} · ${SZ.geplant} ${tt(\"geplant\")}`} v={SZ.bestaetigt", "(${tt(\"zählend\")})`} v={S?S.schichten:0"]),
  Object.freeze(["${tt(\"bestätigt\")} · ${fmtH(SZ.nettoGeplant)} ${tt(\"geplant\")}`} v={fmtH(SZ.nettoBestaetigt)", "(${tt(\"zählend\")})`} v={S?fmtH(S.net):\"0:00\""]),
  Object.freeze(["filter(m=>m&&(+(m.tag??0))===d).map(m=>m.name)].map(x=>clean(x)).join(\" \").toLowerCase();   // A1 23.12 : le matériel du JOUR, comme la carte le montre", "map(m=>m.name)].map(x=>clean(x)).join(\" \").toLowerCase();"]),
  Object.freeze(["warnGruende(team,dd,d,{qualis,arbzg}", "team.some(t=>t.nm&&((qualis?expiredCerts(qualis,t.nm,dd,t.maId).length:0)||arbzgHinweise(arbzg,t.nm,d).length)"]),
  Object.freeze(["lueckenWort(c.luecken,tt).zahl}<small>{lueckenWort(c.luecken,tt).wort", "c.luecken.length}<small>{tt(\"fehlt\")"]),
  Object.freeze([".length>0&&<span className=\"wm-warn\" title={warnTitel(c.warn,tt)}>⚠<small>{\" \"}{tt(warnWort(c.warn))}</small>", "&&<span className=\"wm-warn\" title={tt(\"Hinweis: Zertifikat / Arbeitszeit prüfen\")}>⚠"]),
  Object.freeze(["confTitel(c.team,tt", "tt(\"bestätigt\""]),
  Object.freeze([" role=\"status\">{nurLuecken&&!hasFilter?tt(\"Keine unvollständige Schicht in dieser Woche.\"):tt(\"Keine Schicht dieser Woche passt zu Suche und Filter.\")}", ">—"]),
  Object.freeze(["useBogenEscape([[\"wochenplan.soll-bogen\",sollBogen,setSollBogen],[\"wochenplan.schichten-bogen\",spurBogen,setSpurBogen],[\"kasten.uebertragen-bogen\",uebBogen,setUebBogen],[\"wochenplan.duplizieren-bogen\",dupBogen,setDupBogen]]); ", ""]),
  Object.freeze(["useBogenEscape([[\"kette.fenster\",ersatzKette,setErsatzKette],[\"plan.schicht-detail\",zDetail,setZDetail]]);", ""]),
  Object.freeze(["useEffect(()=>{zwillingBlaseNachruecken(week);},[week]);", ""]),
  Object.freeze([",ohneWeg=[],luecken=neueLuecken();   /* A1 23.12 : ce qui manque, nommé (kostenLuecken1223.js) */", ";"]),
  Object.freeze(["{const wer=clean(pd.abgerechnet)||clean(pd.gemeldet);if(wer)luecken.satz.push(wer);return;}", "return;"]),
  Object.freeze(["else luecken.satz.push(m.name);", ""]),
  Object.freeze([",ukVertraege)||0)/tageImMonat;if(!mieteBekannt(t.unterkunft,ukVertraege,dd))lueckeMerken(luecken,\"miete\",t.unterkunft.name||\"Unterkunft\",ukVertragQ.isSuccess)", ")||0)/tageImMonat"]),
  Object.freeze(["{lueckeMerken(luecken,\"weg\",m.name,distQ.isSuccess);ohneWeg.push({name:m.name,km:null,grund:dist.grund});return;}", "return;"]),
  Object.freeze(["[...wege,...ohneWeg]", "wege"]),
  Object.freeze(["luecken,kosten:mitLueck", "kosten:schichtKost"]),
  Object.freeze(["},luecken)", "})"]),
  Object.freeze(["const gelungen=plan.gelungen(v,plan.schritte.map(x=>setP(bi,x.pi,d,x.feld,x.wert)===true));if(!gelungen)return", "plan.schritte.forEach(x=>{setP(bi,x.pi,d,x.feld,x.wert);})"]),
  Object.freeze(["(gelungen,", "(v,"]),
  Object.freeze(["// `form` : la forme stockée, sans la date du dernier changement (rueckgaengig/gsmrGleich.js, A1 23.12).", "const form=(w,b)=>JSON.stringify(packWeek({tag:w.tag,monday:w.monday,blocks:[b]}).blocks[0]);"]),
  Object.freeze(["![e.nachher,nachGsmrAbgleich(e.vorher,e.nachher,planMat.inventar)].some(x=>form(w,x)===form(w,jetzt)", "form(w,jetzt)!==form(w,e.nachher"]),
  Object.freeze(["if(!soll&&!week.blocks.some((b,i)=>b&&b.soll&&(i===bogen.bi||(zl&&clean(b.zeile)===zl)))){setSollBogen(null);return;}   /* A1 23.12 : rien avant, rien après : ni écriture ni « entfernt » */", ""]),
  Object.freeze(["tp:\"\",ap:\"\",pnr:\"\",shareId:\"\",sap:\"\"});delete z", "tp:\"\",ap:\"\"});delete z"]),
  Object.freeze(["tp:\"\",ap:\"\",pnr:\"\",shareId:\"\",sap:\"\"});delete D", "tp:\"\",ap:\"\"});delete D"]),
  Object.freeze(["String(n.an||\"\").startsWith(\"ma:\")&&", ""]),
  Object.freeze([",ort:clean(b.titles&&b.titles[t2])||clean((b.titles||[]).find(Boolean))||\"\",tp:clean(D.tp)||\"\"", ""]),
  Object.freeze(["const zellen=zwillingZellen(bl.seit,jetzt),post=[];bl.kaesten.forEach(b9=>{for(let t9=0;t9<7;t9++)if(bl.d==null||bl.d===t9)aendNotifiziert.current.delete(`${week.tag}:${b9}:${t9}`);}); /* 23.12 : ce que le Zwilling a retenu ne compte pas comme « déjà dit » */", "betroffen.forEach((ctx,id)=>{notificationsRepository.sende("]),
  Object.freeze(["betroffen.forEach((ctx,id)=>{zellen.filter(z=>z.maId===id).forEach(z=>{const bz=(week.blocks[z.block]||{}).titles||[],ort9=clean(bz[z.tag])||ctx.baustelle,ziel9={wi,weekTag:week.tag,block:z.block,tag:z.tag},dd9=dayDate(week.monday,z.tag);post.push(notificationsRepository.sende(z.nurZeit?uhrzeitAenderungNotif(id,ort9,ziel9,z,{tagText:tt(DAYS[z.tag])+(dd9?\" \"+dateLabel(dd9):\"\")}):", "  schichtAenderungNotif(id,ctx.baustelle,{wi,weekTag:week.tag,block:ctx.block,tag:ctx.tag}))"]),
  Object.freeze(["schichtAenderungNotif(id,ort9,ziel9)).then(()=>null,e=>{console.warn(\"[plan] zwilling fertig\",e);return id;}));}", ".catch(e=>console.warn(\"[plan] zwilling fertig\",e)"]),
  Object.freeze(["Promise.all(post).then(rs=>{const offen=new Set(rs.filter(Boolean)).size;if(offen){toast(tt(\"Zwilling fertig\")+\" — \"+offen+\" \"+tt(\"Person(en) nicht erreicht: bitte selbst Bescheid geben\"),\"err\");return;}", ""]),
  Object.freeze(["\"));});};", "\"));};"]),
  Object.freeze(["const wo9=zwillingBlase&&(data.weeks||[]).find(x=>x&&x.tag===zwillingBlase.tag);if(wo9){toast(tt(\"Ein Zwilling läuft noch in\")+\" \"+weekLabel(wo9)+\" — \"+tt(\"dort zuerst fertig stellen\"),\"warn\");return;}", ""]),
  Object.freeze([",kasten:kastenMerken(week,kaesten)", ""]),
  Object.freeze(["lk.length===1?tt(\"fehlt\"):", ""]),
  Object.freeze(["const uv=unvollstaendig(k,tk.luecken);", ""]),
  Object.freeze(["data-anker=\"kasten.tageskosten\" title={kostenZeilen(k,{tt}).map(z=>`${z.name}: ${z.betrag==null?z.text:euro(z.betrag)}${z.grund?\" — \"+z.grund:\"\"}`).concat(lueckenNamen(tk.luecken)", "title={kostenZeilen(k,{tt}).map(z=>`${z.name}: ${z.text}${z.grund?\" — \"+z.grund:\"\"}`"]),
  Object.freeze([" style={uv?{color:\"var(--st-warn)\"}:undefined}>{uv?tt(uv.kurz", ">{k.betrag==null?tt(\"unbekannt\""]),
  Object.freeze(["uv&&(uv.rest||k.betrag>0)", "k.fehlend.length>0"]),
  Object.freeze(["[uv.rest,k.betrag>0?`${tt(\"bisher bekannt\")} ${euro(k.betrag)}`:\"\"].filter(Boolean).join(\" · \")", "`${tt(\"ohne\")} ${k.fehlend.map(f=>tt(f.name)).join(\", \")}`"]),
  Object.freeze(["{oeffneZiel&&tk.luecken.satz.length>0&&<button type=\"button\" className=\"btn ghost sm\" data-anker=\"kasten.satz-eingeben\" title={tk.luecken.satz.join(\", \")} onClick={()=>oeffneZiel({view:\"loehne\",name:tk.luecken.satz[0]})}>{tt(\"Satz eingeben\")}</button>}", ""]),
  Object.freeze(["wegSumme.fehlend.length?tt(\"mindestens\")+\" \":\"\"}${", ""]),
  Object.freeze(["t,data.weeks)", "t)"]),
  Object.freeze(["const ohneSatz=new Set(EV.filter(x=>x.net>0&&statusWirkung(x.status).lohn&&!(rateFor(data.stammdaten,personDerZelle(data.stammdaten,{gemeldet:x.name,maId:x.maId}).ma?.id,x.funktion,dayDate(week.monday,x.tag))>0)).map(x=>namensSchluessel(x.name))).size;   /* A1 23.12 : une personne sans Stundensatz compte 0 € dans l estimation ; le montant ne change pas, le bandeau le DIT */", ""]),
  Object.freeze(["ohneSatz?<span data-anker=\"wochenplan.lohn-ohne-satz\" style={{color:\"var(--st-warn)\"}}> {tt(\"· nicht vollständig: Stundensatz fehlt bei\")} {ohneSatz} {ohneSatz===1?tt(\"Person\"):tt(\"Personen\")}</span>:null}{", ""]),
  Object.freeze(["ebene+\"|\"+z.code+\"|\"+z.text", "code"]),
  Object.freeze(["(kp.betrag!=null||(tk.strecken||[]).length)", "kp.betrag!=null"]),
  Object.freeze([",fehlt=ges.fehlend.length", ""]),
  Object.freeze(["if(km.betrag==null)return null;", ""]),
  Object.freeze(["?`${km.fehlend.length?tt(\"mindestens\")+\" \":\"\"}${Stri", "?`${Stri"]),
  Object.freeze(["{`${km.fehlend.length?tt(\"mindestens\")+\" \":\"\"}${Stri", "{`${Stri"]),
  Object.freeze(["fehlt?`${tt(\"unvollständig: Kosten fehlen für\")} ${fehlt} ${fehlt===1?tt(\"Schicht\"):tt(\"Schichten\")} · ${tt(\"bisher bekannt\")} ${euro(ges.betrag)}`:", ""]),
  Object.freeze(["ges.betrag==null", "!posten2.length"]),
  Object.freeze(["f>0)", "f)"]),
  Object.freeze([",SZ=useMemo(()=>schichtZahlen(week,abwP),[week,abwP])", ""]),
  Object.freeze(["{`${tt(\"Schichten\")} ${tt(\"geplant\")} · ${SZ.bestaetigt} ${tt(\"bestätigt\")}`}", "\"Schichten\""]),
  Object.freeze(["{`${tt(\"Netto-Stunden\")} ${tt(\"geplant\")} · ${fmtH(SZ.nettoBestaetigt)} ${tt(\"bestätigt\")}`}", "\"Netto-Stunden\""]),
  Object.freeze(["n,oeffneZiel=null}", "n}"]),
  Object.freeze(["filter(v=>!(oeffneZiel&&v.text===\"Ersatz suchen oder Team umstellen\")).", ""]),
  Object.freeze(["{(a.typ===\"urlaub\"||a.typ===\"krank\")&&st!==\"abgelehnt\"&&st!==\"storniert\"&&oeffneZiel&&(a.bis||a.von||\"\")>=ft3Heute(ft3())&&<ErsatzSuchenLinks antrag={a} einsaetze={gemerkt(data,\"antraege.ersatz\",(d=data)=>allEinsaetze(d))} wochen={data&&data.weeks} oeffneZiel={oeffneZiel}/>/* A1 23.12 : la ligne mène à la Schicht, et reste après la confirmation */}", ""]),
  Object.freeze(["useEffect(()=>satzZiel&&satzZiel.name?inSichtHalten(()=>leererSatz(sucheRef.current)):undefined,[satzZiel&&satzZiel.t]);", ""]),
  Object.freeze([",wochen=null", ""]),
  Object.freeze(["const mat=materialDesTages(week,b,d,wochen,tt).map(esc).join(\" · \");", ""]),
  Object.freeze(["(mat?\"<div class=logi style=margin-top:5px>📦 \"+tt(\"Material\")+\": \"+mat+\"</div>\":\"\")+", ""]),
  Object.freeze(["import { inSichtHalten } from \"../lib/navigation/inSichtHalten.js\";import { leererSatz } from \"../modules/lohn/leererSatz1224.js\";import { zielImFeld } from \"../lib/navigation/zielImFeld1224.js\";import { schichtZahlen } from \"../lib/schichtZahlen1223.js\";import { materialDesTages } from \"../lib/planMaterial1223.js\";import { neueLuecken, mieteBekannt, mitLuecken, unvollstaendig, lueckenNamen, lueckeMerken } from \"../modules/einsatzsteuerung/kostenLuecken1223.js\";", ""]),
  Object.freeze(["const abwC=useAbwesenheitsPruefer(antraege||[],{monday:week&&week.monday}),SZ=useMemo(()=>schichtZahlen(week,(e)=>abwC(e)||(bestC.statusMap&&(bestC.statusMap.get(e.id)||{}).st===\"abgelehnt\")),[week,abwC,bestC.statusMap]);   /* A1 23.12 : les mêmes nombres que la Wochenbilanz */", ""]),
  Object.freeze(["import { schichtZahlen } from \"../lib/schichtZahlen1223.js\";import { materialDesTages } from \"../lib/planMaterial1223.js\";import { neueLuecken, mieteBekannt, mitLuecken, unvollstaendig, lueckenNamen, lueckeMerken } from \"../modules/einsatzsteuerung/kostenLuecken1223.js\";", ""]),
  Object.freeze(["VorausNachholen({weeks:data&&data.weeks,sd:data&&data.stammdaten,verf:props.verf,antraege:props.antraege,qualis:props.qualis,vw:vwSchale},view!==\"lage\"&&!!prognoseArt(view)&&allow.includes(\"lage\")&&zwillingVorausblickAn());use", ""]),
  Object.freeze(["const wo9=zwillingBlase&&(data.weeks||[]).find(x=>x&&x.tag===zwillingBlase.tag);if(wo9){toast(tt(\"Ein Zwilling läuft noch in der Woche\")+\" \"+weekLabel(wo9)+\" — \"+tt(\"dort zuerst fertig stellen\"),\"warn\");return;}", ""]),
  Object.freeze(["import { schichtZahlen } from \"../lib/schichtZahlen1223.js\";import { neueLuecken, mieteBekannt, mitLuecken, unvollstaendig, lueckenNamen, lueckeMerken } from \"../modules/einsatzsteuerung/kostenLuecken1223.js\";", ""]),
  Object.freeze(["data-anker=\"kasten.tageskosten\" title={kostenZeilen(k,{tt}).map(z=>`${z.name}: ${z.text}${z.grund?\" — \"+z.grund:\"\"}`).concat(lueckenNamen(tk.luecken)", "title={kostenZeilen(k,{tt}).map(z=>`${z.name}: ${z.text}${z.grund?\" — \"+z.grund:\"\"}`"]),
  Object.freeze(["import { neueLuecken, mieteBekannt, mitLuecken, unvollstaendig, lueckenNamen, lueckeMerken } from \"../modules/einsatzsteuerung/kostenLuecken1223.js\";", ""]),
  Object.freeze(["[uv.rest,k.betrag!=null?`${tt(\"bisher bekannt\")} ${euro(k.betrag)}`:\"\"].filter(Boolean).join(\" · \")", "`${tt(\"ohne\")} ${k.fehlend.map(f=>tt(f.name)).join(\", \")}`"]),
  Object.freeze(["uv&&(uv.rest||k.betrag!=null)", "k.fehlend.length>0"]),
  Object.freeze(["||\"\",status:D.status||\"\"}}", "||\"\"}}"]),   /* A1 24.12 : une Schicht « Storniert » ne se juge plus contre son Sicherungsplan */
]);
// A1 ENDE
// MA-TELEFON (23.12, c4/app-ma-1223) : corrections SANS clé des demandes du Mitarbeiter (« wartet auf Netz », période), prouvées par antraege/__tests__/ma-telefon-status-warten-1223
// et abwesenheit/__tests__/ma-telefon-antraege-1223. Même règle que A1 : absente, rien ; deux fois, elle lève.
export const MA_APP = Object.freeze([
  // 24.12 (c4/ma-lohn-wege-1224) : « Abwesend und trotzdem Stunden » ouvre les Abwesenheiten sur le mois et la personne ; banc lohn/__tests__/ma-lohn-wege-1224
  Object.freeze(["if(z.view===\"abwesenheiten\"){abwesenheitWuenschen(z);if(z.monat)setAbwVolet(\"uebersicht\");}", ""]),
  Object.freeze(["import WartetAufNetz from \"../components/WartetAufNetz.jsx\"; import { zeitraumZusatz } from \"../modules/abwesenheit/zeitraumZusatz.js\"; ", ""]),
  Object.freeze(["{zeitraumZusatz(a)}{a.fileId?(a.typ===\"krank\"?tt(\" · 📎 AU\"):` · 📎 ${tt(\"Dokument\")}`):\"\"}", "{a.von?` · ${berlinDatum(a.von)}→${berlinDatum(a.bis||a.von)}`:\"\"}{a.fileId?tt(\"· 📎 AU\"):\"\"}"]),
  Object.freeze(["<WartetAufNetz schluessel=\"state:antraege\" id={a.id}><span className={\"st-chip \"+a.status} data-anker=\"ma-antrag-status\">{statusWort(a.status)}</span></WartetAufNetz>", "<span className={\"st-chip \"+a.status} data-anker=\"ma-antrag-status\">{statusWort(a.status)}</span>"]),
]);
// S5-LAGE (23.12, c4/ln-offen-beendet-1223) : SANS clé, l'alarme « LN fehlt » ne compte que les Schichten finies ; prouvé par ln/__tests__/coquille-app-lnoffen et ln-schicht-beendet-1223.
export const LN_APP = Object.freeze([
  Object.freeze([" import { lnSchichtBeendet } from \"../modules/ln/logic.js\";", ""]),
  Object.freeze(["if(!lnSchichtBeendet(D,dayDate(week.monday,d)))continue;", ""]),
]);
// Z3 (23.12, c4/h98-nachweis-zeile-1223) : SANS clé, Kraftstoff › Adressen — un plan non lu n'est pas « Noch keine Baustellen » ; banc kraftstoff-plan-1223.
export const Z3_KRAFT_APP = Object.freeze([
  Object.freeze(['tt(planWochenFehlen(data.weeks)?keineWocheText():"Noch keine Baustellen — zuerst einen Einsatzplan importieren.")', 'tt("Noch keine Baustellen — zuerst einen Einsatzplan importieren.")']),
]);
// Z4 (23.12, c4/fix-ma-heute-6h-1223) : SANS clé, la carte « Heute » part d'hier 00:00 (la nuit qui court encore) — une Schicht commencée depuis plus de 6 h reste celle d'aujourd'hui ; banc ma-heute-6h-1223.
export const Z4_HEUTE_APP = Object.freeze([
  Object.freeze(["zeilen:nextShifts(data,name,new Date(new Date().setHours(-18,0,0,0))).slice(0,15).map(e=>({tag:isoDay(e.start),ort:e.baustelle,zeit:e.uhrzeit,von:e.von,bis:e.bis}))", "zeilen:nextShifts(data,name).slice(0,15).map(e=>({tag:isoDay(e.start),ort:e.baustelle,zeit:e.uhrzeit}))"]),
]);
/** Z4 : la première écriture (b414d6a07cd), seulement pour lire chaque commit à part. */
const Z4_HEUTE_ERST = Object.freeze([Object.freeze(["zeilen:nextShifts(data,name,new Date(new Date().setHours(0,0,0,0))).slice(0,15)", "zeilen:nextShifts(data,name).slice(0,15)"])]);
// Z5 : à retirer AVANT A1_APP, dont la paire porte la ligne d'import entière d'ErsatzSuchenLinks.
const ERSATZ_OBEN_ERST = Object.freeze([
  Object.freeze([",{ErsatzOben} from \"../modules/abwesenheit/components/ErsatzSuchenLinks.jsx\";", " from \"../modules/abwesenheit/components/ErsatzSuchenLinks.jsx\";"]),
]);
// Z5 (23.12, c4/ma-geht-1223) : la bande des Schichten d'une personne partie (stammdaten:austritt_schichten_1223, AUS : null) ; bancs austritt-plan-1223.
export const Z5_AUS_APP = Object.freeze([
  Object.freeze(["heuteQuellen={{antraege,data,me,", "heuteQuellen={{data,me,"]),   // Z5 (23.12) : Heute relit une absence confirmée tout de suite
  // Z5 (23.12, antraege:ersatz_oben_1223, AUS : rien) : la bande en haut des Anträge et le but « Ersatzkette »
  Object.freeze(["weekTag:z.weekTag||null,ersatz:z.ersatz||null,t:Date.now()", "weekTag:z.weekTag||null,t:Date.now()"]),
  Object.freeze(["week&&week.blocks[planZiel.bi]){openKasten(planZiel.bi);const ez=planZiel.ersatz;if(ez&&!nurLesen&&week.tag===planZiel.weekTag&&(week.blocks[planZiel.bi].pers||[])[ez.pi])setErsatzKette({bi:planZiel.bi,pi:ez.pi,d:ez.d});}", "week&&week.blocks[planZiel.bi])openKasten(planZiel.bi);"]),
  Object.freeze(["<ErsatzOben antraege={antraege.filter(sees)} einsaetze={gemerkt(data,\"antraege.ersatz\",(d=data)=>allEinsaetze(d))} wochen={data&&data.weeks} oeffneZiel={oeffneZiel}/>", ""]),
  Object.freeze(["conf2=null,zeitbefunde=null,setWi,", "conf2=null,zeitbefunde=null,"]),
  Object.freeze([" import AustrittPlanBand from \"../modules/stammdaten/AustrittPlanBand.jsx\";", ""]),
  Object.freeze(["{!nurLesen&&<AustrittPlanBand sd={data&&data.stammdaten} weeks={data&&data.weeks} updateWeek={updateWeek} toast={toast} onErsatz={(s)=>{const i=data.weeks.findIndex(w=>w&&w.tag===s.weekTag);if(i<0)return;setWi(i);setErsatzKette({bi:s.block,pi:s.pi,d:s.tag});}}/>}", ""]),
]);
/** Z5 : la PREMIÈRE écriture de la bande, complétée au commit suivant (« Ersatz suchen ») ; seulement pour lire chaque commit à part. */
const Z5_AUS_ERST = Object.freeze([
  Object.freeze(["oeffneZiel=null,setWi,", "oeffneZiel=null,"]),
  Object.freeze(["{!nurLesen&&<AustrittPlanBand sd={data&&data.stammdaten} weeks={data&&data.weeks} updateWeek={updateWeek} toast={toast}/>}", ""]),
]);
// A5-MITTEILUNGEN (23.12, c4/app-a5-mitteilungen-1223) : SANS clé, le message privé écrit depuis une Baustelle s'ouvre dans son fil ; prouvé par les bancs a5-mitteilungen.
export const A5_APP = Object.freeze([
  // C4 KLARE SÄTZE (23.12) : le Verlauf écrit la Baustelle d'une ligne de personne supprimée, et la fonction de qui quitte une Schicht
  ["grund:zeileGrund,baustelle:((week.blocks[bi]||{}).titles||[]).find(Boolean)||null}", "grund:zeileGrund}"],
  ["{funktion:(((((b||{}).pers||[])[pi]||{}).perDay||[])[d]||{}).funktion||null,wirkung:", "{wirkung:"],
  Object.freeze(["maTeamStart(z,n)", "maTeamStart(z)"]),
  Object.freeze(["dispo={dispoUnread} nurLesen={nurLesen}/>", "dispo={dispoUnread}/>"]),
  Object.freeze(["onTeamFaden:(z)=>{setTeamZiel(z);setTab(\"chat\");},", ""]),
  // lots 3 et 6 : le clic d'une cloche suit le menu réel et relit le fil qu'il ouvre (bancs a5-ziel-menue-1223, a5-privat-1223)
  Object.freeze(["maTeamStart, glockeNeuLesen }", "maTeamStart }"]),
  Object.freeze(["maAnkerSpringen(maZielAnker(z));glockeNeuLesen(n,{abfragen:queryClient});", "maAnkerSpringen(maZielAnker(z));"]),
  Object.freeze(["onOpen={(n)=>{glockeNeuLesen(n,{abfragen:queryClient});return oeffneZiel(sicheresZiel(n,{art:\"dispo\",drole,menu:allow}));}}", "onOpen={(n)=>oeffneZiel(sicheresZiel(n,{art:\"dispo\",drole}))}"]),
  // A5 lot 11 (23.12, « une semaine de Lohn », affichage seulement) : prouvé par lohn/__tests__/a5-lohn-monat-erklaert-brutto-1223
  // A5 lot 12 (23.12, clé glocke:erledigt_sieben_1223, éteinte) : banc notifications/__tests__/a5-erledigt-sieben-1223
  [" import ErledigtWaechter from \"../modules/notifications/components/ErledigtWaechter.jsx\"; import { glockenErledigt } from \"../modules/notifications/erledigtSieben1223.js\"; import { infoStandardAn } from \"../modules/notifications/infoStandard1223.js\";", ""],
  [" wochen={infoStandardAn()&&data?data.weeks:null}", ""],   // lot 13, clé glocke:info_standard_1223, éteinte
  ["<ErledigtWaechter weeks={data.weeks} msgs={msgs} antraege={props.antraege}/>", ""],
  ["glockenErledigt([\"au-eingegangen:\"+a.id]);", ""],
  ["\"; import { grundlageTeile, grundlageTeileSumme, grundlageCsvSpalten, grundlageTage } from \"../modules/lohn/grundlageTeile.js\"; import { lohnKarteFic", "\"; import { lohnKarteFic"],
  ["      sub=\"Geringfügig ", "      sub=\"Bloc 12: Geringfügig "],
  ["onto)\" sub=\"Das Stundenko", "onto)\" sub=\"Inhaber 27.10.2026: das Stundenko"],
  ["htraege>0); const teile=grundlageCsvSpalten(rows); let out=\"Mitarbeiter;Steuerklasse;Einsaetze;NettoStunden;Grundlohn;Zuschlaege;AbwesenheitBezahlt;\"+teile.kopf+\"Brutto;Abger", "htraege>0); let out=\"Mitarbeiter;Steuerklasse;Einsaetze;NettoStunden;Grundlohn;Zuschlaege;AbwesenheitBezahlt;Brutto;Abger"],
  [".toFixed(2),...teile.werte(v),v.brutto.toF", ".toFixed(2),v.brutto.toF"],
  ["g)}</span>}{grundlageTeile(v).map(t=><span key={t.feld} className=\"wchip\" data-testid={`lohn-teil-${t.feld}`} style={{marginLeft:6}}>{tt(t.text)} {euro(t.betrag)}</span>)}{grundlageTage(v).map(t=><span key={t.art} className={`wchip ${t.ton}`} style={{marginLeft:6,...(t.ton===\"amber\"?{color:AMBER_LESBAR}:{})}}>{t.bild} {t.n} {tt(t.art)}</span>)}{(v.katTage||", "g)}</span>}{(v.katTage||"],
  ["tt(\"Summe\")}{grundlageTeile(grundlageTeileSumme(rows)).map(t=><span key={t.feld} className=\"wchip\" data-testid={`lohn-teil-summe-${t.feld}`} style={{marginLeft:6}}>{tt(t.text)} {euro(t.betrag)}</span>)}{tot.katBetrag>0&&<span className=\"wchip\" style={{marginLeft:6}}>{tt(\"Abw. bez.\")} {euro(tot.katBetrag)}</span>}</td><td cla", "tt(\"Summe\")}</td><td cla"],
  ["    <Sec rf=\"no-print\" n=\"LO\" t={`L", "    <Sec n=\"LO\" t={`L"],
]);
// A4 (24.12, c4/h98-buero-gelesen-1224) : SANS clé, le personnel non lu ne fait plus dire « Lohn ≈ 0,00 € », « Stundensatz fehlt », « Adresse prüfen » ; banc a4-personal-ungelesen-1224.
export const A4_UNGELESEN_APP = Object.freeze([
  Object.freeze([" zahl={zahlOderStrich(euro(lohnS),\"app:stammdaten\")}><div className=\"geld-banner", " zahl={euro(lohnS)}><div className=\"geld-banner"]),
  Object.freeze(["<b>{zahlOderStrich(euro(lohnS),\"app:stammdaten\")}</b>{ohneSatz&&!namenUngelesen()?<span", "<b>{euro(lohnS)}</b>{ohneSatz?<span"]),   // sans la phrase devant : la tête B dit aussi les Ausfälle sur cette ligne
  // S5 (24.12) : au bureau, l'écran de démarrage reste jusqu'au premier dessin (plus de second écran d'attente), avec les premières choses de « Bei dir »
  Object.freeze(["  const bootBild=()=><div className=\"boot\"><AppStil css={css}/>", "  if(!loaded)return<div className=\"boot\"><AppStil css={css}/>"]),
  Object.freeze(["\n    </div></div>;if(!loaded)return bootBild();", "\n    </div></div>;"]),
  Object.freeze(["if(account.role===\"disposition\"&&!demoGlobal&&lageNeuAn())return bootBild();else/* S5 24.12 : im Büro bleibt das Startbild stehen, bis die App gezeichnet ist */\n", "\n"]),
  Object.freeze(["import ZentraleBand from \"../modules/gemeinsam/zentraleBandTor.jsx\";", "const ZentraleBand=faul(()=>import(\"../modules/gemeinsam/ZentraleBand.jsx\"));"]),
  // S5 (24.12) : les heures de la ligne du mois, pour Koordination et gfcockpit
  Object.freeze([" lohnStunden={props.lohnIstAbweichung} goto={go}/>}", " goto={go}/>}"]),
  Object.freeze(["={props.lohnAbrechnungUngesehen} lohnStunden={props.lohnIstAbweichung}", "={props.lohnAbrechnungUngesehen}"]),
  // Z4 (24.12) : « Einzelne in der Zeiterfassung entscheiden » ouvre le Lohn-Monat sur ce volet (lohnZeitWunsch ; personne ne l'a posé : « alle », comme hier) ; avant la paire de S5, qui lit le même import
  Object.freeze(["lohnZeitWunsch, abwesenheitWuenschen } from \"../modules/lohn/monatWunsch1223.js\";", "lohnZeitWunsch } from \"../modules/lohn/monatWunsch1223.js\";"]),
  Object.freeze(["import { lohnMonatWunsch, lohnZeitWunsch } from", "import { lohnMonatWunsch } from"]),
  Object.freeze(["const[seg,setSeg]=useState(()=>lohnZeitWunsch()?\"zeit\":\"alle\");", "const[seg,setSeg]=useState(\"alle\");"]),
  // S5 (24.12) : l'écran Lohn-Monat s'ouvre sur le mois de la ligne (lohnMonatWunsch ; personne ne l'a posé : comme hier)
  Object.freeze([" import { lohnMonatWunsch } from \"../modules/lohn/monatWunsch1223.js\"; function ft3()", " function ft3()"]),
  Object.freeze(["const c=lohnMonatWunsch()||ft3Monat(ft3())", "const c=ft3Monat(ft3())"]),
  Object.freeze(["{fail>0&&!run&&!namenUngelesen()&&<div", "{fail>0&&!run&&<div"]),
  Object.freeze(["import { namenUngelesen } from \"../modules/verwaltung/nameUngelesen1223.js\"; import { offeneWocheMelden } from \"../lib/offeneWoche1224.js\"; import { fehlerzustandAn } from", "import { fehlerzustandAn } from"]),
  // une lecture tombée : pas de photo de la semaine non plus (elle ne se refait jamais) ; banc a4-oeffnen-schreibt-1224
  Object.freeze(["const ruhe=setTimeout(()=>{if(nichtAllesGeladen())return;bilanzGefragt.current=schluessel;   // A4 24.12 : la file grandit encore à l'ouverture (30, 48 puis 59 sujets) ; la photo attend 10 s sans changement", "bilanzGefragt.current=schluessel;"]),
  Object.freeze(["},10000);return()=>clearTimeout(ruhe);", ""]),
  // cac90e83c63 (24.12) : la Projektierung attend que l'écriture de la semaine soit passée
  Object.freeze([" updateWeek={props.updateWeek} wocheFertig={props.wocheFertig} qualis={props.qualis} verf={props.verf}", " updateWeek={props.updateWeek} qualis={props.qualis} verf={props.verf}"]),
  Object.freeze(["offeneWocheMelden(week,data&&data.weeks,weekIndexForDate(data,today0()));", ""]),   // feuilleter le plan ne ferme plus de faits au serveur
]);
/** La ligne des Kosten porte A1 (stunden-ausfall) puis A4 : la paire d'A1 qui rend « h geplant · Lohn ≈ » se retire d'abord, sinon celle d'A4 ne se trouve pas (réunion f133cf8e3bd). */
const A1_VOR_UNGELESEN = A1_APP.filter(([neu]) => neu.includes("wochenplan.stunden-ausfall"));
// A2-TERRAIN (23.12, c4/app-a2-terrain-1223, demande de COORD4) : SANS clé, un onglet du LN-Management visé sans Leistungsnachweis précis
//  (« Leistungsnachweise öffnen » du Zwilling) ; prouvé par src/__tests__/a2-terrain-1223-ln-reiter-ohne-ln.test.js.
export const A2_APP = Object.freeze([
  // lot 13 : la Lage ne compte plus « bestätigt » une personne absente (banc a2-tag-1223/lage-heute-abwesend)
  Object.freeze(["onGehZu={(z)=>z.bi!=null?oeffneZiel(z):go(z.view,", "onGehZu={(z)=>go(z.view,"]),   // clé lage:baustelle_oeffnet_karte_1223, AUS : jamais de `bi`
  Object.freeze(["jetzt:new Date(),antraege:props.antraege}):null} erledigen", "jetzt:new Date()}):null} erledigen"]),
  // lot 20 : une Baustelle nommée (adresse `/ln/kw51-2026/kasten-3`, cloche) mène à SA carte (banc a2-terrain-1223-ln-ziel)
  Object.freeze(["else if(z.view===\"ln\"&&(z.unteransicht||z.bi!=null))setLnZiel({key:\"\",weekTag:z.weekTag||null,unteransicht:z.unteransicht||null,...(z.bi!=null?{bi:z.bi}:{}),t:Date.now()});", ""]),
  Object.freeze(["else if(a.view===\"ln\"&&w&&w.blocks&&w.blocks[o.bi])setLnZiel({key:\"\",weekTag:w.tag,bi:o.bi,unteransicht:null,t:Date.now()});else nichtMehr();", "else nichtMehr();"]),
]);
// A3-PERSONAL (23.12, c4/app-a3-personal-1223) : corrections SANS clé des comptes d'accès (état non lu, délai dépassé), d'une saisie refusée et du motif dans la
// cloche d'une demande ; prouvées par a3-konten-1223, a3-abwesenheit-1223 et motiv-nur-berechtigt-1223. Même règle que A1 : absente, rien ; deux fois, elle lève.
export const RESTES_APP = Object.freeze([
  // lu le 24.12 (MA-3), train 37 : une cible exacte passe par la porte qui sait la poser (FONCTIONS-1) ; deux ancres du Kraftstoff
  Object.freeze(["if(ziel&&ziel.genau&&rechtNochDa()&&allow.includes(v)){oeffneZiel({...ziel,genau:false,view:v});return true;}/* FONCTIONS-1 24.12 : une cible exacte (la personne, la Schicht) passe par la porte qui sait la poser */", ""]),
  Object.freeze([" data-anker=\"kraftstoff.auswertung\"", ""]),
  Object.freeze([" data-anker=\"kraftstoff.verlauf\"", ""]),
  // « Welche Kosten fehlen? » (8f798c3edf1, 24.12.2026) : le clic ouvre l'article sur son prix (material/artikelZiel1224.js)
  Object.freeze([" import { artikelZielOffen, artikelZielNehmen, artikelPreisZeigen } from \"../modules/material/artikelZiel1224.js\";", ""]),
  Object.freeze(["  useEffect(()=>{if(artikelZielOffen())setSeg(\"bestand\");const a=kannMaterial&&artikelZielOffen()&&(mat.inventar||[]).find(x=>x&&x.id===artikelZielOffen());if(a){artikelZielNehmen();setInvForm({...a,mindest:a.mindest??\"\",preis:a.preis||\"\",_basis:a});artikelPreisZeigen();}},[mat.inventar,kannMaterial]); const[invLager", "  const[invLager"]),
  Object.freeze(["<label className=\"lbl\" data-artikel-preis=\"\">{tt(\"Wert € / Einheit\")}", "<label className=\"lbl\">{tt(\"Wert € / Einheit\")}"]),
  // JOSAN HANDELN 12 (24.12, ordre du Chef) : Josan dans l'app du Mitarbeiter reçoit ses données et ses portes
  Object.freeze([",ma:{weeks:data.weeks,stamm:(data.stammdaten&&data.stammdaten.mitarbeiter)||null,name,maId:(me&&me.id)||null,nurLesen,antraege,ist,material:maMaterialJeKasten,frei:(w)=>schichtFreigegeben({tag:w.tag,monday:w.monday,name,waState}),fehlt:(d)=>!!(abs&&isAbsent(abs,name,d))}", ""]),
  Object.freeze(["/* JOSAN HANDELN 12 : ses ordres (assistent/voll1224/ma.js) */", ""]),
  Object.freeze([",maKern:{name,me,nurLesen,data,submit,setIst,setConf,setMsgs:setMsgsSicht,material:maMat}", ""]),
  // MA-3, 24.12 : ce que Josan a compris va dans le formulaire (assistent/antragVorgabe.js), et le Tankbeleg ouvre l'onglet Tank
  Object.freeze([" import { vorgabeFuer } from \"../modules/assistent/antragVorgabe.js\";", ""]),
  Object.freeze(["const[von,setVon]=useState(()=>vorgabeFuer(typ).von);const[bis,setBis]=useState(()=>vorgabeFuer(typ).bis);", "const[von,setVon]=useState(\"\");const[bis,setBis]=useState(\"\");"]),
  Object.freeze(["if(z.bereich===\"kraftstoff\"){setTab(\"tank\");return;}", ""]),
  // LOTS-RESTES (23.12) : une source pas lue dit « – » ou « nicht gelesen », jamais 0 (A3, 5fc134cab03 ; sans clé)
  Object.freeze(["\"; import { antwortenUngelesen } from \"../lib/antwortenUngelesen.js\"; import { fehlerKlartext } from \"../lib/fehlerKlartext.js\"; import { LeerOderFehler, LeseFehlerHinweis } from \"../components/LeseFehler.jsx\"; import { leseFehlerRelesenSetzen } from \"../lib/leseFehler.js\"; import PlanUngelesenBand from \"../components/PlanUngelesenBand.jsx\"; import { heuteZeigenSetzen, keineWocheText, planWochenFehlen, wocheNichtGelesen, WOCHE_NICHT_GELADEN_TEXT, leerSatz, zahlOderStrich, titelOhneNull, oderLuecke", "\"; import { fehlerKlartext } from \"../lib/fehlerKlartext.js\"; import { LeerOderFehler, LeseFehlerHinweis } from \"../components/LeseFehler.jsx\"; import { leseFehlerRelesenSetzen } from \"../lib/leseFehler.js\"; import PlanUngelesenBand from \"../components/PlanUngelesenBand.jsx\"; import { heuteZeigenSetzen, keineWocheText, planWochenFehlen, wocheNichtGelesen, WOCHE_NICHT_GELADEN_TEXT, leerSatz, zahlOderStrich, oderLuecke"]),
  // 24.12 (ordre du Chef, LN préparés des projets) : « → Wochenplan » ouvre la semaine du LN ; « Kundenstammdaten öffnen » de la même carte marche aussi
  Object.freeze([" goto={(v,z)=>{if(typeof z===\"number\"){setWi(z);return go(v);}return go(v,z);}} week={week}", " week={week}"]),
  Object.freeze(["t\">{ttSatz(titelOhneNull(t))}</span>", "t\">{ttSatz(t)}</span>"]),
  Object.freeze(["me=\"kl\">{tt(titelOhneNull(l,q))}", "me=\"kl\">{tt(l)}"]),
  Object.freeze(["     {week&&!antwortenUngelesen()&&<Ring pct={c", "     {week&&<Ring pct={c"]),
  // en deux morceaux, sans les chiffres : Z5 (planung:absage_im_plan_1223) change best.bilanz en bilanzP sur la même ligne, l'ordre des listes ne compte plus
  Object.freeze(["unden\")}>✓ {antwortenUngelesen()?tt(\"Antworten nicht gelesen\"):<>{", "unden\")}>✓ {"]),
  Object.freeze([".minuten)} h</>}</div>", ".minuten)} h</div>"]),
  Object.freeze(["`} zahl={`${zahlOderStrich(gemessen)} / ${zeilen", "`} zahl={`${gemessen} / ${zeilen"]),
  Object.freeze(["        {`${zahlOderStrich(gemessen)} / ${zeilen", "        {`${gemessen} / ${zeilen"]),
  Object.freeze(["        {tt(leerSatz(\"keine Ist-Zeiten erfasst\"))}</span>}", "        {tt(\"keine Ist-Zeiten erfasst\")}</span>}"]),
  Object.freeze(["        {`${zahlOderStrich(bil.vergleichbareAchsen)} / ${ACHSEN", "        {`${bil.vergleichbareAchsen} / ${ACHSEN"]),
  Object.freeze([" sent\"/><b>{zahlOderStrich(nSent)}</b>/{names", " sent\"/><b>{nSent}</b>/{names"]),
  Object.freeze(["pd ok\"/><b>{antwortenUngelesen()?\"–\":nOk}</b>/{na", "pd ok\"/><b>{nOk}</b>/{na"]),
]);
export const A3_APP = Object.freeze([
  Object.freeze(["import { adminMitFrist, passwortUnsicher, kontoFristText, kontenMitStand } from \"../modules/verwaltung/einladung.js\";", "import { adminMitFrist } from \"../modules/verwaltung/einladung.js\";"]),
  Object.freeze(["adminMitFrist(supabase.functions.invoke(\"admin-accounts\",{body}),undefined,kontoFristText(body.action));", "adminMitFrist(supabase.functions.invoke(\"admin-accounts\",{body}));"]),
  Object.freeze(["kontenMerken(kontenSchl,kontenMitStand(d))", "kontenMerken(kontenSchl,d.profiles||[])"]),
  Object.freeze(["            <td>{p.aktiv===false?tt(\"⛔ Deaktiviert\"):p.statusUnbekannt?tt(\"Stand nicht gelesen\"):p.confirmed?", "            <td>{p.aktiv===false?tt(\"⛔ Deaktiviert\"):p.confirmed?"]),
  Object.freeze(["</div></td><td>{p.aktiv===false?tt(\"⛔ Deaktiviert\"):p.statusUnbekannt?tt(\"Stand nicht gelesen\"):p.confirmed?", "</div></td><td>{p.aktiv===false?tt(\"⛔ Deaktiviert\"):p.confirmed?"]),
  Object.freeze(["catch(e){if(e&&e.frist)await passwortUnsicher({frage,tt,email:acc.email,temp});else toast&&toast(e.message,\"warn\");}", "catch(e){toast&&toast(e.message,\"warn\");}"]),
  Object.freeze(["    if(neu!==normalisieren(wert)&&onSpeichern)Promise.resolve(onSpeichern(neu)).then(ok=>{if(ok===false)setText(extern);},()=>{});};", "    if(neu!==normalisieren(wert))onSpeichern&&onSpeichern(neu);};"]),
  Object.freeze(["import { antragGlockenMotiv, antragGlockenEmpfaenger, antragGlockeAuch,", "import { antragGlockenEmpfaenger, antragGlockeAuch,"]),
  Object.freeze(["+antragGlockenMotiv(an,typ,payload.grund)+glockeNz,", "+(payload.grund?` — ${payload.grund}`:\"\")+glockeNz,"]),
  Object.freeze([":\"\"}${grund?` — ${ttFor(L,\"Grund steht im Antrag\")}`:\"\"}`,", ":\"\"}${grund?`: ${grund}`:\"\"}`,"]),
  Object.freeze(["text:grund?msgA.text.replace(/ — [^—]*$/,()=>`: ${grund}`):msgA.text,ziel:{tab:\"antr\"}", "text:msgA.text,ziel:{tab:\"antr\"}"]),
]);
// A4-RESSOURCEN (23.12, clé ressourcen:platz_1223, AUS) : Material, les Baustellen de la semaine en lignes au téléphone, permis par COORD4 ; prouvé par
// material/__tests__/a4-woche-zeile-1223. Même règle que A1.
export const A4_APP = Object.freeze([
  Object.freeze(["<FuhrparkBereich week={week} wochenWahl={week&&<WeekPicker data={data} wi={wi} setWi={setWi}/>} view={view}", "<FuhrparkBereich view={view}"]),   // 25.12 (Ordre du Chef) : die Wochenwahl über den Reitern mit Datum
  Object.freeze(["<UnterkunftBereich week={week} wochenWahl={week&&<WeekPicker data={data} wi={wi} setWi={setWi}/>} mitarbeiter", "<UnterkunftBereich mitarbeiter"]),   // 25.12 (Ordre du Chef) : die Wochenwahl über den Reitern mit Datum
  Object.freeze(["<FahrgemeinschaftBereich week={week} wochenWahl={(i,tun)=><WeekPicker data={data} wi={i} setWi={x=>{setWi(x);tun(x);}}/>} mitarbeiter", "<FahrgemeinschaftBereich mitarbeiter"]),   // 25.12 (Ordre du Chef) : die Wochenwahl über den Reitern mit Datum
  Object.freeze(["import KopfWocheZeile from \"../modules/kraftstoff/components/KopfWocheZeile.jsx\"; import { kopfWocheVon, useWechsel } from \"../modules/kraftstoff/kopfWoche1225.js\"; ", ""]),   // 25.12 (Ordre du Chef) : die Woche oben gilt in jedem Reiter von Material
  Object.freeze(["const kopfW=kopfWocheVon(week),kopfWM=kopfW&&kopfW.andere?kopfW.montag:\"\";const[vPer,setVPer]=useState(kopfWM?\"woche\":\"alle\");   /* 25.12 (Chef) : die Woche oben gilt auch im Verlauf */", "const[vPer,setVPer]=useState(\"alle\");"]),   // 25.12 (Ordre du Chef) : die Woche oben gilt in jedem Reiter von Material
  Object.freeze(["useState(kopfWM||ft3Heute(ft3()));useWechsel(kopfW?kopfW.key:\"\",()=>{setVPer(kopfWM?\"woche\":\"alle\");setVAnker(kopfWM||ft3Heute(ft3()));});", "useState(ft3Heute(ft3()));"]),   // 25.12 (Ordre du Chef) : die Woche oben gilt in jedem Reiter von Material
  Object.freeze(["{kopfWM&&<KopfWocheZeile filter={{kopf:kopfW,an:vPer===\"woche\"&&vAnker===kopfWM,alle:vPer===\"alle\",setAlle:(x)=>{setVPer(x?\"alle\":\"woche\");setVAnker(kopfWM);}}} n={gefiltert.length} von={verlauf.length}/>}", ""]),   // 25.12 (Ordre du Chef) : die Woche oben gilt in jedem Reiter von Material
  Object.freeze(["<MaterialMiete mat={mat} week={week}", "<MaterialMiete mat={mat}"]),   // 25.12 (Ordre du Chef) : die Woche oben gilt in jedem Reiter von Material
  Object.freeze(["toast={toast} eingebettet week={week}", "toast={toast} eingebettet"]),   // 25.12 (Ordre du Chef) : die Woche oben gilt in jedem Reiter von Material
  Object.freeze(["{tt(\"Schicht wählen\")}{week?` · ${weekLabel(week)} (${schichten.length})`:\"\"}</label>", "{tt(\"Schicht wählen\")}</label>"]),   // 25.12 (Ordre du Chef) : die Woche oben gilt in jedem Reiter von Material
  Object.freeze(["<button type=\"button\" className={seg===\"ar\"?\"on\":\"\"} data-gruppe=\"planung\" data-anker=\"mat-volet-ausgabe-rueckgabe\" title={tt(\"Rückgaben zu prüfen\")} onClick={()=>setSeg(\"ar\")}>{tt(\"Ausgabe · Rückgabe\")}{(n=>n?` (${n})`:\"\")((mat.rueckgaben||[]).filter(r=>r&&r.status===\"pruefung\").length)}</button>", ""]),   // 25.12 (Ordre du Chef) : « Ausgabe · Rückgabe » ist wieder ein Reiter, mit Zahl
  Object.freeze(["{weekLabel(week)}</div>}{/* K1-AUSGABE-RUECKGABE", "{weekLabel(week)}</div>}<button type=\"button\" className={\"chip-pick\"+(seg===\"ar\"?\" on\":\"\")} data-gruppe=\"planung\" aria-pressed={seg===\"ar\"} data-anker=\"mat-volet-ausgabe-rueckgabe\" onClick={()=>setSeg(seg===\"ar\"?\"woche\":\"ar\")}>⇄ {tt(\"Ausgabe · Rückgabe\")}</button>{/* K1-AUSGABE-RUECKGABE"]),   // 25.12 (Ordre du Chef) : « Ausgabe · Rückgabe » ist wieder ein Reiter, mit Zahl
  Object.freeze(["{invNach.length?` (${invNach.length})`:\"\"}</button>", "</button>"]),   // 25.12 (Ordre du Chef) : « Ausgabe · Rückgabe » ist wieder ein Reiter, mit Zahl
  Object.freeze(["{b.mat.length>0?<Spalten><div className=\"table-scroll", "{b.mat.length>0?<div className=\"table-scroll"]),   // lot 15 : la table en fiches
  Object.freeze(["</datalist></div></Spalten>:<Empty>{tt(\"Kein Material erfasst.\")}</Empty>}", "</datalist></div>:<Empty>{tt(\"Kein Material erfasst.\")}</Empty>}"]),   // lot 15 : la table en fiches
  Object.freeze([" import { Kurz, Spalten } from \"../modules/gemeinsam/Platz1223.jsx\"; import { blockZeile, wochenTitel } from \"../modules/material/wocheZeile1223.js\";   /* ressourcen:platz_1223 */", ""]),
  Object.freeze(["<Kurz {...wochenTitel(planBloecke,engpass,{week,tt})}>{planBloecke.map(", "{planBloecke.map("]),
  Object.freeze(["return(<Kurz key={bi} {...blockZeile(b,title,engpass,{week,tt})}><Sec anker=\"mat.baustelle\"", "return(<Sec key={bi} anker=\"mat.baustelle\""]),
  Object.freeze(["le droit Material) */}\n      </Sec></Kurz>);})}</Kurz>", "le droit Material) */}\n      </Sec>);})}"]),
]);
// A6-LEITUNG (23.12, c4/app-a6-leitung-1223) : corrections SANS clé de Trend, Monat & Statistik, Kosten & Erlöse et Wochenbilanz, prouvées par a6-leitung-1223/.
// Même règle que A1 : absente, rien ; deux fois, elle lève.
// RECHTE-1223 (23.12, clé planspiel:rechte_1223, AUS : les mêmes menus) : la vue « Wer darf was? », sa porte sous « Stammdaten », le menu qui la porte.
export const RECHTE_APP = Object.freeze([
  Object.freeze(["import{useProjektierungSchalter}from\"../modules/projektierung/schalter.js\";const PlanspielFreigabe=faul(()=>import(\"../modules/planspielFassung/freigabe/PlanspielFreigabe.jsx\"));import FreigabeTuer from \"../modules/planspielFassung/freigabe/FreigabeTuer.jsx\";import{menueMitFreigabe as projektierungMenue,navMitFreigabe as projektierungNav}from\"../modules/planspielFassung/freigabe/schalter.js\";", "import{useProjektierungSchalter,projektierungMenue,projektierungNav}from\"../modules/projektierung/schalter.js\";"]),
  Object.freeze(["{view===\"planspiel_freigabe\"&&<PlanspielFreigabe tt={tt}/>}{view===\"stamm\"&&<FreigabeTuer drole={drole} onZiel={oeffneZiel} tt={tt}/>}", ""]),
]);
export const A6_APP = Object.freeze([
  // 24.12 URLAUB : les jours rendus se comptent dans l'unité du compte (clé urlaub:rueckgabe_einheit_1224, AUS : rien ne change)
  Object.freeze(["belegteTageAusFakten({ma,konto:kontoRoh,antraege:antraegeU", "belegteTageAusFakten({ma,antraege:antraegeU"]),
  // 24.12 URLAUB : deux homonymes ne se bloquent plus — la garde des jours déjà posés compare le maId quand les deux côtés l'ont
  Object.freeze(["{typ:teTyp,name:teN3,maId:(ft3()&&(maVonId(data&&data.stammdaten,teName)||{}).id)||(maByName(data&&data.stammdaten,teN3)||{}).id||null,von:teVon,bis:teBis||teVon});", "{typ:teTyp,name:teN3,von:teVon,bis:teBis||teVon});"]),
  Object.freeze(["{typ:a.typ,name:a.name,maId:a.maId,von:a.von,bis:a.bis||a.von},{ignoriereId:a.id});", "{typ:a.typ,name:a.name,von:a.von,bis:a.bis||a.von},{ignoriereId:a.id});"]),
  Object.freeze(["{typ,name,maId:me&&me.id,von:payload.von,bis:payload.bis||payload.von});", "{typ,name,von:payload.von,bis:payload.bis||payload.von});"]),
  // 24.12 URLAUB : en janvier, le téléphone lit le droit de l'année montrée, comme la Verwaltung (affichage)
  Object.freeze(["const stdKonto=urlaubSaisieFestAn()?urlaubAnspruchStandardFest(ma||{},kontoRoh.jahr)", "const std=urlaubSaisieFestAn()?urlaubAnspruchStandardFest(ma||{},kontoRoh.jahr)"]),
  Object.freeze(["const {konto,yr,std}=urlaubMaKonto(kontoRoh,now,{standard:stdKonto,belegt:belegtU,ma});", "const {konto,yr}=urlaubMaKonto(kontoRoh,now,{standard:std,belegt:belegtU});"]),
  // paie-textes (24.12) : le dépôt d'une Abrechnung propose le mois passé tant qu'il en manque (modules/lohn/abrechnungMonat.js)
  Object.freeze([" import { abrechnungMonat } from \"../modules/lohn/abrechnungMonat.js\";", ""]),
  Object.freeze(["useState(()=>abrechnungMonat(ft3Monat(ft3()),lohn,mas));", "useState(ft3Monat(ft3()));"]),
  // paie-textes (24.12) : une règle de Zuschlag ne change pas un mois clos (modules/lohn/zuschlagMonatSchutz.js)
  Object.freeze([" import { useZuschlagMonatSchutz, regelSpurWartet } from \"../modules/lohn/zuschlagMonatSchutz.js\";", ""]),
  Object.freeze(["const regelSchutz=useZuschlagMonatSchutz({sd,setStammdaten,toast});", ""]),
  Object.freeze(["if(regelSpurWartet(aktion,()=>journal(aktion,ref,vorher,nachher)))return;", ""]),
  Object.freeze(["    regelSchutz.schreiben({...sd,zuschlaege:{...Z,regeln}});};", "    setStammdaten({...sd,zuschlaege:{...Z,regeln}});};"]),
  Object.freeze(["    regelSchutz.schreiben(mitLnMarkeNachLoeschen({", "    setStammdaten(mitLnMarkeNachLoeschen({"]),
  Object.freeze(["<tbody key={regelSchutz.runde}>", "<tbody>"]),
  // paie-ecrans (24.12) : le bandeau des montants sait quel écran il précède (modules/lohn/components/LohnBetragHinweis.jsx)
  Object.freeze(["<LohnBetragHinweis drole={drole} schirm=\"lohnauto\"/>", "<LohnBetragHinweis drole={drole}/>"]),
  Object.freeze(["<LohnBetragHinweis drole={drole} schirm=\"abrechnungen\"/>", "<LohnBetragHinweis drole={drole}/>"]),
  // abwesenheit:nach_maid_1224 (24.12, AUS) : l'absence se lit au numéro de la personne
  Object.freeze([" import { absenzenFuer, maIdAusName } from \"../modules/bestaetigung/abwesendNachMaId1224.js\";", ""]),
  Object.freeze(["const maId=(name)=>maIdAusName(data.stammdaten,name),alleAbs=abs;\n    const istAbwesend=", "const maId=(name)=>maByName(data.stammdaten,name)?.id;\n    const istAbwesend="]),
  Object.freeze(["if(!isoTag)return null;const abs=absenzenFuer({antraege,abs:alleAbs,sd:data.stammdaten,name,id,iso:isoTag});\n", "if(!isoTag)return null;\n"]),
  // 24.12 URLAUB : les jours rendus se comptent dans l'unité du compte (clé urlaub:rueckgabe_einheit_1224, AUS : rien ne change)
  Object.freeze(["belegteTageAusFakten({ma,konto:kontoRoh,antraege:antraegeU", "belegteTageAusFakten({ma,antraege:antraegeU"]),
  // 24.12 URLAUB : deux homonymes ne se bloquent plus — la garde des jours déjà posés compare le maId quand les deux côtés l'ont
  Object.freeze(["{typ:teTyp,name:teN3,maId:(ft3()&&(maVonId(data&&data.stammdaten,teName)||{}).id)||(maByName(data&&data.stammdaten,teN3)||{}).id||null,von:teVon,bis:teBis||teVon});", "{typ:teTyp,name:teN3,von:teVon,bis:teBis||teVon});"]),
  Object.freeze(["{typ:a.typ,name:a.name,maId:a.maId,von:a.von,bis:a.bis||a.von},{ignoriereId:a.id});", "{typ:a.typ,name:a.name,von:a.von,bis:a.bis||a.von},{ignoriereId:a.id});"]),
  Object.freeze(["{typ,name,maId:me&&me.id,von:payload.von,bis:payload.bis||payload.von});", "{typ,name,von:payload.von,bis:payload.bis||payload.von});"]),
  // 24.12 URLAUB : en janvier, le téléphone lit le droit de l'année montrée, comme la Verwaltung (affichage)
  Object.freeze(["const stdKonto=urlaubSaisieFestAn()?urlaubAnspruchStandardFest(ma||{},kontoRoh.jahr)", "const std=urlaubSaisieFestAn()?urlaubAnspruchStandardFest(ma||{},kontoRoh.jahr)"]),
  Object.freeze(["const {konto,yr,std}=urlaubMaKonto(kontoRoh,now,{standard:stdKonto,belegt:belegtU,ma});", "const {konto,yr}=urlaubMaKonto(kontoRoh,now,{standard:std,belegt:belegtU});"]),
  Object.freeze(["  const send=async()=>{const t=clean(txt);if(!t)return toast(tt(\"Bitte zuerst die Nachricht", "  const send=()=>{const t=clean(txt);if(!t)return toast(tt(\"Bitte zuerst die Nachricht"]),
  Object.freeze(["if((await Promise.resolve(lauf).catch(()=>true))===false){setTxt(x=>x||t);return;}   // A6 23.12 : abgelehnt → der Text kommt zurück, keine Glocke, kein « gesendet »", ""]),
  Object.freeze(["if(!t)return toast(tt(\"Bitte zuerst die Nachricht schreiben.\"),\"warn\");", "if(!t)return;"]),
  // 24.12 : Stundenlöhne au téléphone, chaque champ porte son nom (étiquettes et une classe, aucun chiffre).
  Object.freeze(["<td key={f} className=\"r\" data-lbl={f}><TarifFeld className=\"inp cell lohn\"", "<td key={f} className=\"r\"><TarifFeld className=\"inp cell lohn\""]),
  Object.freeze(["<td key={f} className={\"r fns\"+(n?\"\":\" tm-leer\")} data-lbl={f}>{n?`${n}× eigen`", "<td key={f} className=\"r fns\">{n?`${n}× eigen`"]),
  Object.freeze(["<td key={v.id} className=\"r\" data-lbl={v.label}><TarifFeld", "<td key={v.id} className=\"r\"><TarifFeld"]),
  Object.freeze(["<td data-lbl={tt(\"Vertrag\")}><JosanWahl className=\"inp cell w-vertrag\"", "<td><JosanWahl className=\"inp cell w-vertrag\""]),
  Object.freeze(["<td className=\"r\" data-lbl={tt(\"StKl.\")}><JosanWahl className=\"inp cell stkl\"", "<td className=\"r\"><JosanWahl className=\"inp cell stkl\""]),
  Object.freeze(["<td className=\"r\" data-lbl={tt(\"DATEV-PNr.\")}><DatevPnrFeld className=\"inp cell stkl\"", "<td className=\"r\"><DatevPnrFeld className=\"inp cell stkl\""]),
  Object.freeze(["<td className=\"r\" data-lbl={tt(\"Std.\")}><StundenlohnFeld maId={m.id} feld=\"std\"", "<td className=\"r\"><StundenlohnFeld maId={m.id} feld=\"std\""]),
  Object.freeze(["<td key={f} className=\"r\" data-lbl={f}><StundenlohnFeld maId={m.id} feld={f}", "<td key={f} className=\"r\"><StundenlohnFeld maId={m.id} feld={f}"]),
  Object.freeze(["<td key={f} className=\"r\" data-lbl={\"± \"+f}><StundenlohnFeld maId={m.id} feld={\"zusatz:\"+code}", "<td key={f} className=\"r\"><StundenlohnFeld maId={m.id} feld={\"zusatz:\"+code}"]),
  Object.freeze(["<td className=\"r fns\" data-lbl={tt(\"Std.\")}>{satz}</td>", "<td className=\"r fns\">{satz}</td>"]),
  Object.freeze(["<td className=\"r fns\" data-lbl={tt(\"Funktionen\")}>{feste?", "<td className=\"r fns\">{feste?"]),
  Object.freeze(["<td className=\"r fns\" data-lbl={tt(\"Zusätze\")}>{zus?", "<td className=\"r fns\">{zus?"]),
  // 24.12 : Lohn-Monat, chaque cellule porte le nom de sa colonne ; la table reste une table au téléphone, comme le 22.12. (S5).
  Object.freeze(["<td className=\"r\" data-lbl={tt(\"Einsätze\")}>{v.count}</td><td className=\"r pet\" data-lbl={tt(\"Netto h\")}>{fmtH(v.net)}</td>\n            <td className=\"r\" data-lbl={tt(\"Grundlohn\")}>{euro(v.grund)}</td><td className=\"r\" data-lbl={tt(\"Zuschläge\")}>{v.zu?euro(v.zu):\"–\"}</td>\n            <td className=\"r b\" data-lbl={tt(\"Brutto €\")}>{euro(v.brutto)}</td>\n            <td data-lbl={tt(\"abgerechnet\")} onClick={e=>e.stopPropagation()}><label className=\"chk\"><input type=\"checkbox\" checked={!!abM[id]}", "<td className=\"r\">{v.count}</td><td className=\"r pet\">{fmtH(v.net)}</td>\n            <td className=\"r\">{euro(v.grund)}</td><td className=\"r\">{v.zu?euro(v.zu):\"–\"}</td>\n            <td className=\"r b\">{euro(v.brutto)}</td>\n            <td onClick={e=>e.stopPropagation()}><label className=\"chk\"><input type=\"checkbox\" checked={!!abM[id]}"]),
  Object.freeze(["<td className=\"r fns\" data-lbl={tt(\"Funktion\")}>{funktionAnzeige(r.funktion,r.zweitfunktion)||\"—\"}</td>\n            {/* n°195 : la ligne de detail", "<td className=\"r fns\">{funktionAnzeige(r.funktion,r.zweitfunktion)||\"—\"}</td>\n            {/* n°195 : la ligne de detail"]),
  Object.freeze(["<td className=\"r fns\" data-lbl={tt(\"Netto h\")}>{(r.L.ist&&r.L.von&&r.L.bis)?`${r.L.von}-${r.L.bis}`:(r.uhrzeit||\"—\")} · {fmtH(r.L.net)}</td>", "<td className=\"r fns\">{(r.L.ist&&r.L.von&&r.L.bis)?`${r.L.von}-${r.L.bis}`:(r.uhrzeit||\"—\")} · {fmtH(r.L.net)}</td>"]),
  Object.freeze(["<td className=\"r fns\" data-lbl={tt(\"Grundlohn\")}>{r.L.rate?euro(r.L.grund):tt(\"kein Satz\")}\n              {(()=>{const h=satzHerkunft(sd,id,r.funktion,r.date);", "<td className=\"r fns\">{r.L.rate?euro(r.L.grund):tt(\"kein Satz\")}\n              {(()=>{const h=satzHerkunft(sd,id,r.funktion,r.date);"]),
  Object.freeze(["<td className=\"r fns\" data-lbl={tt(\"Zuschläge\")}>{r.L.zu.list.map(z=>`${z.name.split(\" \")[0]} ${euro(z.eur)}`).join(\" · \")||\"–\"}</td>\n            {/* n°230", "<td className=\"r fns\">{r.L.zu.list.map(z=>`${z.name.split(\" \")[0]} ${euro(z.eur)}`).join(\" · \")||\"–\"}</td>\n            {/* n°230"]),
  Object.freeze(["<td className=\"r fns\" data-lbl={tt(\"Brutto €\")}>{euro(einsatzAnzeigeTotal(r.L))}</td><td/><td/></tr>))}\n          {/* n282", "<td className=\"r fns\">{euro(einsatzAnzeigeTotal(r.L))}</td><td/><td/></tr>))}\n          {/* n282"]),
  Object.freeze(["<tr className=\"totrow2 st-sum\"><td className=\"b\">{tt(\"Summe\")}{grundlageTeile(", "<tr className=\"totrow2\"><td className=\"b\">{tt(\"Summe\")}{grundlageTeile("]),
  Object.freeze(["<td className=\"r b\" data-lbl={tt(\"Einsätze\")}>{tot.count}</td>\n          <td className=\"r b\" data-lbl={tt(\"Netto h\")}>{fmtH(tot.net)}</td><td className=\"r b\" data-lbl={tt(\"Grundlohn\")}>{euro(tot.grund)}</td>\n          <td className=\"r b\" data-lbl={tt(\"Zuschläge\")}>{tot.zu?euro(tot.zu):\"–\"}</td><td className=\"r pet\" data-lbl={tt(\"Brutto €\")}>{euro(tot.brutto)}</td><td/><td/></tr>", "<td className=\"r b\">{tot.count}</td>\n          <td className=\"r b\">{fmtH(tot.net)}</td><td className=\"r b\">{euro(tot.grund)}</td>\n          <td className=\"r b\">{tot.zu?euro(tot.zu):\"–\"}</td><td className=\"r pet\">{euro(tot.brutto)}</td><td/><td/></tr>"]),
  Object.freeze(["<td className=\"r\" data-lbl={tt(\"Einsätze\")}>{s.anzahl}</td><td className=\"r pet\" data-lbl={tt(\"Netto h\")}>{fmtH(s.net)}</td>\n              <td className=\"r\" data-lbl={tt(\"Grundlohn\")}>–</td><td className=\"r\" data-lbl={tt(\"Zuschläge\")}>–</td><td className=\"r\" data-lbl={tt(\"Brutto €\")}>–</td><td/><td/></tr>);})}", "<td className=\"r\">{s.anzahl}</td><td className=\"r pet\">{fmtH(s.net)}</td>\n              <td className=\"r\">–</td><td className=\"r\">–</td><td className=\"r\">–</td><td/><td/></tr>);})}"]),
  Object.freeze(["uroTausend, prozent, fmtH, stunde", "uroTausend, fmtH, stunde"]),
  Object.freeze(["natIst.js\"; import { letzteBegonneneWochen } from \"../modules/statistik/trendWochen.js\";   /* R17 : l", "natIst.js\";   /* R17 : l"]),
  Object.freeze([" const trendWochen=useMemo(()=>letzteBegonneneWochen(data.weeks,{montagVon:w=>revDate(w.monday)}),[data.weeks]);const trendPerioden=useMemo(()=>trendWochen.map(w=>({periode:\"woche\",anker:isoDay(revDate(w.monday)||new Date())})),[trendWochen]);", " const trendPerioden=useMemo(()=>data.weeks.slice(-12).map(w=>({periode:\"woche\",anker:isoDay(revDate(w.monday)||new Date())})),[data.weeks]);"]),
  Object.freeze([">{const wks=trendWochen;", ">{const wks=data.weeks.slice(-12);"]),
  Object.freeze([".length};},[trendWochen,trendErg]);", ".length};},[data,trendErg]);"]),
  Object.freeze(["bwP0,abgB]);const abwesendN=useMemo(()=>weekEinsaetze(week).filter(e=>geplanteSchicht(e)&&abwP0(e)).length,[week,abwP0]);/* AUD-D04-G", "bwP0,abgB]);/* AUD-D04-G"]),
  Object.freeze(["c={C.red}/>}{abwesendN>0&&<Kpi l=\"Abwesend (nicht gezählt)\" v={abwesendN} c={C.amber}/>}</div></Sec>", "c={C.red}/>}</div></Sec>"]),
  Object.freeze(["n].ist):\"—\"}{istH.perMA[n]&&istH.perMA[n].ohneIst>0&&<small className=\"muted\" style={{display:\"block\"}}>{istH.perMA[n].mitIst} {tt(\"von\")} {v.count} {tt(\"erfasst\")}</small>}</td>}</tr>)", "n].ist):\"—\"}</td>}</tr>)"]),
  Object.freeze(["matisch).\")}{istH&&istH.ohneIst>0&&<> <b>{tt(\"Ist h\")}</b>: {istH.ohneIst} {tt(\"von\")} {agg.count} {tt(\"Einsätzen haben noch keine bestätigte Ist-Zeit; sie zählen bis dahin mit dem Plan.\")}</>}</div>", "matisch).\")}</div>"]),
  Object.freeze([":0,aus:0,n:0,ohne:0};if(!(G.lohnBy[e.id]>0)&&statusWirkung(e.status).lohn)o.ohne+=(G.netBy[e.id]||e.net)/60;", ":0,aus:0,n:0};"]),
  Object.freeze([";Stunden;Eingegangen;Lohn;Kraf", ";Stunden;Einnahmen;Lohn;Kraf"]),
  Object.freeze(["marge!=null?prozent(SE.marge):n", "marge!=null?Math.round(SE.marge):n"]),
  Object.freeze(["best=topB[0]&&+topB[0].gewinn>0?topB[0]:null;const minusN=topB.filter(b=>+b.gewinn<0).length;const nochOffen=pe.some(e=>e.date>today0());", "best=topB[0];"]),
  Object.freeze(["rge ${marge})`:\"\"}${SE.z", "rge ${marge} %)`:\"\"}${SE.z"]),
  Object.freeze([".ein;t+=`Eingegangen ${d>=0?\"+", ".ein;t+=`Einnahmen ${d>=0?\"+"]),
  Object.freeze(["    t+=`Netto-Stunden laut Plan: ${stunden(sum.h).replace(/ h$/,\"\")}${SE?` · Lohn ${euro(SE.lohn)} · Kraftstoff ${euro(SE.kraftstoff)} · übrige Kosten ${euro(Math.round((SE.kosten-SE.lohn-SE.kraftstoff)*100)/100)}`:\"\"}.\\n${nochOffen?\"Der Zeitraum läuft noch: Stunden und Lohn enthalten auch geplante Schichten, die noch kommen.\\n\":\"\"}\\n`;", "    t+=`Geleistet: ${stunden(sum.h).replace(/ h$/,\"\")} Netto-Stunden${SE?` · Lohn ${euro(SE.lohn)} · Kraftstoff ${euro(SE.kraftstoff)} · übrige Kosten ${euro(Math.round((SE.kosten-SE.lohn-SE.kraftstoff)*100)/100)}`:\"\"}.\\n\\n`;"]),
  Object.freeze(["gewinn<0)t+=minusN>1?`VERLUSTBAUSTELLEN: ${minusN}, am stärksten ${flopB.baustelle} (${euro(flopB.gewinn)}) — prüfen.\\n`:`VERLUSTBAUS", "gewinn<0)t+=`VERLUSTBAUS"]),
  Object.freeze([",vorjahr,erg,pe]);", ",vorjahr,erg]);"]),
  Object.freeze(["      const moB=(r)=>+(revDate((data.weeks[r.wi]||{}).monday)||0);const rowsB=Object.values(kmap).sort((a,b)=>moB(a)-moB(b)||a.title.l", "      const rowsB=Object.values(kmap).sort((a,b)=>a.wtag.localeCompare(b.wtag)||a.title.l"]),
  Object.freeze([" n=\"🏗\" t={`EINGEGANGEN JE BAUSTELL", " n=\"🏗\" t={`ERLÖS JE BAUSTELL"]),
  Object.freeze(["je Baustelle, was eingegangen ist (netto), Tag für Ta", "je Baustelle der ⬇ Erlös, Tag für Ta"]),
  Object.freeze(["Periode\" v={new Set(rowsB.map(r=>clean(r.title).toLowerCase())).size} c={C.prim}", "Periode\" v={rowsB.length} c={C.prim}"]),
  Object.freeze(["    <Kpi l=\"Wocheneinsätze mit Zahlungseingang\" v={rowsB.l", "    <Kpi l=\"mit Erlös\" v={rowsB.l"]),
  Object.freeze(["    <Kpi l=\"Wocheneinsätze ohne Zahlungseingang\" v={offenB.", "    <Kpi l=\"noch ohne Erlös\" v={offenB."]),
  Object.freeze(["   <Kpi l=\"Eingegangen (netto)\" v={euro(su", "   <Kpi l=\"Erlös der Periode\" v={euro(su"]),
  Object.freeze(["}`:tt(\"noch nichts eingegangen\")}</span>", "}`:tt(\"noch ohne Erlös\")}</span>"]),
  Object.freeze(["\">⬇ {tt(\"Eingegangen\")}</th></", "\">⬇ {tt(\"Einnahmen\")}</th></"]),
  Object.freeze(["marge!=null?prozent(SE.marge):\"–\"} c={SE&", "marge!=null?Math.round(SE.marge)+\" %\":\"–\"} c={SE&"]),
  Object.freeze(["n=\"↗\" t=\"Eingegangen je Woche\" sub=\"Jede Markierung = eine geladene Woche, eingegangene Beträge (netto). Der Gewin", "n=\"↗\" t=\"Einnahmen je Woche\" sub=\"Jede Markierung = eine geladene Woche, eingegangene Einnahmen (bezahlt). Der Gewin"]),
  Object.freeze(["  {name:\"Eingegangen\",color:C.", "  {name:\"Einnahmen\",color:C."]),
  Object.freeze(["\"r\">h</th><th className=\"r\">{tt(\"Eingegangen\")}</th><th className=\"r\">{tt(\"Loh", "\"r\">h</th><th className=\"r\">{tt(\"Einnahmen\")}</th><th className=\"r\">{tt(\"Loh"]),
  Object.freeze(["      {SE&&SE.lohn-sum.lohn>0.005&&<div className=\"hint\" data-anker=\"finanzen.lohn-ohne-einsatz\">{tt(\"Die Tabelle zeigt den Lohn je Einsatz. Oben kommt dazu, was zu keinem Einsatz gehört (z. B. Mindestlohn-Aufstockung):\")} {euro(SE.lohn-sum.lohn)}</div>}{!pe.length&&", "      {!pe.length&&"]),
  Object.freeze(["WOCHE\" sub=\"Netto-Stunden laut Plan (ohne Pausen) je geladener Woche, kommende Wochen eingeschlossen — erkennbar", "WOCHE\" sub=\"Geleistete Netto-Stunden (ohne Pausen) je geladener Woche — erkennbar"]),
  Object.freeze(["ssName=\"r\">{o.ohne>0&&!(o.lohn>0)?tt(\"nicht berechenbar — Lohn fehlt\"):<>{euro(s)} → {euro(s*(1+(+F.margeZiel||0)/100))}{o.ohne>0&&<small className=\"muted\" style={{display:\"block\"}}>{tt(\"Lohn fehlt für\")} {stunden(o.ohne)}</small>}</>}</td></tr>)", "ssName=\"r\">{euro(s)} → {euro(s*(1+(+F.margeZiel||0)/100))}</td></tr>)"]),
  Object.freeze(["de\")}</th><th className=\"r\">{tt(\"Eingegangen\")}</th><th className=\"r\">{tt(\"Ant", "de\")}</th><th className=\"r\">{tt(\"Einnahmen\")}</th><th className=\"r\">{tt(\"Ant"]),
  Object.freeze(["onatlich\"):anzeigeTag(a.datum)}</span>", "onatlich\"):a.datum}</span>"]),
  Object.freeze(["selM:selW}.csv`,\"\\uFEFF\"+csvDeutsch(out),\"text/csv\")", "selM:selW}.csv`,\"\\uFEFF\"+out,\"text/csv\")"]),
  Object.freeze(["const csv=()=>{const esc=(x)=>'\"'+String(x??\"\").replace(/^(?=[=+@])/,\"'\").replace(", "const csv=()=>{const esc=(x)=>'\"'+String(x??\"\").replace("]),
  Object.freeze(["import { lohnKarteFiche, lohnKarteZeile, lohnKartePrueflinge } from \"../modules/lohn/lohnGruppeMaId.js\"; import { grundlageFragen, FREIGEGEBEN_SPALTE } from \"../modules/lohn/grundlageFreigabe.js\";", "import { lohnKarteFiche, lohnKarteZeile, lohnKartePrueflinge } from \"../modules/lohn/lohnGruppeMaId.js\";"]),
  Object.freeze(["const fg=await grundlageFragen(rows,mk,sd,tt(\"CSV exportieren\"),frage);if(!fg)return;const ntAn=", "const ntAn="]),
  Object.freeze(["+VERMERK_SPALTEN+\";\"+FREIGEGEBEN_SPALTE+\"\\n\";", "+VERMERK_SPALTEN+\"\\n\";"]),
  Object.freeze(["[String(+v.nachtraege||0)]:[]),vm,fg.wort(v)].join(\";\")+\"\\n\";});", "[String(+v.nachtraege||0)]:[]),vm].join(\";\")+\"\\n\";});"]),
  Object.freeze(["{frage,toast})))return;if(!(await grundlageFragen(rows,mk,sd,tt(\"DATEV-Export\"),frage)))return;const vm=await vermerkFuerExport();   /* F2", "{frage,toast})))return;const vm=await vermerkFuerExport();   /* F2"]),
  Object.freeze([" import { MonatInfo, EingangInfo } from \"../modules/statistik/components/ZahlenInfo.jsx\";", ""]),
  Object.freeze(["    <MonatInfo zeitraum={mode===\"quartal\"?tt(\"Alle geladenen Wochen\"):monthLabel(mk)} liste={list} plan={mode===\"quartal\"?monatsQuelle:monatsQuelle.filter(e=>monthKey(e.date)===mk)} agg={agg} istVon={monatIstAn()?istVonQuelle(befund,ist):null} drole={drole} goto={goto} lohn={kannLohn?()=>goto(\"lohnauto\",{tab:\"monat\",monat:mk}):null}><div className=\"kpis big\">", "    <div className=\"kpis big\">"]),
  Object.freeze(["    </div></MonatInfo>", "    </div>"]),
  Object.freeze(["        <EingangInfo zeitraum={label} zeilen={()=>rowsB.map(r=>({...r,rechnr:clean((((data.weeks[r.wi]||{}).blocks||[])[r.bi]||{}).rechnr||\"\")}))} eingegangen={sum.ein} registerDa={!!(rechnreg&&rechnreg.stand)} drole={drole} goto={goto}><div className=\"kpis\">", "        <div className=\"kpis\">"]),
  Object.freeze(["        </div></EingangInfo>", "        </div>"]),
]);
// C2-JAHRESWECHSEL (23.12, c2/jahreswechsel-1223) : corrections SANS clé des dates et des semaines autour du 31.12., prouvées par jahreswechsel-1223/.
// Même règle que A1 : absente, rien ; deux fois, elle lève.
export const C2_JAHRESWECHSEL_APP = Object.freeze([
  Object.freeze(["eekTag, nachWoche, jahrOhneAngabe, week", "eekTag, week"]),
  Object.freeze(["nd,today0());verankerRef.current=nd.weeks;setWi(", "nd,today0());setWi("]),
  Object.freeze(["la plus proche", "celle du lundi"]),
  Object.freeze(["jahrOhneAngabe(Number(m[1]),Number(m[2]),week&&week.monday);   // C2 23.12 : « 02.01. » in der KW 53 ist 2027, nicht der (geschlossene) Januar 2026", "(()=>{const mo=week&&week.monday?revDate(week.monday):null;return mo?mo.getFullYear():null;})();"]),
  Object.freeze(["nachWoche(b.tag,a.tag", "String(montagVonWeekTag(b.tag)||b.tag).localeCompare(String(montagVonWeekTag(a.tag)||a.tag)"]),
  Object.freeze(["berlinDatum(mon)+\" – \"+berlinDatum(new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()+6,12", "mon.toLocaleDateString(activeLocale())+\" – \"+new Date(mon.getTime()+6*86400000).toLocaleDateString(activeLocale("]),
  Object.freeze(["    +\"<div class=foot>Erstellt am \"+berlinDatum(now)+\" · Josan-Bahnbetrieb · D", "    +\"<div class=foot>Erstellt am \"+now+\" · Josan-Bahnbetrieb · D"]),
]);
/** La PREMIÈRE écriture de deux mots (lot 1), réécrite au lot 3 : seulement dans les commits d'avant. */
const A6_ERST = Object.freeze([
  Object.freeze(["l=\"Wocheneinsätze mit Erlös\"", "l=\"mit Erlös\""]),
  Object.freeze(["l=\"Wocheneinsätze noch ohne Erlös\"", "l=\"noch ohne Erlös\""]),
]);
/** 23.12.2026 (C2-BAUSTELLE-GANZ) : A-Nr. / Projekt-Nr. füllt leere Felder, Marken « Übertragen » vidées, Abwesenheiten für « Dein Stand » — nos fragments exacts d'App.jsx, retirés avant de comparer à la base. */
export const BAUSTELLE_GANZ_APP = Object.freeze([
  ["erledigteMarken, ", ""],
  ["{ planAusProjekt } from \"../modules/projekte/planFelder1223.js\"; import ", ""],
  ["/* 23.12.2026 : alle anderen geplanten Tage haben es, die Marke « geändert » ist erledigt */ const uebMk=`${week.tag}|${bi}|${von}`,uebAlt=uebGeaendert.current.get(uebMk);const uebWeg=uebAlt&&uebZielTage(week.blocks[bi],von,\"alle\").every(d=>ziele.includes(d))?erledigteMarken(uebAlt,posten,vorher||week.blocks[bi]):[];uebWeg.forEach(x=>uebAlt.delete(x)); ", ""],
  [",marken:uebWeg.length?[uebMk,uebWeg]:null", ""],
  ["marken){const m=uebGeaendert.current.get(u.marken[0])||new Set();u.marken[1].forEach(x=>m.add(x));uebGeaendert.current.set(u.marken[0],m);} if(u.", ""],
  ["/* 23.12.2026 : A-Nr. / Projekt-Nr. saisie, les champs vides viennent du projet (planFelder1223.js) */ const setNummer=async(bi,d,f,v)=>{await setDay(bi,d,f,v);if(nurLesen||!clean(v))return;const tg=week.blocks[bi]&&week.blocks[bi].days[d];await planAusProjekt({tag:tg,feld:f,wert:v,tt,melden:(t)=>toast(t),schreiben:(neu)=>{mut(w=>{const D=w.blocks[bi]&&w.blocks[bi].days[d];if(!D||clean(D[f])!==clean(v))return;for(const k of Object.keys(neu))if(!clean(D[k]))D[k]=neu[k];});Object.keys(neu).forEach(k=>uebMerken(bi,d,\"info:\"+k));}});}; ", ""],
  ["(v)=>setNummer(bi,d,\"a", "(v)=>setDay(bi,d,\"a"],
  ["(v)=>setNummer(bi,d,\"p", "(v)=>setDay(bi,d,\"p"],
  ["olve(setNummer(zDetail", "olve(setDay(zDetail"],
  ["oUnread,abs,istSakra", "oUnread,istSakra"],
  [" import { useRechnregEineQuelle } from \"../modules/ln/useRechnregEineQuelle1213.js\";", ""],
  ["const regZ=useRechnregEineQuelle(rechnreg);/* 23.12.2026 : Zahlungseingang aus dem LN-Management zählt auch hier */", ""],
  ["fuelwk,rechnreg:regZ,ist", "fuelwk,rechnreg,ist"],
  ["fuelwk,regZ,ist", "fuelwk,rechnreg,ist"],
  ["nr?(((regZ&&regZ.rows)", "nr?(((rechnreg&&rechnreg.rows)"],
  ["const rows=((regZ&&regZ.rows)", "const rows=((rechnreg&&rechnreg.rows)"],
  ["},[regZ,selM]", "},[rechnreg,selM]"],
  ["regRows=((regZ&&regZ.rows)", "regRows=((rechnreg&&rechnreg.rows)"],
  ["regAll={};((regZ&&regZ.rows)", "regAll={};((rechnreg&&rechnreg.rows)"],
  ["const regBez=useRechnregEineQuelle(rechnreg);", ""],
  ["rechnreg:regBez,anrs", "rechnreg,anrs"],
  [".filter(x=>!istGutschrift(x)).filter(x=>(x.anr", ".filter(x=>(x.anr"],
  ["{+v0.eingNetto>0?euro(v0.eingNetto):`${euro(v0.netto)} ${tt(\"netto, offen\")}`}", "{euro(v0.eingNetto)}"],
  ["if(z.view===\"projekte\"&&z.projektId)import(\"../modules/projekte/projektZiel1223.js\").then((m)=>m.projektZielMerken(z.projektId),()=>{});", ""],
]);

/** A5 : la PREMIÈRE écriture du lot 3, complétée au lot 6 (glockeNeuLesen) — pour lire chaque commit à part. */
const A5_ERST = Object.freeze([
  Object.freeze(['onOpen={(n)=>oeffneZiel(sicheresZiel(n,{art:"dispo",drole,menu:allow}))}', 'onOpen={(n)=>oeffneZiel(sicheresZiel(n,{art:"dispo",drole}))}']),
]);
/** MA-3, réunion du 23.12 : lignes changées sur la tête « app entière » (lib/planUngelesen.js, infoSatz.js), mot pour mot ; retirées AVANT toutes les autres. */
/** A6 (26.12.2026) : la nouvelle Lage reçoit `lage`, pour montrer tout ce que « Die sieben Dimensionen » montrait ; se retire avant la ligne entière de la Lage. */
const A6_LAGE_ALT = [["<LageNeu liste={lageL} lage={lageDaten()} jetzt=", "<LageNeu liste={lageL} jetzt="],
  // … und liest ab dem 25. den Monat selbst (lohn/monatVorschau1226.js)
  ['import { useMonatVorschau } from "../modules/lohn/monatVorschau1226.js"; ', ""], ['useMonatVorschau({an:lageNeu&&aufLage&&drole==="lohn",profil:drole,setzen:setLohnVorschau});', ""]];
const MA3_SUITE = Object.freeze({
  "src/legacy/App.jsx": Object.freeze([
    Object.freeze([", leerSatz, zahlOderStrich, oderLuecke", ""]),
    Object.freeze(["zahlOderStrich(v)", "v"]),
    Object.freeze(["leerSatz(inhalt)", "inhalt"]),
    Object.freeze(["leerSatz(\"Keine Woche für heute angelegt\")", "\"Keine Woche für heute angelegt\""]),
    Object.freeze(["tt(leerSatz(week?\"Heute keine Einsätze.\":\"Für heute ist keine Woche angelegt.\")", "week?tt(\"Heute keine Einsätze.\"):tt(\"Für heute ist keine Woche angelegt.\""]),
    Object.freeze(["zahlOderStrich(rows.length)} {tt(\"MA ·\")} {zahlOderStrich(grid.weeks.length)", "rows.length} {tt(\"MA ·\")} {grid.weeks.length"]),
  ]),
  "src/modules/ma-profil/ProfilMaquette.jsx": Object.freeze([
    Object.freeze(["PanneSofort from \"./PanneSofort.jsx\"; import ", ""]),
    Object.freeze(["l : <span className=\"mx-mst p\" data-wert=\"ohne-datei\"", "l : <span className=\"mx-mst p\" data-wert=\"ohne-datei\" style={{ whiteSpace: \"normal\", display: \"inline-block\" }}"]),
    Object.freeze(["> : <span className=\"mx-mst p\" data-wert=\"ohne-datei\"", "> : <span className=\"mx-mst p\" data-wert=\"ohne-datei\" style={{ whiteSpace: \"normal\", display: \"inline-block\" }}"]),
    Object.freeze(["nurLesen && <PanneSofort bereit={!fp.laedt && !fp.fehler} fahrzeug={meins} los={panneMelden} />}{!", ""]),
  ]),
});
/** Z5 · le nouveau Mitarbeiter (23.12.) : paires exactes [aujourd'hui, avant] ; au plus une fois. */
export const Z5_NEUER_MA = Object.freeze({
  // JUMEAU-2 (24.12, a98a955695b) : « Im Blick behalten » dit aussi le jour ; sans jour, la ligne d'avant
  "src/modules/v2/ansicht/mz/V2MeinZwilling.jsx": Object.freeze([
    Object.freeze(["{b.baustelle}{b.tag ? ` · ${b.tag}` : \"\"}</b>", "{b.baustelle}</b>"]),
  ]),
  "src/legacy/App.jsx": Object.freeze([
    Object.freeze(['import { umbenennenAnmelden } from "../modules/stammdaten/umbenennenTuer.js"; ', ""]),
    Object.freeze(["umbenennenAnmelden(mitarbeiterUmbenennen);", ""]),
    // A1 (25.12) : Urlaub et Krank se refusent sans motif (modules/antraege/ohneGrund.js)
    Object.freeze(["tt(ohneGrundOk(a.typ)?\"Grund\":\"Grund der Ablehnung (geht an den Antragsteller)\")", "tt(\"Grund der Ablehnung (geht an den Antragsteller)\")"]),
    Object.freeze(["pflicht:!ohneGrundOk(a.typ),", "pflicht:true,"]),
    // A1 (25.12, « Anderes Datum vorschlagen » : modules/abwesenheit/datumVorschlag.js) : le bureau lit la réponse et les jours acceptés, la personne répond sous sa demande
    Object.freeze([" import { listeMitVorschlag, vorschlagBueroWort } from \"../modules/abwesenheit/datumVorschlag.js\"; import { ohneGrundOk } from \"../modules/antraege/ohneGrund.js\";", ""]),
    Object.freeze(["function Antraege({antraege:antraegeRoh,setAntraege,toast,drole,msgs,setMsgs,data,ist,setIst,anwesen,oeffneZiel=null}){const antraege=useMemo(()=>listeMitVorschlag(antraegeRoh),[antraegeRoh]);/* A1 25.12 : nach dem Ja der Person zu anderen Tagen zählt der neue Zeitraum */", "function Antraege({antraege,setAntraege,toast,drole,msgs,setMsgs,data,ist,setIst,anwesen,oeffneZiel=null}){"]),
    Object.freeze(["{vorschlagBueroWort(a)&&<div className=\"hint\" data-anker=\"antr.datum-vorschlag\">{vorschlagBueroWort(a)}</div>}", ""]),
    Object.freeze(["zumChat={zumChat} name={name} maId={me&&me.id}/><AbwesenheitWaechter.Zurueckziehen", "zumChat={zumChat}/><AbwesenheitWaechter.Zurueckziehen"]),
    // Z1 (25.12, une seule règle pour « Anträge warten » : lib/antraegeWarten1225.js) : Lage et Cockpit disent le même nombre que Wily et la ville
    Object.freeze(["const sonstigeC=useSonstigeAntraege().antraege,openA=[...wartendeAntraegeVon(antraegeSicht||antraege),...wartendeSonstigeVon(antraegeFuer(sonstigeC||[],drole))];   // Z1 25.12 : dieselbe Zahl wie Lage und Wily (lib/antraegeWarten1225.js), nicht nur « eingereicht »", "const openA=(antraegeSicht||antraege||[]).filter(a=>a.status===\"eingereicht\");"]),
    Object.freeze(["import { kannBearbeiten, antragOffen, antraegeFuer } from \"../modules/antraege/logic.js\"; import { wartendeAntraegeVon, wartendeSonstigeVon } from \"../lib/antraegeWarten1225.js\";", "import { kannBearbeiten, antragOffen } from \"../modules/antraege/logic.js\";"]),
    Object.freeze(["  const openS=wartendeSonstigeVon(antraegeFuer(useSonstigeAntraege().antraege||[],drole)),openSEnt=openS.filter(a=>kannBearbeiten(drole,a.typ)).length;   /* Z1 25.12 : + les Tausch qui attendent, comme Wily et la ville */ const postUngelesen=usePostfachUngelesen(drole,", "  const postUngelesen=usePostfachUngelesen(drole,"]),
    Object.freeze(["antraegeOffen:openA+openS.length,antraegeEntscheidbar:openAEnt+openSEnt,", "antraegeOffen:openA,antraegeEntscheidbar:openAEnt,"]),
    // C4-ABNAHME-2 (24.12, ma:start_ohne_akte_1224, AUS : le texte d'avant) : sans fiche dès la connexion, quoi faire et son mot de passe
    Object.freeze(["const StartOhneAkte=faul(()=>import(\"../modules/ma-profil/StartOhneAkte.jsx\"),{still:true});", ""]),
    Object.freeze([".ziel===\"verweigert\";const maStartHilfe=maOhneAkte&&account.role===\"mitarbeiter\"&&!demoOn&&authSchalterAn(\"ma:start_ohne_akte_1224\");   // 24.12.2026 : quoi faire, et son mot de passe ; AUS : le texte d'avant", ".ziel===\"verweigert\";"]),
    Object.freeze([":maStartHilfe?tt(\"Deine Akte fehlt noch.\"):tt(\"Kein Mitarbeiter-Datensatz\")", ":tt(\"Kein Mitarbeiter-Datensatz\")"]),
    Object.freeze([":maStartHilfe?<><div style={{fontSize:\"var(--fs-lg)\"}}>{tt(\"Bitte melde dich im Büro.\")}</div><StartOhneAkte email={account.email||\"\"}/></>:<div style", ":<div style"]),
    // Z5 (23.12, ketten:ersatz_plan_senden_1223, AUS : rien) : de quoi envoyer son plan au remplaçant
    Object.freeze([" senden={nurLesen?null:{wi,hinweise,stammdaten:data.stammdaten,wochen:data.weeks,setMsgs,setWaState,waState,statusMap:best.statusMap,...(mae?{freigabenStand:vw.urlaubFreigabenStand}:{})}}", ""]),
    // Z5 (23.12, planung:absage_im_plan_1223, AUS : rien) : la case et la question du Wochenplan lisent « Kann nicht »
    Object.freeze(["bilC=useMemo(()=>wochenBilanz(week,absagePruefer({msgs,week,statusMap:bestC.statusMap,maIdVon:(n)=>(maByName(data.stammdaten,n)||{}).id}).statusMap||bestC.statusMap,abwC),[week,bestC.statusMap,abwC,msgs,data.stammdaten])", "bilC=useMemo(()=>wochenBilanz(week,bestC.statusMap,abwC),[week,bestC.statusMap,abwC])"]),
    Object.freeze(["[msgs,week,best.statusMap,data.stammdaten]);const bilanzP=useMemo(()=>abgesagt.statusMap?wochenBilanz(week,abgesagt.statusMap):best.bilanz,[abgesagt,week,best.bilanz]);const schutzTorP", "[msgs,week,best.statusMap,data.stammdaten]);const schutzTorP"]),
    Object.freeze(["{bilanzP.gruen}/{bilanzP.gesamt} {tt(\"Leute bestätigt\")} · {fmtH(bilanzP.minuten)} h", "{best.bilanz.gruen}/{best.bilanz.gesamt} {tt(\"Leute bestätigt\")} · {fmtH(best.bilanz.minuten)} h"]),
    Object.freeze(["bestVon={(bi,d,pi)=>abgesagt.zelle(bi,d,pi)?\"rot\":best.farbeVonId(", "bestVon={(bi,d,pi)=>best.farbeVonId("]),
    Object.freeze(["ngVon={mae||abgesagt.gibt?(bi,d,pi)=>abgesagt.zelle(bi,d,pi)||mae&&nichtGesendet.get(", "ngVon={mae?(bi,d,pi)=>nichtGesendet.get("]),
    Object.freeze(["const bstFarbe=abgesagt.zelle(bi,d,pi)?\"rot\":best.farbeVonId(", "const bstFarbe=best.farbeVonId("]),
    Object.freeze(["bestaetigt:!abgesagt.zelle(bi,d,pi)&&best.farbeVonId(", "bestaetigt:best.farbeVonId("]),
    Object.freeze(["setQualis,msgs=null,setMsgs,setWaState,waState,", "setQualis,setMsgs,setWaState,waState,"]),
    Object.freeze(["const abgesagt=useMemo(()=>absagePruefer({msgs,week,statusMap:best.statusMap,maIdVon:(n)=>(maByName(data.stammdaten,n)||{}).id}),[msgs,week,best.statusMap,data.stammdaten]);", ""]),
    Object.freeze(["entfallen,frage,tt,weiter,abgesagt});const schutzMengeP", "entfallen,frage,tt,weiter});const schutzMengeP"]),
    Object.freeze(["ziele,frage,tt,weiter,abgesagt});const schutzZusatzP", "ziele,frage,tt,weiter});const schutzZusatzP"]),
    Object.freeze(["week,ziele,tt,vor,abgesagt});", "week,ziele,tt,vor});"]),
    Object.freeze(["x.st===\"bestaetigt\"&&!abgesagt({name:clean(altName),maId:altMaId},bi,d,pi))||null:null;", "x.st===\"bestaetigt\")||null:null;"]),
    Object.freeze(["<KannNichtMarke absage={abgesagt({name:nmC,maId:effektiveZelle(pd).maId},bi,d,pi)}/>", ""]),
    Object.freeze([" import KannNichtMarke from \"../modules/bestaetigung/components/KannNichtMarke1223.jsx\"; import { absagePruefer } from \"../lib/planung/absageImPlan1223.js\";", ""]),
    // Z5 (23.12, ketten:ersatz_plan_senden_1223, AUS : rien) : de quoi envoyer son plan au remplaçant
    // Z5 (23.12, antraege:ersatz_oben_1223, AUS : rien) : la bande en haut des Anträge et le but « Ersatzkette »
    Object.freeze([",{ErsatzOben} from \"../modules/abwesenheit/components/ErsatzSuchenLinks.jsx\";", " from \"../modules/abwesenheit/components/ErsatzSuchenLinks.jsx\";"]),
    Object.freeze(["weekTag:z.weekTag||null,ersatz:z.ersatz||null,t:Date.now()", "weekTag:z.weekTag||null,t:Date.now()"]),
    Object.freeze(["week&&week.blocks[planZiel.bi]){openKasten(planZiel.bi);const ez=planZiel.ersatz;if(ez&&!nurLesen&&week.tag===planZiel.weekTag&&(week.blocks[planZiel.bi].pers||[])[ez.pi])setErsatzKette({bi:planZiel.bi,pi:ez.pi,d:ez.d});}", "week&&week.blocks[planZiel.bi])openKasten(planZiel.bi);"]),
    Object.freeze(["<ErsatzOben antraege={antraege.filter(sees)} einsaetze={gemerkt(data,\"antraege.ersatz\",(d=data)=>allEinsaetze(d))} wochen={data&&data.weeks} oeffneZiel={oeffneZiel}/>", ""]),
    Object.freeze(["mappe:maMappe,onDokument:setMaDokId,ist,antraege,", "mappe:maMappe,onDokument:setMaDokId,ist,"]),   // Z5 (23.12) : Heute relit une absence confirmée tout de suite
    Object.freeze(["heuteQuellen={{antraege,data,me,", "heuteQuellen={{data,me,"]),   // Z5 (23.12) : sa première écriture (e9c12c3fde2), pour lire chaque commit à part
    Object.freeze(["mappe:maMappe,onDokument:setMaDokId,ist,", "mappe:maMappe,onDokument:setMaDokId,"]),
    Object.freeze(["<button data-anker=\"mitarbeiter-erstlogin\" className=\"fl-cta\" onClick={()=>{const roh=String(nfTel||\"\").trim(),nt=normTel(nfTel);if(roh&&(nt.length<6||nt.length>15))return toast(tt(\"Telefonnummer ungültig — bitte nur Ziffern, z. B. 0171 1234567\"),\"warn\");/* Z5 23.12 : un numéro illisible se dit et reste dans le champ ; il partait vide, sous « Profil eingerichtet ✓ » */save();}}>", "<button data-anker=\"mitarbeiter-erstlogin\" className=\"fl-cta\" onClick={save}>"]),
    Object.freeze(["  return(<div className=\"modal-bg fl-bg\"><style>{\".wtoast{display:none}\"}</style><div className=\"fl-card\">", "  return(<div className=\"modal-bg fl-bg\"><div className=\"fl-card\">"]),
  ]),
  "src/AuthGate.jsx": Object.freeze([
    // Zug 40 (0de3d856fa1, 24.12) : un seul écran de démarrage, du logo jusqu'à l'app (StartBild)
    Object.freeze(["import { faul } from \"./components/FaulerBildschirm.jsx\"; import StartBild from \"./components/StartBild.jsx\";", "import { faul } from \"./components/FaulerBildschirm.jsx\";"]),
    Object.freeze(["const warte = () => <LadeWache><StartBild /></LadeWache>;   // 24.12 : l'écran de démarrage reste jusqu'à l'app ; le gabarit de faul() passait sans style, sur fond blanc\nconst App = faul(() => import(\"./legacy/App.jsx\"), { warte });", "const App = faul(() => import(\"./legacy/App.jsx\"));"]),
    Object.freeze(["const MaSchlank = faul(() => import(\"./ma/MaSchlank.jsx\"), { warte });", "const MaSchlank = faul(() => import(\"./ma/MaSchlank.jsx\"));"]),
    Object.freeze(["    <StartBild text={txt}>", "    <div style={{ minHeight: \"100svh\", background: \"radial-gradient(1100px 560px at 50% -12%,#17253C 0%,#0C1826 56%,#070E17 100%)\", display: \"flex\", alignItems: \"center\", justifyContent: \"center\", padding: \"24px\", textAlign: \"center\", color: \"#8894A2\", fontFamily: \"var(--jf)\", fontSize: \"var(--fs-lg)\", fontWeight: 600 }}>"]),
    Object.freeze(["    </StartBild></LadeWache>", "      <span>{txt}</span>\n    </div></LadeWache>"]),
    // CSS-TELEFON (23.12, ordre du Chef sur le téléphone) : la mention légale de la porte ne descend plus sous 12 px
    Object.freeze(["color:rgba(255,255,255,.62);font-size:max(12px,var(--fs-xs));font-weight:700", "color:rgba(255,255,255,.62);font-size:var(--fs-xs);font-weight:700"]),
    // MA-3 24.12 (F2, clé ma:zwei_geraete_1224, éteinte) : l'écran de connexion dit que des saisies attendent encore sur l'appareil
    Object.freeze([" import { ANMELDUNG_TEXT, wartetVorAnmeldung } from \"./lib/wartetHier1224.js\";", ""]),
    Object.freeze(["{wartetVorAnmeldung() && <div style={{ ...infoStyle, color: \"#F0DFB8\", background: \"rgba(185,154,86,.20)\" }} data-anker=\"anmeldung-wartet\">{tt(ANMELDUNG_TEXT)}</div>}{/* MA-3 24.12 (F2) */}", ""]),
    // A1 23.12 : l'écran « Keine Verbindung zum Server » dit ce que l'appareil garde encore
    Object.freeze(["import { geraetHaeltText } from \"./lib/geraetHaelt1223.js\"; ", ""]),
    Object.freeze(["{geraetHaeltText() && <div role=\"status\" data-testid=\"geraet-haelt\" style={{ color: \"#8A97A6\", maxWidth: 360, fontSize: \"var(--fs-lg)\", lineHeight: 1.55 }}>{geraetHaeltText()}</div>}", ""]),
    // d868b998900 (23.12, clé josan:oeffnung_buendel_1223, éteinte) : la lecture groupée part pendant que l'app se charge
    Object.freeze(["import { oeffnungVorab } from \"./lib/oeffnungVorab.js\"; ", ""]), Object.freeze([" if (erg.zustand === \"ok\") oeffnungVorab(data);", ""]),
    Object.freeze(["ode: anmeldeFehler.code, message: anmeldeFehler.message })); else setPw(\"\");   // Z5 23.12 : le mot de passe ne reste pas derrière la porte — après 25 min sans geste (ou « Abmelden »), un seul appui rouvrait la session", "ode: anmeldeFehler.code, message: anmeldeFehler.message }));"]),
    Object.freeze(["deFehler) { sitzungOertlichSchliessen(); setSession(null); } if (inaktiv) setInfo(tt(\"Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.\"));   // Z5 23.12 : 25 min sans geste — la porte dit pourquoi, app restée ouverte ou rechargée", "deFehler) { sitzungOertlichSchliessen(); setSession(null); }"]),
    Object.freeze(["    const { data: neu, error } = await (async () => {", "    const { error } = await (async () => {"]),
    Object.freeze(["    setRecovery(false); if (neu && neu.user && neu.user.email) setEmail(neu.user.email); setNp(\"\"); setNp2(\"\"); ankunftVergessen();   // Z5 23.12 : son adresse attend déjà à la porte · 04.11 : l'onglet oublie l'arr", "    setRecovery(false); setNp(\"\"); setNp2(\"\"); ankunftVergessen();   // 04.11 : l'onglet oublie l'arr"]),
    Object.freeze(["ht: 900, fontSize: \"var(--fs-2xl)\", marginBottom: 10 }}>{tt(ankunftGemerkt().art === \"invite\" ? \"Willkommen bei Josan\" : \"Neues Passwort\")}<div data-anker=\"passwort.regel\" style={{ fontWeight: 400, fontSize: \"var(--fs-md)\", marginTop: 6 }}>{tt(ankunftGemerkt().art === \"invite\" ? \"Wähle dein Passwort: mindestens 10 Zeichen.\" : \"Mindestens 10 Zeichen.\")}</div></div>", "ht: 900, fontSize: \"var(--fs-2xl)\", marginBottom: 10 }}>{tt(\"Neues Passwort\")}</div>"]),
  ]),
});

// K11 (23.12, perf:wochen_nachlesen_1223, AUS : `vorleser` rend Date.now() et ne lit rien) : les semaines relues par vagues au retour du réseau.
export const K11_APP = Object.freeze([
  Object.freeze([" import { wochenVorleser } from \"../lib/wochenNachlesen1223.js\";", ""]),
  Object.freeze(["const vorleser=wochenVorleser(wochenTags,{lesen:l=>wochenLesen(l,{basis:false,werfen:true}),tippt:inTipparbeit});   // K11 23.12 : beaucoup de semaines = par vagues (clé perf:wochen_nachlesen_1223)", ""]),
  Object.freeze(["const losAm=await vorleser(tag);", "const losAm=Date.now();"]),
]);

/** Version d'après h99 (23.12.2026), sans clé, retirées EN DERNIER, mot pour mot [aujourd'hui, avant] : d3837fb327b (chaque vue du bureau s'ouvre en haut),
 *  976d306c5db (« Krankmeldung bestätigt »), e230585b6f3 et 73214ff913d (la recherche reste en vue, « Ersatz suchen » : leurs imports, côte à côte depuis la réunion). */
export const NEXT_APP = Object.freeze([
  // Z3 (25.12) : une page qui tombe ne prend plus toute l'app ; Stundenlöhne, chercher avec une personne sans nom
  Object.freeze(["<faul.Grenze ort={view}>{/* 25.12.2026 (Z3) : une page qui tombe ne prend plus toute l'app ; menu et entête restent, la page suivante s'ouvre */} ", ""]),
  Object.freeze(["</faul.Grenze>\n    </main>", "\n    </main>"]),
  Object.freeze(["sd.mitarbeiter.filter(m=>!q||String((m&&m.name)||\"\").toLowerCase().includes(q.toLowerCase()))", "sd.mitarbeiter.filter(m=>!q||m.name.toLowerCase().includes(q.toLowerCase()))"]),
  // Projektierung (cac90e83c63) : la Bedarfsplanung reçoit « wocheFertig » (App.jsx:6018)
  Object.freeze([" updateWeek={props.updateWeek} wocheFertig={props.wocheFertig} qualis={props.qualis}", " updateWeek={props.updateWeek} qualis={props.qualis}"]),
  Object.freeze(["useReiterOben(view);const aufLage=view===\"lage\";", "const aufLage=view===\"lage\";"]),
  Object.freeze(["(status===\"genehmigt\"?(a&&a.typ===\"krank\"?\"Krankmeldung bestätigt\":\"Antrag genehmigt\"):status===", "(status===\"genehmigt\"?\"Antrag genehmigt\":status==="]),
  Object.freeze(["import { inSichtHalten } from \"../lib/navigation/inSichtHalten.js\";import { leererSatz } from \"../modules/lohn/leererSatz1224.js\";import { zielImFeld } from \"../lib/navigation/zielImFeld1224.js\";import ErsatzSuchenLinks from \"../modules/abwesenheit/components/ErsatzSuchenLinks.jsx\";", ""]),
]);

/** C2-SPERRE (23.12.2026, ordre du Chef : ohne Sperre kein Blockieren), sans clé, prouvé par c2-sperre-1223 : mot pour mot [aujourd'hui, avant].
 *  Absente (révision d'avant), une paire ne retire rien ; trouvée deux fois, elle lève. */
export const SPERRE_1223 = Object.freeze({
  // A6 lot 15 (23.12) : l'onglet ouvert reste visible
  "src/modules/unterkunft/components/UnterkunftBereich.jsx": Object.freeze([
    Object.freeze(['import "../rundeUk1226.css"; ', ""]),   // 26.12 (CSS-BUERO) : ruhige Flächen, nur Stil
    Object.freeze(['import { zielWunsch } from "../../../lib/navigation/zielWunsch1226.js"; import { useMemo', "import { useMemo"]),   // 26.12 (A1) : « Zur Quelle » ouvre le bon onglet ; sans vœu, l'onglet d'hier
    Object.freeze(['useState(() => (zielWunsch("unterkunft") || {}).reiter || "entscheidung")', 'useState("entscheidung")']),
    // 25.12 (Ordre du Chef) : die gewählte Woche ändert jeden Reiter mit Datum ; bewiesen von gemeinsam/__tests__/woche-oben-module-1225
    Object.freeze(["import { kopfWocheVon } from \"../../kraftstoff/kopfWoche1225.js\"; ", ""]),
    Object.freeze(["const MIT_WOCHE = new Set([\"entscheidung\", \"zuordnungen\", \"vertraege\"]); ", ""]),
    Object.freeze(["week = null, wochenWahl = null, ", ""]),
    Object.freeze(["const kopf = kopfWocheVon(week), [kwBedarf, setKwBedarf] = useState(null); ", ""]),
    Object.freeze(["const planVon = (wochen) => {", "const planEintraege = useMemo(() => {"]),
    Object.freeze(["for (const w of wochen || [])", "for (const w of weeks || [])"]),
    Object.freeze(["  }; const planEintraege = useMemo(() => planVon(weeks), [weeks, mitarbeiter]), planWoche = useMemo(() => (kopf && kopf.andere ? planVon([week]) : null), [week, mitarbeiter, kopf && kopf.andere]); // eslint-disable-line react-hooks/exhaustive-deps -- 25.12 : planWoche = der Plan der gewählten Woche", "  }, [weeks, mitarbeiter]);"]),
    Object.freeze(["{wochenWahl && MIT_WOCHE.has(seg) && <div className=\"wo-wahl no-print\">{wochenWahl}</div>}", ""]),
    Object.freeze(["kopf={kopf} messen", "messen"]),
    Object.freeze([" kopf={kopf} planWoche={planWoche}", ""]),
    Object.freeze(["<UnterkunftVertraege kopf={kopf}", "<UnterkunftVertraege"]),
    Object.freeze(["<UnterkunftBuchhaltung kopf={kopf}", "<UnterkunftBuchhaltung"]),
    Object.freeze(["<WochenBedarfTafel kw={kwBedarf}", "<WochenBedarfTafel"]),
    Object.freeze(["<UnterkunftBedarf onKw={setKwBedarf}", "<UnterkunftBedarf"]),
    // S2 24.12 (a72a8b86282, f61482b226f) : nicht gelesen ist nicht leer ; der Bedarf weiß, ob der Plan gelesen ist
    Object.freeze([" && !lf /* S2 24.12 : gefallen ist nicht leer, sonst räumt das Abgleichen echte Glocken weg */}", "}"]),
    Object.freeze([" planEintraege={planEintraege} weeks={weeks}", " planEintraege={planEintraege}"]),
    // Lohn-Lektüre 24.12 : la personne du Lohnabzug (Kaution) se choisit dans la liste, plus un texte libre
    Object.freeze([" mitarbeiter={baustellenPersonal(mitarbeiter || [])}\n", "\n"]),
    // nicht gelesen ist nicht leer (a72a8b86282, f61482b226f) : der Wächter wartet, die Belegung bekommt den Plan
    Object.freeze([" && !lf /* S2 24.12 : gefallen ist nicht leer, sonst räumt das Abgleichen echte Glocken weg */}", "}"]),
    Object.freeze([" planEintraege={planEintraege} weeks={weeks}\n", " planEintraege={planEintraege}\n"]),
    Object.freeze([" import { useReiterSichtbar } from \"../../../lib/reiterSichtbar.js\";", ""]),
    Object.freeze(["useState(\"entscheidung\"), reiterRef = useReiterSichtbar(seg);   // A6 23.12 : der offene Reiter bleibt im Bild", "useState(\"entscheidung\");"]),
    Object.freeze(["<div ref={reiterRef} className=\"seg2 wide no-print\" data-reiter=\"uk\"", "<div className=\"seg2 wide no-print\" data-reiter=\"uk\""]),
  ]),
  "src/legacy/App.jsx": Object.freeze([
    Object.freeze([" import { nachweisMarke } from \"../modules/verwaltung/sperreFrage1223.js\";", ""]),
    Object.freeze(["<span className=\"wchip amber\" data-anker=\"plan-nachweis-erinnerung\" title={nachweisMarke(exp,[]).titel}>{tt(\"Nachweis abgelaufen\")}</span>}{/* 23.12 : ce candidat a passé la porte — un rappel, jamais du rouge */}", "<span className=\"wchip red\" title={exp.join(\", \")}>{tt(\"⚠ Zert.\")}</span>}"]),
    Object.freeze(["length?tt(\"Nachweis abgelaufen\"):null", "length?tt(\"Zert. abgelaufen\"):null"]),
    Object.freeze(["{nachgereihtNamen.has(n)&&<span className=\"wchip amber\"", "{nachgereihtNamen.has(n)&&<span className=\"wchip red\""]),
    Object.freeze(["qualis,projekte:null,jetzt:new Date(),maFunktionen:vw.maFunktionen})", "qualis,projekte:null,jetzt:new Date()})"]),
    Object.freeze(["vw.dokumentTypen,vw.maFunktionen,qualis]", "vw.dokumentTypen,qualis]"]),
    Object.freeze(["{(()=>{const nm=nmw?nachweisMarke(exp,tuer(personDerZelle(data.stammdaten,pd).ma,dd,pd.funktion,nmw,clean(pd.zweitfunktion),nachtEnde(bi,d)).gruende):null;return nm?<span className={\"wchip \"+nm.klasse} data-anker={nm.gesperrt?\"plan-nachweis-gesperrt\":\"plan-nachweis-erinnerung\"} title={nm.titel}>{tt(nm.wort)}</span>:null;})()/* 23.12 (ordre du Chef) : rouge seulement si une Sperre activée ferme CETTE fonction ce jour-là */}", "{exp.length>0&&<span className=\"wchip red\" title={exp.join(\", \")}>⚠ {tt(\"Zert. abgelaufen\")}</span>}"]),
  ]),
  "src/modules/zwillingRegler/verhalten/AppZwilling.jsx": Object.freeze([Object.freeze([" maFunktionen: (vw && vw.maFunktionen) || null,", ""]),
    Object.freeze([", fotos: Array.isArray(bw.wochen) ? bw.wochen.length : null, verlaufLaedt: !!z && !vq.isSuccess && !vq.isError }", " }"]),
    /* JUMEAU-2 (26.12.2026, plan:verfuegbarkeit_woche_1226) : le manque vrai dans la carte Abdeckung */ Object.freeze(["import { mitMangel } from \"./mangelSicht1226.js\"; import { werDaAbo, werDaNr } from \"../../../lib/verfuegbarkeit/wirksam1226.js\"; ", ""]), Object.freeze(["const mitM = (f) => (d) => mitMangel(f(d), d), KURZ_M = mitM((d) => abdeckungKurz(d)), VOLL_M = mitM((d) => abdeckungVoll(d)), BEFUND_M = mitM(abdeckungBefund); /* plan:verfuegbarkeit_woche_1226 : le manque vrai par-dessus */ ", ""]), Object.freeze(["  const daTakt = useSyncExternalStore(werDaAbo, werDaNr, werDaNr); /* « Wer ist da? » : une ligne change, la carte recompte */ ", "  "]), Object.freeze(["(void medTakt, void daTakt, abdeckung", "(void medTakt, abdeckung"]), Object.freeze(["medTakt, daTakt, vwOk]", "medTakt, vwOk]"]), Object.freeze(["? KURZ_M : chiffresEinsatzAn() ? VOLL_M : BEFUND_M}", "? abdeckungKurz : chiffresEinsatzAn() ? abdeckungVoll : abdeckungBefund}"])]),   // N6 (0a905987ee5, 24.12.2026) : la Bilanz distingue lu et vide, en route, tombé
  "src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx": Object.freeze([Object.freeze([" maFunktionen: (vw && vw.maFunktionen) || null,", ""])]),
});

// Lot K11-RECHNEN (24.12.2026) : la Lage calculée une fois par dessin (lib/einmalKurz1223.js). Absent d'une révision plus ancienne : rien.
const K11_RECHNEN_APP = Object.freeze([
  Object.freeze([" import { einmalKurz } from \"../lib/einmalKurz1223.js\";", ""]),
  Object.freeze(["const lageDaten=einmalKurz(()=>lageFuer(drole,menueWelt,{jetzt:new Date().toISOString(),aufschuebe:smartAufschuebeAlle,erlaubt:allow,quellen:{auftraege:smartAuftraegeLesen(smartSpeicher()),lektionen:erfahrungLage.lektionen,ketten:lageZusatz.ketten,varianten:lageZusatz.varianten}}))", "const lageDaten=()=>lageFuer(drole,menueWelt,{jetzt:new Date().toISOString(),aufschuebe:smartAufschuebeAlle,erlaubt:allow,quellen:{auftraege:smartAuftraegeLesen(smartSpeicher()),lektionen:erfahrungLage.lektionen,ketten:lageZusatz.ketten,varianten:lageZusatz.varianten}})"]),
  Object.freeze(["        lage={lageDaten()/* K11 23.12 : derselbe Stand wie LageTag, einmal gerechnet (einmalKurz1223.js)\n          quellen : auftraege, lektionen,\n            Wortlaut 455, lot C : les chaînes qui courent et les variantes ouvertes.\n            ketten, varianten (lageZusatz) */}", "        lage={lageFuer(drole,menueWelt,{jetzt:new Date().toISOString(),aufschuebe:smartAufschuebeAlle,erlaubt:allow,\n          quellen:{auftraege:smartAuftraegeLesen(smartSpeicher()),lektionen:erfahrungLage.lektionen,\n            // Wortlaut 455, lot C : les chaînes qui courent et les variantes ouvertes.\n            ketten:lageZusatz.ketten,varianten:lageZusatz.varianten}})}"]),
]);
/** Le fichier sans les ajouts de ce lot. Un fichier hors de la liste est rendu tel quel. */
/** MA-3 (23.12) : ce qui n'est pas lu ne s'affiche plus « 0 » ni « keine » — paires [neu, alt] mot pour mot. */
export const MA3_QUELLE = Object.freeze({
  "src/legacy/App.jsx": Object.freeze([
    // Z5 24.12 (fix:urlaub_nachholen_1224) : le décompte refait au retour du serveur
    Object.freeze([" import { useUrlaubNachholen } from \"../modules/abwesenheit/urlaubNachholen1224.js\";", ""]),
    Object.freeze(["useUrlaubNachholen(data,props.toast);", ""]),
    // Z5 24.12 (fix:monat_ungelesen_1224) : la phrase d'un Monatsabschluss pas lu, et la relecture
    Object.freeze(["monatWort } from \"../lib/monatUngelesen1224.js\"; import { monatUngelesenToast, useMonatRunde } from \"../lib/monatRunde1224.js\"; import { ", ""]),
    Object.freeze(["msg=monatUngelesenToast(msg,type);", ""]),
    Object.freeze([" monatRundeN=useMonatRunde();const", ""]),
    Object.freeze(["week.tag,monatRundeN]);", "week.tag]);"]),
    Object.freeze(["monatWort(monatVonTag(d),tt(\"Monat abgeschlossen: keine Änderung mehr möglich.\")", "tt(\"Monat abgeschlossen: keine Änderung mehr möglich.\""]),
    Object.freeze(["monatWort(m,tt(\"Monat abgeschlossen: keine Änderung mehr möglich.\")", "tt(\"Monat abgeschlossen: keine Änderung mehr möglich.\""]),
    Object.freeze(["const runde=useMonatRunde();", ""]),
    Object.freeze(["hluessel,runde]);", "hluessel]);"]),
    Object.freeze(["monatWort(mk,tt(\"Monat abgeschlossen: keine Änderung mehr möglich.\")", "tt(\"Monat abgeschlossen: keine Änderung mehr möglich.\""]),
    Object.freeze([" import StartLetzterPlan from \"../components/StartLetzterPlan.jsx\";", ""]),
    Object.freeze(["<BootWache/><StartLetzterPlan konto={account}/>", "<BootWache/>"]),
    Object.freeze([", QUELLE, nichtAllesGeladen, LUECKE_TEXT", ""]),
    Object.freeze(["u,q", "u"]),
    Object.freeze(["(v,q", "(v"]),
    Object.freeze(["k} onOpen={week?()=>goto(\"plan\",twi):undefined} q={QUELLE.plan}", "k} onOpen={week?()=>goto(\"plan\",twi):undefined}"]),
    Object.freeze(["zahlOderStrich(SZ.geplant,QUELLE.plan)} ${tt(\"geplant\")}`} v={SZ.bestaetigt} onOpen={week?()=>goto(\"plan\",twi):undefined} q={QUELLE.plan", "SZ.geplant} ${tt(\"geplant\")}`} v={SZ.bestaetigt} onOpen={week?()=>goto(\"plan\",twi):undefined"]),
    Object.freeze(["zahlOderStrich(fmtH(SZ.nettoGeplant),QUELLE.plan)} ${tt(\"geplant\")}`} v={fmtH(SZ.nettoBestaetigt)} c={C.prim} onOpen={week?()=>goto(\"plan\",twi):undefined} q={QUELLE.plan", "fmtH(SZ.nettoGeplant)} ${tt(\"geplant\")}`} v={fmtH(SZ.nettoBestaetigt)} c={C.prim} onOpen={week?()=>goto(\"plan\",twi):undefined"]),
    Object.freeze([" q={QUELLE.antraege}", ""]),
    Object.freeze(["e} onOpen={week?()=>goto(\"plan\",twi):undefined} q={QUELLE.plan}", "e} onOpen={week?()=>goto(\"plan\",twi):undefined}"]),
    Object.freeze(["rt} onOpen={week?()=>goto(\"plan\",twi):undefined} q={QUELLE.plan}", "rt} onOpen={week?()=>goto(\"plan\",twi):undefined}"]),
    Object.freeze([" q={QUELLE.warnungen}", ""]),
    Object.freeze([" q={QUELLE.plan}/><Kpi l={`${tt(\"Schichten\")} ${tt(\"geplant\")} · ${SZ.bestaetigt} ${tt(\"bestätigt\")}`} v={S.schichten} q={QUELLE.pla", "/><Kpi l={`${tt(\"Schichten\")} ${tt(\"geplant\")} · ${SZ.bestaetigt} ${tt(\"bestätigt\")}`} v={S.schichte"]),
    Object.freeze([" q={QUELLE.plan}/><Kpi l=\"Mitarbeiter\" v={S.maCount} q={QUELLE.plan", "/><Kpi l=\"Mitarbeiter\" v={S.maCount"]),
    Object.freeze(["zahlOderStrich(pg.basisWochen,QUELLE.kraftstoff)", "pg.basisWochen"]),
    Object.freeze(["zahlOderStrich(pg.autoSchichten,QUELLE.kraftstoff)", "pg.autoSchichten"]),
    Object.freeze(["oderLuecke(\"Noch keine berechnete Woche als Basis — berechne unten mindestens eine Woche für eine belastbare Prognose.\",QUELLE.kraftstoff)", "\"Noch keine berechnete Woche als Basis — berechne unten mindestens eine Woche für eine belastbare Prognose.\""]),
    Object.freeze(["nichtAllesGeladen(QUELLE.kraftstoff)?tt(LUECKE_TEXT):<>{tt(\"Für\")} {monthLabel(selM)} {tt(\"noch keine Woche berechnet.\")}</>", "tt(\"Für\")} {monthLabel(selM)} {tt(\"noch keine Woche berechnet.\")"]),
    Object.freeze(["zahlOderStrich(gefiltert.length,QUELLE.material)", "gefiltert.length"]),
    Object.freeze(["zahlOderStrich(invK.artikel,QUELLE.material)", "invK.artikel"]),
    Object.freeze(["zahlOderStrich(invK.draussen,QUELLE.material)", "invK.draussen"]),
    Object.freeze(["zahlOderStrich(invK.unterMindest,QUELLE.material)", "invK.unterMindest"]),
    Object.freeze(["zahlOderStrich(euro(invK.wert),QUELLE.material", "euro(invK.wert"]),
    Object.freeze(["oderLuecke(\"Nichts überfällig: alles zurück — oder keine 7 Tage draußen und der Einsatz läuft noch.\",QUELLE.material)", "\"Nichts überfällig: alles zurück — oder keine 7 Tage draußen und der Einsatz läuft noch.\""]),
    Object.freeze(["oderLuecke(tt(FIX4()?\"Noch kein Rechnungsausgang geladen — Tab „Stammdaten“ → Register hochladen. Bis dahin zählen nur manuell erfasste, bezahlte Rechnungen.\":\"Noch kein Rechnungsausgang geladen — Tab „Daten“ → Register hochladen. Bis dahin zählen nur manuell erfasste, bezahlte Rechnungen.\"),QUELLE.rechnungen", "tt(FIX4()?\"Noch kein Rechnungsausgang geladen — Tab „Stammdaten“ → Register hochladen. Bis dahin zählen nur manuell erfasste, bezahlte Rechnungen.\":\"Noch kein Rechnungsausgang geladen — Tab „Daten“ → Register hochladen. Bis dahin zählen nur manuell erfasste, bezahlte Rechnungen.\""]),
    Object.freeze(["(t)=>{setAntrOeffne(null);setTab(t);}", "setTab"]),
    Object.freeze([", QUELLE", ""]),
    Object.freeze(["pen,q", "pen"]),
    Object.freeze(["t\",QUELLE.plan", "t\""]),
    Object.freeze([".\",QUELLE.plan", ".\""]),
    Object.freeze([",QUELLE.plan)} {tt(\"MA ·\")} {zahlOderStrich(grid.weeks.length,QUELLE.plan", ")} {tt(\"MA ·\")} {zahlOderStrich(grid.weeks.length"]),
  ]),
  "src/modules/datencenter/components/DatencenterView.jsx": Object.freeze([
    Object.freeze([" import { zahlOderStrich } from \"../../../lib/planUngelesen.js\";", ""]),
    Object.freeze(["OderStrich(zahl)", ""]),
    Object.freeze(["zahlOderStrich(dz.bilanz.neu)", "dz.bilanz.neu"]),
    Object.freeze(["zahlOderStrich(dz.bilanz.in_bearbeitung)", "dz.bilanz.in_bearbeitung"]),
    Object.freeze(["zahlOderStrich(dz.bilanz.bearbeitet)", "dz.bilanz.bearbeitet"]),
    Object.freeze(["zahlOderStrich(dz.bilanz.archiviert)", "dz.bilanz.archiviert"]),
  ]),
  "src/modules/ma-profil/ProfilMaquette.jsx": Object.freeze([
    Object.freeze(["Vom Büro ", ""]),
  ]),
});
// CSS-BUERO (24.12, huit écrans au téléphone, sans clé) : quatre sections d App.jsx se ferment sur leur titre (gemeinsam/SecFalte.jsx) ; des lignes existantes, aucune ajoutée.
export const CSS_BUERO_APP = Object.freeze([
  Object.freeze(["SecZu } from \"../modules/gemeinsam/SecFalte.jsx\"; import { ", ""]),
  Object.freeze(["Zu n=\"06\" t=\"MATERIAL IM EINSATZ\" falte={false}", " n=\"06\" t=\"MATERIAL IM EINSATZ\""]),
  Object.freeze(["rfasst.\")}</Empty>}</SecZu>;})()}", "rfasst.\")}</Empty>}</Sec>;})()}"]),
  Object.freeze(["Zu n=\"04\" t=\"AUTO · KRAFTSTOFF\" falte={false}", " n=\"04\" t=\"AUTO · KRAFTSTOFF\""]),
  Object.freeze(["      </div>);})()}</SecZu>);\n}", "      </div>);})()}</Sec>);\n}"]),
  Object.freeze(["Zu key={st} falte={false}", " key={st}"]),   // Z1 (24.12, 693b82a774a) : au téléphone, Genehmigt, Abgelehnt et Storniert sont de nouveau ouverts ; la paire d'avant reste, pour les révisions plus anciennes
  Object.freeze(["Zu key={st} falte={[\"genehmigt\",\"abgelehnt\",\"storniert\"].includes(st)", " key={st"]),
  Object.freeze(["      </SecZu>);})}{auVorschau&&<Date", "      </Sec>);})}{auVorschau&&<Date"]),
  Object.freeze(["Zu key={bi} anker=\"mat.baustelle\" falte={b.mat.length?false:\"0\"}", " key={bi} anker=\"mat.baustelle\""]),
  Object.freeze(["      </SecZu>);})}\n    {!planBloecke.length&&<Empty>{tt(\"Diese Woche hat keine Baustellen.\")}</Empty>}", "      </Sec>);})}\n    {!planBloecke.length&&<Empty>{tt(\"Diese Woche hat keine Baustellen.\")}</Empty>}"]),
]);
/** ZWILLING-SMART-2 (24.12.2026, T2, clé zwilling:folgen_vor_geste_1224) : la Krankmeldung reçoit la ligne du Zwilling qu'a déjà l'Urlaub ; une condition et une valeur. Clé éteinte : rien de rendu pour « krank ». */
export const ZS2_APP = Object.freeze([
  Object.freeze(["{(a.typ===\"urlaub\"||a.typ===\"krank\")&&<ImpaktVorschau geste={a.typ} antrag={a}", "{a.typ===\"urlaub\"&&<ImpaktVorschau geste=\"urlaub\" antrag={a}"]),
  // lot 4 : « Schicht absagen » — la question discrète sous le sélecteur de statut du Kasten ; clé éteinte : FolgenTor rend null, rien n'est chargé.
  Object.freeze([" import FolgenTor from \"../modules/zwillingFolgen/FolgenTor.jsx\";", ""]),
  Object.freeze(["{!nurLesen&&D.status!==\"Storniert\"&&<FolgenTor geste=\"schicht_absagen\" frage=\"Was löst eine Absage aus?\" sonst=\"Diese Schicht liest der Zwilling gerade nicht.\" daten={{datum:isoDay(dd),block:bi,tag:d,baustelle:clean(b.titles&&b.titles[d])||\"\"}}/>}", ""]),
  // lot 21 (clé wochenplan:zwei_orte_1224) : la même personne à la même heure sur deux Baustellen se dit en rouge ; clé éteinte : un objet vide, la ligne d'avant.
  Object.freeze(["import { zweiOrteWarnung } from \"../lib/planung/zweiOrte1224.js\"; ", ""]),
  Object.freeze([",...zweiOrteWarnung(d,{rot:C.red,tagWort:tt(DAYS[d.tag]),nach:doppelOrte(d)})", ""]),
]);
/** Z2 (24.12.2026, c4/z2-zahlen-1224, sans clé) : Kosten & Erlöse et Rentabilität disent les mêmes nombres ; nos fragments exacts, prouvés par finanzen-gleiche-zahlen-1224. */
export const Z2_ZAHLEN_APP = Object.freeze([
  Object.freeze(["stK.alleKosten,stK.zuordnungen,stK.einstellungen,stK.fahrzeugPlan,", ""]),
  Object.freeze(["Object.keys(m).forEach(k=>{m[k].fuel+=ohneEinsatzSumme(fuE,{mode:\"monat\",selM:k});});", ""]),
  Object.freeze(["+ohneEinsatzSumme(fuE,{mode:\"woche\",montag:w.monday?isoDay(revDate(w.monday)):\"\"})", ""]),
  Object.freeze(["${nochOffen?\"GEWINN MIT PLAN\":\"GEWINN\"}", "GEWINN"]),
  Object.freeze(["${erg&&erg[0]&&erg[0].ohneSatz>0?`${erg[0].ohneSatz} Mitarbeiter ohne Lohnsatz: Kosten zu niedrig, Gewinn und Marge zu hoch.\\n`:\"\"}", ""]),
  Object.freeze(["(pe.some(e=>e.date>today0())?\"GEWINN MIT PLAN \":\"GEWINN \")", "\"GEWINN \""]),
  Object.freeze([" {tt(LOHN_JE_EINSATZ)}", ""]),
  Object.freeze(["<LohnJeEinsatz anker=\"finanzen.lohn-je-monat\" rest={mode===\"monat\"&&SE?SE.lohn-sum.lohn:0} label={label}/>", ""]),
  Object.freeze(["-Umlage. Die Pauschalen aus den Stammdaten dieser Seite zählen nur in den Selbstkost", ""]),
  Object.freeze(["ohneEinsatzSumme, OHNE_EINSATZ }", "OHNE_EINSATZ }"]),
  Object.freeze([" import { LohnJeEinsatz, NichtGelesen, OhneLohnsatz, PauschalenNichtImGewinn } from \"../modules/statistik/components/FinanzHinweise.jsx\"; import { LOHN_JE_EINSATZ, nichtGelesenText, useSummeEhrlich } from \"../modules/statistik/finanzSumme1224.js\";", ""]),
  Object.freeze(["const SE=useSummeEhrlich(R0,fuelwk,stK),SV=", "const SE=(R0&&R0.summe)||null,SV="]),
  Object.freeze(["SE&&(SE.ohne||[]).includes(\"kraftstoff\")?tt(\"nicht gelesen\"):", ""]),
  Object.freeze(["{SE&&<><NichtGelesen von={SE}/><OhneLohnsatz zahl={erg&&erg[0]&&erg[0].ohneSatz} anker=\"finanzen.ohne-lohnsatz\"/><PauschalenNichtImGewinn betrag={sum.aus+orphan}/></>}", ""]),
  Object.freeze(["${nichtGelesenText(SE)?`Nicht gelesen: ${nichtGelesenText(SE)}. Gewinn und Marge stehen ohne diese Kosten.\\n`:\"\"}", ""]),
]);
/** LN (a5d8e7e20ac, aa0de009060 ; 24.12.2026, ordre du Chef) : accepter ou refuser sans avoir ouvert le fichier. Défait en premier, une fois chaque morceau, ou absent. */
export const LN_FREI_APP = Object.freeze([
  Object.freeze(["oche\");\n  const[lnVorschau,setLn", "oche\");\n  const[seen,setSeen]=useState(new Set());const[lnVorschau,setLn"]),
  Object.freeze(["r&&r.bi,d:r&&r.d}).grund;\n  // L", "r&&r.bi,d:r&&r.d,ungelesen:0}).grund;\n  // L"]),
  Object.freeze(["// 24.12.2026 (ordre du Chef) : ouvrir le fichier n'est plus une condition pour décider (n°209 retiré).", "const lnMustRead=(r)=>r.rec&&r.rec.fileId&&!seen.has(lnKey(week.tag,r.bi,r.d));"]),
  Object.freeze(["n;}\n    // 24.12.2026 : plus de « Bitte zuerst öffnen » ici.\n    // ", "n;}\n    if((st===\"geprueft\"||st===\"abgelehnt\")&&lnMustRead(r))return toast(ft3()?tt(\"Bitte zuerst den Nachweis öffnen\"):\"Bitte zuerst den Nachweis öffnen\",\"warn\");\n    // "]),
  Object.freeze(["top(r))return;if(nurLesenStop(r))return;\n    if(!await erstNachAntwort(setRec(r.bi,r.d,{...(r.re", "top(r))return;if(nurLesenStop(r))return;\n    if(lnMustRead(r))return toast(ft3()?tt(\"Bitte zuerst den Nachweis öffnen\"):\"Bitte zuerst den Nachweis öffnen\",\"warn\");if(!await erstNachAntwort(setRec(r.bi,r.d,{...(r.re"]),
  Object.freeze(["rn;\n    // 24.12.2026 : plus de « Bitte zuerst öffnen » ici.\n    // ", "rn;\n    if(lnMustRead(r))return toast(ft3()?tt(\"Bitte zuerst den Nachweis öffnen\"):\"Bitte zuerst den Nachweis öffnen\",\"warn\");\n    // "]),
  Object.freeze(["\n    setLnVorschau({...f,name:lnName(r.title,r.dd,f.name),fileId:r.rec.fileId});};", "setSeen(s=>new Set(s).add(lnKey(week.tag,r.bi,r.d)));\n    setLnVorschau({...f,name:lnName(r.title,r.dd,f.name),fileId:r.rec.fileId});};/* 23.10 : `setSeen` ci-dessus debloque `lnMustRead` (n°209) — il reste POSE */"]),
  Object.freeze([", puis 24.12.2026 (ordre du Chef).\n                Le n°209 fermait « ✓ geprüft » et « ablehnen » tant que le\n                fichier n'était pas ouvert, et le disait en ambre.\n                Ouvrir le fichier n'est plus une condition : les deux\n                boutons sont ouverts, sauf en lecture seule (`nurLesen`),\n                qui dit toujours pourquoi dans le `title`.\n                Le fichier reste à un clic, à gauche.\n                La même chose vaut pour la carte d'un jour et pour le\n                LN-Dossier (modules/ln).\n                (dix lignes, comme avant : des bancs visent des numéros) */", " : UN VERROU MUET N EST PAS UN VERROU JUSTE.\n                `pruefen` et `ablehnen` portent tous deux la garde\n                `if(lnMustRead(r))return toast(\"Bitte zuerst den Nachweis\n                oeffnen\")` — mais leur bouton est `disabled`, et un bouton\n                desactive n emet pas de clic : le message etait ecrit et\n                INATTEIGNABLE. Le voisin correct existe deja dans le module\n                LN (`LnManagementView.jsx:351`), qui affiche « zuerst\n                oeffnen » en ambre des que le verrou tombe. On reprend SA\n                convention, mot pour mot. */}\n            {lnMustRead(r)&&<span className=\"fns\" style={{color:kvFarbe(C.amber),marginLeft:8}}>· {tt(\"zuerst öffnen\")}</span>"]),
  Object.freeze(["(24.12.2026, ordre du Chef : ouvrir le fichier n'est plus exigé). */}\n            {/* BOUTON ④ — un motif, et JAMAIS un motif vide :\n                la lecture seule (elle vaut pour toute la vue).\n                Le fichier non ouvert n'en est plus un (24.12.2026). */}\n            {r.rec&&r.rec.st&&![\"geprueft\",\"excel\",\"whatsapp\"].includes(r.rec.st)&&<button className=\"linkbtn\" style={{marginLeft:8}} disabled={nurLesen} title={nurLesen?tt(lesegrund(r)):undefined", "sans fichier la garde « zuerst öffnen » ne mordait pas. */}\n            {/* BOUTON ④ — deux motifs possibles, et JAMAIS un motif vide :\n                la lecture seule d'abord (elle vaut pour toute la vue), la\n                pièce non ouverte ensuite. */}\n            {r.rec&&r.rec.st&&![\"geprueft\",\"excel\",\"whatsapp\"].includes(r.rec.st)&&<button className=\"linkbtn\" style={{marginLeft:8}} disabled={nurLesen||lnMustRead(r)} title={nurLesen?tt(lesegrund(r)):(lnMustRead(r)?tt(\"Bitte zuerst den Nachweis öffnen\"):undefined)"]),
  Object.freeze(["sabled={nurLesen} title={nurLesen?tt(lesegrund(r)):undefined} onClick={()=>a", "sabled={nurLesen||lnMustRead(r)} title={nurLesen?tt(lesegrund(r)):(lnMustRead(r)?tt(\"Bitte zuerst den Nachweis öffnen\"):undefined)} onClick={()=>a"]),
]);
/** Lohn-Kopf (24.12.2026, b13413e5b13) : « Std. » au lieu de « h » dans les titres et les notes d'App.jsx ; des mots seulement, aucun calcul. Retirées en premier : une fois chacune, ou absentes. */
export const STD_APP = Object.freeze([
  // A6, Paie, lots 2 et 3 (4b7a5e81699, bd7b5aff86f, a2294ffdf41 ; 24.12), Z4 (2514f7a68e5) et MA-TELEFON (3e0f3ac4313) : la personne se compare au maId, le droit se lit sur l'année montrée, l'écran s'ouvre sur le volet demandé
  Object.freeze(["name:teN3,maId:(ft3()&&(maVonId(data&&data.stammdaten,teName)||{}).id)||(maByName(data&&data.stammdaten,teN3)||{}).id||null,von:", "name:teN3,von:"]),
  Object.freeze(["{typ:a.typ,name:a.name,maId:a.maId,von:a.von,", "{typ:a.typ,name:a.name,von:a.von,"]),
  Object.freeze(["{typ,name,maId:me&&me.id,von:payload.von", "{typ,name,von:payload.von"]),
  Object.freeze(["const stdKonto=urlaubSaisieFestAn()?", "const std=urlaubSaisieFestAn()?"]),
  Object.freeze(["belegteTageAusFakten({ma,konto:kontoRoh,antraege:antraegeU", "belegteTageAusFakten({ma,antraege:antraegeU"]),
  Object.freeze(["const {konto,yr,std}=urlaubMaKonto(kontoRoh,now,{standard:stdKonto,belegt:belegtU,ma});", "const {konto,yr}=urlaubMaKonto(kontoRoh,now,{standard:std,belegt:belegtU});"]),
  Object.freeze(["import { lohnMonatWunsch, lohnZeitWunsch, abwesenheitWuenschen } from", "import { lohnMonatWunsch } from"]),
  Object.freeze(["Netto Std.\")}</s", "Netto h\")}</s"]),
  Object.freeze(["IL_H} Std./Woche`}", "IL_H} h/W`}"]),
  Object.freeze([" {tt(\"Std./Woche\")}</s", " {tt(\"h/W\")}</s"]),
  Object.freeze(["er 11 Std. zwisc", "er 11 h zwisc"]),
  Object.freeze([" {tt(\"Std./Woche\")}</e", " {tt(\"h/W\")}</e"]),
  Object.freeze([" {tt(\"Std./Monat\")}{wl", " {tt(\"h/M\")}{wl"]),
  Object.freeze([" {tt(\"Std. gepla", " {tt(\"h gepla"]),
  Object.freeze([" {tt(\"Std. falle", " {tt(\"h falle"]),
  Object.freeze([".roh} Std. → ${k", ".roh} h → ${k"]),
  Object.freeze(["iert} Std.`:\"\"}`", "iert} h`:\"\"}`"]),
  Object.freeze(["tt(\"Netto Std.\")}</th></", "tt(\"Netto h\")}</th></"]),
  Object.freeze(["Netto Std.\")}>{f", "Netto h\")}>{f"]),
  Object.freeze(["tt(\"Netto Std.\")}</th>{i", "tt(\"Netto h\")}</th>{i"]),
  Object.freeze(["(\"Ist Std.\")}</t", "(\"Ist h\")}</t"]),
  Object.freeze(["(\"Ist Std.\")}</b", "(\"Ist h\")}</b"]),
  Object.freeze(["tt(\"Σ Std.\")}</t", "tt(\"Σ h\")}</t"]),
  Object.freeze(["\"Tag\")}</th><th className=\"r\">Std.</th><th className=\"r\">{tt(\"Ei", "\"Tag\")}</th><th className=\"r\">h</th><th className=\"r\">{tt(\"Ei"]),
  Object.freeze(["tion\")}</th><th className=\"r\">Std.</th><th className=\"r\">{tt(\"Se", "tion\")}</th><th className=\"r\">h</th><th className=\"r\">{tt(\"Se"]),
  Object.freeze(["bst €/Std. → Zie", "bst €/h → Zie"]),
]);
// Vor ZAHL_OEFFNET : jene Paare zitieren dieselbe Zeile.
const EIN_EURO_APP = Object.freeze([
  // Z2 (25.12.2026, Chef : « changer les dates ») : Woche und Monat wirken in jedem Reiter von Finanzen ; die Cockpits sagen, welche Woche sie zeigen (statistik/kopfZeit1225.js)
  ["import FinanzenZeit from \"../modules/statistik/components/FinanzenZeit.jsx\"; import { kopfFinanzen } from \"../modules/statistik/kopfZeit1225.js\"; import KopfWocheFilter from \"../modules/kraftstoff/components/KopfWocheFilter.jsx\"; import KopfWocheSatz from \"../modules/kraftstoff/components/KopfWocheSatz.jsx\"; ", ""],
  ["const kopfF=kopfFinanzen({mode,selM,montag:zrK.montag,titel:label,gehoert:(a)=>ausP.some(x=>x.id===a.id)});", ""],
  ["{mode===\"monat\"&&<FinanzenZeit kopf={kopfF} std={sum.h} ein={sum.ein}/>}", ""],
  ["mk===(mode===\"monat\"?selM:zrK.montag.slice(0,7))?\"lm-row\"", "mk===selM?\"lm-row\""],
  ["<KopfWocheFilter kopf={kopfF} liste={F.ausgaben}>{(sicht)=>sicht.slice().sort(", "F.ausgaben.slice().sort("],
  ["          </div>))}</KopfWocheFilter>\n        :<Empty>{tt(\"Noch keine Ausgaben erfasst.\")}", "          </div>))\n        :<Empty>{tt(\"Noch keine Ausgaben erfasst.\")}"],
  ["{view===\"cockpit\"&&<KopfWocheSatz week={week} satz=\"Die Tagesübersicht zeigt immer den heutigen Tag, nicht {kw}.\"/>}{view===\"gfcockpit\"&&<KopfWocheSatz week={week} satz=\"Schichten, Bestätigungen und Leistungsnachweise zeigen {kw}.\" zurueck={()=>{const i=weekIndexForDate(data,new Date());if(i>=0)setWi(i);}}/>}", ""],
  // Zug 49 (d118abb4281) : die Woche im Kopf gilt auch im Kraftstoff
  ["<KraftstoffLeitstand kopfWoche={props.week} wer={wer}", "<KraftstoffLeitstand wer={wer}"],
  // Z2 (25.12.2026, Chef : Werte aus dem Verlauf) : unter den Feldern « Verbrauch » steht der Vorschlag aus den Tankbelegen (standardwerte/GeldwertVorschlag.jsx)
  ["const GeldwertVorschlag=faul(()=>import(\"../modules/standardwerte/GeldwertVorschlag.jsx\"));", ""],
  ["function FuelSec({week,sd,drole,setStammdaten,mutiereStammdaten,anfragen,toast}){", "function FuelSec({week,sd,drole,setStammdaten,anfragen}){"],
  ["{canParam&&<GeldwertVorschlag toast={toast} onWert={(f,w)=>mutiereStammdaten&&mutiereStammdaten(x=>({...x,[f]:w})).catch(()=>{})}/>}", ""],
  ["<FuelSec week={week} sd={sd} drole={drole} setStammdaten={setStammdaten} mutiereStammdaten={mutiereStammdaten} anfragen={anfragen} toast={toast}/>", "<FuelSec week={week} sd={sd} drole={drole} setStammdaten={setStammdaten} anfragen={anfragen}/>"],
  ["drole,setStammdaten,mutiereStammdaten,anfragen,onBeleg}){", "drole,setStammdaten,anfragen,onBeleg}){"],
  ["Liter = km × ${String(ft3()?(+sd.verbrauch||8):sd.verbrauch).replace(\".\",\",\")} l/100 (Bus ${String(+sd.verbrauchBus||12).replace(\".\",\",\")} l/100)", "Liter = km × ${ft3()?(+sd.verbrauch||8):sd.verbrauch} l/100 (Bus ${+sd.verbrauchBus||12} l/100)"],   // 8,5 mit Komma
  // Z2 (25.12.2026, Chef : « remis comme c'était avant ») : Ist-Zeiten wieder mit ihrer Zahl im Titel ; « Woche » in Kosten & Erlöse beginnt mit dieser Woche
  ["?<span style={{display:\"inline-block\",maxWidth:\"9em\",whiteSpace:\"normal\"}}>{tt(\"nicht berechenbar — Lohn fehlt\")}</span>:", "?tt(\"nicht berechenbar — Lohn fehlt\"):"],   // der Satz passt am Telefon in seine Spalte
  ["const[selW,setSelW]=useState(()=>{const i=weekIndexForDate(data,new Date());return (data.weeks[i]&&data.weeks[i].tag)||weekTags[0]||\"\";});", "const[selW,setSelW]=useState(weekTags[0]||\"\");"],
  ["t={`Ist-Zeiten bestätigen${` (${istOffen.length})`}`}", "t={`Ist-Zeiten bestätigen${istTeil.abweichend.length?` (${istTeil.abweichend.length})`:\"\"}`}"],
  // Z2 (25.12.2026) : eine im Plan anders geschriebene Person steht im Lohn unter ihrem Namen aus dem Personal (lib/namenAusPlan1225.js)
  [' import { mitNamenAusStamm } from "../lib/namenAusPlan1225.js";', ""],
  ["const all=useMemo(()=>mitNamenAusStamm(allEinsaetze(data),data.stammdaten).map(", "const all=useMemo(()=>allEinsaetze(data).map("],
  ["const monatsQuelle=useMemo(()=>mitNamenAusStamm(allEinsaetze(data),data.stammdaten).map(", "const monatsQuelle=useMemo(()=>allEinsaetze(data).map("],
  // Z2 (25.12.2026) : Kosten & Erlöse zeigt je Schicht den vollen Lohn, wie die Statistik (vollerLohn1225.js)
  [' import { mitVollemLohn } from "../modules/statistik/vollerLohn1225.js";', ""],
  ["const G0=useMemo(()=>buildGeld(data,fin,{fuelwk,rechnreg:regZ", "const G=useMemo(()=>buildGeld(data,fin,{fuelwk,rechnreg:regZ"],
  ["const G=useMemo(()=>mitVollemLohn(G0,data.stammdaten),[G0,data.stammdaten]);", ""],
  ["summe:SE}:R0,geld:G0,weeks", "summe:SE}:R0,geld:G,weeks"],
  ["SE.lohn-sum.lohn>0.5&&", "SE.lohn-sum.lohn>0.005&&"],
]);
// 24.12 (trains 24 et 25) : Personen ohne falsche Alarme (0f5c20c243f), geschlossener Monat (c1fc1d9d8c5), les lots Josan et Z3. Paires [aujourd'hui, avant], depuis 7eedd166187.
const ZUG25_APP = Object.freeze([
  // S2 (26.12, Zug 67b) : « Monat » öffnet den Monat, den Wily gerade genannt hat ; ohne ihn wie bisher
  ["monateMitDaten.includes(wilyMonat(\"monat\"))?wilyMonat(\"monat\"):", ""],
  ["abwesenheitWuenschen, wilyMonat", "abwesenheitWuenschen"],
  // K7 (26.12) : Baustellen & Kunden sagt « nicht gelesen », wenn die Liste der Rechnungen gefallen ist, statt « noch nichts eingegangen »
  ["tt(nichtAllesGeladen(\"state:rechnreg\")?\"nicht gelesen\":\"noch nichts eingegangen\")", "tt(\"noch nichts eingegangen\")"],
  // Zug 47 (25.12) : derselbe Wily in seiner Schublade und hinter der Stadt (fc620e482df, zwilling:wily_antwortet_1225, AUS) : <AssistentFrage> steht als `wily()` vor dem Rahmen, der Rahmen selbst ist Wort für Wort geblieben
  [" import { wilyStadtAn } from \"../modules/planspielFassung/josanStadt/wilyBruecke.js\";", ""],
  ["WilyStadt=faul(()=>import(\"../modules/planspielFassung/josanStadt/WilyStadt.jsx\")),", ""],
  // 25.12 (Z2) : der Rahmen steht seither als `tor(wily)` vor Wily ; zwei kurze Paare, weil eine Zeile dazwischen je nach Reihenfolge schon zurückgestellt ist
  ["      const tor=(wily)=>(<div className=\"jt-tor\"", "      return <div className=\"jt-tor\""],
  ["{wily()}</JosanTiroir>{view===\"mein_zwilling\"&&wilyStadtAn()&&<WilyStadt wily={wily}/>}</div>);\n      const wily=(mehr=null)=>(<AssistentFrage {...mehr} ki=", "\n          <AssistentFrage ki="],
  ["}/>);   /* S2 25.12 : le même Wily dans son tiroir et derrière la ville (josanStadt/WilyStadt.jsx) */\n      return tor(wily);\n    }}/>}", "}/>\n        </JosanTiroir>\n      </div>;}}/>}"],
  // Zug 47 (25.12) : vor jeder Geste im Material die Folge (2bc0e14b788, be52fc9fc42, zwilling:folgen_vor_geste_1224) ; Wily ändert einen Namen durch dieselbe Tür (74ba7fd6915)
  ["import { folgeFuer, folgeTun } from \"../modules/zwillingFolgen/folge.js\"; ", ""],
  ["import { umbenennenAnmelden } from \"../modules/stammdaten/umbenennenTuer.js\"; ", ""],
  ["umbenennenAnmelden(mitarbeiterUmbenennen);", ""],
  ["const invSpeichern=async(fo=null)=>{", "const invSpeichern=async()=>{"],
  ["toast(\"✓ \"+tt(\"Artikel gespeichert\"));folgeTun(fo);", "toast(\"✓ \"+tt(\"Artikel gespeichert\"));"],
  ["const fo=folgeFuer(\"mat_artikel_weg\",{artikelId:r.id},\"Löschen\"),rep=await frage({folgen:fo,", "const rep=await frage({"],
  ["toast(tt(\"Artikel entfernt\"));folgeTun(fo);", "toast(tt(\"Artikel entfernt\"));"],
  ["{invForm.id&&invForm._basis&&String(invForm.bestand)!==String(invForm._basis.bestand??\"\")&&String(invForm.bestand).trim()?<FolgenTor geste=\"haus\" folge={folgeFuer(\"mat_bestand\",{artikelId:invForm.id,bestand:invForm.bestand},\"Speichern\")} onTun={(fo) => {invSpeichern(fo);return true;}}/>:null}", ""],
  ["onClick={()=>invSpeichern()}", "onClick={invSpeichern}"],
  // ZWILLING-SMART-1 (25.12.2026) : nach der Anmeldung bleibt kein Dossier eines anderen Profils im Tab (dossierPutzen1225.js)
  ['import { dossierPutzen } from "../lib/zwilling/dossierPutzen1225.js"; ', ""],
  ["void dossierPutzen(verlaufAkteur());", ""],
  // Z2 (25.12.2026) : ein neuer Stundensatz rechnet auch auf dem Gerät neu, an dem er eingetragen wurde (konditionen.js#aufKonditionen)
  ["import { konditionenAnwenden, aufKonditionen, lohnMotorNachziehen }", "import { konditionenAnwenden, lohnMotorNachziehen }"],
  ["const abKond=aufKonditionen(()=>setData(d=>d?{...d,stammdaten:{...d.stammdaten}}:d));", ""],
  ["if(unsub)unsub();abKond();", "if(unsub)unsub();"],
  // Zug 42/43 : Wily lernt, Druckplan
  Object.freeze(["WilyLerntSchirm=faul(()=>import(\"../modules/assistent/lernt1224/WilyLerntSchirm.jsx\")); const ", ""]),
  Object.freeze(["{view===\"assistent\"&&(istAdmin(drole)||drole===\"chefin\")&&(()=>{try{return schalterAn(\"josan:wily_lernt_1224\")===true;}catch{return false;}})()&&<div data-anker=\"wily-lernt.tor\"><WilyLerntSchirm drole={drole} welt={{data}}/></div>}", ""]),
  Object.freeze(["printEinsatzplan }; export { ", ""]),
  // Zug 41b : zielImFeld, Ausfall vor Ort
  Object.freeze(["zielImFeld(z);", ""]),
  Object.freeze(["/* 23.12.2026 : A-Nr. / Projekt-Nr. saisie, les champs vides viennent du projet (planFelder1223.js) */ /* 24.12 : « War vor Ort » d'un Ausfall payé (lohn:ausfall_vor_ort_1224), jamais dans un mois clos */ const ausfallOrtSetzen=async(bi,d,je)=>{if(monatSperrt(d)||nurLesen)return;const vorher=week.blocks[bi]&&week.blocks[bi].days[d];const {ortSchreiben,ortVerlauf}=await import(\"../modules/einsatzsteuerung/ausfallOrtSchreiben.js\");mut(w=>{const X=w.blocks[bi]&&w.blocks[bi].days[d];if(X)ortSchreiben(X,je);});logEreignis({...ortVerlauf({week,bi,d,vorher,je}),aktion:\"ausfall_vor_ort\"}).catch(err=>console.warn(\"[plan] Verlauf\",err));}; const setNummer=async(bi,d,f,v)=>{await setDay(bi,d,f,v);if(nurLesen||!clean(v))return;const tg=week.blocks[bi]&&week.blocks[bi].days[d];await planAusProjekt({tag:tg,feld:f,wert:v,tt,melden:(t)=>toast(t),schreiben:(neu)=>{mut(w=>{const D=w.blocks[bi]&&w.blocks[bi].days[d];if(!D||clean(D[f])!==clean(v))return;for(const k of Object.keys(neu))if(!clean(D[k]))D[k]=neu[k];});Object.keys(neu).forEach(k=>uebMerken(bi,d,\"info:\"+k));}});}; ", ""]),
  // Zug 40/41 (24.12.2026) : Kontrollkarten im Kasten (K7), War vor Ort und Kurzarbeit/Schlechtwetter (lohn:ausfall_*_1224), Antwort « beides gespeichert »
  Object.freeze([", beidesGespeichertSatz, konflikteImKasten", ""]),
  Object.freeze(["AusfallVorOrt=faul(()=>import(\"../modules/einsatzsteuerung/components/AusfallVorOrt.jsx\"),{still:true}); const ", ""]),
  Object.freeze([", AUSFALL_MOTIVE } from \"../lib/funktionen.js\"; /* eslint-enable no-unused-vars */ import { ausfallMotiveAn } from \"../modules/lohn/ausfallMotiv1224.js\";", " } from \"../lib/funktionen.js\"; /* eslint-enable no-unused-vars */"]),
  Object.freeze(["{const beides=beidesGespeichertSatz(r);if(beides&&toast)toast(tt(beides));}", ""]),
  Object.freeze(["/* 23.12.2026 : A-Nr. / Projekt-Nr. saisie, les champs vides viennent du projet (planFelder1223.js) */ /* 24.12 : « War vor Ort » d'un Ausfall payé (lohn:ausfall_vor_ort_1224), jamais dans un mois clos */ const ausfallOrtSetzen=async(bi,d,je)=>{if(monatSperrt(d)||nurLesen)return;const vorher=week.blocks[bi]&&week.blocks[bi].days[d];const {ortSchreiben,ortVerlauf}=await import(\"../modules/einsatzsteuerung/ausfallOrtSchreiben.js\");mut(w=>{const X=w.blocks[bi]&&w.blocks[bi].days[d];if(X)ortSchreiben(X,je);});logEreignis(ortVerlauf({week,bi,d,vorher,je})).catch(err=>console.warn(\"[plan] Verlauf\",err));}; const setNummer=async(bi,d,f,v)=>{await setDay(bi,d,f,v);if(nurLesen||!clean(v))return;const tg=week.blocks[bi]&&week.blocks[bi].days[d];await planAusProjekt({tag:tg,feld:f,wert:v,tt,melden:(t)=>toast(t),schreiben:(neu)=>{mut(w=>{const D=w.blocks[bi]&&w.blocks[bi].days[d];if(!D||clean(D[f])!==clean(v))return;for(const k of Object.keys(neu))if(!clean(D[k]))D[k]=neu[k];});Object.keys(neu).forEach(k=>uebMerken(bi,d,\"info:\"+k));}});}; ", ""]),
  Object.freeze(["{D.status===\"Ausfallschicht bezahlt\"&&<AusfallVorOrt b={b} d={d} datum={dd} nurLesen={nurLesen} onAntwort={(je)=>ausfallOrtSetzen(bi,d,je)}/>}", ""]),
  Object.freeze(["[(zeigen)=>konflikteDerWoche(planKonflikte,week.tag).length>0&&<div data-anker=\"plan-konflikte-tuer\"><PlanKonflikte zeigen={zeigen} konflikte={konflikteDerWoche(planKonflikte,week.tag)", "planKonflikte&&planKonflikte.tag===week.tag&&<div data-anker=\"plan-konflikte-tuer\"><PlanKonflikte konflikte={planKonflikte.liste"]),
  Object.freeze(["].map(karte=><React.Fragment key=\"plan-konflikte\">{/* 24.12 K7 : une seule carte, dans la page ou dans la feuille du Kasten */}{!konflikteImKasten(openBi!=null&&week.blocks[openBi])&&karte(false)", ""]),
  Object.freeze(["konflikteImKasten(true)&&karte(true)}{renderKasten(week.blocks[openBi],openBi)}</div>}</React.Fragment>)", "renderKasten(week.blocks[openBi],openBi)}</div>"]),
  Object.freeze([",[teMotiv,setTeMotiv]=useState(\"\"),[teStd,setTeStd]=useState(\"8\"),motivAn=ausfallMotiveAn();   /* 24.12 lohn:ausfall_motive_1224 : Kurzarbeit, Schlechtwetter */", ";"]),
  Object.freeze(["Motiv&&!(+teStd>0&&+teStd<=24)){toast(tt(\"Stunden je Tag: 0,5 bis 24\"),\"err\");return;}if(teTyp===\"urlaub\"&&!teMotiv", "Typ===\"urlaub\""]),
  Object.freeze(["...(teMotiv?{art:teMotiv,stundenProTag:+teStd}:{}),", ""]),
  Object.freeze(["teMotiv||(ANTRAG_META[teTyp]&&ANTRAG_META[teTyp].label)||\"Antrag\"});}catch(e){console.warn(\"[antraege] Wirkung\",e);toast(tt(\"Erfasst — Folgeschritte nicht vollständig\")+\": \"+tt(schreibFehlerText(e)),\"warn\");}}else await abwesenheitWirkung({vorher:null,nachher:neu,antraege:tor.antraege,...wirkungKontext(),herkunft:\"telefon\",label:teMotiv||", "(ANTRAG_META[teTyp]&&ANTRAG_META[teTyp].label)||\"Antrag\"});}catch(e){console.warn(\"[antraege] Wirkung\",e);toast(tt(\"Erfasst — Folgeschritte nicht vollständig\")+\": \"+tt(schreibFehlerText(e)),\"warn\");}}else await abwesenheitWirkung({vorher:null,nachher:neu,antraege:tor.antraege,...wirkungKontext(),herkunft:\"telefon\",label:"]),
  Object.freeze(["setTeMotiv(\"\");setTeTyp(\"krank\");setTeStd(\"8\");", ""]),
  Object.freeze(["Motiv||teTyp} onChange={e=>{const v=e.target.value,m=v===\"krank\"||v===\"urlaub\"?\"\":v;setTeMotiv(m);setTeTyp(m?\"urlaub\":v);}", "Typ} onChange={e=>setTeTyp(e.target.value)"]),
  Object.freeze(["{motivAn&&AUSFALL_MOTIVE.map(m=><option key={m.id} value={m.name}>{tt(m.name)+\" (\"+tt(\"zahlt die Firma nicht\")+\")\"}</option>)}", ""]),
  Object.freeze(["{teMotiv&&<label>{tt(\"Stunden je Tag\")}<ZahlFeld className=\"inp\" punktIstDezimal value={teStd} aria-label={tt(\"Stunden je Tag\")} onChange={e=>setTeStd(e.target.value)}/></label>}", ""]),
  // COORD Zug 38/39 (24.12.2026) : Zwilling Ersatz (Leihe), Cockpit (Absage passée, abwesend), Wily (verf, antraege, dokumente), Wochenplan (keine Zahl solange gelesen wird)
  Object.freeze(["verf:()=>props.verf,antraege:()=>props.antraege,dokumente:()=>({maDokumente:vwAssistent.maDokumente,dokumentTypen:vwAssistent.dokumentTypen,qualis:props.qualis,schulungen:vwAssistent.schulungen}),drole})}/></div>}", "drole})}/></div>}"]),
  Object.freeze(["verf:()=>props.verf,antraege:()=>props.antraege,dokumente:()=>({maDokumente:vwAssistent.maDokumente,dokumentTypen:vwAssistent.dokumentTypen,qualis:props.qualis,schulungen:vwAssistent.schulungen}),drole})}/>\n", "drole})}/>\n"]),
  Object.freeze(["filter(e=>!abwC(e)).", ""]),
  Object.freeze(["abwC(e)&&<span className=\"wchip amber\">{tt(\"abwesend\")}</span>}{", ""]),
  // A5 26.12 : auf der Lage kommt diese Zeile nach den Zahlen (lib/nachDerLage.js)
  Object.freeze(["import { NachDerLage } from \"../lib/nachDerLage.js\"; import PlatzHalter from \"../components/PlatzHalter.jsx\";", ""]),
  Object.freeze(["<>{view===\"lage\"&&<PlatzHalter name=\"scheine\"/>}<NachDerLage zuerst an={view===\"lage\"} laden={ScheineEnde.vorladen}><ScheineEnde ", "<ScheineEnde "]), Object.freeze(["go(\"dokumente\"):null}/></NachDerLage></>}", "go(\"dokumente\"):null}/>}"]),
  // Z3 24.12 : la ligne « Scheine enden am … » en tête de trois écrans
  Object.freeze(["MatPapierkorb from \"../modules/material/components/Papierkorb1224.jsx\"; import { KORB_SATZ as MAT_KORB_SATZ, papierkorbAn as matKorbAn } from \"../modules/material/papierkorb1224.js\"; import ", ""]),
  Object.freeze(["const SCHEINE_WO=[\"lage\",\"cockpit\",\"mein_zwilling\"],SCHEINE_WER=[\"verwaltung\",\"einsatzleiter\",\"chefin\",\"master\"],ScheineEnde=faul(()=>import(\"../modules/verwaltung/components/ScheineEnde.jsx\"),{still:true});", ""]),
  Object.freeze(["anker)zumAnker(z.anker);/* Z0 24.12 : une cible avec une ancre (Wily, « à la bonne ligne ») y mène ; elle était perdue ici */if(z.", ""]),
  Object.freeze(["SCHEINE_WO.includes(view)&&SCHEINE_WER.includes(drole)&&<ScheineEnde weeks={data.weeks} mitarbeiter={data.stammdaten.mitarbeiter} drole={drole} onListe={allow.includes(\"dokumente\")?()=>go(\"dokumente\"):null}/>}{", ""]),
  Object.freeze(["if(matKorbAn())zeilen.push(tt(MAT_KORB_SATZ));else{", ""]),
  Object.freeze(['Dieser Schritt ist unwiderruflich."));}', 'Dieser Schritt ist unwiderruflich."));']),
  Object.freeze(["<MatPapierkorb art=\"artikel\" mat={mat} akteur={verlaufAkteur()?.name||\"Material\"} rolle={drole||null} schreibRechte={(data&&data.stammdaten&&data.stammdaten.schreibrechte)||null} toast={toast} nurLesen={!kannMaterial}/>", ""]),
  // 24.12 (train 36) : une cible exacte passe par oeffneZiel ; deux ancres du Kraftstoff
  Object.freeze(["ziel&&ziel.genau&&rechtNochDa()&&allow.includes(v)){oeffneZiel({...ziel,genau:false,view:v});return true;}/* FONCTIONS-1 24.12 : une cible exacte (la personne, la Schicht) passe par la porte qui sait la poser */if(", ""]),
  Object.freeze(["data-anker=\"kraftstoff.auswertung\" ", ""]),
  Object.freeze(["data-anker=\"kraftstoff.verlauf\" ", ""]),
  // 24.12 (beb5abd63c0, 0a96b9aa34c) : les ordres du Mitarbeiter à Wily, et un « Ja » donné sans réseau part seul
  // K7 (25.12.2026) : une seule lecture de state:ln à l'ouverture (src/lib/lnStartWert1225.js)
  Object.freeze([" import { lnStartWertSetzen } from \"../lib/lnStartWert1225.js\";", ""]),
  Object.freeze(["lnStartWertSetzen(queryClient,vLn,frischGelesen(\"state:ln\"));   // 25.12 : une seule lecture de state:ln à l'ouverture", ""]),
  // 25.12 (perf:ma_erstes_bild_1225) : la bande du bas du Mitarbeiter attend que l'écran soit peint
  Object.freeze(["import NachErstemBild from \"../lib/nachErstemBild1225.jsx\"; ", ""]),
  Object.freeze(["<NachErstemBild>{()=>maBand(true)}</NachErstemBild>", "{maBand(true)}"]),
  Object.freeze(["JaWarten=faul(()=>import(\"../modules/assistent/components/JaWarten1224.jsx\"),{still:true}); const ", ""]),
  Object.freeze(["!nurLesen&&<JaWarten name={name} toast={toast} tueren={{maKern:{name,me,nurLesen,data,submit,mutiereAnwesen,verf,setVerf,mutiereStammdaten,setIst,setConf,setMsgs:setMsgsSicht,material:maMat}}}/>}{/* MA-3 24.12 : un « Ja » donné sans réseau part seul, sur tous les onglets */}{", ""]),
  Object.freeze([",ma:{weeks:data.weeks,stammdaten:data.stammdaten||null,stamm:(data.stammdaten&&data.stammdaten.mitarbeiter)||null,name,maId:(me&&me.id)||null,nurLesen,antraege,ist,anwesen,material:maMaterialJeKasten,frei:(w)=>schichtFreigegeben({tag:w.tag,monday:w.monday,name,waState}),fehlt:(d)=>!!(abs&&isAbsent(abs,name,d))}", ""]),
  Object.freeze([",maKern:{name,me,nurLesen,data,submit,mutiereAnwesen,verf,setVerf,mutiereStammdaten,setIst,setConf,setMsgs:setMsgsSicht,material:maMat}", ""]),
  // 24.12 (1cbf138d3e9) : fünf Tage auf einmal entfernt, eine Meldung
  Object.freeze([" import { entferntSammler } from \"../lib/entferntSammeln1224.js\";", ""]),
  Object.freeze(["const entferntMelden=useRef(null);if(!entferntMelden.current)entferntMelden.current=entferntSammler();", ""]),
  Object.freeze(["if(!entferntMelden.current.wartet())", ""]),
  Object.freeze(["entferntMelden.current(clean(altName),imp,toast,tt);   /* 24.12 : fünf Tage auf einmal, eine Meldung (lib/entferntSammeln1224.js) */", "toast(`${imp.titel} — ${imp.folgen.map(f=>tt(f.text)).join(\" · \")}`,\"warn\");"]),
  // 24.12 (8f798c3edf1) : Wily öffnet den Artikel, dem ein Preis fehlt ; der Bestand springt dorthin
  Object.freeze(["import { artikelZielOffen, artikelZielNehmen, artikelPreisZeigen } from \"../modules/material/artikelZiel1224.js\"; ",""]),
  Object.freeze(["useEffect(()=>{if(artikelZielOffen())setSeg(\"bestand\");const a=kannMaterial&&artikelZielOffen()&&(mat.inventar||[]).find(x=>x&&x.id===artikelZielOffen());if(a){artikelZielNehmen();setInvForm({...a,mindest:a.mindest??\"\",preis:a.preis||\"\",_basis:a});artikelPreisZeigen();}},[mat.inventar,kannMaterial]); ",""]),
  Object.freeze([" data-artikel-preis=\"\"",""]),
  // JUMEAU-2 (40951644295, 24.12) : « Öffnen » de « Rechnung fehlt » ouvre la semaine de la carte ; ligne existante complétée
  Object.freeze(["if(v===\"plan\"&&ziel&&ziel.regel===\"rechnung_fehlt\"&&/^\\d{4}-\\d{2}-\\d{2}$/.test(ziel.tag||\"\")){const zi=weekIndexForDate(data,new Date(ziel.tag+\"T12:00:00\"));if(zi>=0)setWi(zi);}/* JUMEAU-2 24.12 : « Öffnen » de « Rechnung fehlt » ouvre la semaine de la carte, pas la semaine en cours */",""]),
  // 24.12 (train 27) : factures sans semaine (JUMEAU-2), fausses alertes (Z2)
  ["mport(\"../lib/ketten/repository.js\")).kettenRepository.listeMitBedingungen()});", "mport(\"../lib/ketten/repository.js\")).kettenRepository.liste()});"],
  [")){setView(v);setTabZiel(tabZielFuer(v,ziel,allow));if(v===\"plan\"&&ziel&&ziel.regel===\"rechnung_fehlt\"&&/^\\d{4}-\\d{2}-\\d{2}$/.test(ziel.tag||\"\")){const zi=weekIndexForDate(data,new Date(ziel.tag+\"T12:00:00\"));if(zi>=0)setWi(zi);}/* JUMEAU-2 24.12 : « Öffnen » de « Rechnung fehlt » ouvre la semaine de la carte, pas la semaine en cours */if(v===\"stamm\"&&stammdatenStartSucheAn()&&stammStartSetzen(ziel))zum", ")){setView(v);setTabZiel(tabZielFuer(v,ziel,allow));if(v===\"stamm\"&&stammdatenStartSucheAn()&&stammStartSetzen(ziel))zum"],
  Object.freeze([", lnManagementListe",""]),
  Object.freeze(["usePersonenLageMelden } from \"../modules/abwesenheit/usePersonenLage1224.js\"; import { personenLage } from \"../modules/abwesenheit/trittAn1224.js\"; import { ",""]),
  Object.freeze(["import { useOhneGeschlosseneMonate } from \"../modules/zeitbefund/ohneGeschlossen1224.js\";",""]),
  Object.freeze([",{rolle:session&&session.drole});\n  },[zeitbefunde,data&&data.weeks,anwesen,ist,durchfuehrung,antraege,conf2,session&&session.drole",");\n  },[zeitbefunde,data&&data.weeks,anwesen,ist,durchfuehrung,antraege,conf2"]),
  Object.freeze(["st lohnIstRoh","st lohnIstAbweichung"]),
  Object.freeze(["const lohnIstAbweichung=useOhneGeschlosseneMonate(lohnIstRoh);   // Z4 24.12 : ein abgeschlossener Monat meldet keine Abweichung mehr",""]),
  Object.freeze(["//  24.12.2026 — UNE SEULE RÈGLE. Ce compteur refaisait la sienne et se\n  //  trompait : il disait « LN fehlt » pour un jour déjà couvert par le\n  //  Leistungsnachweis d'un autre jour (Zeitraum), et pour un Kasten où\n  //  personne n'est posé. Il lit maintenant la liste du LN-Management :\n  //  `lnStand` « fehlt » = la Schicht est finie et rien n'est là, ou le\n  //  Nachweis est refusé. Le menu, la Lage et le module disent le même\n  //  nombre. `minuteTick` : une Schicht qui finit entre au compte sans\n  //  attendre que l'écran change pour une autre raison.\n  //  Banc : src/__tests__/alarm-wahr-personen-1224/\n  const lnKoepfe=useLnDokumente(liestLnDokumente(drole)),lnSd=(data&&data.stammdaten)||null;const lnOffen=useMemo(()=>week?lnManagementListe(week,props.lnState||{},lnSd,lnKoepfe).filter(e=>e.nachweisPflichtig&&e.lnStand===\"fehlt\").length:0,[week,props.lnState,lnSd,lnKoepfe,minuteTick]","const lnOffen=(()=>{if(!week)return 0;let n=0;\n    week.blocks.forEach((b,bi)=>{\n      const box=(props.lnState||{})[`${week.tag}|${bi}|box`];\n      for(let d=0;d<7;d++){const D=b.days[d];\n      if(!(tagGeplant(D)))continue;\n      if(clean(D.status)===\"Storniert\")continue;\n      if(isX(D.ln))continue;\n      if(box&&box.bestaetigt)continue;if(!lnSchichtBeendet(D,dayDate(week.monday,d)))continue;\n      const rec=lnRecMitInhalt((props.lnState||{})[lnKey(week.tag,bi,d)]);\n      if(!rec||rec.st===\"abgelehnt\")n++;}});return n;})("]),
  Object.freeze(["usePersonenLageMelden({antraege,mitarbeiter:data.stammdaten&&data.stammdaten.mitarbeiter});",""]),
  Object.freeze([" import { useLnDokumente, liestLnDokumente } from \"../modules/ln/useLnDokumente1225.js\";", ""]),   // Z1 25.12
  Object.freeze([",personenLage()],{wer:drole});const pflichtMenue=useSpaeter(()=>brauchtQuelle(drole,[\"pflichtVorEinsatz\"])?pflichtVorEinsatzFuerSchale({verwaltung:vwSchale,stammdaten:data.stammdaten,weeks:data.weeks,jetzt:new Date()}):undefined,[drole,vwSchale,data.stammdaten,data.weeks,personenLage()","],{wer:drole});const pflichtMenue=useSpaeter(()=>brauchtQuelle(drole,[\"pflichtVorEinsatz\"])?pflichtVorEinsatzFuerSchale({verwaltung:vwSchale,stammdaten:data.stammdaten,weeks:data.weeks,jetzt:new Date()}):undefined,[drole,vwSchale,data.stammdaten,data.weeks"]),
  Object.freeze(["(e)<=bis&&geplanteSchicht(e)","(e)<=bis&&clean(e.status)!==\"Storniert\""]),
  Object.freeze([" onMonat={(m)=>go(allow.includes(\"lohnauto\")?\"lohnauto\":\"monat\",{tab:\"monat\",monat:m})}",""]),
  Object.freeze(["weeksJetzt=useRef(null);weeksJetzt.current=data.weeks;   /* 24.12 : l'ordre venu de Josan relit si la semaine copiée est là */ const ", ""]),   // un seul Ja dans Wily (4e7ef92ba20) : Tag et Woche kopieren par les mêmes portes, l.6959
  Object.freeze(["return eintraege.length>0;};   /* 24.12 : `true` quand quelque chose est écrit (lu par l'ordre venu de Josan) */", "};"]),   // un seul Ja dans Wily (4e7ef92ba20) : Tag et Woche kopieren par les mêmes portes, l.8301
  Object.freeze([",opt)=>{const b=week.blocks[bi];if(!b)return;const bogen={bi,von,ziele,teile:{infos:true,team:true,material:true},modi:Object.fromEntries(ziele.map(d=>[d,zielBelegt(b,d)?\"\":DUP_MODUS.UEBERSCHREIBEN]))}; /* 24.12 (« un seul Ja suffit dans Josan ») : le Ja déjà donné et aucune décision ouverte (aucun jour cible occupé) : la même `dupAusfuehren` que le bouton « Duplizieren », avec toutes ses gardes. Un jour cible occupé : la feuille s'ouvre et demande, comme toujours. */ if(opt&&opt.ja&&ziele.length&&ziele.every(d=>bogen.modi[d])){let nein=null;return frischDann(week,()=>dupAusfuehren(bogen),(t)=>{nein=tt(t);toast(nein,\"warn\");}).then((ok)=>ok===true?true:(nein||tt(\"Der Plan hat Nein gesagt: Der Grund steht dort.\")));} setDupBogen(bogen);}}   /* S6 : la même feuille que « Tag duplizieren », jours déjà choisis */ onWocheKopieren={nurLesen?null:()=>{const m=revDate(week&&week.monday);if(!m)return tt(\"Diese Woche hat kein Datum.\");const n=new Date(m);n.setDate(m.getDate()+7);const zt=weekTagFor(n); if(data.weeks.some(x=>x.tag===zt)){toast(tt(\"Zielwoche existiert bereits\"),\"warn\");return tt(\"Zielwoche existiert bereits\");} copyWeek(wi,tuerFuerName);return new Promise(res=>setTimeout(()=>res((weeksJetzt.current||[]).some(x=>x.tag===zt)?true:tt(\"Der Plan hat die Woche nicht kopiert. Der Grund steht dort.\")),700));}", ")=>{const b=week.blocks[bi];if(!b)return;setDupBogen({bi,von,ziele,teile:{infos:true,team:true,material:true},modi:Object.fromEntries(ziele.map(d=>[d,zielBelegt(b,d)?\"\":DUP_MODUS.UEBERSCHREIBEN]))});}}   /* S6 : la même feuille que « Tag duplizieren », jours déjà choisis */ onWocheKopieren={nurLesen?null:()=>copyWeek(wi,tuerFuerName)"]),   // un seul Ja dans Wily (4e7ef92ba20) : Tag et Woche kopieren par les mêmes portes, l.11339
  Object.freeze(["{/* 24.12.2026 (COORD, voix de Wily) : la page des licences des programmes servis avec l'app (public/lizenzen.html), tout en bas. AUS : rien. */(()=>{try{return schalterAn(\"josan:wily_stimme_1224\");}catch{return false;}})()&&<div className=\"fns\" data-anker=\"konto.lizenzen\" style={{marginTop:18,textAlign:\"center\"}}><a href=\"/lizenzen\" target=\"_blank\" rel=\"noopener\" style={{color:\"inherit\",textDecoration:\"underline\",textUnderlineOffset:3,display:\"inline-block\",padding:\"10px 14px\"}}>{tt(\"Lizenzen\")}</a></div>}", ""]),   // Lizenzen, tout en bas de Konto (d91e0d1d502, josan:wily_stimme_1224), l.18127
  Object.freeze(["LohnAusAblage, NichtGelesen", "NichtGelesen"]),   // Statistik-Gegenprobe (543fa3d424b, 24.12.2026) : la paie prise dans la photo du mois se dit (l.584, 17527, 17538)
  Object.freeze(["<LohnAusAblage an={!!(SE&&erg&&erg[0]&&erg[0].ausAgregat)} lohn={SE?SE.lohn:null} anker=\"finanzen.lohn-aus-ablage\"/>", ""]),   // Statistik-Gegenprobe (543fa3d424b, 24.12.2026) : la paie prise dans la photo du mois se dit (l.584, 17527, 17538)
  Object.freeze(["SE.lohn-sum.lohn>0.005&&!(erg&&erg[0]&&erg[0].ausAgregat)&&<div", "SE.lohn-sum.lohn>0.005&&<div"]),   // Statistik-Gegenprobe (543fa3d424b, 24.12.2026) : la paie prise dans la photo du mois se dit (l.584, 17527, 17538)
  Object.freeze(["<LohnAusAblage an={!!(SE&&erg&&erg[0]&&erg[0].ausAgregat)} lohn={SE?SE.lohn:null} anker=\"finanzen.lohn-aus-ablage-zeit\"/>", ""]),   // Statistik-Gegenprobe (543fa3d424b, 24.12.2026) : la paie prise dans la photo du mois se dit (l.584, 17527, 17538)
  Object.freeze(["mode===\"monat\"&&SE&&!(erg&&erg[0]&&erg[0].ausAgregat)?", "mode===\"monat\"&&SE?"]),   // Statistik-Gegenprobe (543fa3d424b, 24.12.2026) : la paie prise dans la photo du mois se dit (l.584, 17527, 17538)
  Object.freeze(["(r.name?`${r.name} (${tt(\"selbst gemeldet\")})`:tt(\"vom Mitarbeiter gemeldet\")", "tt(\"nicht gemessen\""]),   // N6 (24.12.2026, « nicht gelesen ») : die Quelle der Ist-Zeit nennt sich
  Object.freeze(["const fuelSelbst=useRef(\"\");useEffect(()=>{const k=fuelMissing.map(w=>w.tag).join(\"|\");if(!k||fuelSelbst.current===k||busyFuel||!setFuelwk||!darfSchreiben(\"kraftstoff\",drole||\"\",(sd&&sd.schreibrechte)||null))return undefined;return imLeerlauf(()=>{fuelSelbst.current=k;computeFuel();},1500);},[fuelMissing,busyFuel]);   /* N6 24.12 : die fehlenden Wochen rechnet der Schirm selbst, einmal je Stand ; ohne Schreibrecht Kraftstoff bleibt der Hinweis */", ""]),   // N6 (24.12.2026, « nicht gelesen ») : fehlende Kraftstoff-Wochen rechnen sich selbst
  Object.freeze([",ma:{weeks:data.weeks,stamm:(data.stammdaten&&data.stammdaten.mitarbeiter)||null,name,maId:(me&&me.id)||null,nurLesen,antraege,ist,material:maMaterialJeKasten,frei:(w)=>schichtFreigegeben({tag:w.tag,monday:w.monday,name,waState}),fehlt:(d)=>!!(abs&&isAbsent(abs,name,d))}})}/* JOSAN HANDELN 12 : ses ordres (assistent/voll1224/ma.js) */\n        tueren={{gehZu:(z)=>{if(!z)return;if(!z.dokument&&!z.tab&&!z.bereich&&!z.modal&&!z.weekTag&&z.block==null)return false;/* P083-W2 : une cible que cette porte ne sait pas ouvrir se dit (false = refus, auftragLauf) */if(z.dokument){setMaDokId(z.dokument);return;}if(z.bereich===\"kraftstoff\"){setTab(\"tank\");return;}if(z.tab)setTab(z.tab);if(z.bereich||z.modal)setAntrOeffne({bereich:z.bereich,modal:z.modal,t:Date.now()});if(z.weekTag){const i=data.weeks.findIndex(w=>w.tag===z.weekTag);if(i>=0)setWi(i);}if(z.block!=null&&z.tag!=null)setSchichtZiel({block:z.block,tag:z.tag,t:Date.now()});},...antragTuer({oeffne:(m)=>setModal(ANTRAG_TUER_ARTEN.includes(m)?m:\"urlaub\"),nurLesen:()=>nurLesen}),maKern:{name,me,nurLesen,data,submit,setIst,setConf,setMsgs:setMsgsSicht,material:maMat}","})}\n        tueren={{gehZu:(z)=>{if(!z)return;if(!z.dokument&&!z.tab&&!z.bereich&&!z.modal&&!z.weekTag&&z.block==null)return false;/* P083-W2 : une cible que cette porte ne sait pas ouvrir se dit (false = refus, auftragLauf) */if(z.dokument){setMaDokId(z.dokument);return;}if(z.bereich===\"kraftstoff\"){setTab(\"tank\");return;}if(z.tab)setTab(z.tab);if(z.bereich||z.modal)setAntrOeffne({bereich:z.bereich,modal:z.modal,t:Date.now()});if(z.weekTag){const i=data.weeks.findIndex(w=>w.tag===z.weekTag);if(i>=0)setWi(i);}if(z.block!=null&&z.tag!=null)setSchichtZiel({block:z.block,tag:z.tag,t:Date.now()});},...antragTuer({oeffne:(m)=>setModal(ANTRAG_TUER_ARTEN.includes(m)?m:\"urlaub\"),nurLesen:()=>nurLesen})"]),
  // Trains 35 et 36 (24.12) : le clic du coût manquant jusqu'au champ exact (819bbaba3ea, bf484a2d98b) pose deux repères Kraftstoff ; FONCTIONS-1 ouvre la cible exacte, sous le même contrôle du droit
  Object.freeze(["if(ziel&&ziel.genau&&rechtNochDa()&&allow.includes(v)){oeffneZiel({...ziel,genau:false,view:v});return true;}/* FONCTIONS-1 24.12 : une cible exacte (la personne, la Schicht) passe par la porte qui sait la poser */", ""]),
  Object.freeze([" data-anker=\"kraftstoff.auswertung\"", ""]),
  Object.freeze([" data-anker=\"kraftstoff.verlauf\"", ""]),
  Object.freeze([" import { handFensterLeihen } from \"../modules/planspiel1215/host/plan1222/hand/leihe.js\";", ""]),   // T5 lot 6c (24.12.) : la coque prête le plan au Zwilling depuis tout écran (zwilling:ersatz_stufe_1224)
  Object.freeze(["const bauen=(week)=>{const kontext=planungsKontext", "const kontext=planungsKontext"]),   // T5 lot 6c (24.12.) : la coque prête le plan au Zwilling depuis tout écran (zwilling:ersatz_stufe_1224)
  Object.freeze(["};return Object.assign(bauen(week),{fuer:bauen});   /* T5 lot 6c (24.12.) : le même jugement pour une autre semaine que celle à l écran */", ""]),   // T5 lot 6c (24.12.) : la coque prête le plan au Zwilling depuis tout écran (zwilling:ersatz_stufe_1224)
  Object.freeze(["handFensterLeihen({weeks:data.weeks,week,stammdaten:data.stammdaten,updateWeek:props.updateWeek,wocheFertig:props.wocheFertig,antraege:props.antraege,darf:planTuerDarf});useEffect(()=>()=>handFensterLeihen(null),[]);   /* T5 lot 6c (COORD, 24.12. 20:15) : le plan prêté au Zwilling depuis n importe quel écran du bureau ; clé zwilling:ersatz_stufe_1224 éteinte : rien */", ""]),   // T5 lot 6c (24.12.) : la coque prête le plan au Zwilling depuis tout écran (zwilling:ersatz_stufe_1224)
  // Train 37 (24.12), lu (A4) : la corbeille du Material (JUMEAU-3, sous sa clé, en lecture sans le droit) ; Z0 suit l'ancre d'une cible, l'écran déjà permis par go()
  Object.freeze([" import MatPapierkorb from \"../modules/material/components/Papierkorb1224.jsx\"; import { KORB_SATZ as MAT_KORB_SATZ, papierkorbAn as matKorbAn } from \"../modules/material/papierkorb1224.js\";", ""]),
  Object.freeze(["if(z.anker)zumAnker(z.anker);/* Z0 24.12 : une cible avec une ancre (Wily, « à la bonne ligne ») y mène ; elle était perdue ici */", ""]),
  Object.freeze(["if(matKorbAn())zeilen.push(tt(MAT_KORB_SATZ));else{", ""]),
  Object.freeze(["zeilen.push(tt(\"Dieser Schritt ist unwiderruflich.\"));}\n    // 17.09.2026 (Gate Sweep ⑤)", "zeilen.push(tt(\"Dieser Schritt ist unwiderruflich.\"));\n    // 17.09.2026 (Gate Sweep ⑤)"]),
  Object.freeze(["<MatPapierkorb art=\"artikel\" mat={mat} akteur={verlaufAkteur()?.name||\"Material\"} rolle={drole||null} schreibRechte={(data&&data.stammdaten&&data.stammdaten.schreibrechte)||null} toast={toast} nurLesen={!kannMaterial}/>", ""]),
  Object.freeze([",verf:()=>props.verf,antraege:()=>props.antraege,dokumente:()=>({maDokumente:vwAssistent.maDokumente,dokumentTypen:vwAssistent.dokumentTypen,qualis:props.qualis,schulungen:vwAssistent.schulungen}),drole})}/></div>}", ",drole})}/></div>}"]),   // S5/S2 (ad8840522bd, 24.12.) : Wily liest für das Einplanen auch Verfügbarkeit, Anträge und Nachweise ; Leser, keine Zeile mehr
  Object.freeze([",verf:()=>props.verf,antraege:()=>props.antraege,dokumente:()=>({maDokumente:vwAssistent.maDokumente,dokumentTypen:vwAssistent.dokumentTypen,qualis:props.qualis,schulungen:vwAssistent.schulungen}),drole})}/>", ",drole})}/>"]),   // dieselbe Tür im Tiroir
  Object.freeze(["v={heute.filter(e=>!abwC(e)).length}", "v={heute.length}"]),   // Cockpit (06c6707767b, 24.12.) : wer abwesend ist, zählt nicht als Einsatz
  Object.freeze(["{abwC(e)&&<span className=\"wchip amber\">{tt(\"abwesend\")}</span>}{e.kritisch", "{e.kritisch"]),   // und steht mit « abwesend » in der Zeile
]);
/** WILY-1224 (ordre du Chef, 24.12.) : l'assistant s'appelle Wily. LISTE FERMÉE des mots changés, par fichier (AssistentFrage.jsx : ses mots sont dans la liste générée de smart-assistent-1223) ; toute autre ligne reste rouge. */
export const WILY_1224 = Object.freeze({ "src/legacy/App.jsx": Object.freeze([
  // ZWILLING-SMART-2 (25.12, lot 45) : « Ablehnen » und « Zurücknehmen » sagen, wer im Plan bleibt
  Object.freeze(["import { ohneGrundOk } from \"../modules/antraege/ohneGrund.js\"; import { satzVorAblehnen, satzVorZurueck } from \"../modules/zwillingFolgen/bleibtImPlan1225.js\";", "import { ohneGrundOk } from \"../modules/antraege/ohneGrund.js\";"]),
  Object.freeze(["      details:satzVorAblehnen(a,data&&data.weeks)||undefined,eingabe:{label:tt(ohneGrundOk(a.typ)?\"Grund\":\"Grund der Ablehnung (geht an den Antragsteller)\"),", "      eingabe:{label:tt(ohneGrundOk(a.typ)?\"Grund\":\"Grund der Ablehnung (geht an den Antragsteller)\"),"]),
  Object.freeze(["                      details:[satzVorZurueck(a,data&&data.weeks),tt(stornoDetails(a))].filter(Boolean).join(\"\\n\"),", "                      details:tt(stornoDetails(a)),"]),
  Object.freeze(["details:st===\"genehmigt\"?[satzVorZurueck(a,data&&data.weeks),tt(stornoDetails(a))].filter(Boolean).join(\"\\n\"):undefined,gefahr:false,okLabel:tt(\"Ja, wieder öffnen\")", "details:st===\"genehmigt\"?tt(stornoDetails(a)):undefined,gefahr:false,okLabel:tt(\"Ja, wieder öffnen\")"]),
  Object.freeze(["`${r.faelle.length===1?\"1 Schicht steht\":`${r.faelle.length} Schichten stehen`} wieder auf „noch unsicher“: Jemand ist abwesend. Die Einsatzleitung weiß Bescheid.`,\"warn\"", "`${r.faelle.length} bestätigte Zuweisung(en) wegen Abwesenheit auf „noch unsicher“ gesetzt — Einsatzleitung benachrichtigt.`,\"err\""]),   // ZWILLING-SMART-2 (25.12, MA-TELEFON et COORD) : kein Rot, « Schichten » statt « Zuweisung(en) »
  Object.freeze(['["assistent","Wily",I.chat]', '["assistent","Josan-Assistent",I.chat]']),
  Object.freeze(['titel={tt("Wily denkt mit")} zahl={josanBeifahrer&&', 'titel={tt("Josan denkt mit")} zahl={josanBeifahrer&&']),
  Object.freeze(['titel={tt("Wily denkt mit")} zahl={josanBandZahl}', 'titel={tt("Josan denkt mit")} zahl={josanBandZahl}']),
  Object.freeze(['titel={tt("Frage an Wily")}', 'titel={tt("Frage an Josan")}']),
  // Z3 (25.12, essai avant la pose --tief) : une fiche sans nom ne s'écrit plus « undefined »
  Object.freeze(['${m.name||tt("eine Person ohne Namen")} Geburtstag', '${m.name} Geburtstag']),
  Object.freeze(['.map(q=>q.name?q:{...q,name:tt("ohne Bezeichnung")}).forEach(qq=>', '.forEach(qq=>']),
  Object.freeze(['„${z.kat||tt("ohne Art")}', '„${z.kat}']),
]), "src/modules/assistent/components/AssistentFrageSpaet.jsx": Object.freeze([
  Object.freeze(['htmlFor="assistent-eingabe">{tt("Frage an Wily")}', 'htmlFor="assistent-eingabe">{tt("Frage an Josan")}']),
  Object.freeze(['aria-label={tt("Frage an Wily")}', 'aria-label={tt("Frage an Josan")}']),
]) });

/** 25.12.2026 (Ordre du Chef) : pendant le démarrage, seulement le logo et « wird geladen » — trois passages d'App.jsx, rendus à leur état d'avant. */
export const START_BILD_APP = Object.freeze([
  Object.freeze(["planung.js\"; import LadeWache from \"../components/LadeWache.jsx\"; import StartBild from \"../components/StartBild.jsx\"", "planung.js\"; import PlanSpeicherWartet from \"../components/PlanSpeicherWartet.jsx\"; import LadeWache from \"../components/LadeWache.jsx\"; import StartLetzterPlan from \"../components/StartLetzterPlan.jsx\"; const BootWache=()=><LadeWache kompakt>{null}</LadeWache>"]),
  Object.freeze(["  const bootBild=()=><><AppStil css={css}/><LadeWache><StartBild app/></LadeWache></>;/* 25.12.2026 (Ordre du Chef) : pendant le démarrage, seulement le logo et « wird geladen », la même image que dans AuthGate.\n     Partis d'ici : « Plan-Speicher wird geladen … », la liste des dernières Schichten, le texte et les boutons d'attente.\n     Réseau vraiment coupé : un seul bouton, « Erneut versuchen » (components/LadeWache.jsx). */\n\n\n\nif(!loaded)return bootBild();", "  const bootBild=()=><div className=\"boot\"><AppStil css={css}/>\n    <div className=\"boot-c\">\n      <LinienLogo farbe=\"gold\" breite={200} className=\"boot-logo\"/>\n      <div className=\"boot-mark\"><b>JOSAN</b><i>COCKPIT</i></div>\n      <div className=\"boot-bar\"><span/></div>\n      <div className=\"boot-sub\">{tt(\"wird geladen\")}</div><PlanSpeicherWartet/><BootWache/><StartLetzterPlan konto={account}/>\n    </div></div>;if(!loaded)return bootBild();"]),
  Object.freeze(["  if(account&&!session&&screen!==\"profilwahl\")return bootBild();   // S5 24.12, für alle seit 25.12. : das Startbild bleibt stehen, bis die App gezeichnet ist\n\n\n\n\n\n\n\n\n", "  if(account&&!session&&screen!==\"profilwahl\")if(account.role===\"disposition\"&&!demoGlobal&&lageNeuAn())return bootBild();else/* S5 24.12 : im Büro bleibt das Startbild stehen, bis die App gezeichnet ist */\n    return(<div className=\"app-bg\"><AppStil css={css}/>{demoBanner}\n      {/* 05.09.2026, coquille premium — L'ATTENTE N'AVAIT AUCUNE FORME : un mot\n          gris pose en style EN LIGNE au milieu de l'ivoire, en #8894A2, soit\n          2,9:1 sur C.paper — le seul texte de cet ecran, et il etait sous le\n          plancher. Le MOT ne change pas ; il prend la surface de la maison\n          (.laedt) et le filet de l'ecran de demarrage, pour que la coquille se\n          reconnaisse d'un ecran a l'autre. */}\n      <div className=\"laedt\">{tt(\"Lädt …\")}\n        <span className=\"laedt-balken\" aria-hidden=\"true\"><span/></span></div></div>);"]),
]);
/** fa5eb8e7f24 (25.12.2026) : Wily weiß, welche Akte zum angemeldeten Konto gehört (« mein Team ») ; drei Aufrufe von <AssistentFrage>, sonst nichts. [heute, vorher, wie oft] ; andere Zahl : bleibt stehen, der Wächter wird rot. */
const EIGENE_AKTE_APP = Object.freeze([["akte:eigeneAkte({mitarbeiterId:props.account?.mitarbeiter_id,email:props.account?.email,mitarbeiter:data?.stammdaten?.mitarbeiter||[]}),", "", 2], ["akte:eigeneAkte({mitarbeiterId:account?.mitarbeiter_id,email:account?.email,mitarbeiter:data?.stammdaten?.mitarbeiter||[]}),", "", 1]].map(Object.freeze));
// FONCTIONS-2 · 25.12.2026 (ordre du Chef : la semaine change chaque onglet) — Abwesenheiten › Zeiterfassung : la semaine ne s'y choisissait pas. [neuf, d'hier, combien de fois] ; tous ou aucun, sinon lève.
export const KOPF_WOCHE_1225 = Object.freeze({ "src/legacy/App.jsx": Object.freeze([
  Object.freeze(["{abwVolet===\"zeit\"&&week&&<div className=\"no-print\" data-anker=\"abw-woche\" style={{width:\"min(100%,30rem)\",marginBottom:\"var(--sp-2)\"}}><WeekPicker data={data} wi={wi} setWi={setWi}/></div>}", "", 1]),
  /* Kosten & Erlöse : « Zeit & Trend » nennt die gewählte Woche */
  Object.freeze(["{mode===\"woche\"&&proWoche.some(w=>w.tag===selW)&&<div className=\"hint\" data-anker=\"finanzen.trend-woche\">{tt(\"Gewählte Woche\")} {selW}: <b>{stunden((proWoche.find(w=>w.tag===selW)||{}).h||0)}</b> {tt(\"Die Tabelle und die Kurve zeigen alle Monate und Wochen.\")}</div>}", "", 1]),
]) });
function ohneKopfWoche(pfad, quelle) {
  const liste = KOPF_WOCHE_1225[pfad] || [], n = liste.map(([neu]) => quelle.split(neu).length - 1); if (n.every((x) => x === 0)) return quelle;
  if (n.some((x, i) => x !== liste[i][2])) throw new Error(`NON PROUVÉ : ${pfad} : complément « semaine du haut » trouvé ${n.join(", ")} fois`);
  return liste.reduce((t, [neu, alt]) => t.split(neu).join(alt), quelle);
}
/** 26.12.2026 (réunion du train 62) : le compte réel sous la session MA (refusVorab1218.js), et le Wörterbuch qui se lit sans s'écrire hors de l'Administrator (SMART-1). */
const REUNION_1226_APP = Object.freeze([[" import { woerterbuchDarf } from \"../modules/smart/woerterbuchRepository.js\";", ""],
  [",...(account&&account.role&&account.role!==\"mitarbeiter\"?{kontoRolle:account.role}:account&&account.role&&!account.mitarbeiter_id?{kontoOhneAkte:true}:{})});/* 26.12.2026 : le compte réel sous la session MA (refusVorab1218.js, MA_KONTO).", "});/*"],
  ["!woerterbuchDarf(drole)", "false"]]);
/** Z4 (26.12, clé smart:radar_1226) : « Öffnen » du Compliance-Radar ouvre le dossier de la Baustelle (smart/lageAkte.js, chargé au clic) ; `akteVon` ne vient que clé allumée. */
const Z4_RADAR_APP = Object.freeze([["onGehZu={(z)=>z.akteVon?import(\"../modules/smart/lageAkte.js\").then((m)=>m.akteTuer(z,data&&data.weeks)||lageGeh(z),()=>lageGeh(z)):lageGeh(z)}", "onGehZu={lageGeh}"]]);
/** SMART-1 (26.12, 80a48280ab9) : la Lage, la bande et l'app du Mitarbeiter lisent les ordres de CETTE personne, chacun une fois (lib/assistent/auftraege.js#auftraegeMein). [aujourd'hui, avant, nombre d'endroits] : tous, ou aucun (révision d'avant). */
const AUFTRAEGE_MEIN_APP = Object.freeze([[" auftraegeMein as smartAuftraegeMein,", "", 1],
  ["smartAuftraegeMein(smartAuftraegeLesen(smartSpeicher()),akteurPerson(verlaufAkteur()))", "smartAuftraegeLesen(smartSpeicher())", 3],
  ["smartAuftraegeMein(smartAuftraegeLesen(smartSpeicher()),name)", "smartAuftraegeLesen(smartSpeicher())", 3]]);
function ohneAuftraegeMein(quelle) {
  const n = AUFTRAEGE_MEIN_APP.map(([neu]) => quelle.split(neu).length - 1); if (n.every((x) => x === 0)) return quelle;
  if (n.some((x, i) => x !== AUFTRAEGE_MEIN_APP[i][2])) throw new Error(`NON PROUVÉ : App.jsx : complément « Aufträge dieser Person » trouvé ${n.join(", ")} fois`);
  return AUFTRAEGE_MEIN_APP.reduce((t, [neu, alt]) => t.split(neu).join(alt), quelle);
}
export function vorParcours(pfad, quelle, { p7 = true, ohnePlanen = false, liste = PARCOURS_KOMPLEMENTE[pfad] || [] } = {}) {   // ohnePlanen : une révision d'AVANT S6-PLANEN (23.12) ; `liste` : les paires que porte une révision plus ancienne (ma-optionen)
  // 26.12 (MA-TELEFON) : ohne lesbare Zeit steht keine Zeit, nie « Invalid Date »
  if (pfad === "src/modules/chat/components/DispoChatFaeden.jsx") quelle = quelle.replace(' import { zeitOderLeer } from "../../../lib/zeitOderLeer.js";', "").replace('return zeitOderLeer(ts, (d) => d.toLocaleTimeString(activeLocale(), { hour: "2-digit", minute: "2-digit" }));', 'return new Date(ts).toLocaleTimeString(activeLocale(), { hour: "2-digit", minute: "2-digit" });');
  if (pfad === "src/legacy/App.jsx") quelle = ohneAuftraegeMein(Z4_RADAR_APP.reduce((t, [neu, alt]) => t.split(neu).join(alt), quelle));   // le plus récent d'abord
  if (pfad === "src/legacy/App.jsx") for (const [neu, alt] of REUNION_1226_APP) if (quelle.split(neu).length === 2) quelle = quelle.replace(neu, () => alt);   // das jüngste zuerst
  quelle = ohneKopfWoche(pfad, quelle);
  if (pfad === "src/legacy/App.jsx") for (const [neu, alt, n] of EIGENE_AKTE_APP) if (quelle.split(neu).length - 1 === n) quelle = quelle.split(neu).join(alt);   // das jüngste zuerst
  if (pfad === "src/legacy/App.jsx") for (const [neu, alt] of START_BILD_APP) if (quelle.split(neu).length === 2) quelle = quelle.replace(neu, () => alt);   // CSS-BUERO 25.12 : le plus récent d'abord
  if (/src\/legacy\/App\.jsx$/.test(pfad)) quelle = ohneDatumApp(quelle); else if (/etape5\/ZwillingModulBand\.jsx$/.test(pfad)) quelle = ohneDatumBand(quelle);
  if (pfad === "src/legacy/App.jsx") for (const [neu, alt] of EIN_EURO_APP) if (quelle.split(neu).length === 2) quelle = quelle.replace(neu, () => alt);   // Z2 25.12 : das jüngste zuerst
  if (pfad === "src/legacy/App.jsx") quelle = ohneZahlOeffnet(quelle);   // Z2 24.12 : das jüngste zuerst
  if (pfad === "src/legacy/App.jsx") quelle = ohneFadenApp(quelle);   // d'abord les plus récents : « Frag Wily » a déplacé des mots que d'autres paires citent
  if (pfad === "src/legacy/App.jsx") quelle = ohnePlattformApp(quelle);
  if (pfad === "src/legacy/App.jsx") quelle = ohneAbsageApp(quelle);
  if (pfad === "src/legacy/App.jsx") for (const [neu, alt] of ZUG25_APP) if (quelle.split(neu).length === 2) quelle = quelle.replace(neu, () => alt);
  if (pfad === "src/legacy/App.jsx") for (const [neu, alt] of [...LN_FREI_APP, ...STD_APP]) { const n = quelle.split(neu).length - 1; if (n > 1) throw new Error(`NON PROUVÉ : ${pfad} : « Std. » trouvé ${n} fois : ${neu.slice(0, 80)}`); quelle = quelle.replace(neu, () => alt); }
  if (pfad === "src/legacy/App.jsx") for (const [neu, alt] of K11_RECHNEN_APP) { const n = quelle.split(neu).length - 1; if (n > 1) throw new Error(`NON PROUVÉ : ${pfad} : complément K11 trouvé ${n} fois`); quelle = quelle.replace(neu, () => alt); }
  for (const [neu, alt] of WILY_1224[pfad] || []) if (quelle.split(neu).length === 2) quelle = quelle.replace(neu, () => alt);
  if (pfad === "src/legacy/App.jsx") for (const [neu, alt] of RESTES_APP) if (quelle.split(neu).length === 2) quelle = quelle.replace(neu, () => alt);   // d'abord les plus récentes : elles récrivent des lignes d'import que d'autres paires citent
  quelle = (MA3_QUELLE[pfad] || []).reduce((t, [neu, alt]) => (t.split(neu).length === 2 ? t.replace(neu, () => alt) : t), quelle);
  for (const [neu, alt] of Z5_NEUER_MA[pfad] || []) {
    const n = quelle.split(neu).length - 1;
    if (n > 1) throw new Error(`NON PROUVÉ : ${pfad} : complément Z5 trouvé ${n} fois : ${neu.slice(0, 80)}`);
    quelle = quelle.replace(neu, () => alt);
  }
  const ma3 = [...(pfad === "src/legacy/App.jsx" ? A6_LAGE_ALT : []), ...(MA3_SUITE[pfad] || [])].reduce((t, [neu, alt]) => (t.split(neu).length === 2 ? t.replace(neu, () => alt) : t), quelle);
  // A1 (de152eec4da) a posé son appel À L'INTÉRIEUR d'une ligne de la porte des automates : sa paire se retire avant elle (liste A1_APP)
  const [vorausNeu, vorausAlt] = A1_APP.find((p) => p[0].startsWith("VorausNachholen({weeks:")), voraus = pfad === "src/legacy/App.jsx" ? ma3.split(vorausNeu) : [ma3];
  if (voraus.length > 2) throw new Error(`NON PROUVÉ : ${pfad} : useVorausNachholen trouvé ${voraus.length - 1} fois`);
  let s = vorAutomatik(pfad, voraus.join(vorausAlt));
  if (pfad === "src/styles.js") {   // CSS-SOCLE (23.12) : lignes entières de CSS_STYLES, une fois chacune ou absentes (fichier d'avant)
    const nC = s.split(CSS_COCKPIT_1225[0]).length - 1;
    if (nC > 1) throw new Error(`NON PROUVÉ : styles.js : ligne « cockpit » trouvée ${nC} fois`);
    if (nC === 1) s = s.replace(CSS_COCKPIT_1225[0], () => CSS_COCKPIT_1225[1]);
    const z = s.split("\n");
    for (const [neu, alt] of CSS_STYLES) { const n = z.filter((x) => x === neu).length; if (n > 1) throw new Error(`NON PROUVÉ : styles.js : ligne trouvée ${n} fois`); if (n) z[z.indexOf(neu)] = alt; }
    s = z.join("\n");
  }
  // MA-3 a récrit les lignes de P7 dans le Profil : ses paires se retirent AVANT celles de P7 (réunion c4/app-gesamt-1223)
  if (pfad === "src/modules/ma-profil/ProfilMaquette.jsx") for (const [neu, alt] of MA3_PROFIL) {
    const n = s.split(neu).length - 1;
    if (n > 1) throw new Error(`NON PROUVÉ : ${pfad} : complément MA-3 trouvé ${n} fois : ${neu.slice(0, 80)}`);
    if (n === 1) s = s.replace(neu, () => alt);
  }
  for (const [neu, alt] of [...liste, ...((p7 && P7_KOMPLEMENTE[pfad]) || [])]) {
    if (ohnePlanen && [...PLANEN_KOMPLEMENTE_APP, ...TEXTE_APP].some((p) => p[0] === neu)) continue;
    const n = s.split(neu).length - 1;
    if (n !== 1) throw new Error(`NON PROUVÉ : ${pfad} : complément trouvé ${n} fois : ${neu.slice(0, 80)}`);
    s = s.replace(neu, () => alt);
  }
  for (const [neu, alt] of pfad === "src/legacy/App.jsx" ? [...ZS2_APP, ...Z2_ZAHLEN_APP, ...CSS_BUERO_APP, ...ERSATZ_OBEN_ERST, ...A4_UNGELESEN_APP, ...C2_JAHRESWECHSEL_APP, ...BAUSTELLE_GANZ_APP, ...SPERRE_APP, ...A4_APP, ...A6_APP, ...A6_ERST, ...A1_VOR_UNGELESEN, ...A4_UNGELESEN_APP, ...A1_APP, ...MA_APP, ...LN_APP, ...Z5_AUS_APP, ...Z5_AUS_ERST, ...Z4_HEUTE_APP, ...Z4_HEUTE_ERST, ...Z3_KRAFT_APP, ...A5_APP, ...A5_ERST, ...A2_APP, ...A3_APP, ...MA3_APP, ...ROLLEN16_APP, ...K11_APP, ...NEXT_APP] : []) {
    const n = s.split(neu).length - 1;
    if (n > 1) throw new Error(`NON PROUVÉ : ${pfad} : complément A1 trouvé ${n} fois : ${neu.slice(0, 80)}`);
    if (n === 1) s = s.replace(neu, () => alt);
  }
  for (const [neu, alt] of SPERRE_1223[pfad] || []) {
    const n = s.split(neu).length - 1;
    if (n > 1) throw new Error(`NON PROUVÉ : ${pfad} : complément C2-SPERRE trouvé ${n} fois : ${neu.slice(0, 80)}`);
    s = s.replace(neu, () => alt);
  }
  return s;
}

/** 25.12, Chef : « enleve l effet cockpit » (af13244c586). [la ligne d'aujourd'hui, le bloc d'avant ENTIER], mot pour mot ; une seule fois, ou absente (fichier d'avant). */
export const CSS_COCKPIT_1225 = Object.freeze([
  "/* 25.12.2026, Chef : « enleve l effet cockpit ». Le voile de bord, les coins de dalle et les montants du menu sont retires. */",
  [
    "@media screen and (min-width:1021px){",
    " .app-bg::after{content:\"\";position:fixed;inset:0;pointer-events:none;z-index:40;",
    "  border-radius:var(--kurve-rund);",
    "  box-shadow:",
    "   inset 0 1px 0 var(--kurve-licht),",
    "   inset 0 0 var(--kurve-tiefe) calc(var(--kurve-tiefe) / -5) var(--kurve-rand),",
    "   inset var(--kurve-seite) 0 var(--kurve-tiefe) calc(var(--kurve-seite) - var(--kurve-tiefe)) var(--kurve-rand),",
    "   inset calc(var(--kurve-seite) * -1) 0 var(--kurve-tiefe) calc(var(--kurve-seite) - var(--kurve-tiefe)) var(--kurve-rand)}",
    " .side::after{content:\"\";position:absolute;inset:0;pointer-events:none;",
    "  box-shadow:inset 0 1px 0 rgba(255,255,255,.10),inset 0 70px 90px -80px rgba(255,255,255,.09),inset 0 -90px 120px -110px rgba(0,0,0,.6)}",
    "}",
    "@media screen and (min-width:1900px){:root{--kurve-tiefe:180px;--kurve-seite:120px}}",
    "@media screen and (min-width:2400px){:root{--kurve-tiefe:220px;--kurve-seite:200px}}",
  ].join("\n"),
]);
// CSS-SOCLE (23.12, c4/app-css-socle-1223, lots 1 à 5, sans clé, mesurés : prets/CSS-SOCLE.md) : LISTE FERMÉE des lignes entières changées de src/styles.js,
// [ligne neuve, ligne d'avant] ; aucune ajoutée, aucune retirée. Tout autre écart reste rouge.
export const CSS_STYLES = Object.freeze([
  // JUMEAU-2 (03a420bbc8f, 25.12) : à la souris, un cadre serré ne coupe plus la date ouverte
  Object.freeze(["  min-width:0;padding:0;padding-inline:inherit;border-radius:inherit;box-sizing:border-box} @media (pointer:fine){.datum-feld.inp input[type=date]{min-height:0}} /* JUMEAU-2 25.12 : à la souris, un cadre serré (36 px) coupait la date ouverte en bas ; au doigt, 44 px restent */", "  min-width:0;padding:0;padding-inline:inherit;border-radius:inherit;box-sizing:border-box}"]),
  // Zug 43 (K7, 24.12) : le dégradé de l'image du Proprietaire vit dans la règle .side
  Object.freeze(["import { C, FONT_STACK, FONT_MONO, FS_SKALA, SEITE_SKALA, SEITE_VERLAUF } from \"./styles/tokens.js\"; import { TABLET_CSS } from \"./styles/tablet.js\"; import { QUALITAET_CSS } from \"./styles/qualitaet.js\";", "import { C, FONT_STACK, FONT_MONO, FS_SKALA, SEITE_SKALA } from \"./styles/tokens.js\"; import { TABLET_CSS } from \"./styles/tablet.js\"; import { QUALITAET_CSS } from \"./styles/qualitaet.js\";"]),
  Object.freeze([".side{background:${SEITE_VERLAUF};box-shadow:inset -1px 0 0 rgba(194,154,75,.16),6px 0 34px -20px rgba(0,0,0,.7);display:flex;flex-direction:column;padding:16px 12px;position:sticky;top:0;height:100vh;height:100dvh;z-index:30}", ".side{background:var(--navy);box-shadow:inset -1px 0 0 rgba(194,154,75,.16),6px 0 34px -20px rgba(0,0,0,.7);display:flex;flex-direction:column;padding:16px 12px;position:sticky;top:0;height:100vh;height:100dvh;z-index:30}"]),
  Object.freeze(["/* .side en sombre : le dégradé de jour vaut aussi la nuit (refonte/side.js, ordre du Chef du 24.12.) */", "[data-theme=dark] .side.no-print{background:linear-gradient(180deg,#141b26,#10141b)}"]),
  Object.freeze([".kf-entry.kf-entry.kf-entry.kf-entry.kf-entry{border-color:${C.primSoft};background:linear-gradient(180deg,#fff,${C.primPale})}", ".kf-entry{border-color:${C.primSoft}!important;background:linear-gradient(180deg,#fff,${C.primPale})!important}"]),
  Object.freeze(["[data-theme=dark] .kf-entry.kf-entry.kf-entry.kf-entry.kf-entry{background:#26221A;border-color:#4A3A1E}", "[data-theme=dark] .kf-entry{background:#26221A!important;border-color:#4A3A1E!important}"]),
  // Zug 41 (24.12) : l'image du Proprietaire, le dégradé de la barre quitte styles.js pour refonte/side.js
  Object.freeze([" .side.no-print{position:fixed!important;top:0;left:0;right:auto;bottom:0;width:86vw;max-width:21.5rem;height:100dvh;flex-direction:column!important;align-items:stretch;transform:translateX(-106%);transition:transform .32s cubic-bezier(.32,.72,0,1);z-index:9000;overflow:hidden;padding:0;box-shadow:none;border-top:none;gap:0}", " .side.no-print{position:fixed!important;top:0;left:0;right:auto;bottom:0;width:86vw;max-width:344px;height:100dvh;flex-direction:column!important;align-items:stretch;transform:translateX(-106%);transition:transform .32s cubic-bezier(.32,.72,0,1);z-index:9000;overflow:hidden;padding:0;box-shadow:none;border-top:none;gap:0;background:linear-gradient(184deg,#1A2740 0%,#152136 55%,#111B2E 100%)}"]),
  Object.freeze(["/* 24.12 : le dégradé de la barre vit dans refonte/side.js (--rf-nacht-verlauf), le même dans les deux thèmes */", "[data-theme=dark] .side.no-print{background:linear-gradient(180deg,#141b26,#10141b)}"]),
  // Zug 39 (Z3, 24.12) : deux règles sans élément à l'écran perdent leur marque de force ; le plafond de 99 tient
  Object.freeze(["  .m-dup{display:none}", "  .m-dup{display:none!important}"]),
  Object.freeze([" .side-foot .role-chip,.side-foot .mode-pill{display:none}", " .side-foot .role-chip,.side-foot .mode-pill{display:none!important}"]),
  // N6 (Z3, 24.12) : le résultat d'une mesure sous sa ligne dans le registre des Abweichungen
  Object.freeze([".nk-m-liste{overflow:hidden;list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:var(--sp-2)}", ".nk-m-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:var(--sp-2)}"]),
  Object.freeze([".nk-m-ok{background:var(--st-ok-fl);color:var(--st-ok)} .nk-m-e{order:1;flex:1 1 100%;min-width:0;overflow-wrap:break-word;color:var(--tx-muted)} .nk-m-e b{color:var(--tx-body);font-weight:600}", ".nk-m-ok{background:var(--st-ok-fl);color:var(--st-ok)}"]),
  Object.freeze([" .nk-m{align-items:flex-start;flex-direction:column} .nk-m-e{order:0}", " .nk-m{align-items:flex-start;flex-direction:column}"]),
  // Wily dans l'app du Mitarbeiter (6c7d0fb8339, 24.12) : un peu d'air entre la phrase et la liste ; remis sur la ligne d'avant (Z3)
  Object.freeze([".jab-vorschau,.jab-fehlt{margin:0;padding-left:var(--sp-4);display:flex;flex-direction:column;gap:var(--sp-1);color:var(--tx-body)}section.jab .jab-sub+dl{margin-top:var(--sp-2)}", ".jab-vorschau,.jab-fehlt{margin:0;padding-left:var(--sp-4);display:flex;flex-direction:column;gap:var(--sp-1);color:var(--tx-body)}"]),
  // S2 (24.12, 38cef096a40, h154) : Anträge sur tablette, le texte d'une demande n'est plus écrasé à côté du bouton ; nommé par Z5
  Object.freeze([".antr-item{display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid ${C.lineSoft};font-size:var(--fs-sm)}.antr-item{flex-wrap:wrap}.antr-item>.grow{flex:1 1 200px;min-width:min(100%,9rem)}", ".antr-item{display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid ${C.lineSoft};font-size:var(--fs-sm)}.antr-item>.grow{min-width:0}"]),
  // C2-UEBUNG O7 (9a447e04349, 24.12) : la case du coin reste au-dessus des noms qui défilent
  [".table-scroll .tbl td.b:first-child,.table-scroll .tbl th:first-child{position:sticky;left:0;z-index:1;background:#fff}.table-scroll .tbl thead th:first-child{z-index:3}", ".table-scroll .tbl td.b:first-child,.table-scroll .tbl th:first-child{position:sticky;left:0;z-index:1;background:#fff}"],
  // QM (49817e2dcfc) : la liste de choix d'une Abweichung n'a plus deux cadres ; `.jw` seul, le champ d'avant ne bouge pas
  Object.freeze([".nk-inp:focus-visible{outline:none;box-shadow:var(--ring)}.nk-inp.jw{border:0;padding:0;background:none;min-height:0}", ".nk-inp:focus-visible{outline:none;box-shadow:var(--ring)}"]),
  // le champ de Josan ne passe plus sous la barre du bas du téléphone (431 à 620 px)
  Object.freeze([".mobbar-platz{display:none}@media screen and (min-width:431px) and (max-width:620px){.mobbar-platz{display:block;height:calc(64px + var(--sicher-unten))} body:has(.mobbar) .ja-gross .ja-eingabe{bottom:calc(64px + var(--sicher-unten))} html[data-komm-voll] .mobbar-platz{display:none}}", ".mobbar-platz{display:none}@media screen and (min-width:431px) and (max-width:620px){.mobbar-platz{display:block;height:calc(64px + var(--sicher-unten))} html[data-komm-voll] .mobbar-platz{display:none}}"]),
  // A6 (b08e77a6d01) : le Lohn-Monat s'imprime en paysage ; Tutoriel : le compte se lit sans transparence
  Object.freeze([" .table-scroll,.tbl-wrap,.matrix-scroll,.shell .sec-b{max-height:none!important;overflow:visible!important;max-width:none} @page quer{size:A4 landscape}.app-bg:has([data-anker=lohnauto],[data-anker=lohnmonat],[data-anker=quartal]){page:quer} /* M8 21.11 (druck-tabellen, OUI M3) : tableaux larges entiers sur le papier, lohnauto et quartal en A4 paysage */", " .table-scroll,.tbl-wrap,.matrix-scroll,.shell .sec-b{max-height:none!important;overflow:visible!important;max-width:none} @page quer{size:A4 landscape}.app-bg:has([data-anker=lohnauto],[data-anker=quartal]){page:quer} /* M8 21.11 (druck-tabellen, OUI M3) : tableaux larges entiers sur le papier, lohnauto et quartal en A4 paysage */"]),
  Object.freeze([".tut-anstoss-stand{font-size:var(--fs-sm);font-weight:700}", ".tut-anstoss-stand{font-size:var(--fs-sm);font-weight:700;opacity:.85}"]),
  Object.freeze([".nbell-badge{position:absolute;top:-5px;right:-5px;background:${C.red};color:#fff;font-size:var(--fs-sm);font-weight:900;min-width:18px;height:18px;line-height:1;white-space:nowrap;border-radius:999px;display:flex;align-items:center;justify-content:center;padding:0 5px;font-style:normal;box-shadow:0 0 0 2px ${C.paper};font-variant-numeric:tabular-nums}", ".nbell-badge{position:absolute;top:-5px;right:-5px;background:${C.red};color:#fff;font-size:var(--fs-3xs);font-weight:900;min-width:18px;height:18px;line-height:1;white-space:nowrap;border-radius:999px;display:flex;align-items:center;justify-content:center;padding:0 5px;font-style:normal;box-shadow:0 0 0 2px ${C.paper};font-variant-numeric:tabular-nums}"]),
  Object.freeze(["/* le X reste a droite, sur la ligne du titre ; les gestes passent dessous (23.12.2026 : il finissait sur la derniere ligne, seul a 360) */ .nc-head b{flex:1 1 calc(100% - var(--tap) - 10px);min-width:0}.nc-head .nc-alle{order:1}", "/* le X reste a droite de SA ligne, meme quand l'en-tete passe a la ligne */"]),
  Object.freeze([" .sec-h{padding-right:14px;justify-content:flex-end}", " .sec-h{padding-right:14px}"]),
  Object.freeze([" /* 311, revu le 23.12.2026 (CSS-SOCLE) . AUCUNE marge automatique ici : c est", " /* 311 . UNE SEULE marge automatique pousse le groupe ; plusieurs le"]),
  Object.freeze(["    la RANGEE qui pousse a droite (justify-content de .sec-h, plus haut).", "    DISPERSENT. Une marge auto absorbe l espace libre, et quand chaque bouton"]),
  Object.freeze(["    Mesure du 01.10 a 375 px : une marge auto absorbe l espace libre, et quand", "    en porte une, cet espace se PARTAGE entre elles. Mesure du 01.10 a 375 px :"]),
  Object.freeze(["    chaque bouton en porte une, elles le PARTAGENT : Kategorien ordnen a x=57,", "    Kategorien ordnen a x=57, Papierkorb a x=256, un trou de 65 px au milieu ;"]),
  Object.freeze(["    Papierkorb a x=256, un trou de 65 px au milieu.", "    a 320 px, trou de 37,4 px, et sur l en-tete a trois boutons le troisieme"]),
  Object.freeze(["    L auto n etait donc plus donnee qu au premier bouton. Mesure du 23.12 a", "    partait seul a x=181,6, ni a gauche ni a droite. L auto ne va donc plus"]),
  Object.freeze(["    360 px : des que les boutons passent a la ligne, elle ne pousse que la", "    qu au PREMIER. La gouttiere passe a GAUCHE pour la meme raison : quand une"]),
  Object.freeze(["    premiere rangee : Kategorien ordnen a x=140, Papierkorb a x=22, un escalier.", "    rangee de boutons deborde, le premier de la rangee suivante se posait a"]),
  Object.freeze(["    La gouttiere reste a GAUCHE, le premier n en a pas besoin. Essai avec tout a", "    x=0, c est a dire sur le bord arrondi de la carte. A gauche, il garde ses"]),
  Object.freeze(["    gauche : sur huit ecrans le bouton touchait le bord arrondi de la carte.", "    huit pixels. La marque de force disparait au passage : elle n avait plus"]),
  Object.freeze(["    L ecran du chat garde la sienne, plus specifique. */", "    rien a battre, et l ecran du chat garde la sienne, plus specifique. */"]),
  Object.freeze([" .sec-h button:first-of-type,.sec-h .btn:first-of-type,.sec-h .btn-ghost:first-of-type,.sec-h .btn-prim:first-of-type{margin-left:0}", " .sec-h button:first-of-type,.sec-h .btn:first-of-type,.sec-h .btn-ghost:first-of-type,.sec-h .btn-prim:first-of-type{margin-left:auto}"]),
  Object.freeze(["    --fs-3xs:12px; --fs-xxs:12px; --fs-xs:12px; --fs-sm:13px; --fs-md:14px;", "    --fs-3xs:11px; --fs-xxs:11.5px; --fs-xs:12px; --fs-sm:13px; --fs-md:14px;"]),
  Object.freeze([".skel-lade{display:flex;flex-direction:column;gap:var(--sp-2)} .content>.skel-lade,.content>*>.skel-lade:only-child{margin-bottom:100vh;margin-bottom:100svh} /* 23.12 CSS-SOCLE : tant que l ecran se charge, il garde la hauteur d une page ; la bande Zwilling de fin de page ne monte plus en haut pour etre repoussee ensuite */", ".skel-lade{display:flex;flex-direction:column;gap:var(--sp-2)}"]),
  Object.freeze([".wis-stumm{background:transparent;border-style:dashed}.wis-stumm>:is(.wis-rang-t,.wis-rang-b){color:var(--tx-muted);font-weight:400}", ".wis-stumm{opacity:.68}"]),
  // CSS-TELEFON (230a1d1bb9e, 23.12) : écart du formulaire en jeton, coins de la feuille Material, plus aucun texte sous 12 en tablette
  Object.freeze([".fp-form .lbl{display:flex;flex-direction:column;gap:var(--sp-2);margin:0}", ".fp-form .lbl{display:flex;flex-direction:column;gap:4px;margin:0}"]),
  Object.freeze(["  .ma-mat-card{padding:13px}.ma-mat-qr-preview{justify-content:flex-start}.ma-mat-return{min-height:46px;font-size:var(--fs-md)}.ma-mat-sheet{border-radius:22px!important}", "  .ma-mat-card{padding:13px}.ma-mat-qr-preview{justify-content:flex-start}.ma-mat-return{min-height:46px;font-size:var(--fs-md)}.ma-mat-sheet{border-radius:22px 22px 0 0!important}"]),
  Object.freeze(["}@media (min-width:621px) and (max-width:1024px){.maapp{--fs-3xs:12px;--fs-xxs:12px;--fs-xs:12px;--fs-sm:13px;--fs-md:14px;--t-display:var(--fs-3xl);--t-titel:var(--fs-2xl);--t-kopf:var(--fs-lg);--t-text:var(--fs-md);--t-klein:var(--fs-sm);--t-mikro:var(--fs-xs)/* EXT-11 28.10 (Koordinator, FRAGE 1) : la typographie du telephone (echelle sous 640 px, roles du bloc 495) etendue au Mitarbeiter jusqu a 1024 px ; a 768 px 56 textes de Heute et 77 du Profil etaient a 9 ou 10 px. Sous .maapp seulement : la Disposition ne bouge pas. Aucune taille nouvelle (banc ext11 6) */}.maapp .macontent :is(small,.fns,.kf-entry small,.ma-mat-meta span,.csk-meta,.ze-funktion,.ze-name,.lbl,.ma-an-item small,.antr-item small){font-size:var(--t-klein)}.maapp .macontent :is(.wchip,.tagfn,.vd-w,.vd-d,.csk-tag,.csk-ini,.st-chip,.kf-chip,.next-kick,.fs-wert,.today-dot,em){font-size:var(--t-mikro)}}", "}@media (min-width:621px) and (max-width:1024px){.maapp{--fs-3xs:11px;--fs-xxs:11.5px;--fs-xs:12px;--fs-sm:13px;--fs-md:14px;--t-display:var(--fs-3xl);--t-titel:var(--fs-2xl);--t-kopf:var(--fs-lg);--t-text:var(--fs-md);--t-klein:var(--fs-sm);--t-mikro:var(--fs-xs)/* EXT-11 28.10 (Koordinator, FRAGE 1) : la typographie du telephone (echelle sous 640 px, roles du bloc 495) etendue au Mitarbeiter jusqu a 1024 px ; a 768 px 56 textes de Heute et 77 du Profil etaient a 9 ou 10 px. Sous .maapp seulement : la Disposition ne bouge pas. Aucune taille nouvelle (banc ext11 6) */}.maapp .macontent :is(small,.fns,.kf-entry small,.ma-mat-meta span,.csk-meta,.ze-funktion,.ze-name,.lbl,.ma-an-item small,.antr-item small){font-size:var(--t-klein)}.maapp .macontent :is(.wchip,.tagfn,.vd-w,.vd-d,.csk-tag,.csk-ini,.st-chip,.kf-chip,.next-kick,.fs-wert,.today-dot,em){font-size:var(--t-mikro)}}"]),
]);
