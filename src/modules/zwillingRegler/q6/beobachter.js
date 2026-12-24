// ============================================================
//  Z1 · Q6 ligne 168 (13.12.2026) — L'OBSERVATEUR (concept § 8 « Siemens : l'observateur » ; ch. 2 règle 3 ; ch. 4
//  « estimation, marquée estimé, remplacée par la mesure »). Clé zwilling:q6_konzept_1213 (l'appelant décide).
//
//  Le temps mort (conceptReste/totzeit.js) dit COMBIEN de temps une mesure met à arriver ; l'observateur dit CE QUE
//  sera l'Ist quand elle sera arrivée. Pour deux maillons, sur les Schichten réelles du plan (jamais saisies) :
//   · 4 Durchgeführt      — constat « durchgeführt » ;
//   · 5 LN eingegangen    — un Leistungsnachweis reçu pour la case (abgelehnt ne compte pas).
//  Pour chacun, parmi les Schichten confirmées et échues :
//   · gemessen     : la mesure est là ;
//   · belegt       : (maillon 4) pas de constat, mais un LN reçu — l'heure a forcément été faite ;
//   · unterwegs    : pas encore mesurée, mais plus jeune que le 90e centile du temps mort : la mesure est en route ;
//   · überfällig   : plus vieille que ce centile — elle compte comme manquante, l'observateur ne la rattrape pas ;
//   · la quote     : sur les Schichten « mûres » (plus vieilles que ce centile), la part (en heures) qui a été mesurée.
//  Schätzung = gemessen + belegt + unterwegs × quote, avec sa fourchette [gemessen + belegt ; + unterwegs].
//  Sans aucune Schicht mûre, sans temps mort mesuré, ou sans la source : AUCUN chiffre —
//  la raison est dite. Sans constat lu mais avec les LN : seulement une borne basse (« mindestens »), jamais une valeur.
//  Une estimation n'est jamais une mesure : `geschaetzt: true`, elle n'entre pas dans ketteRechnen (la chaîne, ses
//  pertes et son goulot restent mesurés). Paie : rien n'est lu ni estimé — « Freigegeben » reste « nicht gemessen ».
//  Pur : ni React, ni réseau.
// ============================================================
import { totzeitMessen } from "../conceptReste/totzeit.js";

export const BEOBACHTER_MINDEST = 1;   // ordre du Chef, 24.12.2026 : plus de minimum inventé (hier 8) ; l'écran dit « aus n älteren Schichten »
export const BEOBACHTER_GLIEDER = Object.freeze([
  { nr: 4, key: "durchfuehrung", label: "Durchgeführt" },
  { nr: 5, key: "ln", label: "Leistungsnachweis eingegangen" },
].map(Object.freeze));

const ms = (x) => { const t = Date.parse(String(x || "")); return Number.isFinite(t) ? t : null; };
const R1 = (x) => Math.round(x * 10) / 10;
const summe = (l) => R1(l.reduce((s, x) => s + (Number(x.stunden) || 0), 0));
const LN_BELEGT = new Set(["akzeptiert", "unterschrieben", "abgeleitet"]);   // mêmes états que la chaîne (stundenKette.js)
/** Un LN reçu : un dépôt daté, ou un état belegt (même sans heure) ; abgelehnt ne compte jamais. */
const lnDa = (s) => !!(s && s.ln && s.ln.st !== "abgelehnt" && (s.ln.ts || LN_BELEGT.has(s.ln.st)));

