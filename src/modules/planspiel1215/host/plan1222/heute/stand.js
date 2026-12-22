// ============================================================
//  PLANSPIEL 1222 · heute/ — L'ÉTAT D'AUJOURD'HUI DE L'APP, POUR TOUT LE PLANSPIEL (règle du Chef, 22.12 09:25Z : « ce ne sont
//  plus les mêmes signaux, Abläufe »). LA source des listes : les autres fenêtres lisent ce fichier et ne recopient rien.
//   signaux  : src/modules/signale1216/signalPlan.js ;
//   Abläufe  : lesen/ablaeufeKatalog1217.gen.json (docs/ablaeufe-1217/KATALOG.json) ;
//  lus à la source à chaque fois : aucun nombre n'est écrit ici, un signal ajouté dans l'app entre de lui-même dans la ville.
//  Modules, profils, fonctions, chaînes : la ville garde ses listes (docs/planspiel-1215/daten.json), contrôlées contre le code du
//  jour par scripts/c2-plan-heute/stand.mjs --pruefen.   PUR : ni réseau, ni horloge, ni écriture.
// ============================================================
import { SIGNALE, planspielPlan, signalAktiv } from "../../../../signale1216/signalPlan.js";
import { verteilungFuer, passage1216 } from "../../../lesen/katalog1217.js";
import K1216 from "../../../lesen/ablaeufeV2_1216.gen.json";
import ENT from "../../../../../lib/zwilling/entsprechung1216.gen.json";
import { motorId } from "../../../../../lib/zwilling/motorId1217.js";
import { spielListe } from "../../spielAblaeufe1222.js";   // T5 : la forme jouable du catalogue, réemployée telle quelle
import { klarName } from "./worte.js"; import { schrittTitel, ablaufName, SIGNAL_ZIEL, titelKlarAn } from "./titel.js";
import { DROLE_LABEL } from "../../../../../lib/roles.js";

const f = Object.freeze;
export const PROFILE = f(Object.keys(DROLE_LABEL));
export const KANAL_WORT = f({ sofort: "sofort, mit Glocke", digest: "einmal am Tag gesammelt", still: "nur in der App, ohne Ton" });
const SONDER_WORT = f({ mitarbeiter: "Mitarbeiter", traeger: "wer den Schritt trägt", auftraggeber: "wer die Aufgabe gegeben hat", jedes: "jedes Konto für sich", sakra: "Sakra vor Ort", system: "die App selbst" });
export const empfaengerName = (p) => DROLE_LABEL[p] || SONDER_WORT[p] || p;

const sauber = (t) => klarName(t).replace(/ · /g, ", ").trim();
/** Le catalogue que lit la ville (700, ou 705 sous fix:planspiel_katalog_d1_1222) : le même objet que ses autres lecteurs. */
export const katalogHeute = () => verteilungFuer(true, null);
let GESTE = null;
const IDS = new WeakMap(), nachId = (kat) => { let m = IDS.get(kat); if (!m) { m = new Map(kat.ablaeufe.map((a) => [a.id, a])); IDS.set(kat, m); } return m; };
/** Un pas 1216 → le geste du code qui le fait (le même geste nomme le même pas dans le catalogue d'aujourd'hui). */
function geste1216(id, nr) {
  if (!GESTE) { GESTE = new Map(); for (const a of K1216.ablaeufe || []) for (const s of a.schritte || []) GESTE.set(`${a.id}#${s.nr}`, s.gesteId || null); }
  return GESTE.get(`${id}#${nr}`) || null;
}
/** Le « Ablauf#Schritt » d'un signal → le pas du catalogue d'aujourd'hui, ou null (jamais deviné). */
export function schrittHeute(ablauf, kat = katalogHeute()) {
  if (typeof ablauf !== "string" || ablauf === "*") return null;
  const [alt, n] = ablauf.split("#"), nr = Number(n), g = geste1216(alt, nr), p = passage1216(alt);
  const a = nachId(kat).get(p && p.nach ? p.nach : alt) || null;
  let s = a ? (a.schritte || []).find((x) => (g ? x.gesteId === g : x.nr === nr)) : null, wo = a;
  if (!s && g) { wo = kat.ablaeufe.find((x) => (x.schritte || []).some((y) => y.gesteId === g)) || null; s = wo ? wo.schritte.find((y) => y.gesteId === g) : null; }
  if (a && !s) return { ablauf: a.id, name: ablaufName(a.id, klarName(a.name)), nr: null, titel: null, wirkung: "gehoert" };   // l'Ablauf existe, ce pas n'y porte plus de nom : dit tel quel
  return wo && s ? { ablauf: wo.id, name: ablaufName(wo.id, klarName(wo.name)), nr: s.nr, titel: schrittTitel(wo.id, s.nr, klarName(s.titel)), wirkung: s.nr === 1 ? "startet" : "meldet" } : null;
}

