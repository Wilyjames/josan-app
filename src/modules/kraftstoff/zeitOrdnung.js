// ============================================================
//  HOTFIX BUREAU (ordre de Proprietaire, 11.11 13:45Z) — « sinon on perd vite le
//  Überblick ». LE LEITSTAND KRAFTSTOFF SE RANGE PAR TAG, KW ET MONAT.
//
//  UNE seule règle de rangement, pure, pour les trois listes du bureau :
//   ① « Anfragen — Freigabe » : le jour est celui de la SCHICHT
//     (`anfrageZeitpunkt`) ;
//   ② « Neu von Mitarbeitern » : le jour de la ligne (Schicht pour une
//     Anfrage, ARRIVÉE pour un Tankbeleg) ;
//   ③ « Ausgabe / Rückgabe » : une période (Tag / Woche / Monat) et, dedans,
//     les groupes du niveau en dessous (Baustelle / Tag / KW).
//  La KW et ses dates viennent de la navigation commune (`kwVon`, `kwLabel`),
//  le jour de Berlin de `berlinTag`. Ni horloge (sauf l'aujourd'hui passé par
//  l'appelant), ni magasin.
// ============================================================
import { berlinTag, berlinTagPlus, DAYS_S } from "../../lib/dates.js";
import { kwVon, kwSchluessel, kwLabel, kwAus, kwMontag } from "../gemeinsam/modulNavigation.js";
import { baustelleSchluessel } from "../gemeinsam/ordnung.js";
import { schalterAn } from "../../data/backendFlag.js";

export const ZEIT_EINHEITEN = Object.freeze([
  Object.freeze({ id: "tag", label: "Tag" }),
  Object.freeze({ id: "kw", label: "KW" }),
  Object.freeze({ id: "monat", label: "Monat" }),
]);
const EINHEIT_IDS = new Set(ZEIT_EINHEITEN.map((e) => e.id));
export const zeitEinheit = (x) => (EINHEIT_IDS.has(x) ? x : "tag");

export const OHNE_DATUM = "__ohne_datum__";
const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

/** Le jour de Berlin d'une date ou d'un instant, « AAAA-MM-JJ », ou "". */
export function tagVon(x) {
  if (x == null || x === "") return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(x))) return String(x);
  const t = berlinTag(x);
  return /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : "";
}

/** La clef de la période qui contient `datum` : « 2026-11-11 », « 2026-W46 », « 2026-11 ». */
export function zeitSchluessel(datum, einheit) {
  const t = tagVon(datum);
  if (!t) return OHNE_DATUM;
  const e = zeitEinheit(einheit);
  if (e === "kw") return kwSchluessel(kwVon(t)) || OHNE_DATUM;
  if (e === "monat") return t.slice(0, 7);
  return t;
}

/** Le libellé d'une période : « Mi 11.11.2026 », « KW 46 · 09.11.–15.11.2026 », « November 2026 ». */
export function zeitLabel(schluessel, einheit) {
  if (!schluessel || schluessel === OHNE_DATUM) return "Ohne Datum";
  const e = zeitEinheit(einheit);
  if (e === "kw") return kwLabel(schluessel) || schluessel;
  if (e === "monat") {
    const [j, m] = schluessel.split("-");
    return `${MONATE[+m - 1] || m} ${j}`;
  }
  const d = new Date(`${schluessel}T12:00:00Z`);
  const wt = DAYS_S[(d.getUTCDay() + 6) % 7] || "";
  const [j, m, t] = schluessel.split("-");
  return `${wt} ${t}.${m}.${j}`.trim();
}

/** Les entrées rangées par période, avec un compte par groupe.
 *  `datum(e)` lit le jour d'une entrée ; `absteigend` : le plus récent d'abord.
 *  Les entrées sans jour vont dans « Ohne Datum », toujours en dernier.
 *  @returns {Array<{ schluessel, label, anzahl, eintraege }>} */
