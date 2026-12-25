// ============================================================
//  25.12.2026 (Z2) — WAS KEINEN ARBEITGEBERANTEIL TRÄGT. Bis dahin lag der Anteil auf dem ganzen Lohn ohne VMA, also auch auf Nacht, Sonntag und Feiertag :
//  die Kosten waren zu hoch. § 3b EStG und § 1 SvEV : ein Zuschlag NEBEN dem Grundlohn ist beitragsfrei bis 25 % (Nacht), 50 % (Sonntag), 125 % (Feiertag),
//  150 % (1. Mai, 25. und 26. Dezember), gerechnet auf höchstens 25 € Grundlohn je Stunde. Was darüber liegt, Samstag, Überstunden und « immer » tragen ihn.
//  Nicht gerechnet : 40 % zwischen 0 und 4 Uhr, und der 24. und 31. Dezember ab 14 Uhr (Kosten eher einen Cent zu hoch als zu niedrig).
//  Nur die Kosten der Statistik : der Lohn selbst, Nachweise und DATEV lesen das nicht. PUR.
// ============================================================
export const BEITRAGSFREI_STUNDE = 25;
const HOCH = new Set(["05-01", "12-25", "12-26"]);
const satzVon = (regel, tag) => { const t = regel && regel.typ, tage = (regel && regel.tage) || [];
  return t === "nacht" ? 25 : t === "tag" ? (tage.length === 1 && +tage[0] === 6 ? 50 : 0) : t === "feiertag" ? (HOCH.has(tag) ? 150 : 125) : 0; };
const mmTt = (d) => (d instanceof Date ? `${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` : String(d || "").slice(5, 10));

/** Der beitragsfreie Teil der Zuschläge einer Schicht, in Euro. `liste` : lohn.js#zuschlaegeFuer ; `regeln` : sd.zuschlaege.regeln. */
export function beitragsfreiVon(liste, { regeln = [], rate = 0, datum = null } = {}) {
  let summe = 0; const deckel = Math.min(+rate || 0, BEITRAGSFREI_STUNDE), tag = mmTt(datum);
  for (const z of liste || []) {
    const eur = +(z && z.eur) || 0, h = +(z && z.h) || 0; if (!(eur > 0) || !(h > 0) || z.typ) continue;   // `typ` trägt nur die Überstunde
    const regel = regeln.find((r) => r && r.name === z.name && r.aktiv) || regeln.find((r) => r && r.name === z.name); summe += Math.min(eur, (h * deckel * satzVon(regel, tag)) / 100);
  }
  return summe;
}
