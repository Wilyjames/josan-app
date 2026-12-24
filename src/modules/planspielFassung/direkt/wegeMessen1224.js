// JUMEAU-1 · 24.12.2026 (N8, ordre du Chef de 16:19) — LA VILLE MESURE ELLE-MÊME LES DISTANCES QUI MANQUENT.
// Avant : sans Tankanfrage et sans case dans la matrice du Wochenplan, la ville disait « Fahrzeit nicht gelesen » alors que l'app a les deux adresses.
// Maintenant : après une lecture, pour chaque personne planifiée et sa Baustelle, la distance se mesure par LA MÊME PORTE que le Wochenplan
// (« Matrix füllen », toutes les personnes vers les Baustellen planifiées) et que l'adresse confirmée (stammdaten/adressEntfernungen.js) : une par seconde, écrite dans la matrice des distances,
// donc lue ensuite par la ville, le Wochenplan et Josan. Seulement pour qui a déjà le droit d'écrire le Wochenplan ; sinon rien n'est demandé.
// Une carte qui ne répond pas n'écrit rien. Clé zwilling:wege_messen_1224, livrée AUS (fiche docs/schalter/zwilling-wege-messen-1224.md).
import { schalterAn } from "../../../data/backendFlag.js";

export const WEGE_MESSEN_SCHALTER = "zwilling:wege_messen_1224";
export function wegeMessenAn(an = schalterAn) { try { return an(WEGE_MESSEN_SCHALTER) === true; } catch { return false; } }
/** Après un passage, le suivant attend : la file du Wochenplan garde déjà ce qui est tranché, il ne reste que les cartes muettes. */
export const WEGE_PAUSE_MS = 10 * 60000;

const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => String(x ?? "").trim();
let laeuft = null, zuletzt = 0;
/** Bancs : oublie le passage. */
export function _wegeMessenLeer() { laeuft = null; zuletzt = 0; }

/** Les vraies portes de l'app, chargées seulement quand la clé est allumée. */
async function porten() {
  const [A, V, W, R, BA, P, S, K] = await Promise.all([import("../../stammdaten/adressEntfernungen.js"), import("../../stammdaten/adressVorschlaege.js"), import("../../../lib/woche.js"),
    import("../../../lib/roles.js"), import("../../../lib/baustellen-adresse.js"), import("../../../data/repositories/planung.js"), import("../../../lib/storage.js"), import("../../zwillingRegler/stundenKetteLaden.js")]);
  return {
    darf: (profile) => L(profile).some((p) => R.darfSchreiben("plan", p, R.schreibRechteAktuell())),
    stammdaten: () => S.sGet("app:stammdaten", null),
    // la semaine en cours et la suivante : celles que la ville calcule
    wochen: async () => { const da = new Set(L(await P.planungRepository.listWeeks())), h = new Date(), mo = new Date(h.getFullYear(), h.getMonth(), h.getDate() - ((h.getDay() + 6) % 7));
      const tags = [0, 7].map((n) => { const d = new Date(mo.getFullYear(), mo.getMonth(), mo.getDate() + n); return K.tagFuerMontag(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`); }).filter((t) => t && da.has(t));
      return (await Promise.all(tags.map((t) => P.planungRepository.readWeek(t).catch(() => null)))).filter(Boolean); },
    einsaetze: (weeks) => V.einsaetzeAus(weeks, W.weekEinsaetze), adresse: BA.baustellenAdresse, messen: A.entfernungenMessen, werkzeug: A.werkzeug,
  };
}

/**
 * Lance la mesure en tâche de fond, une seule à la fois. → null (clé éteinte, déjà fait il y a peu) ou la promesse du bilan
 * { grund } | { orte, gemessen, geschaetzt, unbekannt, offen }. Ne lève jamais.
 * @param o.profile  les profils de l'app que la ville montre (le droit d'écrire le Wochenplan se lit pour eux)
 */
export function wegeMessenAnstossen({ profile = [], an = schalterAn, porte = null, jetzt = Date.now(), weiter = () => true } = {}) {
  if (!wegeMessenAn(an)) return null;
  if (laeuft) return laeuft;
  if (zuletzt && jetzt - zuletzt < WEGE_PAUSE_MS) return null;
  laeuft = (async () => {
    const P = porte || await porten();
    if (!P.darf(profile)) return { grund: "recht" };
    const [S, weeks] = await Promise.all([P.stammdaten(), P.wochen()]);
    if (!S || !L(weeks).length) return { grund: "leer" };
    const einsaetze = P.einsaetze(weeks), namen = [...new Set(L(einsaetze).map((e) => txt(e && e.baustelle)).filter(Boolean))];
    const b = { orte: 0, gemessen: 0, geschaetzt: 0, unbekannt: 0, offen: 0 }; let T = null;
    for (const name of namen) {
      if (!weiter()) break;
      // toutes les personnes qui ont une adresse de départ, pas seulement celles qui y sont planifiées : la ville cherche aussi qui peut REMPLACER (comme « Matrix füllen »)
      const adresse = txt(P.adresse(S.baustellenAdr || {}, name)), mit = L(S.mitarbeiter).filter((m) => m && txt(m.start || m.adresse));
      if (!adresse || !L(mit).length) continue;
      T = T || await P.werkzeug();
      const r = await P.messen({ adresse, personen: mit, T, weiter });
      b.orte += 1; for (const k of ["gemessen", "geschaetzt", "unbekannt", "offen"]) b[k] += Number(r && r[k]) || 0;
    }
    return b;
  })().catch(() => ({ grund: "fehler" })).finally(() => { zuletzt = Date.now(); laeuft = null; });
  return laeuft;
}
