// Monde inventé du banc profil m2/p-lohn-l-1111 (src/__tests__/profils-1111/lohn-l-monde.js), copié tel quel pour pr-lohn-l-01.
// PROFILS 1111 · LOHN / BÜRO · axe L — un mois de paie plein, INVENTÉ, pour les bancs de lenteur.
// Même idée que scripts/profils-1111/lohn-l-monde.mjs, sans base : les semaines de demoData,
// recopiées sur `wochen` lundis, avec `personen` personnes « Bank Person NNN » (6 par Baustelle).
import { demoData } from "../../lib/demoData.js";

export function moisPleinDaten({ personen = 60, wochen = 9, erster = "2026-09-07", jeBlock = 6 } = {}) {
  const d = demoData();
  const vorlage = d.weeks[0];
  const L0 = Object.values(d.stammdaten.loehne || {})[0] || {};
  const bank = Array.from({ length: personen }, (_, i) => ({ id: `bank-ma-${i}`, name: `Bank Person ${String(i).padStart(3, "0")}`, sprache: "de", setupOk: true }));
  const sd = { ...d.stammdaten, mitarbeiter: [...d.stammdaten.mitarbeiter, ...bank], loehne: { ...(d.stammdaten.loehne || {}), ...Object.fromEntries(bank.map((m) => [m.id, JSON.parse(JSON.stringify(L0))])) } };
  const pad = (n) => String(n).padStart(2, "0");
  const weeks = [];
  for (let w = 0; w < wochen; w++) {
    const mo = new Date(new Date(erster + "T00:00:00.000Z").getTime() + w * 7 * 864e5); const so = new Date(mo.getTime() + 6 * 864e5);
    const tag = `${pad(mo.getUTCDate())}.${pad(mo.getUTCMonth() + 1)}-${pad(so.getUTCDate())}.${pad(so.getUTCMonth() + 1)}.${String(so.getUTCFullYear()).slice(2)}`;
    const blocks = [];
    for (let i = 0; i * jeBlock < bank.length; i++) {
      const leute = bank.slice(i * jeBlock, (i + 1) * jeBlock);
      const b = JSON.parse(JSON.stringify(vorlage.blocks[0]));
      b.addr = `Bank-Baustelle ${pad(i + 1)}`; b.rechnr = `B${26100 + i}`; b.titles = b.titles.map((t) => (t ? `Bank ${pad(i + 1)}` : t));
      b.days = b.days.map((t, j) => ({ ...t, ...(t.uhrzeit ? { status: "Erfolgreich", ln: "X" } : {}), sid: `bank-${w}-${i}-${j}` }));
      b.pers = leute.map((m) => ({ perDay: b.days.map((t) => (t.uhrzeit
        ? { funktion: "100 SI", gemeldet: m.name, abgerechnet: m.name, auto: "X", maId: "", abMaId: "", zweitfunktion: "" }
        : { funktion: "", gemeldet: "", abgerechnet: "", auto: "", maId: "", abMaId: "", zweitfunktion: "" })) }));
      blocks.push(b);
    }
    weeks.push({ tag, monday: mo.toISOString(), blocks });
  }
  return { data: { weeks, stammdaten: sd }, sd, bank };
}
