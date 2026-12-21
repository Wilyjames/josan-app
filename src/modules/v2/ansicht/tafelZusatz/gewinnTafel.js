// ============================================================
//  V2 · ÉCRANS · tafelZusatz/gewinnTafel.js (compte 3, K-CONCEPT-TAFEL, lot T5, 20.12.2026) — concept 6.3, l.212, l.402,
//  l.404-413 :
//   · l.212 « Le score d'une action n'est pas un gain mesuré : recalcul avant/après sur les mêmes engagements » ;
//   · l.402 GAIN MARGINAL : heures réalisables avec et sans l'action, pertes déplacées vers les autres sites, réserves
//     consommées, effet sur le lendemain → `gewinnMarginalVoll` (modell/, audit 06 A06-2 ; 0 importeur jusqu'ici, non modifié,
//     réexporté par tafel/tafelWelt.js) ;
//   · l.404-413 GAIN COMBINÉ : rejouer ensemble les actions qui se complètent ; recommander la combinaison et dire la
//     DERNIÈRE CONDITION à lever.
//  Données : le plan RÉEL déjà chargé (appStand), par la chaîne de inverse/reelWelt.js : ziel/lesen/realZustand.js puis la
//  recherche `sucheFuer()` (haus/hausSchalter.js). Fenêtre : aujourd'hui et demain (Berlin) ; « bereit » = heures de service
//  (postes × durée, ziel/suche.js `serviceMinuten`) des Einsätze d'AUJOURD'HUI couverts par la variante sparsam (sinon
//  référence), « morgen » = les mêmes heures pour DEMAIN, « fest » = celles des engagements protégés (mandat.geschuetzt).
//  Actions candidates : une personne de plus pour chaque fonction des postes ouverts (la même que l'effet d'une acquisition,
//  T3), aucune autre invention. Réserve par site : non lue → « Reserve: nicht gelesen » (moteur), jamais 0.
//  À l'écran : heures et libellés neutres (« Ort 1 », « 1 Person mehr (100 SI) ») ; aucun nom, aucun id, aucune Baustelle ni
//  ville, aucun montant. Copie ou plan non chargé : « nicht gelesen ». Sans droit « plan » : rien.
//  Clé concept:v2_gewinn_marginal_1220, livrée AUS (fiche docs/schalter/concept-v2-gewinn-marginal-1220.md) : AUS (ou la copie)
//  → rien n'est calculé ni rendu (tafelZusatz/TafelZusatz.jsx), écran identique à l'octet.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { realZustand } from "../../ziel/lesen/realZustand.js";
import { serviceMinuten } from "../../ziel/suche.js";
import { gewinnMarginalVoll } from "../tafel/tafelWelt.js";   // réexport : seuls V2Tafel.jsx et tafelWelt.js importent ce module (banc audit06-1219)
import { sucheFuer } from "../haus/hausSchalter.js";
import { funktionR2 } from "../../anschluss/echt.js";
import { plusTage, berlinTeile } from "../../kern/index.js";

export const V2_GEWINN_MARGINAL = "concept:v2_gewinn_marginal_1220";
export const gewinnMarginalAn = () => { try { return schalterAn(V2_GEWINN_MARGINAL) === true; } catch { return false; } };
export const NICHT_GELADEN_GEWINN = "nicht gelesen: der Wochenplan ist in dieser Sitzung nicht geladen";

