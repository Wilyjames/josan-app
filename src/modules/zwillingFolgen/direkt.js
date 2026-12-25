// ============================================================
//  25.12.2026 · ZWILLING-SMART-2 — « ÜBERNEHMEN » SANS DEUXIÈME FEUILLE (ordre du Chef : un appui suffit ; clé zwilling:loest_alles_1224, éteinte : la feuille d'hier).
//  Le même chemin que « … einsetzen » (ersatzLoesen.js) : la personne au plan, son plan à elle, le lit, la voiture, le véhicule ; un seul « Rückgängig ». Ce que l'appui réserve est dit AVANT.
//  Une semaine que la coque n'a pas chargée : la feuille, comme hier (elle sait l'ouvrir).
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../i18n.js";
import { merken, getanVon, beiGetan, beanspruchen } from "./getan.js";
import { loestAllesAn } from "./schalter.js";

const L = (x) => (Array.isArray(x) ? x : []);
export const namenWort = (l) => (l.length > 1 ? `${l.slice(0, -1).join(", ")} und ${l.at(-1)}` : l[0] || "");
/** Le chemin prêt avant l'appui, ou null (pas encore, clé éteinte, semaine pas chargée, illisible) : la feuille. */
export function useWeg(e, g, an, platz = null) {
  const [x, setX] = useState({ g: null, weg: null }), los = !!(an && g && loestAllesAn());
  useEffect(() => { if (!los) return undefined; let lebt = true;
    (async () => {
      const [E, LE] = await Promise.all([import("./ersatzLoesen.js"), import("../planspiel1215/host/plan1222/hand/leihe.js")]);
      const da = g.schichten.length > 0 && [...new Set(g.schichten.map((s) => String(s.id).split("|")[0]))].every((t) => LE.leiheFuer(t)), weg = da ? await E.wegePruefen(await E.tauschWeg(e, g, platz)) : null; if (lebt) setX({ g, weg });
    })().catch((f) => { console.warn("[folgen] Weg nicht gerechnet", f); });
    return () => { lebt = false; }; }, [los, g]);   // eslint-disable-line react-hooks/exhaustive-deps
  return los && x.g === g ? x.weg : null;
}
/** Ce que l'appui a fait ici (`id`), et la ligne le porte tant qu'elle est à l'écran. */
export function useGetan(id) {
  const [, neu] = useState(0); useEffect(() => beiGetan(() => neu((n) => n + 1)), []);
  useEffect(() => (id ? beanspruchen(id) : undefined), [id]);
  return id ? getanVon(id) : undefined;
}
/** La phrase du résultat. PUR. */
export function getanText(e, vorab = "") {
  const n = [...new Set(L(e.eingesetzt).map((p) => p.name))], dazu = L(e.dazu);
  const ja = n.length ? `${namenWort(n)} eingesetzt${e.eingesetzt.every((p) => p.gesendet) ? " und informiert" : ""}${dazu.length ? `, ${dazu.join(" und ")} eingetragen` : ""}` : dazu.length ? `${dazu.join(" und ")} eingetragen` : "";
  return [vorab, ja, ...L(e.hinweise), ...L(e.nicht).map((x) => x[1])].map((s) => String(s || "").trim().replace(/\.$/, "")).filter(Boolean).join(". ") + ".";
}
/** Le bandeau « Wirkung dieser Änderung » parle de la dernière case seulement, et couvrait la réponse : ici elle vaut pour tout, avec le seul « Rückgängig ». */
const bandWeg = async () => { try { (await import("../../lib/planung/planWirkung.js")).planWirkungSchliessen(); } catch { /* pas monté */ } };
/** L'appui. `vorab` : le geste de l'écran qui vient d'être fait (« Genehmigt ») ; il garde son propre retour, ici ne revient que l'Ersatz. */
/** `danach` : ein Schritt, der zum selben Druck gehört und nur nach vollem Erfolg läuft → null | { zurueck }. */
export async function direktTun({ id, weg, vorab = "", danach = null }, { tun = null, zeigen = null } = {}) {
  let ok = false; merken(id, { art: "band", text: tt("Wird eingetragen …") }); if (typeof document !== "undefined" || zeigen) (zeigen || (await import("./GetanBand.jsx")).bandZeigen)();
  try { const e = await (tun || (await import("./ersatzLoesen.js")).wegeTun)([{ ding: id, weg }]); ok = L(e.getan).length > 0 && !L(e.nicht).length; await bandWeg(); const mit = ok && danach ? await danach().catch(() => null) : null; merken(id, { art: "band", text: getanText(e, vorab), ...(mit ? { mit } : {}), erg: L(e.ergebnisse).length ? e : null, knopf: vorab ? "Ersatz zurücknehmen" : "Rückgängig" }); }
  catch (f) { merken(id, { art: "band", text: getanText({ nicht: [[id, (f && f.message) || String(f)]] }, vorab) }); }
  return { ok };
}
/** « Rückgängig » : revenu → la ligne redevient ce qu'elle était ; sinon la raison reste écrite. */
export async function direktZurueck(id, x, { zurueck = null } = {}) {
  merken(id, { art: "band", text: tt("Wird zurückgenommen …") });
  try { const nein = await (zurueck || x.zurueck || (await import("./ersatzLoesen.js")).wegeZurueck)(x.erg); if (!nein.length && x.mit) { const g = await x.mit.zurueck(); if (g) nein.push(g); } await bandWeg(); merken(id, { art: "band", text: nein.length ? nein[0] : x.danach || tt(x.knopf === "Ersatz zurücknehmen" ? "Ersatz zurückgenommen." : "Zurückgenommen."), weg: !nein.length }); }
  catch (f) { merken(id, { ...x, text: `${x.text} ${(f && f.message) || f}` }); }
}
