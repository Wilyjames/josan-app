// ============================================================
//  HOTFIX LN-ZEITRAUM · 11.11.2026 — un monde FICTIF : une Baustelle
//  (« Fiktivhausen Bf », personnes « Fiktiv Eins/Zwei ») planifiée du jour
//  `start` pendant `tage` jours, une semaine du Wochenplan par KW.
//  Aucun nom réel, aucune donnée de paie.
// ============================================================
import { demoData } from "../../lib/demoData.js";

const p2 = (n) => String(n).padStart(2, "0");
const ms = (iso) => { const [y, m, d] = iso.split("-").map(Number); return Date.UTC(y, m - 1, d); };
export const plus = (iso, n) => new Date(ms(iso) + n * 86400000).toISOString().slice(0, 10);
const montag = (iso) => plus(iso, -((new Date(ms(iso)).getUTCDay() + 6) % 7));
// Le lundi à minuit de BERLIN, comme la maison le range (« 2026-11-01T23:00:00.000Z »).
const BERLIN = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", hour: "2-digit", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit" });
const berlinMitternacht = (iso) => {
  for (const off of ["+01:00", "+02:00"]) {
    const d = new Date(`${iso}T00:00:00${off}`);
    const p = Object.fromEntries(BERLIN.formatToParts(d).map((x) => [x.type, x.value]));
    if (`${p.year}-${p.month}-${p.day}` === iso && p.hour === "00") return d.toISOString();
  }
  throw new Error("Berlin-Mitternacht unbekannt: " + iso);
};
const tagLabel = (mo) => { const so = plus(mo, 6); return `${mo.slice(8, 10)}.${mo.slice(5, 7)}-${so.slice(8, 10)}.${so.slice(5, 7)}.${so.slice(2, 4)}`; };

const leererTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: "" });
const leerePerson = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });

/** `anr(i)` = l'A-Nummer du i-ème jour de la Baustelle (défaut : une seule). */
export function welt({ start, tage, titel = "Fiktivhausen Bf", anr = () => "A-9001" } = {}) {
  const base = demoData();
  const weeks = [];
  const ende = plus(start, tage - 1);
  for (let mo = montag(start); mo <= ende; mo = plus(mo, 7)) {
    const days = [], perDay = [];
    for (let d = 0; d < 7; d++) {
      const t = plus(mo, d);
      if (t < start || t > ende) { days.push(leererTag()); perDay.push(leerePerson()); continue; }
      const i = Math.round((ms(t) - ms(start)) / 86400000);
      days.push({ ...leererTag(), uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: anr(i), ln: "X", status: "Erfolgreich", sid: `s-fikt-${t}` });
      perDay.push({ funktion: "100 SI", gemeldet: "Fiktiv Eins", abgerechnet: "Fiktiv Eins", auto: "" });
    }
    weeks.push({ tag: tagLabel(mo), monday: berlinMitternacht(mo),
      blocks: [{ addr: "Fiktivweg 1", rechnr: "", titles: Array(7).fill(titel), days, pers: [{ perDay }], mat: [] }] });
  }
  return { ...base, weeks };
}

export { p2 };
