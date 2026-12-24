// ============================================================
//  C2-NICHT-GELESEN P11 · 22.12.2026 — L'ÉTAT DU PLAN ET LES DATES DES FAITS, DANS LA VILLE (clé fix:planspiel_plan_stand_1222, AUS).
//  ABNAHME-PLAN-1222 lignes 3.2 (Ist avec source et fraîcheur, tardif = annahme) et 12.5 (plan, constat et pièce distincts).
//  Les bâtiments de planspiel:innen_modell_1222 montrent chaque Schicht, mais ne disaient ni si le plan est veröffentlicht ou encore un
//  Entwurf, ni quelles dates un fait porte. LECTURE SEULE, par les chemins que l'app a déjà :
//   · planVersand : lib/v2Zufuhr.js#v2PlanVersandLaden (state:wa + state:wa_ohne, jugés par planSenden.js, la règle de la grille) ;
//   · faktDaten   : state:durchfuehrung (heure du constat) et state:ln (heure du dépôt, heure de la Prüfung). Jamais un nom, un motif, un fichier.
//  Une lecture tombée → la source vaut null → « nicht gelesen ». Une date que l'app ne conserve pas → « nicht hinterlegt », jamais reconstruite.
//  Clé AUS : le MÊME objet, rien n'est lu.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { namensSchluessel } from "../../../lib/format.js";
import { isoTag } from "../lesen/innen/_innen.js";
import { kwGrenzen } from "../lesen/innen/kw.js";
import { herkunftQuellen } from "./herkunft1222.js";   // P12 (fix:planspiel_herkunft_1222, AUS : null)

export const PLAN_STAND_SCHALTER = "fix:planspiel_plan_stand_1222";
export const planStandAn = (an = schalterAn) => { try { return an(PLAN_STAND_SCHALTER) === true; } catch { return false; } };
/** Les lieux qui dessinent des Schichten. */
export const PLAN_STAND_ORTE = Object.freeze(["wochenplan", "baustelle", "baustellen", "mitarbeiter", "sakra", "projekte"]);

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const t = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const montagVon = (w) => { const g = istObj(w) ? kwGrenzen(isoTag(w.monday)) : null; return g ? g.von : null; };
const zeit = (v) => { const ms = Date.parse(t(v)); return Number.isFinite(ms) ? new Date(ms).toISOString() : null; };

/** PUR : { [weekTag]: { gesendet, offen } } → [{ montag, gesendet, offen }] ; null si rien n'est lu. */
export function planVersandFlach(weeks, versand) {
  if (!Array.isArray(weeks) || !istObj(versand)) return null;
  return weeks.map((w) => { const m = montagVon(w), v = w && versand[w.tag]; return m && v && Array.isArray(v.offen) ? { montag: m, gesendet: v.gesendet === true, offen: v.offen, ...(zeit(v.zuletzt) ? { zuletzt: zeit(v.zuletzt) } : {}) } : null; }).filter(Boolean);
}

/** PUR : les dates d'un constat et d'un Leistungsnachweis par Schicht. `durch`, `ln` = les deux registres, null = pas lu.
 *  → { durch: [{ montag, bi, d, am }] | null, ln: [{ montag, bi, d, am, geprueft }] | null } ; `am` d'un constat = le DERNIER de la Schicht. */
export function faktDatenFlach(weeks, durch, ln) {
  if (!Array.isArray(weeks)) return null;
  let D = null, L = null;
  if (istObj(durch)) {
    D = [];
    for (const w of weeks) {
      const montag = montagVon(w); if (!montag) continue;
      liste(w.blocks).forEach((b, bi) => {
        const je = new Map();
        liste(b && b.pers).forEach((r, pi) => liste(r && r.perDay).forEach((p, d) => {
          const name = t(p && p.abgerechnet) || t(p && p.gemeldet); if (!name) return;
          const e = durch[`${w.tag}_${namensSchluessel(name)}`], x = istObj(e) && istObj(e.schichten) ? e.schichten[`b${bi}:t${d}:p${pi}`] : null;
          if (!istObj(x) || !/^(durchgefuehrt|nicht_durchgefuehrt)$/.test(t(x.st))) return;
          const am = zeit(x.ts), alt = je.get(d);
          je.set(d, alt && (!am || alt > am) ? alt : am);
        }));
        for (const [d, am] of je) D.push({ montag, bi, d, am: am || null });
      });
    }
  }
  if (istObj(ln)) {
    L = [];
    const montage = new Map(weeks.map((w) => [t(w && w.tag), montagVon(w)]).filter(([k, m]) => k && m));
    for (const [key, r] of Object.entries(ln)) {
      const m = /^(.*)\|(\d+)\|([0-6])$/.exec(key), montag = m ? montage.get(m[1]) : null;
      if (montag && istObj(r) && t(r.st)) L.push({ montag, bi: +m[2], d: +m[3], am: zeit(r.ts), geprueft: zeit(r.pruefTs) });
    }
  }
  return { durch: D, ln: L };
}

const kv = (key) => import("../../../lib/storage.js").then((m) => m.sGetStand(key, {})).then((r) => (istObj(r) && !r.gefallen ? r.wert : null)).catch(() => null);
/** Les lectures, injectables (les bancs ne touchent jamais la base). */
export const PLAN_STAND_LESEN = Object.freeze({
  planVersand: async (b) => planVersandFlach(b.weeks, await (await import("../../../lib/v2Zufuhr.js")).v2PlanVersandLaden({ weeks: b.weeks, sd: { mitarbeiter: b.mitarbeiter }, mitZeit: true })),
  faktDaten: async (b) => { const [d, l] = await Promise.all([kv("state:durchfuehrung"), kv("state:ln")]); return faktDatenFlach(b.weeks, d, l); },
});

/** `basis` + { planStand1222: { versand, daten } }. Clé AUS, autre lieu, sans l'écran « plan », sans Wochenplan : `basis` tel quel. */
export async function planStandQuellen(ort, basis, { rechte = null, an = schalterAn, lesen = PLAN_STAND_LESEN, herkunftLesen } = {}) {
  if (!planStandAn(an) || !PLAN_STAND_ORTE.includes(ort) || !istObj(basis) || !Array.isArray(basis.weeks)) return basis;
  const R = Array.isArray(rechte) ? rechte : [];
  if (!R.includes("plan")) return basis;
  const sicher = (f) => Promise.resolve().then(f).then((v) => v || null, () => null);
  const [versand, daten, herkunft] = await Promise.all([Array.isArray(basis.mitarbeiter) ? sicher(() => lesen.planVersand(basis)) : null, sicher(() => lesen.faktDaten(basis)), sicher(() => herkunftQuellen(basis.weeks, { rechte: R, an, ...(herkunftLesen ? { lesen: herkunftLesen } : {}) }))]);
  return { ...basis, planStand1222: { ...(herkunft ? { herkunft } : {}), versand, daten: istObj(daten) ? { durch: daten.durch || null, ln: R.includes("ln") ? daten.ln || null : null, lnGesperrt: !R.includes("ln") } : null } };
}
