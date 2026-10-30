// ============================================================
//  30.10.2026 · QCM D4 (Inhaber, docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md
//  auf origin/docs/inhaber-entscheide) — « LN signé puis plan modifié ; que
//  retire « Archiver » ? » → a) « Figer la version signée ; nouveaux jours
//  dans un LN de suite ; « Archiver » retire toute la chaîne ».
//  Audit-Lücken : 12-3, 21-F1, 21-F5 (LUECKEN-STAND E09).
//
//  DREI REGELN, NUR FÜR LEISTUNGSNACHWEISE (istLnwVorlage) :
//   ① Die unterschriebene Fassung bleibt eingefroren. Ändert sich der Plan
//     an IHREN Tagen, entsteht keine neue Fassung dieser Kette mehr (vorher
//     legte nachfuehren v(n+1) ohne Unterschriften an, und der signierte LN
//     stand wieder « zur Unterschrift »).
//   ② Neue Tage gehen in einen FOLGE-LN : eine eigene Kette (eigene
//     `wurzel`), die nur die neuen Tage trägt und auf die signierte Fassung
//     zeigt (`folgeVon`). Gibt es schon einen offenen Folge-LN, wird er
//     nachgeführt. Keine neuen Tage : nichts wird geschrieben.
//   ③ « Archivieren » nimmt die GANZE Kette aus dem Umlauf : alle Fassungen
//     derselben `wurzel` und ihre Folge-LN. Eine archivierte Kette wird vom
//     planFolger (ohne Geste) nicht mehr nachgeführt ; die Geste der
//     Disposition bleibt (Audit 21-F5 : « nur per Geste »).
//  REIN : kein Speicher, keine Uhr.
// ============================================================
import { normDokument, versionsOrdnung, Z_ARCHIVIERT, Z_UNTERSCHRIEBEN } from "./objekt.js";

const txt = (v) => String(v == null ? "" : v).trim();
const istBlatt = (t) => /^blatt\d+$/.test(t);

/** Der gedruckte Tag einer Zeile (FWD : `tagFwd`, InfraGO/FSG : `datumLang`). */
export const zeilenTag = (r) => (r && typeof r === "object" && r.leer !== true
  ? (txt(r.tagFwd) || txt(r.datumLang) || null) : null);

/** Trägt diese Fassung eine Unterschrift (oder ist sie als unterschrieben geschlossen) ? */
export const istSigniert = (d) => {
  const n = normDokument(d);
  return !!n && n.zustand !== Z_ARCHIVIERT
    && (n.zustand === Z_UNTERSCHRIEBEN || (Array.isArray(n.unterschriften) && n.unterschriften.length > 0));
};

/** Die Tage, die eine Fassung auf ihren Blättern trägt. */
export function tageDerFassung(d) {
  const out = new Set();
  const tab = d && d.tabellen && typeof d.tabellen === "object" ? d.tabellen : {};
  for (const [t, liste] of Object.entries(tab)) {
    if (!istBlatt(t) || !Array.isArray(liste)) continue;
    for (const r of liste) { const tag = zeilenTag(r); if (tag) out.add(tag); }
  }
  return out;
}

/** Die Blätter ohne die eingefrorenen Tage. Die Leerzeile nach einem Tag
 *  (Regel 4 der Manuale) gehört zu diesem Tag und geht mit ihm. Rend
 *  `{ tabellen, neueTage }`. Andere Tabellen (Material …) bleiben, wie sie sind. */
export function nurNeueTage(tabellen, gefroren) {
  const aus = {};
  const neue = new Set();
  for (const [t, liste] of Object.entries(tabellen && typeof tabellen === "object" ? tabellen : {})) {
    if (!istBlatt(t) || !Array.isArray(liste)) { aus[t] = liste; continue; }
    const behalten = [];
    let aktuell = null;
    for (const r of liste) {
      const tag = zeilenTag(r);
      if (tag) aktuell = tag;
      const gehoert = tag || aktuell;
      if (gehoert && gefroren.has(gehoert)) continue;
      if (tag) neue.add(tag);
      behalten.push(r);
    }
    aus[t] = behalten;
  }
  return { tabellen: aus, neueTage: [...neue] };
}

const ketteVon = (d) => txt(d && (d.wurzel || d.id));

/** Die Ketten einer Kandidatenliste, je `wurzel`, jede nach versionsOrdnung. */
function ketten(kandidaten) {
  const m = new Map();
  for (const d of kandidaten || []) {
    if (!d) continue;
    const w = ketteVon(d);
    m.set(w, [...(m.get(w) || []), d]);
  }
  for (const [w, l] of m) m.set(w, l.slice().sort(versionsOrdnung));
  return m;
}

