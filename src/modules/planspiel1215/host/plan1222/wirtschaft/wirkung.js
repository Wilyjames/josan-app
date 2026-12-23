// ============================================================
//  PLANSPIEL · WIRTSCHAFT P3 (compte 4, C4-PLAN-WIRTSCHAFT, 22.12.2026 ; AU-9.3 en euros) — PRÉVU CONTRE RÉEL, par chantier et motif.
//  Clé planspiel:wirtschaft_1222. PUR. Trois choses jamais mélangées, chacune avec son nombre de cas :
//   · FESTGESTELLT : le constat (Befund de l'écran Wirtschaft) et son montant, s'il en a un ;
//   · URSACHE : « belegt » seulement si l'app l'a jugée ainsi (statistik/wirtschaft.js#ursacheArt : un document nommé), sinon « Vermutung » ;
//   · NACHGEWIESENE WIRKUNG : ce qu'une décision a rapporté, mesuré après coup (Entscheidung.erreicht, en euros par mois).
//  Le « avant / après » d'un Befund clos est le résultat de TOUT le chantier (Wirtschaft.jsx : vorherWert = zeile.gewinn) : c'est une
//  Veränderung. Elle n'est rattachée au motif que si la cause est belegt ; sinon l'écran dit que rien ne le prouve. Jamais additionnée aux
//  euros par mois. Un montant absent est compté comme absent, jamais 0. PAIE : un constat qui la nomme n'est ni montré ni chiffré, seul compté.
// ============================================================
import { wirkungBewerten } from "../../../../statistik/wirtschaft.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const clean = (v) => String(v ?? "").trim().replace(/\s+/g, " ");
const key = (v) => clean(v).toLowerCase();
const zahl = (v) => (v == null || v === "" || !Number.isFinite(+v) ? null : +v);
const ct = (n) => Math.round(n * 100);
const PAIE = /lohn|gehalt|vorschuss|abzug|sozialvers/i;
/** La somme de ce qui est connu ; null si rien ne l'est. → { betrag, mit, ohne } */
const summe = (werte) => { const da = werte.filter((x) => x != null); return { betrag: da.length ? da.reduce((s, x) => s + ct(x), 0) / 100 : null, mit: da.length, ohne: werte.length - da.length }; };

/**
 * @param befunde        state:statistik_befunde, ou null (nicht gelesen) ; @param entscheidungen  entscheidungRepository.liste(), ou null
 * → { zeilen: [{ baustelle, motiv, festgestellt: {faelle, betrag, mit, ohne}, ursache: {belegt, vermutet, belege}, veraenderung: {betrag, mit, ohneBeleg}, wirkung: {faelle, geplant, gemessen, abstand, mit, ohne, bestaetigt} }], lohn, nichtGelesen }
 */
export function wirkungTabelle({ befunde = null, entscheidungen = null } = {}) {
  const je = new Map(), nichtGelesen = []; let lohn = 0;
  const zeile = (b, m) => { const k = `${key(b)}§${key(m)}`; if (!je.has(k)) je.set(k, { baustelle: clean(b) || "Ohne Baustelle", motiv: clean(m) || "Ohne Motiv", B: [], E: [] }); return je.get(k); };
  if (Array.isArray(befunde)) { for (const b of befunde) if (b && b.status !== "zurueckgenommen") { if (PAIE.test(`${b.titel} ${b.beschreibung}`)) lohn += 1; else zeile(b.baustelle, b.titel).B.push(b); } } else nichtGelesen.push("Befunde");
  if (Array.isArray(entscheidungen)) { for (const e of entscheidungen) if (e && e.status !== "Abgelehnt") { if (PAIE.test(`${e.problem} ${e.massnahme}`)) lohn += 1; else zeile(e.baustelle, e.problem || e.massnahme).E.push(e); } } else nichtGelesen.push("Entscheidungen");
  const zeilen = [...je.values()].map(({ baustelle, motiv, B, E }) => {
    const belegt = B.filter((b) => b.ursacheArt === "bestaetigt"), zu = B.filter((b) => b.status === "abgeschlossen" && b.wirkung && zahl(b.wirkung.veraenderung) != null), mitBeleg = zu.filter((b) => b.ursacheArt === "bestaetigt");
    const geplant = (e) => { const g = (zahl(e.potenzialKosten) || 0) + (zahl(e.potenzialErloes) || 0); return g > 0 ? g : null; }, gemessen = E.filter((e) => zahl(e.erreicht) != null), G = summe(gemessen.map((e) => zahl(e.erreicht))), beide = gemessen.filter((e) => geplant(e) != null);
    return { baustelle, motiv, festgestellt: { faelle: B.length, ...summe(B.map((b) => zahl(b.betrag))) },
      ursache: { belegt: belegt.length, vermutet: B.length - belegt.length, belege: belegt.reduce((n, b) => n + liste(b.belege).length, 0) },
      veraenderung: { betrag: summe(mitBeleg.map((b) => zahl(b.wirkung.veraenderung))).betrag, mit: mitBeleg.length, ohneBeleg: zu.length - mitBeleg.length },
      wirkung: { faelle: E.length, geplant: summe(E.map(geplant)).betrag, gemessen: G.betrag, mit: G.mit, ohne: E.length - G.mit,
        // l'écart prévu/mesuré ne compare que les décisions qui ont les deux
        abstand: beide.length ? beide.reduce((s, e) => s + ct(zahl(e.erreicht)) - ct(geplant(e)), 0) / 100 : null, bestaetigt: gemessen.filter((e) => wirkungBewerten({ geplant: geplant(e) || 0, erreicht: zahl(e.erreicht) }).urteil === "Wirkung bestätigt").length } };
  });
  zeilen.sort((a, b) => a.baustelle.localeCompare(b.baustelle, "de") || (b.festgestellt.betrag || 0) - (a.festgestellt.betrag || 0) || a.motiv.localeCompare(b.motiv, "de"));
  return { zeilen, lohn, nichtGelesen };
}
