// ============================================================
//  PLAN 1222 · REGLER — REJOUER UNE FRIST SUR LES SCHICHTEN RÉELLES (audit du 22.12 : AU-9.5).
//  L'app n'écrit qu'UN fait par sujet (« kompass:schicht_unbestaetigt:gesamt » : ni Frist, ni heures, ni Schicht) : rejouer ces faits
//  ne trouve rien. Les Schichten, elles, portent leurs heures, l'heure de la réponse (state:conf2) et celle du Leistungsnachweis
//  (state:ln). PUR, n'écrit rien, aucun nom ne sort : des sommes seulement.
//   · plan_bestaetigt : la réponse (Ja ou Nein) est-elle venue au plus tard n jours avant le lundi ? sans réponse : pas encore venue
//   · ln_3t           : le Nachweis d'une case du plan est-il là au plus tard n Werktage après le dimanche ? une case compte une fois
//  Réponse ou Nachweis sans heure : compté à part (`ohne_zeit`), jamais deviné.
// ============================================================
import { wKeySuchen } from "../../../../bestaetigung/homonymSchluessel.js";
import { wochenMessenVoll } from "../../../../zwillingRegler/leitstand/kette.js";
import { werktageZwischen } from "../../../../zwillingRegler/leitstand/ziele.js";

export const SCHICHT_FRISTEN = Object.freeze(["plan_bestaetigt", "ln_3t"]);
const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const R1 = (x) => Math.round(x * 10) / 10;
const plus = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const montagVon = (iso) => plus(iso, -((new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7));
const BERLIN = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" });
const tagVon = (ts) => { const t = Date.parse(String(ts || "").split("|")[0]); return Number.isFinite(t) ? BERLIN.format(new Date(t)) : null; };

/** Un cas : { stunden, tag (jour où c'était fait ; null = pas encore), zeit (false : fait, heure inconnue), montag }. */
function antworten(einsaetze, conf2) {
  if (!istObj(conf2)) return null;
  return einsaetze.filter((x) => x.geplant).map((x) => {
    const e = x.e, k = wKeySuchen(conf2, e.weekTag, e.name, e.maId), w = k && conf2[k], r = istObj(w) && istObj(w.schichten) ? w.schichten[`b${e.block}:t${e.tag}:p${e.pi}`] : null;
    const da = !!r && ((r.st === "bestaetigt" && x.stufen[3]) || r.st === "abgelehnt"), tag = da ? tagVon(r.ts) : null;
    // « bestätigt », mais la Schicht a changé depuis (stufe 3 fausse) : la réponse est à redonner, donc pas encore venue
    return { stunden: x.stunden, montag: montagVon(x.iso), tag, zeit: !(tag == null && (da || x.stufen[3])) };
  });
}
function nachweise(einsaetze, lnState) {
  if (!istObj(lnState)) return null;
  const je = new Map();
  for (const x of einsaetze) {
    if (!x.stufen[3]) continue;   // pas confirmée : aucun Nachweis dû
    const k = `${x.e.weekTag}|${x.e.block}|${x.e.tag}`, c = je.get(k), rec = lnState[k];
    if (c) { c.stunden += x.stunden; continue; }
    const st = istObj(rec) ? String(rec.st || "").trim() : "", da = !!st && st !== "offen" && st !== "abgelehnt", tag = da ? tagVon(rec.ts) : null;   // déposé ; le contrôle est la Frist « Rücklauf »
    je.set(k, { stunden: x.stunden, montag: montagVon(x.iso), tag, zeit: !(tag == null && (da || (x.stufen[5] && !st))) });
  }
  return [...je.values()];
}
const zuSpaet = { plan_bestaetigt: (c, n, heute) => (c.tag || heute) > plus(c.montag, -n), ln_3t: (c, n, heute) => werktageZwischen(plus(c.montag, 6), c.tag || heute) > n };

/** → la même forme que zwilling_frist_wirkung ({ heute, simuliert }), plus `ohne_zeit` et `wort` ; null : rien à rejouer ici (pas lu, pas concerné). */
export function schichtRejeu({ element, hier, wert, tage = 28, orte = null, leitstand = null, conf2 = null, heute = "" } = {}) {
  if (!SCHICHT_FRISTEN.includes(element) || !Number.isFinite(hier) || !Number.isFinite(wert) || !/^\d{4}-\d{2}-\d{2}$/.test(heute) || !leitstand || !Array.isArray(leitstand.weeks)) return null;
  const ab = plus(heute, -tage), namen = orte ? new Set(orte.map((o) => String(o).trim())) : null;
  // toutes les quatre semaines doivent être lues : sinon le compte serait trop petit sans le dire
  const da = leitstand.weeks.flatMap((w) => (w && w.monday ? [w] : [])); if (!da.length) return null;
  const alle = wochenMessenVoll(da, { lnState: leitstand.lnState, projekte: leitstand.projekte, wahr: leitstand.wahr }).einsaetze;
  if (!alle.length || alle.reduce((m, x) => (x.iso < m ? x.iso : m), "9999") > plus(montagVon(ab), 6)) return null;
  const einsaetze = alle.filter((x) => x.iso > ab && x.iso <= heute && (!namen || namen.has(x.baustelle)));
  const faelle = element === "ln_3t" ? nachweise(einsaetze, leitstand.lnState) : antworten(einsaetze, conf2);
  if (!faelle) return null;
  const mit = faelle.filter((c) => c.zeit), teil = (n) => { const l = mit.filter((c) => zuSpaet[element](c, n, heute)); return { anzahl: mit.length, spaet: l.length, stunden: R1(l.reduce((s, c) => s + c.stunden, 0)), ohne_stunden: 0, geschaetzt: 0 }; };
  return { heute: teil(hier), simuliert: teil(wert), ohne_zeit: faelle.length - mit.length, wort: element === "ln_3t" ? "nachweis" : "schicht" };
}
