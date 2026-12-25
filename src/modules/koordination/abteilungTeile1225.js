// ============================================================
//  Z2, 25.12.2026 (Chef : « jede Zahl öffnet, was sie zusammensetzt ») — ÜBERWACHUNG, « Kosten je Abteilung » : die Teile jedes Betrags. Schalter statistik:zahl_oeffnet_1224.
//  Nichts wird neu gerechnet : dieselben Quellen und dieselbe Zeit wie kostenAbteilung.js ; bleibt ein Cent übrig, steht er als eigene Zeile da (mitRest).
//  Kraftstoff steht je Tag und Baustelle, ohne Namen : dieser Block zeigt keinen Betrag je Person.
// ============================================================
import { clean } from "../../lib/format.js"; import { zeileSelektor } from "../../lib/navigation/feldZiel1224.js";
import { SUMME, mitRest, ohneQuelle, positionZiel } from "../statistik/zahlTeile1224.js"; import { anfrageZeitpunkt, periodenKey } from "../kraftstoff/logic.js";
import { unterkunftNaechte } from "../unterkunft/buchhaltung.js"; import { mieteKostenInTagen } from "../material/materialWoche.js"; import { istArchiviert } from "../material/miete.js";
import { fensterTage } from "./kostenAbteilung.js"; import { kostenVollAn, imZeitraum, fuhrparkPositionen, materialPositionen, kraftstoffPositionen, unterkunftPositionen, schulungPositionen } from "./kostenAbteilungVoll1224.js";

const ct = (x) => Math.round((+x || 0) * 100), L = (x) => (Array.isArray(x) ? x.filter(Boolean) : []), neueste = (a, b) => String(b.tag || "").localeCompare(String(a.tag || ""));
const drin = (d, p) => { const t = clean(d).slice(0, 10); return !!t && t >= p.von && t <= p.bis; };
const ausPositionen = (l, darf) => l.map(({ k, betrag }) => ({ wort: ohneQuelle(k.bezeichnung) || "Kosten", name: !!clean(k.bezeichnung), tag: clean(k.datum).slice(0, 10) || null, neben: clean(k.baustelle), betrag, ziel: positionZiel(k, darf) }));

