// Lecture à blanc d'un classeur de la Dispo : rien n'est écrit, nulle part.
// Usage : node scripts/dispo-trockenlauf.mjs <fichier.xlsx> <von> <bis> [sortie.json]
import fs from "node:fs";
import * as XLSX from "xlsx";
import { dispoErkennen, dispoLesen } from "../src/lib/dispoImport.js";

const [datei, von, bis, aus] = process.argv.slice(2);
const wb = XLSX.read(fs.readFileSync(datei), { type: "buffer", cellDates: false });
const erkannt = dispoErkennen(wb);
const r = dispoLesen(wb, { von, bis });
const kurz = {
  erkannt: { ok: erkannt && (erkannt.ok ?? !!erkannt), blaetter: (erkannt && erkannt.blaetter || []).length },
  fenster: r.fenster, statistik: r.statistik, uebersprungen: r.uebersprungen,
  wochen: (r.wochen || []).map((w) => ({
    blatt: w.blatt, tag: w.tag, montag: w.montag, statistik: w.statistik,
    absenzen: (w.absenzen || []).length,
    kaesten: (w.week.blocks || []).map((b, bi) => ({
      bi, titel: (b.titles || []).find(Boolean) || "", zeile: b.zeile || "", spur: b.spur || "",
      tage: (b.days || []).map((D, d) => (D && (D.uhrzeit || D.kunde || D.anr)) ? {
        d, uhrzeit: D.uhrzeit || "", kunde: D.kunde || "", anr: D.anr || "", ap: D.ap || "", tp: D.tp || "",
        personen: (b.pers || []).map((p) => p && p.perDay && p.perDay[d]).filter((x) => x && (x.gemeldet || x.abgerechnet || x.funktion))
          .map((x) => `${x.funktion || "?"}:${x.gemeldet || ""}${x.abgerechnet ? "→" + x.abgerechnet : ""}${x.auto ? " (X)" : ""}`),
        material: (b.mat || []).filter((m) => m && Number(m.tag) === d).map((m) => `${m.menge || ""} ${m.name}`.trim()),
      } : null).filter(Boolean),
    })),
    ohneZiel: (w.zellen || []).filter((z) => z && (z.ziel === "ohneZiel" || z.ohneZiel || z.unbekannt)).slice(0, 40)
      .map((z) => ({ adr: z.adresse || z.adr, text: z.text, art: z.art })),
  })),
};
const json = JSON.stringify(kurz, null, 1);
if (aus) fs.writeFileSync(aus, json);
console.log(JSON.stringify({ erkannt: kurz.erkannt, fenster: kurz.fenster, statistik: kurz.statistik,
  wochen: kurz.wochen.map((w) => ({ blatt: w.blatt, tag: w.tag, kaesten: w.kaesten.length,
    schichten: w.kaesten.reduce((s, k) => s + k.tage.length, 0), absenzen: w.absenzen, statistik: w.statistik })) }, null, 1));