export function nachZeit(eintraege, { einheit = "tag", datum = (e) => e && e.datum, absteigend = false, ordnungBehalten = false } = {}) {
  const e = zeitEinheit(einheit);
  const m = new Map();
  for (const x of eintraege || []) {
    if (!x) continue;
    const k = zeitSchluessel(datum(x), e);
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(x);
  }
  const keys = [...m.keys()].filter((k) => k !== OHNE_DATUM).sort();
  if (absteigend) keys.reverse();
  if (m.has(OHNE_DATUM)) keys.push(OHNE_DATUM);
  return keys.map((k) => {
    const liste = ordnungBehalten ? [...m.get(k)] : [...m.get(k)].sort((a, b) => {
      const ta = tagVon(datum(a)), tb = tagVon(datum(b));
      return absteigend ? tb.localeCompare(ta) : ta.localeCompare(tb);
    });
    return { schluessel: k, label: zeitLabel(k, e), anzahl: liste.length, eintraege: liste };
  });
}

// ------------------------------------------------------------
//  ③ LA PÉRIODE DE LA VUE AUSGABE / RÜCKGABE.
// ------------------------------------------------------------
/** Le niveau en dessous d'une période : un Tag se range par Baustelle, une
 *  Woche par Tag, un Monat par KW. */
export const UNTER_EINHEIT = Object.freeze({ tag: "baustelle", kw: "tag", monat: "kw" });

/** La période d'aujourd'hui pour une unité. */
export const periodeVon = (heuteIso, einheit) => zeitSchluessel(heuteIso, einheit);

/** La période `n` pas plus loin (n < 0 : en arrière). */
export function periodeVerschieben(schluessel, einheit, n) {
  const e = zeitEinheit(einheit), k = Number(n) || 0;
  if (!schluessel || schluessel === OHNE_DATUM) return schluessel;
  if (e === "tag") return berlinTagPlus(schluessel, k);
  if (e === "kw") {
    const mo = kwMontag(kwAus(schluessel));
    return mo ? zeitSchluessel(berlinTagPlus(mo, 7 * k), "kw") : schluessel;
  }
  const [j, m] = schluessel.split("-").map(Number);
  const d = new Date(Date.UTC(j, m - 1 + k, 1, 12));
  return d.toISOString().slice(0, 7);
}

/** Une entrée tombe-t-elle dans la période ? */
export const inPeriode = (datum, schluessel, einheit) => zeitSchluessel(datum, einheit) === schluessel;

// ------------------------------------------------------------
//  ① « ANFRAGEN — FREIGABE ». Les offenes d'abord, rangées du plus ancien au
//  plus récent (la règle écrite « älteste offene Anfrage zuerst » reste) ;
//  puis les décidées, du plus récent au plus ancien. Le jour est celui de la
//  SCHICHT (`anfrageZeitpunkt`), sinon celui du dépôt. L'ordre reçu
//  (`leitstandSortiert`) est gardé DANS chaque groupe.
// ------------------------------------------------------------
// HOTFIX 17.11.2026 (ordre de Proprietaire, capture Leitstand Kraftstoff KW47) — « par ordre chronologique, du jour
// d'aujourd'hui aux jours futurs, pas l'inverse ». Sous `read_from["kraftstoff:chronologisch_heute_zuerst"] = "an"`
// (clé NEUVE, AUS) : la période d'AUJOURD'HUI d'abord, puis les futures (croissant), puis les passées (la plus récente
// d'abord), « Ohne Datum » en dernier ; dans chaque période, les offenes avant les décidées (sous-titre
// « · entschieden », plus de section). Tag, KW, Monat : même règle. AUS : les deux sections d'hier, à l'identique.
export const CHRONO_SCHALTER = "kraftstoff:chronologisch_heute_zuerst";
export const chronoAn = () => { try { return schalterAn(CHRONO_SCHALTER) === true; } catch { return false; } };
export function anfragenNachZeit(sortiert, einheit, tagDer, { heute = null, chrono = null } = {}) {
  const liste = Array.isArray(sortiert) ? sortiert : [];
  const datum = (a) => (tagDer ? tagDer(a) : null) || (a && a.createdAt) || null;
  const offen = liste.filter((a) => a && a.status === "eingereicht");
  const rest = liste.filter((a) => a && a.status !== "eingereicht");
  if (chrono == null ? chronoAn() : chrono === true) {
    const e = zeitEinheit(einheit), h = zeitSchluessel(heute || new Date(), e);
    const og = new Map(nachZeit(offen, { einheit: e, datum, ordnungBehalten: true }).map((g) => [g.schluessel, g]));
    const rg = new Map(nachZeit(rest, { einheit: e, datum, ordnungBehalten: true }).map((g) => [g.schluessel, g]));
    const alle = [...new Set([...og.keys(), ...rg.keys()])].filter((k) => k !== OHNE_DATUM);
    const reihe = [...alle.filter((k) => h === OHNE_DATUM || k >= h).sort(), ...alle.filter((k) => h !== OHNE_DATUM && k < h).sort().reverse()];
    if (og.has(OHNE_DATUM) || rg.has(OHNE_DATUM)) reihe.push(OHNE_DATUM);
    const out = [];
    for (const k of reihe) {
      if (og.has(k)) out.push({ abschnitt: "offen", gruppen: [og.get(k)] });
      if (rg.has(k)) out.push({ abschnitt: "entschieden", gruppen: [rg.get(k)] });
    }
    return out;
  }
  return [
    { abschnitt: "offen", gruppen: nachZeit(offen, { einheit, datum, ordnungBehalten: true }) },
    { abschnitt: "entschieden", gruppen: nachZeit(rest, { einheit, datum, absteigend: true, ordnungBehalten: true }) },
  ].filter((x) => x.gruppen.length);
}