const liste = (v) => (Array.isArray(v) ? v : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
const R1 = (x) => Math.round(x * 10) / 10;
const de = (x) => String(R1(x)).replace(".", ",");
const vz = (x) => (x > 0 ? `+${de(x)}` : x < 0 ? `−${de(Math.abs(x))}` : "0");
const geladen = (stand) => !!stand && Array.isArray(stand.weeks) && stand.weeks.length > 0;

/**
 * @param stand  appStand() (réel) ou null
 * @param o.heute « AAAA-MM-JJ » (Berlin)
 * @returns { gelesen, grund?, fenster, ohne, massnahmen: [{ label, text, verlagert, verworfen }], kombi: { empfehlung, text,
 *   letzte } }
 */
export function gewinnTafel(stand, { heute, suche = sucheFuer() } = {}) {
  if (!geladen(stand) || !txt(heute)) return Object.freeze({ gelesen: false, grund: NICHT_GELADEN_GEWINN });
  const morgen = plusTage(heute, 1);
  const rz = realZustand({ wochen: stand.weeks, stammdaten: stand.sd || null, verf: stand.verf || null, von: heute, bis: plusTage(heute, 2) });
  const tagVon = (e) => berlinTeile(e.segment.von).tag;
  const eng = rz.zustand.engagements.filter((e) => tagVon(e) === heute || tagVon(e) === morgen);
  if (!eng.some((e) => tagVon(e) === heute)) return Object.freeze({ gelesen: false, grund: "nicht gelesen: heute keine Schicht im geladenen Plan" });
  const orte = [...new Set(eng.map((e) => txt(e.baustelle) || "—"))].sort();
  const ortName = new Map(orte.map((o, i) => [o, `Ort ${i + 1}`]));
  const geschuetzt = new Set(liste(rz.mandat.geschuetzt));
  const mandat = { ...rz.mandat, robustheit: [], hebel: ["intern", "erwerb"] };   // sans les renforts externes fictifs de realZustand (« verstaerkung »)
  const offen = new Set(liste(rz.mandat.ziel && rz.mandat.ziel.neue));
  const funktionen = [...new Set(rz.zustand.engagements.filter((e) => offen.has(e.engagementId)).flatMap((e) => liste(e.posten).map((p) => txt(p.funktion))))].filter(Boolean).sort();
  const seg = [{ von: Math.min(...rz.zustand.engagements.map((e) => e.segment.von)), bis: Math.max(...rz.zustand.engagements.map((e) => e.segment.bis)) }];
  const aktionen = funktionen.map((f, i) => ({ id: `m${i + 1}`, label: `1 Person mehr (${funktionR2(f)})`,
    ressourcen: [{ typ: "person", id: `gewinn:${i + 1}:1`, verfuegbar: seg, eigenschaften: { funktionen: [f], hebel: "erwerb", bestaetigt: false, fiktiv: true, kosten: { betrag: null, quelle: "nicht erfasst" } } }] }));
  // rechne(aktionen) → { [Ort n]: { bereit, fest, morgen } } (heures), mémorisé par ensemble d'actions
  const cache = new Map();
  const rechne = (akt) => {
    const k = akt.map((a) => a.id).sort().join("+");
    if (cache.has(k)) return cache.get(k);
    const z = { ...rz.zustand, ressourcen: [...rz.zustand.ressourcen, ...akt.flatMap((a) => a.ressourcen)] };
    const r = suche(mandat, z, { analyse: false });
    const v = r.sparsam || r.referenz;
    const gedeckt = new Set(v ? liste(v.abgedeckt) : []);
    const out = {};
    for (const o of orte) out[ortName.get(o)] = { bereit: 0, fest: 0, morgen: 0 };
    for (const e of eng) {
      if (!gedeckt.has(e.engagementId)) continue;
      const x = out[ortName.get(txt(e.baustelle) || "—")];
      const h = serviceMinuten(e) / 60;
      if (tagVon(e) === heute) { x.bereit += h; if (geschuetzt.has(e.engagementId)) x.fest += h; } else x.morgen += h;
    }
    for (const x of Object.values(out)) { x.bereit = R1(x.bereit); x.fest = R1(x.fest); x.morgen = R1(x.morgen); }
    cache.set(k, out);
    return out;
  };
  const summe = (m, f = "bereit") => R1(Object.values(m).reduce((s, x) => s + x[f], 0));
  const ohne = rechne([]);
  const massnahmen = aktionen.map((a) => {
    const g = gewinnMarginalVoll(rechne, [], a);
    const mit = rechne([a]);
    const verlagert = g.jeOrt.filter((x) => x.nach < x.vor).map((x) => `${x.ort} ${vz(x.nach - x.vor)} Std.`);
    return { label: a.label, netto: g.netto, verworfen: g.verworfen === true, verlagert,
      text: `${a.label}: ohne ${de(summe(ohne))} Std. · mit ${de(summe(mit))} Std. bereit · ${g.text}` };
  });
  // gain combiné : toutes ensemble ; une action est NÉCESSAIRE si la retirer fait perdre des heures ; dernière condition =
  // ce que rapporte chaque action nécessaire quand toutes les autres sont déjà là.
  let kombi = { empfehlung: "keine", text: "keine offenen Posten: keine Maßnahme zu kombinieren", letzte: [] };
  if (aktionen.length) {
    const alle = summe(rechne(aktionen)), basis = summe(ohne);
    const einzeln = aktionen.map((a) => ({ label: a.label, gewinn: R1(summe(rechne([a])) - basis) }));
    const noetig = aktionen.map((a) => ({ label: a.label, rest: R1(alle - summe(rechne(aktionen.filter((b) => b !== a)))) })).filter((x) => x.rest > 0);
    const besteEinzeln = einzeln.reduce((m, x) => Math.max(m, x.gewinn), 0);
    const zusammen = R1(alle - basis);
    const empfehlung = zusammen > besteEinzeln && noetig.length > 1 ? "kombination" : zusammen > 0 ? "einzeln" : "keine";
    const text = empfehlung === "kombination"
      ? `Empfehlung: zusammen ${noetig.map((x) => x.label).join(" + ")}: ${vz(zusammen)} Std. heute · einzeln: ${einzeln.map((x) => `${x.label} ${vz(x.gewinn)} Std.`).join(" · ")}`
      : empfehlung === "einzeln"
        ? `Keine Kombination nötig: beste einzelne Maßnahme ${vz(besteEinzeln)} Std., alle zusammen ${vz(zusammen)} Std. heute`
        : "Keine der Maßnahmen macht heute mehr Dienst möglich (0 Std.)";
    const letzte = empfehlung === "kombination" ? noetig.map((x) => `Sind die anderen erledigt, ist „${x.label}“ die letzte Bedingung: ${vz(x.rest)} Std.`) : [];
    kombi = { empfehlung, text, letzte };
  }
  return Object.freeze({
    gelesen: true,
    fenster: `heute und morgen (${datum(heute)}, ${datum(morgen)}) · ${eng.length} ${eng.length === 1 ? "Einsatz" : "Einsätze"} · ${orte.length} ${orte.length === 1 ? "Ort" : "Orte"}`,
    ohne: `ohne Maßnahme: ${de(summe(ohne))} Std. heute bereit, ${de(summe(ohne, "morgen"))} Std. morgen`,
    massnahmen, kombi,
  });
}
const datum = (iso) => { const [j, m, t] = iso.split("-"); return `${t}.${m}.${j}`; };
