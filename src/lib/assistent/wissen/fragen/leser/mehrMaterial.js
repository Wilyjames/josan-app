// JOSAN · Zwanzig weitere Fragen für MATERIAL (S1-FRAGEN, 24.12.2026) : wo ein Artikel ist, was zurückkommt, seit wann etwas draußen ist. Rechnung : offeneRueckgaben, artikelStand, traegerAnteile, die des Lagers.
import { artikelStand, offeneRueckgaben, traegerAnteile } from "../../../../../modules/material/logic.js";
import { mengeMitEinheit } from "../../../../../modules/material/lagerBedarf.js";
import { mieteGeldSicht } from "../../../../../modules/material/miete.js";
import { teile } from "../erkennen.js";
import { satz, zahlWort, zeitraum, inZeit, istOrt, datum, tagVon, plusTage, txt, liste, lebt, einmal, euro, rueckfrage } from "../werkzeug.js";

const MAT = { view: "material" }, VER = { view: "matverfolgung" };
const name = (a) => txt(a.name || a.bezeichnung) || "Artikel ohne Namen", stueck = (n, e) => mengeMitEinheit(n, e || "Stück"), inventar = (x) => liste(x.q.material.inventar).filter(lebt);
/** « Funkgeräte », « Warnwesten » : das Wort ohne seine Endung ; ein Funkgerät heißt im Lager oft GSM-R. */
const stamm = (w) => (w.length > 5 ? w.replace(/(?:en|er|e|n|s)$/, "") : w), AUCH = { funkgerat: ["funk", "gsm"], funk: ["gsm"], sprechfunk: ["funk", "gsm"], laterne: ["lamp", "leucht"], lamp: ["leucht"] };
export function artikelWie(inv, gesagt) {
  const W = teile(gesagt).map(stamm); if (!W.length) return [];
  const passt = (a, w) => teile(name(a)).some((t) => [w, ...(AUCH[w] || [])].some((k) => t.startsWith(k) || (k.length >= 5 && t.includes(k))));
  return inv.filter((a) => W.every((w) => passt(a, w)));
}
const gesagt = (x) => txt((/〔([^〕]*)〕/.exec(x.f.text) || [])[1]) || txt(x.f.artikel);
/** Was draußen ist, mit dem Tag der ältesten offenen Ausgabe und dem Ende der Baustelle im Plan. */
const draussen = (x) => offeneRueckgaben(inventar(x), liste(x.q.material.bewegungen), x.weeks, x.jetzt, liste(x.q.material.rueckgaben)).filter((r) => r.menge > 0 && istOrt(x, r.baustelle === "—" ? "" : r.baustelle));
const wo = (r) => (r.baustelle && r.baustelle !== "—" ? r.baustelle : "ohne Baustelle"), einheit = (x, r) => txt((inventar(x).find((a) => a.id === r.artikelId) || {}).einheit);

