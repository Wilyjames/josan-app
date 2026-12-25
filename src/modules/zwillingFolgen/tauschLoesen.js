// ============================================================
//  25.12.2026 · ZWILLING-SMART-2 — « SCHICHTTAUSCH » EN UN APPUI (clé zwilling:loest_alles_1224 ; éteinte : la feuille d'hier).
//   · La solution touche l'échange ET une autre Schicht : la décision reste celle de l'écran (sa question, « Abbrechen » : rien), l'app inscrit l'échange, puis l'Ersatz, le lit et la voiture suivent
//     seuls (ersatzLoesen.js). Un seul « Rückgängig » : l'Ersatz d'abord, puis la place de l'échange redevient celle d'avant et l'Antrag retourne « in Prüfung », comme chaque décision reprise.
//   · La solution prend directement la place de qui rend sa Schicht : l'Ersatz seul, l'Antrag reste à décider.
// ============================================================
import { tauschWeg, wegeTun, wegeZurueck } from "./ersatzLoesen.js";
import { tauschImPlan, TAUSCH_REFUS_TEXT } from "../antraege/logic.js";
import { effektiveZelle } from "../../lib/schichtKern.js";
import { gleicherName } from "../../lib/format.js";

export { tauschWeg };
const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => (x == null ? "" : String(x)).trim(), ohnePunkt = (s) => txt(s).replace(/\.$/, "");
const namen = (l) => (l.length > 1 ? `${l.slice(0, -1).join(", ")} und ${l.at(-1)}` : l[0] || "");
/** Ce que l'appui a fait, en une phrase. PUR. */
export function tauschText(e, vorab = []) {
  const n = [...new Set(L(e.eingesetzt).map((p) => p.name))], ja = n.length ? `${namen(n)} eingesetzt${e.eingesetzt.every((p) => p.gesendet) ? " und informiert" : ""}${L(e.dazu).length ? `, ${e.dazu.join(" und ")} eingetragen` : ""}` : "";
  return [...vorab, ja, ...L(e.hinweise), ...L(e.nicht).map((x) => x[1])].map(ohnePunkt).filter(Boolean).join(". ") + ".";
}
/** L'Ersatz après l'échange (`getauscht`), ou à la place de qui rend sa Schicht. → { text, erg, antrag? } : ce que la ligne garde ; antrag : l'échange est à reprendre aussi. */
export async function tauschTun({ antrag, weg, getauscht = "" }, tun = wegeTun) {
  const ref = antrag.schichtRef || {}, e = await tun([{ ding: antrag.id, weg }], getauscht ? { drin: [`${ref.weekTag}|${ref.block}|${ref.tag}`] } : {});
  const da = e.eingesetzt.length > 0 || L(e.ergebnisse).length > 0;
  return { art: "tausch", text: tauschText(e, getauscht ? [`Tausch genehmigt: ${ohnePunkt(getauscht)}`] : []), erg: da || getauscht ? e : null, ...(getauscht ? { antrag } : {}) };
}

/** La place de l'échange redevient celle d'avant, par l'écriture de l'app, et le serveur l'a confirmé. Déjà le cas : rien à écrire. Quelqu'un d'autre y est : refus, avec la raison. */
export async function platzZurueck(a, haus = HAUS) {
  const ref = a.schichtRef || {}, f = await haus.fenster(ref.weekTag); if (!f) throw new Error("Der Wochenplan ist hier gerade nicht geladen. Es wurde nichts zurückgenommen.");
  const zelle = (w) => ((((((w || {}).blocks || [])[ref.block] || {}).pers || [])[ref.pi] || {}).perDay || [])[ref.tag], da = zelle(L(f.weeks).find((w) => w && txt(w.tag) === txt(ref.weekTag)));
  if (da && gleicherName(effektiveZelle(da).name, a.name)) return;
  const ziel = L(f.stammdaten && f.stammdaten.mitarbeiter).find((m) => m && txt(m.id) === txt(a.zielMitarbeiterId)); if (!ziel) throw new Error("Der Kollege steht nicht in den Stammdaten.");
  if (await haus.monatZu(txt(ref.datum))) throw new Error("Der Monat ist abgeschlossen. Der Tausch bleibt im Plan.");
  const best = await haus.bestaetigung(f.wocheFertig), seit = best.marke(); let v = null;
  f.updateWeek(ref.weekTag, (w) => { v = tauschImPlan(w, ref, a.name, { maId: a.mitarbeiterId, vonName: ziel.name, vonMaId: ziel.id }); });
  for (let i = 0; i < 20 && !v; i += 1) await haus.warten(100);
  if (!v) throw new Error("Der Wochenplan hat nicht geantwortet. Bitte den Plan prüfen.");
  if (!v.ok) throw new Error(v.wo ? `${v.wer} ist an diesem Tag schon eingeplant (${v.wo}).` : TAUSCH_REFUS_TEXT[v.grund] || "Diese Schicht wurde seitdem geändert.");
  const b = await best.warten(ref.weekTag, seit); if (!b || b.ok !== true) throw new Error(txt(b && b.refus && b.refus.text) || "Der Server hat das Speichern nicht bestätigt.");
}
const HAUS = {
  fenster: async (weekTag) => (await import("../planspiel1215/host/plan1222/hand/leihe.js")).leiheFuer(weekTag),
  monatZu: async (iso) => (await import("../planspiel1215/host/plan1222/hand/planPorten.js")).monatZu(iso),
  bestaetigung: async (fertig) => (await import("../planspiel1215/host/plan1222/hand/planPorten.js")).bestaetigung(fertig),
  warten: (ms) => new Promise((ok) => setTimeout(ok, ms)),
};
/** Le seul « Rückgängig ». → "" : tout est revenu ; sinon ce qui est resté, et pourquoi. */
export async function tauschZurueck({ erg, antrag }, { ersatzWeg = wegeZurueck, platz = platzZurueck, reposit = null, wer = null, frisch = null } = {}) {
  const nein = await ersatzWeg(erg); if (nein.length) return nein[0];
  if (!antrag) return "";
  try {
    const R = reposit || (await import("../antraege/repository.js")).sonstigeAntraegeRepository, profil = wer || (await import("./FolgenVorGeste.jsx")).rechteJetzt().profil;
    await R.tauschUmsetzungZuruecknehmen({ id: antrag.id, grund: "Tausch und Ersatz wurden zurückgenommen.", akteur: profil, rolle: profil, zuruecktragen: platz });
    await (frisch || (async () => { const { queryClient } = await import("../../data/queryClient.js"); await queryClient.invalidateQueries({ queryKey: ["sonstige_antraege"] }); }))();
    return "";
  } catch (x) { return `Der Ersatz ist zurückgenommen, der Tausch steht noch im Plan: ${ohnePunkt((x && x.message) || x)}.`; }
}
