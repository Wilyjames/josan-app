// ============================================================
//  WER IST DA? · DIE EINE REGEL (26.12.2026 ; clé plan:verfuegbarkeit_woche_1226 ; Form: VERFUEGBARKEIT-FORM-1226.md) — PUR: kein React, kein Netz, im Browser und am Server dieselbe Datei.
//  Eine Person, ein Tag. In dieser Reihenfolge: Austritt oder « arbeitet nicht mehr hier », Urlaub oder krank, das Wort der Einsatzleitung, das Wort der Person, sonst « offen ».
//  « offen » heißt: Niemand hat etwas gesagt, es gilt die Liste der Mitarbeiter. Für jede Rechnung ist das « ja », ohne Rang und ohne Abzug (Chef, 26.12. 17:23).
//  `zeilen`: die Zeilen der Tabelle, auch ältere ; `weg` dauert, bis eine neuere Zeile etwas anderes sagt. Der Text nennt nie eine Krankheit.
// ============================================================
const T = (x) => String(x ?? "").trim(), tag10 = (x) => T(x).slice(0, 10), L = (x) => (Array.isArray(x) ? x : []), TAG = 864e5;
const plus = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * TAG).toISOString().slice(0, 10), wtag = (iso) => ((new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7) + 1;
export const TEXT_DA = Object.freeze({ ja: "verfügbar", nein: "nicht verfügbar", offen: "nicht geprüft", weg: "arbeitet nicht mehr hier", urlaub: "im Urlaub", krank: "abwesend" });

/** → { wort: "ja" | "nein" | "offen", quelle: "austritt" | "weg" | "urlaub" | "krank" | "leitung" | "selbst" | null, text, widerspruch: null | { selbst } } */
export function werIstDa({ maId, tag, zeilen = [], maWort = null, urlaub = false, krank = false, austritt = null } = {}) {
  const t = tag10(tag), montag = plus(t, 1 - wtag(t)), eigen = T(maWort) === "nein" ? "nein" : T(maWort) ? "ja" : null;
  const sag = (wort, quelle, text) => ({ wort, quelle, text, widerspruch: eigen && quelle === "leitung" && eigen !== wort ? { selbst: eigen } : null });
  const ende = tag10(austritt); if (/^\d{4}-\d\d-\d\d$/.test(ende) && ende < t) return sag("nein", "austritt", TEXT_DA.weg);
  let z = null; for (const x of L(zeilen)) if (x && x.stand && T(x.ma_id) === T(maId) && tag10(x.woche) <= montag && (!z || tag10(x.woche) > tag10(z.woche))) z = x;
  if (z && z.stand === "weg") return sag("nein", "weg", TEXT_DA.weg);
  if (urlaub) return sag("nein", "urlaub", TEXT_DA.urlaub);
  if (krank) return sag("nein", "krank", TEXT_DA.krank);
  if (z && tag10(z.woche) === montag) {
    const nein = z.stand === "nicht" && (!L(z.tage).length || L(z.tage).map(Number).includes(wtag(t)));
    return sag(nein ? "nein" : "ja", "leitung", nein ? TEXT_DA.nein : TEXT_DA.ja);
  }
  return eigen ? sag(eigen, "selbst", TEXT_DA[eigen]) : sag("offen", null, TEXT_DA.offen);
}

/** Die sieben Tage einer Woche und ein Wort dafür. `maWorte`: { [Tag]: "ja" | "nein" } ; `urlaub`, `krank`: Listen von Tagen, oder true für alle. */
export function wocheVon({ maId, woche, zeilen = [], maWorte = null, urlaub = [], krank = [], austritt = null } = {}) {
  const an = (l, t) => l === true || L(l).includes(t), tage = [0, 1, 2, 3, 4, 5, 6].map((i) => { const tag = plus(tag10(woche), i); return { tag, ...werIstDa({ maId, tag, zeilen, maWort: maWorte && maWorte[tag], urlaub: an(urlaub, tag), krank: an(krank, tag), austritt }) }; });
  const worte = new Set(tage.map((x) => x.wort)); return { wort: worte.size === 1 ? tage[0].wort : worte.has("nein") ? "teils" : "ja", tage };
}