function zeileTotzeit(g, faellig, gemessenVon, p90H, extra = () => false) {
  const gem = faellig.filter(gemessenVon);
  const rest = faellig.filter((s) => !gemessenVon(s));
  const belegt = rest.filter(extra);
  const offen = rest.filter((s) => !extra(s));
  const basis = { glied: g.nr, key: g.key, label: g.label, gemessenH: summe(gem), belegtH: summe(belegt), geschaetzt: false };
  if (!faellig.length) return { ...basis, methode: "leer", grund: "keine_schichten", schaetzungH: null };
  // rien en route : la valeur est la mesure ; mais des heures « belegt » (déduites d'un LN) en font une valeur DÉDUITE
  const fertig = (z) => (basis.belegtH > 0 ? { ...z, geschaetzt: true, schaetzungH: R1(basis.gemessenH + basis.belegtH) } : z);
  if (!offen.length) return fertig({ ...basis, methode: "vollstaendig", schaetzungH: null, unterwegsH: 0, ueberfaelligH: 0 });
  if (p90H == null) return { ...basis, methode: "keine", grund: "keine_totzeit", schaetzungH: null, unterwegsH: summe(offen) };
  const unterwegs = offen.filter((s) => s.alterH <= p90H);
  const ueber = offen.filter((s) => s.alterH > p90H);
  const reif = faellig.filter((s) => s.alterH > p90H);
  const reifH = summe(reif);
  const n = reif.length;
  const zeile = { ...basis, totzeitH: p90H, unterwegsH: summe(unterwegs), ueberfaelligH: summe(ueber), n, mindest: BEOBACHTER_MINDEST };
  if (!unterwegs.length) return fertig({ ...zeile, methode: "vollstaendig", schaetzungH: null });
  if (n < BEOBACHTER_MINDEST || reifH <= 0) return { ...zeile, methode: "keine", grund: "zu_wenig_verlauf", schaetzungH: null };
  const quote = Math.min(1, summe(reif.filter((s) => gemessenVon(s) || extra(s))) / reifH);
  const lo = R1(zeile.gemessenH + zeile.belegtH);
  return { ...zeile, methode: "totzeit", quote: Math.round(quote * 1000) / 1000, geschaetzt: true,
    schaetzungH: R1(lo + zeile.unterwegsH * quote), spanne: [lo, R1(lo + zeile.unterwegsH)] };
}

/**
 * @param schichten  planSchichten(...) (conceptReste/plan.js)
 * @param jetzt      maintenant
 * @param gelesen    { durch: bool, ln: bool } — une source non lue : « nicht gemessen », jamais 0
 * @param totzeit    totzeitMessen(...) déjà calculé (sinon calculé ici)
 * @returns { zeilen: [{ glied, key, label, methode, gemessenH, belegtH, unterwegsH?, ueberfaelligH?, totzeitH?, n?, mindest?,
 *            quote?, schaetzungH, spanne?, mindestensH?, hoechstensH?, geschaetzt, grund? }] }
 *   methode : "totzeit" (une valeur estimée) · "untergrenze" (borne basse seulement) · "vollstaendig" (rien en route) ·
 *             "keine" (pas d'estimation, `grund`) · "quelle_fehlt" · "leer".
 */
export function beobachterSchaetzen(schichten = [], { jetzt = new Date(), gelesen = { durch: false, ln: false }, totzeit = null } = {}) {
  const j = jetzt instanceof Date ? jetzt.getTime() : ms(jetzt);
  const tz = Array.isArray(totzeit) ? totzeit : totzeitMessen(schichten, { jetzt: new Date(j ?? Date.now()), gelesen });
  const p90 = (key) => { const t = tz.find((x) => x.key === key); return t && t.gemessen && t.p90H != null ? t.p90H : null; };
  const faellig = [];
  for (const s of Array.isArray(schichten) ? schichten : []) {
    if (!s || !s.geplant || !s.bestaetigt || !(Number(s.stunden) > 0)) continue;
    const ende = ms(s.ende);
    if (ende == null || j == null || ende > j) continue;   // pas encore échue : rien n'est dû, rien n'est estimé
    faellig.push({ ...s, alterH: (j - ende) / 3600000 });
  }
  const [g4, g5] = BEOBACHTER_GLIEDER;
  let z4;
  if (gelesen.durch) z4 = zeileTotzeit(g4, faellig, (s) => s.durchgefuehrt === true, p90("durchfuehrung"), gelesen.ln ? lnDa : () => false);
  else if (gelesen.ln) {
    const lo = summe(faellig.filter(lnDa));
    z4 = { glied: g4.nr, key: g4.key, label: g4.label, methode: faellig.length ? "untergrenze" : "leer", ...(faellig.length ? {} : { grund: "keine_schichten" }),
      gemessenH: null, belegtH: lo, mindestensH: lo, hoechstensH: summe(faellig), schaetzungH: null, geschaetzt: faellig.length > 0 };
  } else z4 = { glied: g4.nr, key: g4.key, label: g4.label, methode: "quelle_fehlt", gemessenH: null, schaetzungH: null, geschaetzt: false };
  // un LN par case : la case compte une fois pour la mesure du temps mort, mais chaque Schicht garde ses heures ici
  const z5 = gelesen.ln ? zeileTotzeit(g5, faellig, lnDa, p90("ln"))
    : { glied: g5.nr, key: g5.key, label: g5.label, methode: "quelle_fehlt", gemessenH: null, schaetzungH: null, geschaetzt: false };
  return { zeilen: [z4, z5] };
}
