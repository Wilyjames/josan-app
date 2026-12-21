// Welt du banc de vitesse du Leitstand : 30 semaines de plan à l'échelle de la prod (14 Baustellen × 6 personnes × 5 jours),
// constat, LN, Freigabe, historique 26 semaines. DONNÉES INVENTÉES.
import { namensSchluessel } from "../../../../../lib/format.js";
export const KARTE = Object.fromEntries(["zwilling:leitstand_voll_1213", "zwilling:leitstand_premium_1213", "zwilling:premium_ueberall_1213", "zwilling:q1_konzept_1213",
  "zwilling:q6_konzept_1213", "fix:stundenkette_wahrheit_1213", "zwilling:kette_premium_1213", "zwilling:messung_alles_1213", "zwilling:q5_t7_1213", "zwilling:vorwoche_uebung_1213",
  "zwilling:fristen_wirken_1213", "zwilling:q2_konzept_1213", "n3:q2_reste_1213", "zwilling:stundenkette_1213", "zwilling:regler_1213", "zwilling:q6_konzept_1213"].map((k) => [k, "an"]));
const leer = (i, uhr) => ({ uhrzeit: uhr, kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: `s-${i}` });
const iso = (d) => d.toISOString().slice(0, 10);
export function welt({ heute = "2026-12-14", wochen = 30, baustellen = 14, personen = 6 } = {}) {
  const mo0 = new Date(`${heute}T00:00:00Z`); mo0.setUTCDate(mo0.getUTCDate() - ((mo0.getUTCDay() + 6) % 7));
  const weeks = [], D = {}, LN = {}, IST = {}, HIST = [];
  for (let k = -(wochen - 5); k <= 4; k++) {
    const m = new Date(mo0); m.setUTCDate(m.getUTCDate() + 7 * k);
    const tag = `KW${k + 100}-erfunden`;
    const blocks = [];
    for (let b = 0; b < baustellen; b++) {
      const tage = [0, 1, 2, 3, 4];
      blocks.push({ titles: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? `Baustelle ${b} (erfunden)` : "")),
        days: Array.from({ length: 7 }, (_, d) => leer(`${tag}-${b}-${d}`, tage.includes(d) ? "06:00-14:30 P30" : "")),
        pers: Array.from({ length: personen }, (_, i) => ({ perDay: Object.fromEntries(tage.map((d) => [d, { gemeldet: `Person ${b}-${i} (erfunden)`, funktion: i === 0 ? "150" : "100" }])) })) });
      if (k <= 0) for (let i = 0; i < personen; i++) { const key = `${tag}_${namensSchluessel(`Person ${b}-${i} (erfunden)`)}`; D[key] ||= { schichten: {} }; for (const t of tage) if (k < 0 || t < 1) D[key].schichten[`b${b}:t${t}:p${i}`] = { st: "durchgefuehrt" }; }
      if (k < 0) { LN[`${tag}|${b}|0`] = { st: "akzeptiert" }; for (let p = 0; p < personen; p++) IST[`${tag}_${b}_0_${p}`] = { st: "ok" }; }
    }
    weeks.push({ tag, monday: iso(m), blocks });
    if (k < 0) for (let g = 1; g <= 7; g++) HIST.push({ montag: iso(m), glied: g, stunden: 3000 - g * 40 });
  }
  const projekte = Array.from({ length: 6 }, (_, p) => ({ id: `p${p}`, titel: `Projekt ${p} (erfunden)`, baustellen: [`Baustelle ${p * 2} (erfunden)`, `Baustelle ${p * 2 + 1} (erfunden)`], nachtragModell: true,
    zeitraum: { von: "2026-06-01", bis: "2027-06-30" }, lose: [{ id: "l1", positionen: [{ nr: "01.01.0010", einheit: "h", kurztext: "[h] Einsatz Sicherungsaufsicht", mengeLV: 9000 }],
      abrufe: [{ datum: "2026-11-04", mengen: { "01.01.0010": 300 } }] }] }));
  const daten = { weeks, lnState: LN, istState: IST, projekte, wahr: { durch: D, ist: null, anwesen: null },
    soll: { soll: [{ ziel: "glied:5", wert: 0.9, einheit: "anteil", art: "ersetzt", stand: "2026-12-01" }], darf_regeln: true }, historie: { zeilen: HIST },
    fristen: [], quellen: {}, stand: new Date(Date.now() - 2 * 60000).toISOString(), ersatz: [], vorausblick: null };
  const faelle = Array.from({ length: 60 }, (_, i) => ({ id: `f${i}`, regel: ["einweisung_fehlt", "schicht_unbestaetigt", "unterkunft_fehlt", "kraftstoff_offen"][i % 4], text: "Fall (erfunden)",
    baustelle: `Baustelle ${i % 14} (erfunden)`, tag: heute, aktion: { view: "unbest" }, verantwortlich: "einsatzleiter", stand: heute }));
  return { daten, faelle, D };
}
