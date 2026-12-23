// ============================================================
//  S6-PLANEN — LA MÊME LECTURE QUE `weltLesen`, EN MORCEAUX : le plan, les véhicules et les lits d'abord, puis les personnes par petits groupes.
//  D'un trait, 200 personnes bloquaient l'écran d'un téléphone lent. Le moteur n'est pas recopié : c'est lui qui lit chaque morceau. Le banc
//  (welt-stuecke-1223) exige que l'ensemble soit IDENTIQUE à la lecture d'un trait.
// ============================================================
import { weltLesen, liste } from "../../planspiel1215/host/plan1222/simkern/lesen.js";
import { PAUSE } from "../../../lib/planung/inRuhe.js";
import { montagVon } from "../../v2/anschluss/echt.js";
import { personenEindeutig, nurImPlan } from "../../v2/anschluss/personEindeutig1222.js";

export const GRUPPE = 20, KAESTEN = 9;
const mitLeuten = (stand, mitarbeiter, weeks = stand.weeks) => ({ ...stand, weeks, week: null, sd: { ...stand.sd, mitarbeiter } });

const vereint = (a, b, k) => { const da = new Set(liste(a).map(k)); return [...liste(a), ...liste(b).filter((x) => !da.has(k(x)))]; };
function planZusammen(a, b) {
  const x = a.welt, y = b.welt;
  return { ...a, welt: { ...x, engagements: [...x.engagements, ...y.engagements],
    personal: { ...x.personal, zuteilungen: [...liste(x.personal.zuteilungen), ...liste(y.personal.zuteilungen)], hinweise: vereint(x.personal.hinweise, y.personal.hinweise, JSON.stringify) },
    ...(x.fahrzeug && y.fahrzeug ? { fahrzeug: { ...x.fahrzeug, belegt: vereint(x.fahrzeug.belegt, y.fahrzeug.belegt, JSON.stringify) } } : {}) } };
}

/** Générateur : rend le résultat de weltLesen(stand, [montag]). `yield` entre deux morceaux. */
export function* weltStueckweise(stand, montag, { gruppe = GRUPPE, kaesten = KAESTEN } = {}) {
  const alle = stand && stand.sd && Array.isArray(stand.sd.mitarbeiter) ? stand.sd.mitarbeiter : null;
  if (!alle || alle.length <= gruppe) return weltLesen(stand, [montag]);
  const s = personenEindeutig({ ...stand, week: null }).stand;   // d'abord sur TOUS les noms : un homonyme d'un autre groupe ne doit pas passer pour unique
  yield PAUSE;   // le premier morceau porte tout le plan : une seule personne avec lui
  // le plan, par paquets de Baustellen ; un Kasten d'un autre paquet reste à SA place (l'identité d'une Schicht porte son rang), vide
  const w0 = s.weeks.find((w) => w && montagVon(w) === montag), n = w0 && Array.isArray(w0.blocks) ? w0.blocks.length : 0, leer = { titles: [], days: [], pers: [] };
  let l = null;
  for (let i = 0; i < Math.max(1, n); i += kaesten) {
    if (i) yield PAUSE;
    const t = weltLesen(mitLeuten(s, alle.slice(0, 1), n <= kaesten ? s.weeks : s.weeks.map((w) => (w === w0 ? { ...w, blocks: w.blocks.map((x, k) => (k >= i && k < i + kaesten ? x : leer)) } : w))), [montag]);
    if (!t.gelesen) return t;
    l = l ? planZusammen(l, t) : t;
  }
  const eigene = [];
  // une personne n'est lue que pour les fonctions que le plan demande : les groupes suivants reçoivent un plan d'UNE Schicht qui les demande toutes
  const fn = new Set([...liste(l.welt.engagements).flatMap((e) => liste(e.posten).map((p) => p.funktion)), ...liste(l.welt.personal.zuteilungen).map((z) => z.rolle)].filter(Boolean));
  const eine = { addr: "", titles: Array(7).fill("").map((_, d) => (d ? "" : "Lesen")), days: Array.from({ length: 7 }, (_, d) => (d ? {} : { uhrzeit: "08:00-16:00" })), pers: [...fn].map((funktion) => ({ perDay: Array.from({ length: 7 }, (_, d) => (d ? {} : { funktion, gemeldet: "", abgerechnet: "", maId: "" })) })) };
  const ohnePlan = s.weeks.map((w) => (w && montagVon(w) === montag ? { ...w, blocks: [eine] } : w));
  for (let i = 0; i < alle.length; i += gruppe) {
    yield PAUSE;
    const t = weltLesen(mitLeuten(s, alle.slice(i, i + gruppe), ohnePlan), [montag]);
    if (!t.gelesen) return t;
    eigene.push(...liste(t.welt.personal.ressourcen));
  }
  const rest = nurImPlan(l.welt.personal.zuteilungen, eigene, { immer: true });   // = weltLesen : inscrits au plan, inconnus des Stammdaten
  return { ...l, fremd: rest.map((r) => r.id), welt: { ...l.welt, personal: { ...l.welt.personal, ressourcen: [...eigene, ...rest] } } };
}