const TEILE = {
  kraftstoff: ({ anfragen, voll }, p, darf) => {
    const je = new Map();
    if (kostenVollAn() && voll) {   // 25.12. : dieselben Positionen wie die Statistik ; Beleg-Differenz und Rückzahlung einzeln, nie ein Name
      const wort = { kraftstoff_rueckzahlung: "Kraftstoff-Rückzahlung", kraftstoff_belegdifferenz: "Beleg-Differenz" };
      for (const { k, betrag } of imZeitraum(kraftstoffPositionen(voll), p)) { const wo = clean(k.baustelle), t = clean(k.datum).slice(0, 10), art = wort[k.quelle] || "", s = `${t}|${wo}|${art}`, x = je.get(s) || { wo, tag: t, art, c: 0, ids: new Set() }; x.c += ct(betrag); x.ids.add(k.quelleId); je.set(s, x); }
      return [...je.values()].map((x) => ({ wort: x.art || x.wo || "Ohne Baustelle", name: !x.art && !!x.wo, tag: x.tag, neben: x.art ? x.wo : { fahrten: x.ids.size }, betrag: x.c / 100, ziel: darf("fuel") ? { view: "fuel", ...(x.ids.size === 1 ? { feld: zeileSelektor([...x.ids][0]) } : {}) } : null }));
    }
    for (const a of L(anfragen)) {
      const zeit = anfrageZeitpunkt(a); if (a.status === "abgelehnt" || a.betragFreigegeben == null || !ct(a.betragFreigegeben) || periodenKey(zeit, p.art) !== p.schluessel) continue;
      const wo = clean(a.schichtInfo && a.schichtInfo.baustelle) || clean(a.baustelle), tag = clean(zeit).slice(0, 10), k = `${tag}|${wo}|${a.besonderheit ? 1 : 0}`, x = je.get(k) || { wo, tag, extra: !!a.besonderheit, c: 0, ids: [] };
      x.c += ct(a.betragFreigegeben); x.ids.push(a.id); je.set(k, x);
    }
    return [...je.values()].map((x) => ({ wort: x.wo || (x.extra ? "Besondere Fahrt" : "Ohne Baustelle"), name: !!x.wo, tag: x.tag, neben: { fahrten: x.ids.length }, betrag: x.c / 100, ziel: darf("fuel") ? { view: "fuel", ...(x.ids.length === 1 ? { feld: zeileSelektor(x.ids[0]) } : {}) } : null }));
  },
  unterkunft: (q, p, darf) => {
    if (kostenVollAn() && q.voll) { const je = new Map(), haus = new Map(L(q.unterkuenfte).map((u) => [String(u.id), clean(u.name)])); const extra = []; for (const { k, betrag } of imZeitraum(unterkunftPositionen(q), p)) if (k.quelle === "unterkunft_kaution") extra.push({ k, betrag }); else je.set(String(k.quelleId), (je.get(String(k.quelleId)) || 0) + ct(betrag));
      return [...je].filter(([, c]) => c).map(([id, c]) => ({ wort: haus.get(id) || "Unterkunft", name: !!haus.get(id), neben: "Miete in dieser Zeit", betrag: c / 100, ziel: darf("unterkunft") ? { view: "unterkunft", haus: id } : null })).concat(ausPositionen(extra, darf)).sort((a, b) => b.betrag - a.betrag); }
    const { soll } = unterkunftNaechte({ von: p.von, bis: p.bis, unterkuenfte: q.unterkuenfte, vertraege: q.vertraege, zahlungen: q.zahlungen }), je = new Map(), haus = new Map(L(q.unterkuenfte).map((u) => [String(u.id), u]));
    for (const [k, b] of Object.entries(soll)) { const id = k.slice(0, k.lastIndexOf("|")); je.set(id, (je.get(id) || 0) + ct(b)); }
    return [...je].filter(([, c]) => c).map(([id, c]) => ({ wort: clean((haus.get(id) || {}).name) || "Unterkunft", name: true, neben: "Miete in dieser Zeit", betrag: c / 100, ziel: darf("unterkunft") ? { view: "unterkunft", haus: id } : null })).sort((a, b) => b.betrag - a.betrag);
  },
  schulung: ({ kostenPositionen, voll }, p, darf) => (kostenVollAn() && voll ? ausPositionen(imZeitraum(schulungPositionen(voll), p), darf) : ausPositionen(L(kostenPositionen).filter((k) => k.kategorie === "ausbildung" && drin(k.datum, p) && ct(k.betrag)).map((k) => ({ k: { ...k, quelle: null }, betrag: +k.betrag })), darf)),
  fuhrpark: (q, p, darf) => (kostenVollAn() && q.voll ? ausPositionen(imZeitraum(fuhrparkPositionen(q.voll), p), darf)
    : ausPositionen(L(q.kfzKosten).filter((k) => drin(k.datum, p) && ct(k.betrag)).map((k) => ({ k: { ...k, quelle: "fuhrpark_kosten", quelleId: k.id }, betrag: +k.betrag })), darf)),
  material: (q, p, darf) => {
    const tage = new Set(fensterTage(p)), miete = L(q.miete).filter((m) => !istArchiviert(m)).map((m) => ({ wort: clean(m.bezeichnung) || "Mietmaterial", name: !!clean(m.bezeichnung), tag: clean(m.beginn).slice(0, 10) || null, neben: ["Miete", clean(m.baustelle)], betrag: ct(mieteKostenInTagen(m, tage, q.heute || undefined)) / 100, ziel: darf("material") ? { view: "material", feld: zeileSelektor(m.id) } : null })).filter((t) => ct(t.betrag));
    return kostenVollAn() && q.voll ? [...miete, ...ausPositionen(imZeitraum(materialPositionen(q.voll), p), darf)] : miete;
  },
};

/** Die Teile der offenen Zahl. `auf.k` : die Abteilung (`rolle`) oder SUMME. `t` : kostenJeAbteilung(…) ; `quellen`, `periode` : dieselben. */
export function abteilungTeile(auf, darf, { t, quellen = {}, periode } = {}) {
  if (!auf || !t || !periode) return null;
  if (auf.k === SUMME) return t.gesamt == null ? null : { titel: [t.vollstaendig ? "Gesamt" : "Gesamt (gemessen)", "Kosten"], wert: t.gesamt, teile: t.zeilen.filter((z) => z.gemessen && ct(z.betrag)).map((z) => ({ wort: z.titel, betrag: z.betrag, sprung: { k: z.rolle, s: auf.s } })) };
  const z = t.zeilen.find((x) => x.rolle === auf.k), q = quellen[auf.k]; if (!z || !z.gemessen || !q || !TEILE[auf.k]) return null;
  const teile = TEILE[auf.k](q, periode, darf); if (auf.k !== "unterkunft") teile.sort(neueste);
  return { titel: [z.titel, "Kosten"], wert: z.betrag, teile: mitRest(teile, z.betrag, "Nicht einzeln belegt") };
}
