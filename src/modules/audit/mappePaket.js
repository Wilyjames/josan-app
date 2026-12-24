// ============================================================
//  LÜCKE G21 (Business-Audit 30.10.2026, 24 #2 · 22 #5) — DAS NACHWEIS-PAKET
//  AUS DER AUDIT-MAPPE.
//
//  Der Schirm sagte « Die Mappe übergibt ihren Umfang und ihre Lücken », aber
//  `mappeFuerPaket` diente nur der Anzeige; « Zum Datencenter » wechselte
//  bloß die Ansicht, und dort entsteht das Paket für EINEN Kasten. Hier
//  übergibt die Mappe beides an dieselbe Tür wie Datencenter und Akte
//  (`nachweisPaketVorbereiten`), ohne zweiten Fabrikanten des Manifests :
//    · UMFANG → `ziele` : die Kästen des Wochenplans, deren geplante Tage die
//      Baustellen der Mappe tragen (A-Nummer, sonst Titel, und die
//      Plan-Schlüssel eines Projekts), im Zeitraum der Mappe ;
//    · LÜCKEN → `befunde` : jedes Glied jeder Kette als Prüfpunkt. « da » ist
//      gedeckt, « fehlt » offen, « nicht gemessen » NICHT BEWERTET — das
//      Manifest führt die beiden letzten als Lücke (befund_offen,
//      befund_nicht_bewertet), nichts wird verschwiegen.
//  Lesen und herunterladen ; an der Mappe steht danach nur der Tag des ersten Pakets (N6 24.12), wenn der Leser sie schreiben darf.
// ============================================================
import { clean } from "../../lib/format.js";
import { isoDay, dayDate, isoTageLesbar } from "../../lib/dates.js";
import { blockDays } from "../../lib/woche.js";
import { MAILLON_STAND } from "../../lib/audit/auditMappe.js";

const txt = (v) => clean(v);

/** UMFANG → die Kästen (`{ art: "kasten", id: "<wtag>|<bi>", bezeichnung }`),
 *  je Kasten einmal, in Plan-Reihenfolge. Ein Tag außerhalb des Zeitraums
 *  zählt nicht ; ein stornierter Tag auch nicht (er verlangt nichts). */
export function mappePaketZiele(baustellen, weeks, zeitraum = null) {
  const schluessel = new Set();
  for (const b of Array.isArray(baustellen) ? baustellen : []) {
    if (!b) continue;
    if (txt(b.aNummer)) schluessel.add(txt(b.aNummer));
    for (const k of b.planSchluessel || []) if (txt(k)) schluessel.add(txt(k));
  }
  const von = txt(zeitraum && zeitraum.von) || "0000-01-01";
  const bis = txt(zeitraum && zeitraum.bis) || "9999-12-31";
  const out = [];
  const da = new Set();
  for (const w of Array.isArray(weeks) ? weeks : []) {
    if (!w || !w.blocks) continue;
    for (const x of blockDays(w)) {
      if (!schluessel.has(txt(x.anr) || txt(x.name))) continue;
      if (txt(x.status) === "Storniert") continue;
      const d = dayDate(w.monday, x.tag);
      const tag = d ? isoDay(d) : null;
      if (!tag || tag < von || tag > bis) continue;
      const id = `${txt(w.tag)}|${x.block}`;
      if (da.has(id)) continue;
      da.add(id);
      out.push({ art: "kasten", id, bezeichnung: `${txt(x.anr) || txt(x.name)} · ${txt(w.tag)}` });
    }
  }
  return out;
}

const GEDECKT = { [MAILLON_STAND.DA]: true, [MAILLON_STAND.FEHLT]: false };