/**
 *  DIE ENTSCHEIDUNG FÜR `nachfuehren` (ablage.js), für einen LN.
 *  `kandidaten` : die Fassungen derselben Vorlage/AKTE/Kasten/Zeitraum (der
 *  Filter von nachfuehren). Rend :
 *   · `{ art: "normal" }` — keine Unterschrift, keine archivierte Kette : wie bisher ;
 *   · `{ art: "archiviert", dokument }` — die Kette ist archiviert und der Aufruf kommt ohne Geste ;
 *   · `{ art: "eingefroren", dokument }` — signiert, keine neuen Tage : nichts schreiben ;
 *   · `{ art: "folge", basis, folgeVon, tabellen, sids, neueTage }` — die neuen Tage
 *     in den Folge-LN `basis` (offen, nachführen) oder, wenn `basis` null ist, in
 *     einen neuen Folge-LN mit `folgeVon`.
 */
export function folgeLnPlan(kandidaten, { tabellen = null, sids = null, ohneGeste = false } = {}) {
  const liste = (Array.isArray(kandidaten) ? kandidaten : []).filter(Boolean);
  if (!liste.length) return { art: "normal" };
  const k = ketten(liste);
  const hoechste = liste.slice().sort(versionsOrdnung).pop();
  const hk = k.get(ketteVon(hoechste)) || [];
  // ③ Eine Kette, deren höchste Fassung archiviert ist, ist aus dem Umlauf.
  if (ohneGeste && hk.length && hk[hk.length - 1].zustand === Z_ARCHIVIERT) {
    return { art: "archiviert", dokument: hk[hk.length - 1] };
  }
  // ① Die signierten Fassungen (je Kette die höchste signierte, nicht archivierte).
  const signiert = [];
  for (const kette of k.values()) {
    if (kette[kette.length - 1].zustand === Z_ARCHIVIERT) continue;
    const s = kette.filter(istSigniert);
    if (s.length) signiert.push(s[s.length - 1]);
  }
  if (!signiert.length) return { art: "normal" };
  // Eine Kette, deren höchste Fassung NACH der Unterschrift offen ist (Stand
  // vor diesem Entscheid), läuft weiter wie bisher : sie wird nicht umgebaut.
  if (!istSigniert(hk[hk.length - 1]) && hk.some(istSigniert) && !txt(hk[0].folgeVon)) return { art: "normal" };
  const gefroren = new Set();
  const gefroreneSids = new Set();
  for (const d of signiert) {
    for (const t of tageDerFassung(d)) gefroren.add(t);
    for (const s of (Array.isArray(d.sids) ? d.sids : [])) gefroreneSids.add(txt(s));
  }
  const { tabellen: neu, neueTage } = nurNeueTage(tabellen, gefroren);
  const letzteSigniert = signiert.slice().sort(versionsOrdnung).pop();
  if (!neueTage.length) return { art: "eingefroren", dokument: letzteSigniert };
  // ② Der offene Folge-LN : eine Kette mit `folgeVon`, deren höchste Fassung
  // weder signiert noch archiviert ist (die jüngste, wenn es mehrere gibt).
  const offen = [...k.values()]
    .filter((kette) => txt(kette[0].folgeVon))
    .map((kette) => kette[kette.length - 1])
    .filter((d) => d.zustand !== Z_ARCHIVIERT && !istSigniert(d))
    .sort(versionsOrdnung);
  const basis = offen.length ? offen[offen.length - 1] : null;
  return {
    art: "folge", basis, folgeVon: letzteSigniert.id, tabellen: neu, neueTage,
    sids: Array.isArray(sids) ? sids.filter((s) => !gefroreneSids.has(txt(s))) : sids,
  };
}

/** ③ Die ganze Kette eines Dokuments : alle Fassungen derselben `wurzel` und,
 *  rekursiv, die Folge-LN, die auf eine ihrer Fassungen zeigen. Ohne das
 *  Dokument selbst und ohne schon archivierte Fassungen. */
export function ganzeKette(liste, dok) {
  const alle = (Array.isArray(liste) ? liste : []).filter(Boolean);
  const wurzeln = new Set([ketteVon(dok)]);
  let gewachsen = true;
  while (gewachsen) {
    gewachsen = false;
    const ids = new Set(alle.filter((d) => wurzeln.has(ketteVon(d))).map((d) => txt(d.id)));
    for (const d of alle) {
      if (txt(d.folgeVon) && ids.has(txt(d.folgeVon)) && !wurzeln.has(ketteVon(d))) { wurzeln.add(ketteVon(d)); gewachsen = true; }
    }
  }
  return alle.filter((d) => wurzeln.has(ketteVon(d)) && txt(d.id) !== txt(dok && dok.id) && d.zustand !== Z_ARCHIVIERT);
}
