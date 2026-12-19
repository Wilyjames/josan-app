// ============================================================
//  V2 · MODELL · verstehen.js (C2-CITATIONS, lot 17b, 19.12.2026) — COMPRENDRE : CAUSE AVÉRÉE, DÉPENDANCE, COÏNCIDENCE
//  (concept 3.1, capacité « Comprendre » : « Distinguer une cause avérée, une dépendance et une simple coïncidence temporelle »).
//  Déjà là (non refait) : `zusammenhang` (modell/entscheidung.js:124) classe deux nœuds sur le graphe des relations du dossier
//  (chemin → « ursache », nœud commun → « abhaengigkeit », même moment → « koinzidenz »). Il appelle « belegte Ursache »
//  TOUT chemin, même quand une relation du chemin n'est pas vérifiée ou que l'événement n'est attesté par aucune source.
//  Ajouté ici, SANS modifier zusammenhang : la PREUVE. Une cause n'est « belegt » que si
//    ① un chemin de relations relie l'événement à l'effet, toutes `pruefung: "geprueft"`, aucune « fakultativ » ni « provisorisch » ;
//    ② chaque relation « alternativ » du chemin n'a plus d'alternative : les autres membres de sa `gruppe` sont attestés hors service ;
//    ③ l'événement est attesté par une source (`belege[knoten].quelle`) ;
//    ④ l'événement commence avant la fin de l'effet (les deux moments sont lus).
//  Sinon : « Ursache nicht belegt », avec chaque motif. Jamais une cause inventée ; jamais un chemin réparé en silence.
//  PUR : importe ./entscheidung.js et ../dossier (graph, beziehung). Aucun écran ne l'appelle ; la clé est dans ./schalter1219.js.
// ============================================================
import { zusammenhang, ZUSAMMENHANG_TEXT } from "./entscheidung.js";
import { graphBauen, abhaengigkeiten } from "../dossier/graph.js";
import { knotenVon } from "../dossier/beziehung.js";

export const VERSTEHEN = Object.freeze({
  ursache_belegt: "belegte Ursache",
  ursache_nicht_belegt: "Ursache nicht belegt",
  abhaengigkeit: ZUSAMMENHANG_TEXT.abhaengigkeit,
  koinzidenz: ZUSAMMENHANG_TEXT.koinzidenz,
  kein_zusammenhang: ZUSAMMENHANG_TEXT.kein_zusammenhang,
  unbekannt: ZUSAMMENHANG_TEXT.unbekannt,
});

const txt = (v) => (v == null ? "" : String(v)).trim();
const istMinute = (s) => s && Number.isInteger(s.von);

function pfadGruende(g, pfad, belege) {
  const gr = [];
  for (const id of pfad) {
    const b = g.kanten.get(id);
    if (!b) { gr.push(`Beziehung ${id} nicht gelesen`); continue; }
    const name = `${knotenVon(b.von)} → ${knotenVon(b.nach)}`;
    if (b.pruefung !== "geprueft") gr.push(`Beziehung ${name} nicht geprüft (${b.pruefung})`);
    if (b.bindung === "fakultativ") gr.push(`Beziehung ${name} ist fakultativ`);
    if (b.bindung === "provisorisch") gr.push(`Beziehung ${name} ist vorläufig`);
    if (b.bindung === "alternativ") {
      const andere = [...g.kanten.values()].filter((x) => x.id !== b.id && x.bindung === "alternativ" && x.gruppe === b.gruppe && knotenVon(x.nach) === knotenVon(b.nach));
      const frei = andere.filter((x) => !(belege[knotenVon(x.von)] && txt(belege[knotenVon(x.von)].quelle) && belege[knotenVon(x.von)].ausgefallen === true));
      if (frei.length) gr.push(`Alternative vorhanden (${frei.map((x) => knotenVon(x.von)).sort().join(", ")})`);
    }
  }
  return gr;
}

/**
 * @param beziehungen  relations du dossier (dossier/beziehung.js)
 * @param ereignis     nœud « art:id » de l'événement candidat (ex. « ereignis:werkstatt »)
 * @param wirkung      nœud « art:id » de l'effet observé (ex. « posten:A-SI »)
 * @param o.zeitEreignis, o.zeitWirkung  segments { von, bis } en minutes ; absents → « Zeitpunkt nicht gelesen »
 * @param o.belege     { [knoten]: { quelle, ausgefallen?: true } } : attestations lues (l'appelant les fournit, rien n'est deviné)
 * @param o.fenster    fenêtre de validité des relations (comme dossier/graph.js) ; absente → toutes
 * @returns { art, text, pfad, gemeinsam, gruende, belegt, basis } — `basis` = la sortie inchangée de zusammenhang
 */
export function ursacheVerstehen(beziehungen = [], ereignis, wirkung, { zeitEreignis = null, zeitWirkung = null, belege = {}, fenster = null } = {}) {
  const basis = zusammenhang(beziehungen, ereignis, wirkung, { zeitA: zeitEreignis, zeitB: zeitWirkung });
  const aus = (art, extra = {}) => Object.freeze({ art, text: VERSTEHEN[art], pfad: null, gemeinsam: basis.gemeinsam || [], gruende: [], belegt: false, basis, ...extra });
  if (basis.art !== "ursache") return aus(basis.art);
  const g = graphBauen(Array.isArray(beziehungen) ? beziehungen : []);
  const b = belege && typeof belege === "object" ? belege : {};
  // tous les chemins dans le sens de la dépendance, depuis l'événement vers l'effet (ou l'inverse, comme zusammenhang)
  const vor = abhaengigkeiten(g, txt(ereignis), { richtung: "vor", fenster }).pfade[txt(wirkung)] || [];
  const rueck = abhaengigkeiten(g, txt(wirkung), { richtung: "vor", fenster }).pfade[txt(ereignis)] || [];
  const pfade = [...vor, ...rueck];
  const allgemein = [];
  const be = b[txt(ereignis)];
  if (!(be && txt(be.quelle))) allgemein.push("Ereignis von keiner Quelle belegt");
  if (!istMinute(zeitEreignis) || !istMinute(zeitWirkung)) allgemein.push("Zeitpunkt nicht gelesen");
  else if (!(zeitEreignis.von < (Number.isInteger(zeitWirkung.bis) ? zeitWirkung.bis : zeitWirkung.von + 1))) allgemein.push("Ereignis beginnt erst nach der Wirkung");
  if (!pfade.length) return aus("ursache_nicht_belegt", { pfad: basis.pfad, gruende: [...allgemein, "kein Pfad im Gültigkeitsfenster"] });
  const bewertet = pfade.map((p) => ({ p, gr: pfadGruende(g, p, b) }));
  const gut = bewertet.find((x) => !x.gr.length);
  if (gut && !allgemein.length) return aus("ursache_belegt", { pfad: gut.p, belegt: true });
  const erster = gut || bewertet[0];
  return aus("ursache_nicht_belegt", { pfad: erster.p, gruende: [...allgemein, ...erster.gr] });
}

/** Une phrase allemande : « belegte Ursache » ou « Ursache nicht belegt: … ». */
export function verstehenText(r) {
  if (!r || !r.art) return VERSTEHEN.unbekannt;
  return r.gruende && r.gruende.length ? `${r.text}: ${r.gruende.join(" · ")}` : r.text;
}