export const MEHR_MATERIAL = {
  "mat-f12": {
    titel: "Wo ein Artikel ist", quelle: "Lager (Bestand, Ausgaben und Rückgaben)", ansicht: ["material", "matverfolgung"], braucht: ["material"], nenntSelbst: true,
    leser(x) {
      const inv = inventar(x), wort = gesagt(x), l = artikelWie(inv, wort), B = liste(x.q.material.bewegungen); if (!inv.length) return satz("Im Lager ist kein Artikel angelegt.", [], { ziel: MAT });
      if (!wort) return rueckfrage("Welchen Artikel meinst du?", inv.map(name));
      if (!l.length) return rueckfrage(`Einen Artikel „${wort}“ gibt es im Lager nicht. Diese gibt es:`, inv.map(name));
      if (/^preis/.test(x.f.text)) {
        if (!mieteGeldSicht(x.drole)) return { gemessen: false, kopf: "Preise siehst du mit deinem Profil nicht.", zeilen: [], ziel: MAT };
        const mit = l.filter((a) => +a.preis > 0); return satz(mit.length === 1 ? `${name(mit[0])}: ${euro(+mit[0].preis)} je ${txt(mit[0].einheit) || "Stück"}.` : mit.length ? `${zahlWort(mit.length, "Artikel passt", "Artikel passen")} dazu.` : `${l.map(name).join(", ")}: Es ist kein Preis eingetragen.`, mit.length > 1 ? mit.map((a) => ({ text: `${name(a)}: ${euro(+a.preis)} je ${txt(a.einheit) || "Stück"}`, ziel: MAT })) : [], { ziel: MAT });
      }
      const S = l.map((a) => ({ a, s: artikelStand(a, B) })), zeilen = [];
      if (/^letzte/.test(x.f.text)) {
        const ids = new Map(l.map((a) => [a.id, a])), raus = B.filter((b) => lebt(b) && b.typ === "ausgabe" && !b.storniert && !b.fehlgeschlagen && ids.has(b.artikelId) && b.ts).sort((p, q) => txt(q.ts).localeCompare(txt(p.ts)));
        return raus.length ? satz(`${name(ids.get(raus[0].artikelId))}: zuletzt am ${datum(tagVon(raus[0].ts))} an ${txt(raus[0].empfaenger) || "jemanden ohne Namen"}${txt(raus[0].baustelle) ? `, ${txt(raus[0].baustelle)}` : ""}.`, raus.slice(1, 6).map((b) => ({ text: `${datum(tagVon(b.ts))}: ${txt(b.empfaenger) || "ohne Namen gebucht"}, ${stueck(b.menge, ids.get(b.artikelId).einheit)} ${name(ids.get(b.artikelId))}`, ziel: VER })), { ziel: VER }) : satz(`${l.map(name).join(", ")}: Es ist noch keine Ausgabe gebucht.`, [], { ziel: VER });
      }
      for (const { a, s } of S) {
        if (S.length > 1 || s.imLager > 0) zeilen.push({ text: `${S.length > 1 ? `${name(a)}, im` : "Im"} Lager: ${s.imLager > 0 ? stueck(s.imLager, a.einheit) : "nichts"}`, ziel: MAT });
        for (const [ort, n] of Object.entries(s.jeBaustelle || {})) if (n > 0) { const { anteile, rest } = traegerAnteile(B, { artikelId: a.id, baustelle: ort, menge: n }); for (const t of [...anteile, ...(rest > 0 ? [{ name: "", menge: rest }] : [])]) zeilen.push({ text: `${S.length > 1 ? `${name(a)}, ` : ""}${ort === "—" ? "ohne Baustelle" : ort}: ${stueck(t.menge, a.einheit)}${txt(t.name) ? ` bei ${txt(t.name)}` : ", ohne Namen gebucht"}`, ziel: VER }); }
      }
      const eins = S.length === 1 ? S[0] : null, da = S.reduce((n, e) => n + e.s.imLager, 0), weg = S.reduce((n, e) => n + (e.s.draussen || 0), 0);
      return satz(`${eins ? name(eins.a) : `${zahlWort(S.length, "Artikel", "Artikel")} zu „${wort}“`}: ${da > 0 ? (eins ? stueck(da, eins.a.einheit) : da) : "nichts"} im Lager, ${weg > 0 ? (eins ? stueck(weg, eins.a.einheit) : weg) : "nichts"} draußen.`, zeilen, { ziel: MAT, max: 20 });
    },
  },
  "mat-f13": {   // eine Rückgabe hat keinen Termin : der letzte Tag der Baustelle im Plan sagt, wann sie fällig wird
    titel: "Was zurückkommt", quelle: "Lager (Ausgaben) und Wochenplan (letzter Tag der Baustelle)", ansicht: "matverfolgung", braucht: ["material", "plan"],
    leser(x) {
      const z = zeitraum(x.f, "tag"), alle = draussen(x).map((r) => ({ ...r, tag: r.ende ? tagVon(r.ende) : "" })), l = alle.filter((r) => r.tag && inZeit(r.tag, z)).sort((a, b) => a.tag.localeCompare(b.tag)), spaet = alle.filter((r) => r.ueberfaellig).length;
      const grenze = "Einen festen Termin für eine Rückgabe führt die App nicht. Ich nehme den letzten Tag der Baustelle im Wochenplan.";
      return satz(`${z.wort}: ${l.length ? `${zahlWort(l.length, "Position wird", "Positionen werden")} frei, weil die Baustelle endet` : "Keine Baustelle mit Material endet"}${spaet ? `. Schon überfällig: ${spaet}` : ""}.`, l.map((r) => ({ text: `${txt(r.name)}: ${stueck(r.menge, einheit(x, r))}, ${wo(r)}, letzter Tag ${datum(r.tag)}`, ziel: VER })), { ziel: VER, max: 20, grenze });
    },
  },
  "mat-f14": {
    titel: "Seit wann draußen", quelle: "Lager (älteste offene Ausgabe)", ansicht: "matverfolgung", braucht: ["material", "plan"],
    leser(x) {
      const l = draussen(x).filter((r) => txt(r.seit)).map((r) => ({ ...r, tag: tagVon(r.seit) })).sort((a, b) => a.tag.localeCompare(b.tag) || txt(a.name).localeCompare(txt(b.name)));
      if (!l.length) return satz("Es ist gerade kein Material ausgegeben.", [], { ziel: VER });
      const lang = l.filter((r) => r.tag <= plusTage(x.heute, -14));
      return satz(lang.length ? `${zahlWort(lang.length, "Position ist", "Positionen sind")} seit mehr als zwei Wochen draußen.` : "Keine Position ist länger als zwei Wochen draußen.", l.map((r) => ({ text: `${txt(r.name)}, ${wo(r)}: ${stueck(r.menge, einheit(x, r))}, seit ${datum(r.tag)}`, ziel: VER })), { ziel: VER, max: 20, grenze: "Gezählt ab der ältesten Ausgabe, die noch nicht zurück ist." });
    },
  },
  "mat-f15": {
    titel: "Material je Baustelle", quelle: "Lager (Ausgaben ohne Rückgabe)", ansicht: "matverfolgung", braucht: ["material", "plan"],
    leser(x) {
      const je = new Map(); for (const r of draussen(x)) { const k = wo(r); if (!je.has(k)) je.set(k, []); je.get(k).push(r); }
      const r = [...je].map(([k, l]) => ({ k, n: einmal(l.map((e) => e.artikelId)).length, l })).sort((a, b) => (x.f.wenig ? a.n - b.n : b.n - a.n) || a.k.localeCompare(b.k)); if (!r.length) return satz("Es ist gerade kein Material ausgegeben.", [], { ziel: VER });
      const oben = r.filter((e) => e.n === r[0].n);
      return satz(oben.length > 1 && oben.length === r.length ? `Alle ${r.length} Baustellen haben gleich viele Artikel, je ${r[0].n}.` : `Die ${x.f.wenig ? "wenigsten" : "meisten"} Artikel ${oben.length > 1 ? "haben" : "hat"} ${oben.map((e) => e.k).join(" und ")}, ${oben.length > 1 ? "je " : ""}${zahlWort(r[0].n, "Artikel", "Artikel")}.`, r.map((e) => ({ text: `${e.k}: ${e.l.map((p) => `${stueck(p.menge, einheit(x, p))} ${txt(p.name)}`).join(", ")}`, ziel: VER })), { ziel: VER, max: 20 });
    },
  },
};