const zielNachgetragen = (typ, kat) => { const a = titelKlarAn() && SIGNAL_ZIEL[typ] ? nachId(kat).get(SIGNAL_ZIEL[typ]) : null; return a ? { ablauf: a.id, name: ablaufName(a.id, klarName(a.name)), nr: null, titel: null, wirkung: "gehoert" } : null; };
/** Les signaux d'aujourd'hui. `karte` : la carte des clés (signaux sous clé de plus) ; null → tous ceux du code. */
export function signaleHeute(karte = null, kat = katalogHeute()) {
  const plan = new Map(planspielPlan(karte).map((z) => [z.typ, z]));
  return SIGNALE.filter((s) => (karte ? signalAktiv(s, karte) : true)).map((s) => {
    const z = plan.get(s.typ), an = z ? z.profile : [...s.an], ziel = schrittHeute(s.ablauf, kat) || zielNachgetragen(s.typ, kat);
    return { typ: s.typ, familie: s.kanal, stand: "heute", funktion_id: null, aufgabe: ziel ? ziel.name : null, heute: true,
      name: s.name, an: an.filter((p) => DROLE_LABEL[p] || p === "mitarbeiter"), anRoh: [...s.an], empfaenger: s.an.map(empfaengerName), jederSchritt: s.ablauf === "*",
      kanal: s.kanal, wann: s.wann, ziel, ohneAblauf: s.ohneAblauf || null, vorher: [...(s.vorher || [])] };
  });
}
/** Les règles d'une condition (codes d'hier) → les signaux d'aujourd'hui qui les ont reprises ; une règle sans reprise reste elle-même. */
export function regelnHeute(regeln, signale = signaleHeute()) {
  const aus = [];
  for (const r of regeln || []) { const l = signale.filter((s) => s.vorher.includes(`regel:${r}`) || s.typ === r).map((s) => s.typ); aus.push(...(l.length ? l : [r])); }
  return [...new Set(aus)];
}

/** Les Abläufe d'aujourd'hui, dans la forme que lit la ville. Paie : à part (titre seul, jamais de pas). */
export function ablaeufeHeute(kat = katalogHeute()) {
  const alle = kat.ablaeufe;
  const nach = nachId(kat), jouables = spielListe(kat).filter((a) => !a.lohn && !a.ersetztDurch), da = new Set(jouables.map((a) => a.id));
  const form = (a) => { const k = nach.get(a.id); return { ...a, name: ablaufName(a.id, klarName(a.name)), bereich: k.bereich, weiter: [...(k.weiter || [])], heute: true, schritte: a.schritte.map((s) => ({ ...s, titel: schrittTitel(a.id, s.nr, sauber(s.titel)) })) }; };
  return { gelesen: alle.length, mitSchritten: jouables.map(form), lohn: alle.filter((a) => !da.has(a.id)).map((a) => ({ id: a.id, name: ablaufName(a.id, klarName(a.name)) })) };
}

/** La table halte/condition → Abläufe d'hier, traduite par les gestes repris (entsprechung1216) : la première reprise de chaque pas. */
export function rattachementHeute(tabelle, kat = katalogHeute()) {
  const je = new Map();
  for (const z of ENT.zeilen || []) { const n = Array.isArray(z.nach) ? z.nach[0] : null; if (!n) continue; const alt = z.alt.split("#")[0]; if (!je.has(alt)) je.set(alt, new Set()); je.get(alt).add(n.ablauf); }
  const jeMotor = new Map((K1216.ablaeufe || []).map((a) => [motorId(a.id), a.id]));
  const da = new Set(ablaeufeHeute(kat).mitSchritten.map((a) => a.id));
  return Object.fromEntries(Object.entries(tabelle || {}).map(([g, ids]) => [g, [...new Set(ids.flatMap((alt) => [...(je.get(alt) || [])]).map((id) => { const p = passage1216(jeMotor.get(id) || id); return p ? p.nach : id; }).filter((id) => da.has(id)))]]));
}

/** Les nombres du jour (jamais écrits à la main ailleurs). */
export function zahlenHeute(karte = null, kat = katalogHeute()) {
  const a = ablaeufeHeute(kat);
  return { signale: signaleHeute(karte, kat).length, ablaeufe: a.gelesen, mitSchritten: a.mitSchritten.length, lohn: a.lohn.length, schritte: a.mitSchritten.reduce((n, x) => n + x.schritte.length, 0) };
}
