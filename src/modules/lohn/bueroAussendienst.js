// ============================================================
//  09.11.2026 · LN-OPTIMIERUNG ⑦b — DER VMA AUSSENDIENST DER BÜRO-EINTRÄGE (`state:buero`).
//  le propriétaire (Korrektur 09.11.2026) : « couvre aussi les saisies Büro ». Ein VALIDIERTER Büro-Eintrag an einem als
//  Außendienst markierten Tag (`e.aussendienst === true` oder `sd.aussendienst[maId]`, der Knopf im Büro-Nachweis)
//  trägt ab dem 01.12.2026 den Satz `vmaAussendienstEur(sd)` (8 €) — einmal je Tag, nur wenn der Vertrag VMA
//  erlaubt und das VMA-Regime « auszahlung » ist. Der Bürolohn (`betrag`) bleibt UNBERÜHRT : das Geld steht
//  daneben (`vmaAussendienst`) und geht als eigene DATEV-Zeile (VMA-Lohnart) hinaus. Ohne Markierung : kein Feld,
//  keine Zeile — auf das Byte wie bisher. Eigene Datei : buero.js wird mit Zeilennummern zitiert.
// ============================================================
import { vmaRegelAm } from "../../lib/lohn.js";
import { vmaVertragErlaubt } from "../../lib/vertrag.js";
import { datevPnr } from "../../lib/datevPersonalnr.js";
import { VMA_LOHNART, VMA_BEZEICHNUNG } from "../../lib/lohnarten.js";
import { vmaAussendienstSatz, VMA_AUSSENDIENST_CODE } from "../../lib/lnOptimierung.js";

const r2 = (x) => Math.round((+x || 0) * 100) / 100;

/** Hängt `vmaAussendienst: { tage, satz, betrag }` an die Büro-Lohnzeilen (`bueroLohnMonat`) ; `aus` : die Menge der
 *  « nicht über die App » abgerechneten Mitarbeiter. Gibt `je` zurück. */
export function bueroAussendienstDazu(je, eintraege, sd, monat, aus = new Set()) {
  const mas = (sd && sd.mitarbeiter) || [];
  const tage = {};
  for (const e of eintraege || []) {
    if (!e || !e.geprueft || String(e.datum || "").slice(0, 7) !== monat || (aus && aus.has(e.maId))) continue;
    const tag = String(e.datum).slice(0, 10);
    const ma = mas.find((m) => m && m.id === e.maId) || { id: e.maId };
    const satz = vmaAussendienstSatz(sd, ma, e, tag, VMA_AUSSENDIENST_CODE);
    if (!(satz > 0) || !vmaVertragErlaubt(ma, sd, tag) || vmaRegelAm(sd, tag).modus !== "auszahlung") continue;
    const t = tage[e.maId] || (tage[e.maId] = new Map());
    if (!t.has(tag)) t.set(tag, satz);
  }
  for (const [maId, t] of Object.entries(tage)) {
    if (!t.size || !je[maId]) continue;
    const betrag = r2([...t.values()].reduce((s, x) => s + x, 0));
    je[maId].vmaAussendienst = { tage: t.size, satz: [...t.values()][0], betrag };
  }
  return je;
}
/** Die DATEV-Zeilen dazu (`bueroDatevZeilen`) : eine VMA-Zeile je Mitarbeiter mit Außendienst-Tagen. */
export function bueroAussendienstDatev(zeilen, lohn, sd, monat) {
  const mas = (sd && sd.mitarbeiter) || [];
  for (const [maId, k] of Object.entries(lohn || {})) {
    const v = k && k.vmaAussendienst;
    if (!v || !(+v.betrag > 0)) continue;
    const ma = mas.find((m) => m && m.id === maId) || {};
    const regel = vmaRegelAm(sd, `${monat}-01`);
    zeilen.push({ personalnr: datevPnr(ma), name: ma.name || maId, steuerklasse: ma.steuerklasse || "", monat,
      lohnart: (regel && regel.lohnart) || VMA_LOHNART, bezeichnung: VMA_BEZEICHNUNG, stunden: 0, tage: +v.tage || 0, betrag: r2(v.betrag) });
  }
  return zeilen;
}
