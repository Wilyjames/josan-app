// ============================================================
//  ZWILLING-SMART-2 · 25.12.2026 — LE DOSSIER PART DANS LA VILLE (clé zwilling:dossier_1225, lue par l'appelant).
//  Smart, la Lage et Wily remettent le dossier à la ville (post.js#zielLegen). Il emporte la Machbarkeit, la solution et la limite déjà calculées (zwillingFolgen/dossierRechnen.js, les mêmes que chez Wily). Le calcul tarde ou tombe : il part sans elles, la ville le dit.
// ============================================================
import { dossierNachtragen } from "./post.js";
import { fristGenau } from "../../../lib/zwilling/dossierLoesungen1225.js";
import { machbarSatz } from "../../../lib/zwilling/machbarSatz1225.js";
import { fassungFuer } from "../../planspiel1215/host/fassungRecht1223.js";

/** Le calcul ne retient jamais la porte plus longtemps. */
export const WARTEN_MS = 1500;
/** Qui voit la ville : la règle de sa propre entrée, aussi pour les 13 profils du bureau quand leur clé est allumée. */
export const stadtFuer = (profil) => fassungFuer(profil);

const uhr = (iso) => { const t = new Date(iso); return iso && !Number.isNaN(t.getTime()) ? t.toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }) : ""; };
/** La réponse de dossierMachbar → les quatre mots que la page montre. PUR. */
export function machbarWorte(m) {
  if (!m || !m.wort) return null; const l = Object.values(m.je || {}), x = l.find((y) => y.antwort === m.antwort && y.hilfe && y.hilfe.text);
  return { wort: m.wort, satz: machbarSatz(m), hilft: x ? `${l.length > 1 && x.ort ? `${x.ort}: ` : ""}${x.hilfe.text}` : "", um: uhr(m.gelesenAm) };
}
const rechner = async (d, wer) => (await import("../../zwillingFolgen/dossierRechnen.js")).dossierRechnen(d, { wer });
const mitFrist = (d, frist, machbar = null) => (frist ? { ...d, frist: fristGenau(frist, machbar) } : d);
/** → le dossier avec ce qui est calculé ; jamais une erreur. */
export async function dossierVoll(d, wer, { rechnen = rechner, warten = WARTEN_MS } = {}) {
  let t = null;
  try {
    const r = await Promise.race([rechnen(d, wer), new Promise((ok) => { t = setTimeout(() => ok(null), warten); })]); if (!r || !r.dossier) return mitFrist(d, d.frist);
    const m = machbarWorte(r.machbar); return { ...d, ...(r.dossier.loesungen.length ? { loesungen: r.dossier.loesungen } : {}), ...mitFrist({}, r.dossier.frist || d.frist, r.machbar), ...(m ? { machbar: m } : {}) };
  } catch (e) { console.warn("[dossier] ohne Prüfung in die Stadt", e && e.message); return mitFrist(d, d.frist); } finally { clearTimeout(t); }
}
/** Parti sans Machbarkeit (la proposition de Smart, ou un calcul trop lent) : elle se calcule pendant que la ville se charge. Ses solutions restent les siennes. */
export async function dossierNachrechnen(d, wer = null, { rechnen = rechner, nachtragen = dossierNachtragen } = {}) {
  const w = wer || (await import("../../../lib/zwilling/loesen/ausfuehren.js")).werJetzt(), v = await dossierVoll(d, w, { rechnen, warten: 60000 }); if (!v.machbar) return false;
  return nachtragen(d.id, { machbar: v.machbar, ...(v.frist && (!d.frist || v.frist.am !== d.frist.am) ? { frist: v.frist } : {}) });
}

/** Smart steht offen : die Prüfung seines Vorschlags wird leise vorgerechnet, damit sie schon mitgeht. Ein Fach, der letzte Vorschlag. */
let vor = null; const vorKey = (d) => `${d.id}|${d.dinge.filter((x) => x.gewaehlt !== false).map((x) => x.id).join(",")}`;
export async function vorrechnen(d, wer, o = {}) { const k = vorKey(d); if (vor && vor.k === k && Date.now() - vor.am < VOR_MS) return; vor = { k, am: Date.now(), machbar: null }; const v = await dossierVoll(d, wer, { warten: 60000, ...o }); if (vor && vor.k === k) vor.machbar = v.machbar || null; }
const VOR_MS = 5 * 60000;
/** Das Dossier mit seiner vorgerechneten Prüfung ; anders gewählt, zu alt oder noch nicht fertig : ohne sie (dossierNachrechnen holt sie nach). */
export const mitVorrechnung = (d) => (d && vor && vor.machbar && vor.k === vorKey(d) && Date.now() - vor.am < VOR_MS ? { ...mitFrist(d, d.frist), machbar: vor.machbar } : d);
