// SIMKERN 1222 — la taille réelle : 110 personnes, 56 Schichten. Borne large (machine de test partagée) : le calcul doit rester un geste.
import { it, expect, beforeAll, afterAll } from "vitest";
import { _readFromFuerBank } from "../../../../../../data/backendFlag.js";
import { rechnen } from "../index.js";
import { firmaRechnen } from "../firma.js";
import { kasten, KARTE, TAG, MO, FR } from "./_woche.js";
beforeAll(() => _readFromFuerBank(KARTE)); afterAll(() => _readFromFuerBank({}));
export function grosserStand(n = 110) {
  const ids = Array.from({ length: n }, (_, i) => `m${String(i).padStart(3, "0")}`), tage = Array.from({ length: 9 }, (_, i) => new Date(Date.UTC(2026, 11, 20 + i)).toISOString().slice(0, 10));
  const blocks = Array.from({ length: 11 }, (_, b) => kasten(`Bau ${b}`, [0, 1, 2, 3, 4].map((d) => [d, b % 2 ? "06:00-14:00" : "22:00-06:00"]), [["SIPO", ids[b * 4]], ["SIPO", ids[b * 4 + 1]], ["SAKRA", ids[b * 4 + 2]]], [{ funktion: "SIPO", anzahl: 2 }, { funktion: "SAKRA", anzahl: 1 }]));
  blocks.push(kasten("Bau X", [[5, "08:00-16:00"]], [["SIPO", ids[50]]], [{ funktion: "SIPO", anzahl: 1 }]));
  return { weeks: [{ tag: TAG, monday: "2026-12-21T11:00:00.000Z", blocks }], week: null, sd: { mitarbeiter: ids.map((id) => ({ id, name: `Person ${id}`, kuerzel: id })) }, verf: Object.fromEntries(ids.map((id) => [id, Object.fromEntries(tage.map((t) => [t, "ja"]))])), antraege: [],
    qualis: ids.flatMap((maId, i) => [{ maId, name: "Prüfungsschein SIPO", ablauf: "2027-12-31" }, ...(i % 3 ? [] : [{ maId, name: "Prüfungsschein SAKRA", ablauf: "2027-12-31" }])]), maDokumente: [], dokumentTypen: [], schulungen: [] };
}
it("3 malades + un Auftrag sur 110 × 56 : complet, sous 5 s ; une seule absence, sous 2,5 s", () => {
  const stand = grosserStand(), messen = (e) => { const t = performance.now(), r = rechnen({ stand, heute: MO }, e); return { r, ms: performance.now() - t }; };
  messen([]);
  const a = messen([{ art: "krank", personId: "m000", von: MO }]), b = messen([...["m000", "m005", "m010"].map((personId) => ({ art: "krank", personId, von: MO })), { art: "auftrag_neu", baustelle: "Neu", tage: [FR], von: "06:00", bis: "14:00", posten: [{ funktion: "SIPO", anzahl: 2 }] }]);
  expect([a.r.lage.vorher.schichten, a.r.summe.minuten]).toEqual([56, 5 * 3 * 450]);
  expect(b.r.summe.minuten).toBe(3 * 5 * 3 * 450 + 2 * 450);
  expect(b.r.optionen[0].minutenOffen).toBe(0);
  if (process.env.SIMKERN_MASS) process.stderr.write(`TEMPO eine ${Math.round(a.ms)} ms, vier ${Math.round(b.ms)} ms\n`);
  expect(a.ms).toBeLessThan(2500); expect(b.ms).toBeLessThan(5000);
}, 30000);
it("l'entreprise entière avec 20 places vides sur 110 × 56 : une réponse, sous 8 s", () => {
  const stand = grosserStand(); let leer = 0;
  // Bau 0 à 3 : la SAKRA n'est inscrite aucun des 5 jours → 20 Schichten de 3 personnes ouvertes
  for (const b of stand.weeks[0].blocks.slice(0, 4)) { b.pers[2] = { perDay: b.pers[2].perDay.map((z) => (z.funktion ? (leer += 1, { funktion: z.funktion }) : z)) }; }
  const t = performance.now(), f = firmaRechnen({ stand, heute: MO }), ms = performance.now() - t;
  expect([leer, f.heute.minutenOffen]).toEqual([20, 20 * 3 * 450]);
  expect(f.danach.minutenOffen + f.plan.minutenGerettet).toBe(20 * 3 * 450);
  expect(f.engpaesse.reduce((n, x) => n + x.minuten, 0)).toBe(f.danach.minutenOffen);
  expect(["ja_mit_plan", "nein", "unklar"]).toContain(f.antwort);
  if (process.env.SIMKERN_MASS) process.stderr.write(`TEMPO Firma ${Math.round(ms)} ms, ${f.antwort}, ${f.danach.minutenOffen} offen, ${f.satz}\n`);
  expect(ms).toBeLessThan(8000);
}, 30000);

it("la vérification finale avec trois renforts supposés sur 110 × 56 : sous 5 s", async () => {
  const { endpruefung } = await import("../pruefen.js"), s = grosserStand(), w = s.weeks[0], t0 = performance.now();
  const leer = structuredClone(s); leer.weeks[0].blocks.slice(0, 3).forEach((b) => b.pers[0].perDay.forEach((z) => { if (z.maId) { delete z.maId; delete z.gemeldet; } }));
  const besetzung = leer.weeks[0].blocks.slice(0, 3).map((b, i) => { const d = b.days.findIndex((x) => x && x.uhrzeit); return { schichtId: `${w.tag}|${i}|${d}`, personId: `extern:${i}`, funktion: b.pers[0].perDay[d].funktion }; });
  const r = endpruefung({ stand: leer, heute: MO, jetzt: null }, { besetzung }), ms = performance.now() - t0;
  expect(r.je.length).toBe(3); expect(ms).toBeLessThan(5000); console.info(`endpruefung ${Math.round(ms)} ms`);
});
