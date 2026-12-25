// ============================================================
//  Z2, 25.12.2026 — was Krankenstand, Unfälle, Kosten je Fahrzeug, Zahlungsdauer und Schichtliste brauchen, gelesen mit dem Recht von heute. Für die Seite und für Wily dieselbe Tür.
//  Je Thema : Zahlen | { verborgen: true } (nicht für dieses Profil) | null (nicht gelesen, nie eine Null).
//  Kein neues Recht : krank wie « Abwesenheiten », Arbeitsunfälle wie das Verbandbuch, Fahrzeuge wie Kfz-Kosten oder Kosten-Inventar, Zahlungen wie « Kosten & Erlöse », Schichten wie « Monat & Statistik ».
// ============================================================
import { clean } from "../../lib/format.js"; import { ansichtenVon } from "../../lib/roles.js"; import { hatRecht } from "../../lib/rechte.js"; import { berlinTag, dayDate } from "../../lib/dates.js";
import { oder, KOSTEN_TUEREN } from "./baustellenKosten1222.js"; import { ZEIT_TUEREN } from "./zeitraumLesen1224.js"; import { fahrzeugKosten, fahrzeugName, krankenstand, schichtZeilen, unfaelleZaehlen, zahlungsdauer } from "./betriebZahlen1225.js";

export const THEMEN = Object.freeze(["krank", "unfall", "fahrzeug", "zahlung", "schichten"]);
const BUERO_GELD = ["rentab", "statkosten"];
/** Wer welches Thema sieht. `arbeitsunfall`, `fahrzeugunfall` : die zwei Teile von « unfall ». */
export function betriebRechte(drole) {
  const m = new Set(drole ? ansichtenVon(drole) || [] : []), kosten = BUERO_GELD.every((v) => m.has(v));
  const krank = !!drole && m.has("abwesenheiten") && (hatRecht("personal.gesundheit_lesen", drole, ["master", "chefin", "verwaltung"]) || hatRecht("lohn.betraege_lesen", drole, ["master", "chefin", "lohn"]));
  const arbeitsunfall = !!drole && hatRecht("lesen.verbandbuch", drole, ["master", "chefin", "verwaltung", "lohn"]), fahrzeugunfall = m.has("fzereignis") || kosten;
  return { krank, arbeitsunfall, fahrzeugunfall, nurMitKosten: !m.has("fzereignis"), unfall: arbeitsunfall || fahrzeugunfall, fahrzeug: m.has("fzkosten") || kosten, nurFuhrpark: !kosten, zahlung: m.has("finanzen") || m.has("ln"), schichten: m.has("monat") };
}
const L = (x) => (Array.isArray(x) ? x.filter(Boolean) : []), VERBORGEN = Object.freeze({ verborgen: true }), lebt = (o) => o && !o.deletedAt && !o.geloescht;

/** Die Türen (Bänke : Zeugen, nie die echte Basis). */
export const BETRIEB_TUEREN = Object.freeze({ kv: ZEIT_TUEREN.kv, wochen: ZEIT_TUEREN.wochen, pforte: ZEIT_TUEREN.pforte, statistik: KOSTEN_TUEREN.statistik,
  verbandbuch: async () => (await import("../arbeitsunfall/repository.js")).arbeitsunfallRepository.verbandbuch(),
  async fuhrpark() { const [{ fuhrparkRepository }, { frischGelesen }, { leseFehlerFuer }] = await Promise.all([import("../fuhrpark/repository.js"), import("../../lib/storage.js"), import("../../lib/leseFehler.js")]), d = await fuhrparkRepository.uebersicht(); return d && frischGelesen("state:fuhrpark") && !leseFehlerFuer("state:fuhrpark") ? d : null; },
  rechnungen: async (drole) => (await import("../assistent/wissen/fragen-quellen/rest.js")).QUELLEN.rechnungen({ drole }),
});