// ------------------------------------------------------------
//  ② « NEU VON MITARBEITERN ». Le plus ancien d'abord (ce qui attend depuis le
//  plus longtemps). Le filtre Baustelle de la vue s'applique ; la période,
//  non : une Anfrage de la semaine passée ne disparaît pas.
// ------------------------------------------------------------
export function maEingangNachZeit(eintraege, einheit, { baustelle = "" } = {}) {
  // Le filtre de la vue porte la CLEF de la Baustelle (gemeinsam/ordnung.js) : on compare par la même clef.
  const b = String(baustelle || "").trim();
  const liste = (eintraege || []).filter((e) => e && (!b || baustelleSchluessel(e.baustelle) === b));
  return nachZeit(liste, { einheit, datum: (e) => e.datum });
}

/** ③ La vue Ausgabe / Rückgabe pour UNE période : `einheit` tag | kw | monat,
 *  `periode` sa clef ; filtres Baustelle (clef) et Stand. Dedans, les groupes
 *  du niveau en dessous (Tag → Baustelle, KW → Tag, Monat → KW). Une ligne
 *  sans date (« ohne Eingangsdatum ») n'appartient à aucune période : elle est
 *  comptée à part (`ohneDatum`) pour ne pas disparaître. */
export function arPeriode(ar, { einheit = "kw", periode = "", baustelle = "", status = "" } = {}) {
  const e = zeitEinheit(einheit), unter = UNTER_EINHEIT[e];
  const b = String(baustelle || "").trim(), st = String(status || "").trim();
  const passt = (x) => x && (!b || baustelleSchluessel(x.baustelle) === b) && (!st || x.status === st);
  const teil = (liste) => {
    const alle = (liste || []).filter(passt);
    const drin = alle.filter((x) => !x.ohneDatum && inPeriode(x.datum, periode, e));
    let gruppen;
    if (unter === "baustelle") {
      const m = new Map();
      for (const x of drin) { const k = baustelleSchluessel(x.baustelle); if (!m.has(k)) m.set(k, { schluessel: k, label: String(x.baustelle || "").trim() || "Ohne Baustelle", eintraege: [] }); m.get(k).eintraege.push(x); }
      gruppen = [...m.values()].sort((x, y) => x.label.localeCompare(y.label, "de")).map((g) => ({ ...g, anzahl: g.eintraege.length }));
    } else gruppen = nachZeit(drin, { einheit: unter, datum: (x) => x.datum });
    return { anzahl: drin.length, offen: drin.filter((x) => x.offen).length, gruppen,
      ohneDatum: alle.filter((x) => x.ohneDatum).length };
  };
  const baustellen = new Map();
  for (const x of [...((ar && ar.ausgabe) || []), ...((ar && ar.rueckgabe) || [])]) {
    const k = baustelleSchluessel(x.baustelle);
    if (!baustellen.has(k)) baustellen.set(k, { wert: k, label: String(x.baustelle || "").trim() || "Ohne Baustelle" });
  }
  return { ausgabe: teil(ar && ar.ausgabe), rueckgabe: teil(ar && ar.rueckgabe),
    baustellen: [...baustellen.values()].sort((x, y) => x.label.localeCompare(y.label, "de")) };
}
