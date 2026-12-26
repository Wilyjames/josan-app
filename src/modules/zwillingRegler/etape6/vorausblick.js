// ============================================================
//  Z1 · ÉTAPE 6 (13.12.2026) — PRÉVOIR ET DÉTECTER : l'observateur relie les briques qui existent, il n'en refait aucune.
//   · abdeckung4Wochen(bedarf)      ← bedarfsprognose() (lib/bedarfsprognose.js) : le déficit par KW sur 4 semaines ;
//   · ablaufGegenPlan(vorschau)     ← ablaufVorschau() (lib/vorschauAblauf.js) : les pièces qui expirent AVANT une Schicht
//                                     déjà planifiée (nombre de Schichten touchées) ;
//   · lvBisEnde(meldungen)          ← lvAlarmeTracker() (modules/projekte/alarmZentrale.js) : les enveloppes LV en alarme ;
//   · ungewoehnlich(punkte)         ← reiheMessen() (lib/assistent/anomalien.js) : ce qui sort de l'habitude, SEULEMENT
//                                     si l'historique suffit ; sinon « zu wenig Verlauf » et RIEN de fragile n'est montré.
//  Règle : une source non lue est dite « nicht gemessen », jamais lue comme zéro.
// ============================================================
import { reiheMessen, MINDEST_PUNKTE } from "../../../lib/assistent/anomalien.js"; import { hfAbdeckungAn, wocheSicherZaehlen } from "../../../lib/hotfixAbdeckung1214.js";

export const NICHT_GEMESSEN = "nicht_gemessen";
export const ZU_WENIG_VERLAUF = "zu_wenig_verlauf";

/** Les 4 prochaines KW : besoin, capacité, déficit ; null zeilen → nicht gemessen. */
export function abdeckung4Wochen(bedarf, wochen = 4) {
  if (!bedarf || !Array.isArray(bedarf.zeilen)) return { stand: NICHT_GEMESSEN, wochen: [] };
  // R8 (23.12.2026) : le jugement médical manque pour TOUT le monde (droit, réponse en route, panne) : aucun nombre juste n'existe.
  if (bedarf.stand && bedarf.stand.medizin) return { stand: NICHT_GEMESSEN, grund: bedarf.stand.medizin, wochen: [] };
  // R24 (23.12.2026) : une source pas lue fait un nombre faux (« 35 Schichttage nicht besetzt » sans la liste du personnel). On nomme la source, sans nombre.
  const luecke = hfAbdeckungAn() && bedarf.stand && Array.isArray(bedarf.stand.fehlendeQuellen) ? bedarf.stand.fehlendeQuellen[0] : null;
  if (luecke) return { stand: NICHT_GEMESSEN, grund: "fehler", quelle: luecke, wochen: [] };
  const m = new Map();
  for (const z of bedarf.zeilen) {
    const k = `${z.isoJahr || ""}-${String(z.kw).padStart(2, "0")}`;
    if (!m.has(k)) m.set(k, { kw: z.kw, isoJahr: z.isoJahr || null, bedarf: 0, kapazitaet: 0, defizit: 0, funktionen: [], unsicher: 0 });
    const w = m.get(k);
    w.bedarf += Number(z.bedarf) || 0; w.kapazitaet += Number(z.kapazitaet) || 0; w.defizit += Number(z.defizit) || 0;
    if ((Number(z.defizit) || 0) > 0) w.funktionen.push({ funktion: z.funktionKurz || z.funktion, defizit: Number(z.defizit) });
    w.unsicher += Array.isArray(z.unsicher) ? z.unsicher.length : Number(z.unsicher) || 0; if (hfAbdeckungAn()) wocheSicherZaehlen(w, z);   // hotfix:abdeckung_1214 : le déficit SÛR, et les motifs
  }
  const liste = [...m.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).slice(0, wochen).map(([, w]) => ({ ...w,
    funktionen: w.funktionen.sort((a, b) => b.defizit - a.defizit), ton: w.defizit > 0 ? "gefahr" : w.unsicher > 0 ? "warn" : "ok" }));
  if (Array.isArray(bedarf.mangel)) for (const w of liste) { const x = bedarf.mangel.find((y) => y.kw === w.kw && (!w.isoJahr || y.isoJahr === w.isoJahr)); if (x) w.mangel = x; }   // plan:verfuegbarkeit_woche_1226
  const fehlend = bedarf.stand && Array.isArray(bedarf.stand.fehlendeQuellen) ? bedarf.stand.fehlendeQuellen : [];
  return { stand: fehlend.length ? "teilweise" : "gemessen", fehlend, wochen: liste };
}

