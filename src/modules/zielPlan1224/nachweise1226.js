// ============================================================
//  ZIEL → PLAN · zielPlan1224/nachweise1226.js (ZWILLING-SMART-4, 26.12.2026) — LES TROIS PLANS TIENNENT COMPTE DES NACHWEISE.
//  Clé zwilling:ziel_nachweise_1226, livrée AUS (rien de lu, rien de demandé, le même résultat qu'hier).
//  Le défaut (trouvé par ZWILLING-SMART-2) : une personne dont un Nachweis exigé est échu était placée quand même. Sans titre au registre, sa fonction
//  venait du plan (« offen ») et son dossier n'était jamais consulté. « Der beste Plan », lui, la laissait dehors.
//  AUCUNE règle neuve : le verdict est celui de la maison (`maPlanbar`, avec ses réglages), la liste du serveur (plan.sperre_serveur) aussi.
//  Qui ne lit pas la part médicale : le oui / non du serveur s'il a le droit de le demander, sinon elle reste dehors et l'écran le dit
//  (einsatzsteuerung/besterPlan/nachweise1226.js, la même porte que le meilleur plan). Un nombre seulement : ni nom, ni pièce, ni motif.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { RICHTER_OHNE_LOHN, hfAbdeckungAn, serverSperreAn } from "../v2/anschluss/juges/richter.js";
import { personSchluessel } from "../v2/personal/lesen/planLesen.js";
import { tagSegment } from "../v2/kern/index.js";
import { funktionsCode } from "../../lib/funktionen.js";

export const ZIEL_NACHWEISE_SCHALTER = "zwilling:ziel_nachweise_1226";
export const zielNachweiseAn = (an = schalterAn) => { try { return an(ZIEL_NACHWEISE_SCHALTER) === true; } catch { return false; } };
const L = (v) => (Array.isArray(v) ? v : null);
export const mittagAm = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d, 12); };
export const medizinSchluessel = (maId, iso, f) => `${maId}|${iso}|${funktionsCode(f) || f}`;

/**
 * Les personnes du but, chacune fermée (`gesperrt`) les jours et pour les fonctions où l'app la dit fermée. PUR.
 * @returns {{ personen, zu: number, gelesen: boolean }} `zu` : combien de personnes sont fermées au moins un jour demandé.
 */
export function mitNachweisen(personen, stand, { funktionen, tage, medizin = null, richter = RICHTER_OHNE_LOHN } = {}) {
  const docs = L(stand.maDokumente), typen = L(stand.dokumentTypen), gelesen = !!(docs && typen), server = serverSperreAn(), offen = hfAbdeckungAn(), med = new Set(medizin || []);
  const leute = new Map((L(stand.sd && stand.sd.mitarbeiter) || []).filter(Boolean).map((m) => [personSchluessel(m.id, m.name), m])), je = new Map();
  for (const d of docs || []) if (d && !d.deletedAt && d.mitarbeiterId) { const k = String(d.mitarbeiterId); (je.get(k) || je.set(k, []).get(k)).push(d); }
  let zu = 0;
  const neu = personen.map((r) => {
    const ma = leute.get(r.id), fk = r.eigenschaften.funktionen; if (!ma) return r;
    const maId = ma.id ? String(ma.id) : "", eigene = je.get(maId) || [], weg = {};
    for (const f of funktionen) {
      if (!fk[f]) continue;
      const amTag = (iso) => { if (server && richter.serverGesperrt(ma, f)) return true; if (med.has(medizinSchluessel(maId, iso, f))) return true; if (!gelesen) return false; const u = richter.maPlanbar(eigene, typen, [f], mittagAm(iso), stand.sd || null, { maId }); return !(u && u.planbar) && !(offen && richter.nurNichtGeprueft(u)); };
      const l = tage.filter(amTag).map((iso) => { const s = tagSegment(iso); return { von: s.von, bis: s.bis }; });
      if (l.length) weg[f] = { ...fk[f], gesperrt: [...(fk[f].gesperrt || []), ...l] };
    }
    if (!Object.keys(weg).length) return r;
    zu += 1; return { ...r, eigenschaften: { ...r.eigenschaften, funktionen: { ...fk, ...weg } } };
  });
  return { personen: neu, zu, gelesen };
}

/** Ce que la page et Wily en disent, une phrase. */
export function nachweisSatz({ zu, gelesen }, ungeprueft = []) {
  if (!gelesen) return "Ohne Nachweise gerechnet: die Unterlagen der Mitarbeiter sind hier nicht gelesen.";
  const a = zu ? `Nachweise geprüft: ${zu === 1 ? "Eine Person ist" : `${zu} Personen sind`} deshalb an mindestens einem Tag nicht eingeplant.` : "Nachweise geprüft: deshalb fällt niemand weg.";
  return ungeprueft && ungeprueft.length ? `${a} Medizinische Nachweise sind nicht geprüft.` : a;
}