/** LÜCKEN → Prüfpunkte in der Form, die `nachweisPaketManifest` liest. */
export function mappePaketBefunde(ketten) {
  const out = [];
  for (const k of Array.isArray(ketten) ? ketten : []) {
    for (const g of (k && k.glieder) || []) {
      out.push({
        punkt: `${txt(k.aNummer)} · ${txt(g.wort) || txt(g.code)}`,
        ergebnis: g.stand,
        gedeckt: Object.prototype.hasOwnProperty.call(GEDECKT, g.stand) ? GEDECKT[g.stand] : null,
        text: isoTageLesbar(txt(g.hinweis)) || null,
        quellen: txt(g.quelle) ? [txt(g.quelle)] : null,
      });
    }
  }
  return out;
}

/** Der Zeitraum des Pakets : der der Mappe ; ohne Ende gilt der Stichtag,
 *  wie bei der Messung der Glieder. */
export const mappePaketZeitraum = (mappe, stichtag) => {
  const z = (mappe && mappe.auswahl && mappe.auswahl.zeitraum) || null;
  return { von: txt(z && z.von) || null, bis: txt(z && z.bis) || txt(stichtag) || null };
};

/** Das Paket der Mappe vorbereiten. `vorbereiten` ist die Tür des
 *  Datencenters (injizierbar für den Banc). Ohne einen Kasten im Plan gibt es
 *  kein Ziel : der Refus sagt es, statt ein leeres Paket zu bauen. */
export async function mappePaketVorbereiten({ mappe, ketten, baustellen, weeks, stichtag = null, drole = null,
  von = null, einstellungen = null, vorbereiten = null } = {}) {
  const zeitraum = mappePaketZeitraum(mappe, stichtag);
  const ziele = mappePaketZiele(baustellen, weeks, zeitraum);
  if (!ziele.length) {
    return { refus: { code: "ohne_kasten", text: "Keine Baustelle der Mappe steht im Zeitraum im Wochenplan: das Paket hätte kein Ziel." } };
  }
  const tuer = vorbereiten || (await import("../datencenter/nachweisPaketVorbereiten.js")).nachweisPaketVorbereiten;
  return tuer({ ziel: ziele[0], ziele, zeitraum, weeks: weeks || [], befunde: mappePaketBefunde(ketten),
    von, drole, einstellungen });
}

/** Der Knopf der Mappe : vorbereiten, dann JSON (das prüfbare Stück) und PDF
 *  herunterladen, wie in der Akte. Rendert den Stand für den Schirm :
 *  `{ kaesten, luecken, vollstaendig, fehler }` oder `{ fehler }`. Wirft nie.
 *  `geraet` und `vorbereiten` sind für den Banc injizierbar. */
export async function mappePaketHerunterladen(args = {}, { geraet = null, merken = null } = {}) {
  try {
    let von = args.von;
    if (von == null) { const v = await import("../../lib/verlauf.js"); von = v.akteurPerson(v.verlaufAkteur() || {}) || null; }
    const r = await mappePaketVorbereiten({ ...args, von });
    if (r && r.refus) return { fehler: r.refus.text };
    const m = r.manifest;
    const g = geraet || await import("../../lib/dokument/geraet.js");
    await g.nachweisPaketHerunterladen(m);
    try { const id = args.mappe && args.mappe.id; if (id) await (merken || (await import("../../data/repositories/auditMappe.js")).auditMappeRepository.paketFertig)({ id, vollstaendig: !!m.vollstaendig }); } catch (e) { console.warn("[auditmappe] Paket-Tag", e); }
    let fehler = "";
    try { await g.nachweisPaketPdfHerunterladen(m, { erstelltVon: m.erstelltVon || null }); }
    catch (e) { fehler = "Das Manifest ist gespeichert; die PDF-Fassung konnte nicht erzeugt werden." + (e && e.message ? ` (${e.message})` : ""); }
    return { kaesten: (m.ziele || []).length, luecken: (m.luecken || []).length, vollstaendig: !!m.vollstaendig, fehler };
  } catch (e) {
    return { fehler: e && e.message ? e.message : "Das Nachweis-Paket konnte nicht vorbereitet werden." };
  }
}