/** Les pièces qui expirent avant une Schicht planifiée : triées par première Schicht touchée. */
export function ablaufGegenPlan(vorschau) {
  if (!vorschau || !Array.isArray(vorschau.dossiers)) return { stand: NICHT_GEMESSEN, treffer: [] };
  const treffer = vorschau.dossiers.filter((d) => d && (d.anzahl || 0) > 0)
    .map((d) => ({ id: d.id, stueck: d.stueck && d.stueck.name, gueltigBis: d.stueck && d.stueck.gueltigBis, schichten: d.anzahl,
      ersteTag: d.erste && d.erste.tag, funktionen: d.funktionen || [], sperrt: !!d.stueck && d.stueck.quelle === "maDokument" }))
    .sort((a, b) => String(a.ersteTag || "9").localeCompare(String(b.ersteTag || "9")));
  return { stand: "gemessen", treffer, schichten: treffer.reduce((s, t) => s + t.schichten, 0) };
}

/** Les enveloppes LV en alarme, une par projet/lot (les messages du tracker sont doublés par destinataire). */
export function lvBisEnde(tracker) {
  if (!tracker || !Array.isArray(tracker.meldungen)) return { stand: NICHT_GEMESSEN, alarme: [] };
  const m = new Map();
  for (const x of tracker.meldungen) {
    const k = String(x.id || "").replace(/:[^:]+$/, "");
    if (!m.has(k)) m.set(k, { id: k, titel: x.titel, text: x.text, prioritaet: x.prioritaet });
  }
  return { stand: "gemessen", alarme: [...m.values()] };
}

/** Ce qui sort de l'habitude — dès le premier point lu (24.12.2026) ; `punkte` dit sur combien. */
export function ungewoehnlich(punkte, opt = {}) {
  const p = Array.isArray(punkte) ? punkte.filter((x) => x && x.gemessen === true && Number.isFinite(Number(x.wert))) : null;   // un point non mesuré ne compte pas
  if (!p) return { stand: NICHT_GEMESSEN, ausreisser: [] };
  const mindestens = opt.mindestens || MINDEST_PUNKTE;
  if (p.length < mindestens) return { stand: ZU_WENIG_VERLAUF, punkte: p.length, mindestens, ausreisser: [] };
  const r = reiheMessen(p, { mindestens, ...(opt.schwelle ? { schwelle: opt.schwelle } : {}) });
  const aus = r && Array.isArray(r.ausreisser) ? r.ausreisser : [];
  return { stand: "gemessen", punkte: p.length, ausreisser: aus, roh: r };
}

// ---- Z1 · fix 4 (13.12.2026), clé zwilling:alle_sinne_1213 : l'enveloppe LV jusqu'à la fin et l'inhabituel, montés. ----
/** Une alarme LV « Prognose » (besoin chiffré jusqu'à la fin du projet) est une ESTIMATION : elle porte `geschaetzt`. */
export function lvMitSchaetzung(lv) {
  if (!lv || !Array.isArray(lv.alarme)) return lv;
  return { ...lv, alarme: lv.alarme.map((a) => ({ ...a, geschaetzt: /:prognose$/.test(String(a.id || "")) })) };
}

/** La semaine ISO (KW) d'un lundi « AAAA-MM-JJ ». */
export function kwVon(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  const tag = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - tag + 3);
  const erst = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  return 1 + Math.round(((d - erst) / 86400000 - 3 + ((erst.getUTCDay() + 6) % 7)) / 7);
}

/** La série « Schichten geplant je Woche » jusqu'à la semaine en cours (les semaines à venir ne sont pas une habitude).
 *  `zaehlen(week)` = le nombre de Schichten (weekEinsaetze de l'app). Plan non lu → null (nicht gemessen). */
export function planReihe(weeks, heute, zaehlen) {
  if (!Array.isArray(weeks) || typeof zaehlen !== "function" || !/^\d{4}-\d{2}-\d{2}/.test(String(heute || ""))) return null;
  return weeks.filter((w) => w && /^\d{4}-\d{2}-\d{2}/.test(String(w.monday || "")) && String(w.monday).slice(0, 10) <= String(heute).slice(0, 10))
    .sort((a, b) => String(a.monday).localeCompare(String(b.monday)))
    .map((w) => {
      let n = null;
      try { n = zaehlen(w); } catch { n = null; }
      return { titel: `KW ${kwVon(w.monday)}`, wert: Number.isFinite(n) ? n : null, gemessen: Number.isFinite(n), quelle: "Wochenplan" };
    });
}
