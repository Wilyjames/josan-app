// ============================================================
//  ZWILLING-SMART-2 · 25.12.2026 — LE DOSSIER PART DANS LA VILLE (clé zwilling:dossier_1225, lue par l'appelant).
//  Smart, la Lage et Wily rangeaient le dossier dans la mémoire partagée, la ville attendait qu'on le lui remette (post.js#zielLegen) : personne ne le faisait. Ici les deux se rejoignent.
//  Il emporte la Machbarkeit, la solution et la limite déjà calculées (zwillingFolgen/dossierRechnen.js, les mêmes que chez Wily). Le calcul tarde ou tombe : il part sans elles, la ville le dit.
// ============================================================
import { fassungFuer } from "../../planspiel1215/host/fassungRecht1223.js";
import { stadtOeffnen } from "./oeffnen.js";

/** Le calcul ne retient jamais la porte plus longtemps. */
export const WARTEN_MS = 1500;
/** Qui voit la ville : la règle de sa propre entrée, aussi pour les 13 profils du bureau quand leur clé est allumée. */
export const stadtFuer = (profil) => fassungFuer(profil);

const uhr = (iso) => { const t = new Date(iso); return iso && !Number.isNaN(t.getTime()) ? t.toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }) : ""; };
/** La réponse de dossierMachbar → les quatre mots que la page montre. PUR. */
export function machbarWorte(m) {
  if (!m || !m.wort) return null; const l = Object.values(m.je || {}), x = l.find((y) => y.antwort === m.antwort && y.hilfe && y.hilfe.text);
  return { wort: m.wort, satz: m.satz || "", hilft: x ? `${l.length > 1 && x.ort ? `${x.ort}: ` : ""}${x.hilfe.text}` : "", um: uhr(m.gelesenAm) };
}
const rechner = async (d, wer) => (await import("../../zwillingFolgen/dossierRechnen.js")).dossierRechnen(d, { wer });
/** → le dossier avec ce qui est calculé ; jamais une erreur. */
export async function dossierVoll(d, wer, { rechnen = rechner, warten = WARTEN_MS } = {}) {
  let t = null;
  try {
    const r = await Promise.race([rechnen(d, wer), new Promise((ok) => { t = setTimeout(() => ok(null), warten); })]); if (!r || !r.dossier) return d;
    const m = machbarWorte(r.machbar); return { ...d, ...(r.dossier.loesungen.length ? { loesungen: r.dossier.loesungen } : {}), ...(r.dossier.frist ? { frist: r.dossier.frist } : {}), ...(m ? { machbar: m } : {}) };
  } catch (e) { console.warn("[dossier] ohne Prüfung in die Stadt", e && e.message); return d; } finally { clearTimeout(t); }
}
/** Ouvre la ville sur ce dossier ; elle ne le prend pas : sur sa maison, comme avant. false : rien ne s'est ouvert. */
export const stadtMitDossier = (dossier, sonst = null, oeffnen = stadtOeffnen) => (!!dossier && oeffnen({ dossier })) || (!!sonst && oeffnen(sonst));
