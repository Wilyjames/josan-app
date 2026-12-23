// ============================================================
//  V2 · §4.2 (22.12.2026, clé concept:v2_parcours_1222, AUS) — LA LISTE FERMÉE des lignes complétées dans les fichiers que
//  d'autres bancs figent à l'octet. Paires exactes [aujourd'hui, avant], chacune trouvée EXACTEMENT une fois, sinon erreur.
//  Les gardes restent entières : elles comparent le fichier SANS ces ajouts. Aucune ligne ajoutée (sauf ZwillingModulBand.jsx : son enveloppe, 7 lignes, retirée mot pour mot).
//  Les autres lots du 22.12 posés sur les mêmes fichiers figés sont nommés ici aussi ; dans App.jsx, « Übernehmen » et le Lesejournal ont leur liste dans ohneReiterEmoji (à composer).
// ============================================================
import { LAGE_APP } from "../smart-lage-1223/_komplemente.js";   // S5-LAGE (23.12, josan:zwilling_eins_1223, AUS) : sa propre liste fermée
import { STEUERUNG_APP } from "../zwilling-steuerung-1223/_komplemente.js";   // Z2-STEUERUNG (23.12, zwilling:nach_planspiel_1223, AUS) : sa propre liste fermée
import { PLANEN_KOMPLEMENTE_APP } from "../../modules/planenSmart/__tests__/_komplemente.js";   // S6-PLANEN 23.12, mêmes règles
export const PARCOURS_KOMPLEMENTE = Object.freeze({
  "src/legacy/App.jsx": Object.freeze([
    [" import WirkungAuswahl from \"../modules/zwillingRegler/vorSpeichern/WirkungAuswahl.jsx\"; import { frischDann } from \"../modules/zwillingRegler/vorSpeichern/wirkungAuswahl1222.js\";", ""],
    ["frischDann(week,()=>uebAusfuehren(bg),(t)=>toast(tt(t),\"warn\"))", "uebAusfuehren(bg)"],
    ["frischDann(week,()=>dupAusfuehren(bg),(t)=>toast(tt(t),\"warn\"))", "dupAusfuehren(bg)"],
    ["<WirkungAuswahl week={week} bogen={bg} art=\"ueb\" gesperrt={(d)=>!!monatUrteil(d)}/>", ""],
    ["<WirkungAuswahl week={week} bogen={bg} art=\"dup\" gesperrt={(d)=>!!monatSperrt(d)}/>", ""],
    ...LAGE_APP,
    ...STEUERUNG_APP,
    ...PLANEN_KOMPLEMENTE_APP,
  ].map((p) => Object.freeze(p))),
  // PLAN 1222 T11 (6b81a9ad37d, « Im Planspiel zeigen » ; planLinkAn AUS : <Band/> seule, la bande d'avant) : l'import, le nom de la bande, l'enveloppe.
  // fix:planspiel_stand_heute_1222 (AUS : heuteLaden rend null) et PLAN 1222 T11 (plan_konzept AUS : planZielDa rend false, l'onglet « zwilling »).
  "src/modules/planspiel1215/host/PlanspielTor.jsx": Object.freeze([
    ["import { planZielDa } from \"./plan1222/profile/planZiel.js\"; ", ""],
    ["import { heuteLaden } from \"./plan1222/heute/platz.js\"; ", ""],
    [", heuteLaden(datenLaden)]).then(([gen, alt, heute]) => {", "]).then(([gen, alt]) => {"],
    [" if (heute && !app.heute) app.heute = heute;   // PLAN 1222 (fix:planspiel_stand_heute_1222 ; AUS : null, rien)", ""],
    ["useState(() => (planZielDa() ? \"planspiel\" : \"zwilling\"));   // PLAN 22.12 : « Im Planspiel zeigen » d'un écran ; AUS : toujours « zwilling »", "useState(\"zwilling\");"],
  ].map((p) => Object.freeze(p))),
  "src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx": Object.freeze([
    ["import { planLinkAn } from \"../../planspiel1215/host/plan1222/profile/planZiel.js\"; import PlanLink from \"../../planspiel1215/host/plan1222/profile/PlanLink.jsx\"; import { MODUL_KARTE } from \"./modulKarte.js\";   // PLAN 22.12 (planspiel:plan_konzept_1222 ; AUS : la bande seule)\n", ""],
    ["\nfunction Band({ view", "\nexport default function ZwillingModulBand({ view"],
    ["\n/** La bande, puis « Im Planspiel zeigen » (PLAN 22.12, T11) : chaque écran connaît son lieu dans la ville. Clé AUS : la bande d'hier. */\nexport default function ZwillingModulBand(p = {}) {\n  const link = !!MODUL_KARTE[p.view] && p.view !== \"mein_zwilling\" && (p.an === undefined ? modulBandAn() : !!p.an) && planLinkAn(p.drole);\n  return link ? <><Band {...p} /><PlanLink view={p.view} /></> : <Band {...p} />;\n}\n", ""],
  ].map((p) => Object.freeze(p))),
  "src/modules/ln/components/LnManagementView.jsx": Object.freeze([
    [" import ZeitbefundZumLn from \"./ZeitbefundZumLn.jsx\";   // V2 §4.2 [T10] concept:v2_parcours_1222 (AUS : null)", ""],
    ["<ZeitbefundZumLn weeks={data && data.weeks} ist={props.ist} lnState={props.lnState} wi={wi} setWi={props.setWi} setSeg={setSeg} zumLn={(k) => { setSeg(\"offen\"); if (k) zuSchirm(\"ln\", \"tag:\" + k, { extra: { seg: \"offen\" }, aktuelleView: \"ln\" }); }} />", ""],
  ].map((p) => Object.freeze(p))),
  "src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx": Object.freeze([
    [" import GliedHerkunft from \"../leitstand/GliedHerkunft.jsx\"; import { parcoursAn } from \"../../../lib/parcours1222.js\";   // V2 §4.2 [T11] concept:v2_parcours_1222 (AUS : rien)", ""],
    ["{parcoursAn() ? <GliedHerkunft offen={offen} setOffen={setOffen} zeitraum={zeitraum} setZeitraum={setZeitraum} glieder={kette.glieder} zeitraumName={(k) => (ZEITRAEUME.find((x) => x.key === k) || freiZeitraum(k, heute) || { label: \"anderer Zeitraum\" }).label} /> : null}", ""],
  ].map((p) => Object.freeze(p))),
  "src/modules/zwillingRegler/premium/LeitstandPremium.jsx": Object.freeze([
    [" import GliedHerkunft from \"../leitstand/GliedHerkunft.jsx\"; import { parcoursAn } from \"../../../lib/parcours1222.js\";   // V2 §4.2 [T11] concept:v2_parcours_1222 (AUS : rien)", ""],
    ["{parcoursAn() ? <GliedHerkunft offen={offen} setOffen={setOffen} zeitraum={zeitraum} setZeitraum={setZeitraum} glieder={kette.glieder} zeitraumName={(k) => (ZEITRAEUME.find((x) => x.key === k) || freiZeitraum(k, heute) || { label: \"anderer Zeitraum\" }).label} /> : null}", ""],
  ].map((p) => Object.freeze(p))),
  // SMART-JOSAN 23.12.2026 (ordre du Chef ; josan:zwilling_eins_1223, AUS : null, rien) : EIN KOPF (S7-EINS) et le catalogue des questions (S1-FRAGEN).
  // Retirés mot pour mot, le fichier est celui de c8df5beecde à l'octet ; clé AUS prouvée par wissen/fragen/__tests__/einbau.test.js et josan/__tests__/kopf.test.js.
  "src/modules/assistent/components/AssistentFrage.jsx": Object.freeze([
    ["useFragen } from \"../wissen/useFragen.js\"; import { ", ""],
    ["zwillingFragt, zwillingWaermen, zwillingAntwort, zwillingOeffnen, WARTET } from \"../../planspielFassung/josan/kopf.js\"; /* EIN KOPF (S7-EINS, josan:zwilling_eins_1223 ; AUS : null, rien) */ import { ", ""],
    [" fahrzeug: \"Fahrzeug\", artikel: \"Material\", haus: \"Unterkunft\", auftrag: \"Auftrag\", kostenart: \"Kostenart\",", ""],
    ["fragen = useFragen(); const ", ""],
    ["fragen.welt(weltBasis()); const weltBasis = () => ", ""],
    ["w1 = weltJetzt(), w0 = fragen.an() ? { ...w1, ohneFragen: true } : w1", "w0 = weltJetzt()"],
    ["S1-FRAGEN : le mot d'ouverture reste celui d'hier. ", ""],
    ["zwei = !ersetzt && !befehlStatt && !kiSatz ? zwillingFragt(q, kontext) : null; if (zwei && zwei.q) { zaehler.current += 1; const z2 = (jetzt || new Date()).toISOString(), alt2 = () => { const e2 = mitAuftragGesten(frageStellen(q, kontext, w0), { kontext, welt: w0 }); fragen.nach(e2, { id: x2.id, kontext, welt: w0, nochmal: () => stellen(q, { ersetzt: x2.id, ohneKi: true }) }); return (!e2.erkannt && handbuchAntwort(q, e2, sprache, kontext)) || mitWoher(e2, formulieren(e2, sprache), { welt: w0, kontext, zeit: z2 }); }, x2 = { id: `a${zaehler.current}`, text: q, e: { erkannt: true, frage: null, verstanden: [] }, f: WARTET, zeit: z2 }; setErgebnis(null); setFaden((l) => (gross ? [...l, x2] : [x2])); setText(\"\"); setReiter(\"gespraech\"); vorlesenStoppen(); setSpricht(null); if (dauerId) dauerGetan(dauerId); zwillingAntwort(zwei, kontext, { alt: alt2, zeig: (f2) => fadenSetzen(x2.id, { f: f2 }) }).then((f2) => { fadenSetzen(x2.id, { f: f2 }); merken(q, f2, z2); }); return; } /* EIN KOPF (S7-EINS) : la question va au jumeau ; AUS : null */ const e = ", "e = "],
    [" fragen.nach(e, { id: eintrag.id, kontext, welt: w0, nochmal: () => stellen(q, { ersetzt: eintrag.id, ohneKi: true }) });   // S1-FRAGEN : ce qui manque se lit, puis la réponse prend la place de l'attente (AUS : rien)", ""],
    ["if (!fragen.wartet(e)) ", ""],
    ["if (zwei && !fragen.wartet(e)) zwillingAntwort(zwei, kontext, { alt: () => eintrag.f }).then((f2) => fadenSetzen(eintrag.id, { f: f2 })); /* EIN KOPF (S7-EINS) : la réponse parle aussi du cas ouvert dans la ville */ ", ""],
    ["zwilling\") { const r = zwillingOeffnen(g, kontext); if (!r.ok) setErgebnis(r); return; } if (g && g.art === \"", ""],
    ["v.frage || v.ersetzen || ", ""],
    [" onFocus={() => zwillingWaermen(kontext)}", ""],
  ].map((p) => Object.freeze(p))),
});

/** Le fichier sans les ajouts de ce lot. Un fichier hors de la liste est rendu tel quel. */
export function vorParcours(pfad, quelle, { ohnePlanen = false } = {}) {   // ohnePlanen : une révision d'AVANT S6-PLANEN (23.12) ; le fichier vivant porte toute la liste, sinon erreur
  let s = quelle;
  for (const [neu, alt] of PARCOURS_KOMPLEMENTE[pfad] || []) {
    if (ohnePlanen && PLANEN_KOMPLEMENTE_APP.some((p) => p[0] === neu)) continue;
    const n = s.split(neu).length - 1;
    if (n !== 1) throw new Error(`NON PROUVÉ : ${pfad} : complément trouvé ${n} fois : ${neu.slice(0, 80)}`);
    s = s.replace(neu, () => alt);
  }
  return s;
}
