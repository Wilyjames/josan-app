// AU-10.C12 (audit du 22.12) — R04 et R07 REJOUÉS SUR LEUR JEU D'ORIGINE. Le concept V2 (§3.4, source S24) les a vus sur le banc
// du 27.11 bâti avec src/lib/zwilling/__tests__/_musterstadt-welt.js. Ce monde est resté le même à l'octet depuis e81c9f001b ; il
// est inventé d'origine (chaque nom finit en « Muster » ou « Beispiel ») : rien à anonymiser. Les dates du banc du 27.11 lui-même
// ne sont pas gardées dans le dépôt : ici, le cas décrit par le concept (R04, R07), posé dans ce monde.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { prodAn, aufraeumen } from "./_stadt.js";
import { machbarkeit } from "../../lib/zwilling/machbarkeit.js";
import { welt, NAECHTE } from "../../lib/zwilling/__tests__/_musterstadt-welt.js";
import { emptyBlock } from "../../lib/woche.js";

beforeEach(() => prodAn());
afterEach(aufraeumen);
const quelle = new URL("../../lib/zwilling/__tests__/_musterstadt-welt.js", import.meta.url);
const blob = (s) => createHash("sha1").update(`blob ${Buffer.byteLength(s)}\0`).update(s).digest("hex");

it("le jeu d'origine est intact", () => { expect(blob(readFileSync(quelle, "utf8"))).toBe("e976b3e4f1fd5ca45661b97e1f872490db09a16c"); });

/** Hans Beispiel travaille `iso` 14–22 Uhr à Beispieldorf ; Musterstadt le demande le lendemain, 6–14 Uhr. */
function r04(iso, morgen) {
  const w = welt(), lokal = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); }, montag = (s) => { const d = lokal(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; };
  const b = emptyBlock(), d = (lokal(iso).getDay() + 6) % 7; b.titles = Array(7).fill("Beispieldorf"); b.days[d] = { ...b.days[d], uhrzeit: "14:00-22:00", kunde: "Beispielkunde" };
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({})) }]; b.pers[0].perDay[d] = { gemeldet: "Hans Beispiel", funktion: "100 SI" };
  const M = [...new Set([iso, morgen].map((s) => montag(s).toISOString()))];
  w.weeks = M.map((m, i) => ({ tag: `W${i}`, monday: m, blocks: m === montag(iso).toISOString() ? [b] : [] }));
  w.auftrag = { ...w.auftrag, naechte: [morgen], uhrzeit: "06:00-14:00", funktionen: [{ code: "100", anzahl: 1 }] }; w.verf = { "ma-hans": { [morgen]: "ja" } };
  const n = machbarkeit(w).zeilen.find((z) => z.art === "funktion").naechte[0], aus = n.ausgeschlossen.find((x) => x.name === "Hans Beispiel");
  return aus ? aus.grund : n.mobilisierbar.includes("Hans Beispiel") ? "frei" : "?";
}
describe("R04 : 8 heures de repos seulement", () => {
  const MITTE = ["2026-10-13", "2026-10-14"], GRENZE = ["2026-10-18", "2026-10-19"];
  it("clés de la prod : dimanche–lundi refusé pour la même raison que mardi–mercredi", () => { const m = r04(...MITTE); expect(m).toBe("arbzg_ruhe"); expect(r04(...GRENZE)).toBe(m); });
  it("sans la clé hotfix:ruhe_wochengrenze_1215 : l'écart du 27.11 revient (« frei » le lundi)", () => { prodAn({ "hotfix:ruhe_wochengrenze_1215": "aus" }); expect(r04(...MITTE)).toBe("arbzg_ruhe"); expect(r04(...GRENZE)).toBe("frei"); });
});

/** L'Auftrag A-MUSTER-42 prolongé à 90 nuits ; la Pension Beispiel coûte 250 € pour 5 nuits, donc 50 € la nuit. */
function r07() {
  const w = welt(), angebot = w.unterkuenfte.entscheidungen[0]; expect(angebot.kostenEuro / angebot.naechte).toBe(50);
  const { naechte, ...rest } = w.auftrag; expect(naechte).toEqual(NAECHTE);
  w.auftrag = { ...rest, von: "2026-10-12", bis: "2027-01-09", funktionen: [{ code: "100", anzahl: 1 }], wirtschaft: { ...rest.wirtschaft, preisProNachtEuro: 50 } }; w.unterkuenfte.entscheidungen = [];
  const r = machbarkeit(w).wirtschaft; return [r.naechteJeKopf, r.spalten.unterkunft.zeilen.find((z) => z.feld === "uebernachtung").posten.wert];
}
describe("R07 : 90 nuits à 50 € pour une personne", () => {
  it("fix:naechte_voll_1222 AN : 90 nuits, 4 500 €", () => { prodAn({ "fix:naechte_voll_1222": "an" }); expect(r07()).toEqual([90, 4500]); });
  it("clé AUS : l'écart du 27.11, 62 nuits, 28 de moins, 1 400 € de moins", () => { const [n, e] = r07(); expect([n, e]).toEqual([62, 3100]); expect([90 - n, 4500 - e]).toEqual([28, 1400]); });
});
