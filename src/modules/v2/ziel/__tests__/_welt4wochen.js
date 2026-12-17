// Testdaten · un monde FICTIF de 4 semaines au format STOCKÉ (`plan:week:<tag>` compacté, `app:stammdaten`), même forme que
// la prod : sert aux bancs (L4 sur données réelles, performance 16.4) et à l'essai à blanc du lecteur nurLesend.
// Aucun nom réel : « Testperson 001 », « Baustelle 01 ». Générateur déterministe (graine fixe).

const FUNKTIONEN = ["100 SI", "150 SA", "300 SAS"];
const pad = (n, l = 2) => String(n).padStart(l, "0");
const plus = (iso, n) => { const [y, m, d] = iso.split("-").map(Number); const t = new Date(Date.UTC(y, m - 1, d + n)); return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`; };
const tagLabel = (mo) => { const so = plus(mo, 6); return `${mo.slice(8)}.${mo.slice(5, 7)}-${so.slice(8)}.${so.slice(5, 7)}.${so.slice(2, 4)}`; };

function zufall(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; }; }

/**
 * @param o.standorte  Baustellen (chacune : un Kasten de jour 06–14 et un de nuit 22–06)
 * @param o.wochen     nombre de semaines (lundi `montag0`)
 * @param o.tage       jours planifiés par semaine (0 = lundi)
 * @param o.offen      part des postes laissés ouverts
 * @param o.reserve    personnes libres par fonction
 */
export function welt4Wochen({ standorte = 20, wochen = 4, tage = [0, 1, 2, 3, 4], offen = 0.08, reserve = 8, montag0 = "2026-11-23", seed = 7 } = {}) {
  const rnd = zufall(seed);
  const mitarbeiter = [];
  const pool = {};
  let n = 0;
  for (const f of FUNKTIONEN) {
    pool[f] = [];
    for (let i = 0; i < standorte * 2 + reserve; i += 1) {
      n += 1;
      const p = { id: `ma-${pad(n, 3)}`, name: `Testperson ${pad(n, 3)}`, kuerzel: `TP${pad(n, 3)}` };
      mitarbeiter.push(p); pool[f].push(p);
    }
  }
  const wochenWerte = [];
  for (let w = 0; w < wochen; w += 1) {
    const mo = plus(montag0, 7 * w);
    const blocks = [];
    for (let s = 0; s < standorte; s += 1) {
      for (const [schicht, uhr] of [[0, "06:00-14:00"], [1, "22:00-06:00"]]) {
        const titel = `Baustelle ${pad(s + 1)}`;
        const d = Array.from({ length: 7 }, (_, t) => (tage.includes(t) ? [uhr, "Kunde A", "", "", "", "", ""] : null));
        const p = FUNKTIONEN.map((f) => {
          const wer = pool[f][s * 2 + schicht];               // une personne attitrée par Kasten et par fonction
          return Array.from({ length: 7 }, (_, t) => {
            if (!tage.includes(t)) return null;
            if (rnd() < offen) return [f, "", "", "", "", ""];   // poste ouvert : fonction sans nom
            return [f, wer.name, "", "", wer.id, ""];
          });
        });
        blocks.push({ a: "", rn: "", t: Array(7).fill(titel), d, p, sl: FUNKTIONEN.map((f) => ({ funktion: f, anzahl: 1 })) });
      }
    }
    wochenWerte.push({ tag: tagLabel(mo), monday: `${mo}T00:00:00.000Z`, blocks });
  }
  return { wochen: wochenWerte, stammdaten: { mitarbeiter }, von: montag0, bis: plus(montag0, 7 * wochen - 1) };
}
