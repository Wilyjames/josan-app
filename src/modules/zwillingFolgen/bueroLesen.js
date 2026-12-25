// 25.12.2026 (A6) — was buero.js braucht, gelesen : der Plan ab dieser Woche (alle Wochen, nicht nur die offenen), die Personen, die Personalakte. Nur lesen. Nicht gelesen : null, die Zeile schweigt.
import { berlinTag } from "../../lib/dates.js";

const HALTEN = 20000; let gemerkt = null;
async function planLesen(heute) {
  const [{ planungRepository }, { weekEinsaetzeOhnePaie }, { dayDate, isoDay, montagVonWeekTag }] = await Promise.all([import("../../data/repositories/planung.js"), import("../../lib/schichtKern.js"), import("../../lib/dates.js")]);
  const aus = [], unten = isoDay(new Date(Date.parse(`${heute}T12:00:00Z`) - 6 * 864e5)); for (const tag of (await planungRepository.listWeeks()) || []) {
    const mo = montagVonWeekTag(tag), m = mo ? isoDay(mo) : ""; if (m && m < unten) continue; const w = await planungRepository.readWeek(tag, { basis: false }); if (!w) continue;
    for (const e of weekEinsaetzeOhnePaie(w)) aus.push({ ...e, datum: w.monday ? isoDay(dayDate(w.monday, e.tag)) : "" });
  }
  return aus;
}
export async function bueroStand({ jetzt = new Date() } = {}) {
  const heute = berlinTag(jetzt); if (gemerkt && gemerkt.heute === heute && Date.now() - gemerkt.am < HALTEN) return gemerkt.p;
  const p = (async () => {
    const [{ sGet }, { STAMMDATEN_KEY }, { feiertageJahr }] = await Promise.all([import("../../lib/storage.js"), import("../../lib/lohnsaetze.js"), import("../../lib/feiertagListe.js")]), [sd, vw, einsaetze, antraege] = await Promise.all([sGet(STAMMDATEN_KEY, null), sGet("state:verwaltung", null), planLesen(heute).catch((e) => { console.warn("[folgen] Plan nicht gelesen", e && e.message); return null; }), sGet("state:antraege", null).catch(() => null)]);
    if (!sd || !vw || !einsaetze) return null; const l = Array.isArray(antraege) ? antraege : (antraege && antraege.antraege) || [];
    return { leute: sd.mitarbeiter || [], einstellungen: sd, maDokumente: vw.maDokumente || [], dokumentTypen: (vw.dokumentTypen || []).filter((t) => t && !t.deletedAt), maFunktionen: vw.maFunktionen || {}, schulungen: vw.schulungen || [], einsaetze, heute, feiertage: [0, 1].flatMap((n) => feiertageJahr(sd, Number(heute.slice(0, 4)) + n).tage.map((x) => x.datum)),
      abwesend: l.filter((a) => a && a.status === "genehmigt" && a.von).map((a) => ({ maId: a.mitarbeiterId || a.maId || "", von: String(a.von).slice(0, 10), bis: String(a.bis || a.von).slice(0, 10) })) };
  })();
  gemerkt = { heute, am: Date.now(), p }; p.then((x) => { if (!x) gemerkt = null; }, () => { gemerkt = null; }); return p;
}
export const _bueroVergessen = () => { gemerkt = null; };