async function krankLesen(T, zeiten, heute) {
  const [antraege, sd, { abwesenheitsListe }] = await Promise.all([oder(() => T.kv("state:antraege", [])), oder(() => T.kv("app:stammdaten", null)), import("../abwesenheit/logic.js")]); if (!antraege || !sd) return null;
  const da = L(antraege).filter(lebt), leute = L(sd.mitarbeiter).filter((m) => m.aktiv !== false && !m.archiviert && !m.ausgetreten).length;
  const krank = abwesenheitsListe({ antraege: da, mitarbeiter: L(sd.mitarbeiter), heute }).krank, offen = da.filter((a) => a.typ === "krank" && a.status === "eingereicht").map((a) => ({ id: `abwesenheit:${a.id}`, name: clean(a.name), von: a.von, bis: a.bis || a.von, tag: clean(a.von).slice(0, 10) }));
  return (zeit) => krankenstand({ krank, offen, leute, zeit, heute });
}
async function unfallLesen(T, R) {
  const [buch, fuhr, { unfallTag }, { unfallStand }] = await Promise.all([R.arbeitsunfall ? oder(T.verbandbuch) : [], R.fahrzeugunfall ? oder(T.fuhrpark) : {}, import("../arbeitsunfall/bgFrist1213.js"), import("../arbeitsunfall/logic.js")]); if (!Array.isArray(buch) || !fuhr) return null;
  // Gesundheit : von einer Meldung bleiben Nummer, Tag, Baustelle und Stand. Kein Name, keine Verletzung.
  const arbeit = R.arbeitsunfall ? buch.filter((r) => r && !r.archiviert_am).map((r) => ({ id: `unfall:${r.id}`, tag: unfallTag(r), baustelle: clean(r.baustelle), offen: ["offen", "bg_offen"].includes(unfallStand(r).key) })) : null;
  const autos = new Map(L(fuhr.fahrzeuge).map((f) => [f.id, f])), fahrzeug = R.fahrzeugunfall ? L(fuhr.ereignisse).filter((e) => lebt(e) && e.typ === "unfall" && (!R.nurMitKosten || +e.kosten > 0)).map((e) => ({ id: e.id, tag: clean(e.datum).slice(0, 10), name: fahrzeugName(autos.get(e.fahrzeugId) || {}) })) : null;
  return (zeit) => ({ ...unfaelleZaehlen({ arbeit, fahrzeug, zeit }), nurMitKosten: R.fahrzeugunfall && R.nurMitKosten });
}
async function schichtenLesen(T, wer) {
  const [weeks, sd, ist, { normSd }, { allEinsaetze }, { istVonQuelle }] = await Promise.all([oder(T.wochen), oder(() => T.kv("app:stammdaten", null)), oder(() => T.kv("state:ist", {})), import("../../lib/lohn.js"), import("../../lib/woche.js"), import("./istStunden.js")]); if (!weeks || !sd || !ist) return null;
  const data = { weeks, stammdaten: normSd(sd) }, lq = await oder(() => T.pforte(data)), istVon = istVonQuelle((lq && lq.befund) || null, ist), einsaetze = allEinsaetze(data).map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })).filter((e) => e.date && e.wirk.zaehlt);
  return (zeit) => ({ zeilen: schichtZeilen({ einsaetze, istVon, zeit, ...wer }) });
}
/** → { krank: { [key] : … } | { verborgen } | null, … } für die verlangten Themen und Zeiten. */
export async function betriebLesen({ drole, themen = THEMEN, zeiten = [], heute = berlinTag(new Date()), wer = {}, tueren = BETRIEB_TUEREN }) {
  const T = tueren, R = betriebRechte(drole), je = {
    krank: () => krankLesen(T, zeiten, heute), unfall: () => unfallLesen(T, R), schichten: () => schichtenLesen(T, wer),
    fahrzeug: async () => { const st = await oder(T.statistik); return st && Array.isArray(st.alleKosten) ? (zeit) => fahrzeugKosten({ alleKosten: st.alleKosten, einstellungen: st.einstellungen, fahrzeuge: (st.fahrzeugPlan || {}).fahrzeuge, zeit, nurFuhrpark: R.nurFuhrpark }) : null; },
    zahlung: async () => { const rechnungen = await oder(() => T.rechnungen(drole)); return rechnungen ? (zeit) => zahlungsdauer({ rechnungen, zeit, heute }) : null; } };
  return Object.fromEntries(await Promise.all(themen.map(async (t) => { if (!R[t]) return [t, VERBORGEN]; const f = await oder(je[t]); return [t, f ? Object.fromEntries(zeiten.map((p) => [p.key, f(p)])) : null]; })));
}
/** Die Datei : ein Druck der Person, nie Wily allein. */
export async function schichtlisteSpeichern(zeilen, wort) { const [{ erzeugePremiumExcel }, { dateiName }, { schichtBlatt }] = await Promise.all([import("../../lib/export/excel.js"), import("../../lib/export/brand.js"), import("./betriebZahlen1225.js")]); await erzeugePremiumExcel({ ...schichtBlatt(zeilen, wort), dateiname: dateiName("Schichtliste", "xlsx", wort) }); }
