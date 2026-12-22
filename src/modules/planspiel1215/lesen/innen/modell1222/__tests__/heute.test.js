// C2-PS-INTERIEURS-3 · 22.12.2026 — BANC des contenus d'aujourd'hui (heute.js) : chaque Ablauf du Katalog 1217 (hors Lohn) et chacun des signaux
// de signalPlan.js a un lieu et une pièce qui existe ; rien de ce que le bâtiment portait n'est perdu. Par le vrai chemin innenLesen.
import { describe, expect, it } from "vitest";
import { innenLesen } from "../../../../host/innen.js";
import { SIGNALE } from "../../../../../signale1216/signalPlan.js";
import KATALOG from "../../../ablaeufeKatalog1217.gen.json";
import { heuteErgaenzen, lieueVonSignal, lieuVonAblauf, RAUM } from "../heute.js";
import { raeumeVon } from "../_vertrag.js";
import { zumZeichnen } from "../uebernehmen.js";
import { basis, HEUTE } from "./_szene.js";

const ORTE = ["wochenplan", "baustelle", "berichte", "mitarbeiter", "projekte", "fuhrpark", "kraftstoff", "fahrgemeinschaft", "unterkunft", "material", "finanzen", "kommunikation", "verwaltung", "qm", "zwilling", "profil:einsatzleiter"];
const lesen = async (o) => (await innenLesen(o.startsWith("profil:") ? { domaene: "profil", ziel: o.slice(7) } : { domaene: o, ziel: null }, { profil: "chefin", heute: HEUTE, quellen: { ...basis(), katalog1217: true }, an: () => true })).modell.modell1222;

describe("les contenus d'aujourd'hui", () => {
  it("tout Ablauf sauf la Lohnabrechnung, tout signal, a un lieu", () => {
    for (const a of KATALOG.ablaeufe) expect(lieuVonAblauf(a) === null).toBe(a.profil === "lohn");
    for (const s of SIGNALE) expect(lieueVonSignal(s).length, s.typ).toBeGreaterThan(0);
    expect(SIGNALE).toHaveLength(117);
  });
  it("chaque lieu les montre dans une pièce qui existe, une seule fois", async () => {
    for (const o of ORTE) {
      const M = await lesen(o), da = new Set(M.achse.stufen.map((s) => s.id)), namen = M.inhalte.map((x) => `${x.art}|${x.name}`);
      for (const [, r] of RAUM[o]) expect(da.has(r), `${o}: ${r}`).toBe(true);
      for (const a of KATALOG.ablaeufe) if (lieuVonAblauf(a) === o) expect(namen, a.name).toContain(`ablauf|${a.name}`);
      for (const s of SIGNALE) if (lieueVonSignal(s).includes(o)) expect(namen, s.typ).toContain(`signal|${s.name}`);
      const fein = namen.filter((n) => /^(ablauf|signal)\|/.test(n)); expect(new Set(fein).size).toBe(fein.length);
      expect(M.inhalte.every((x) => da.has(x.stufe))).toBe(true);
      expect(raeumeVon(zumZeichnen(M)).reduce((n, r) => n + (r.inhalte || []).length, 0), o).toBe(M.inhalte.length);   // tout arrive dans les fiches des pièces
    }
  }, 60000);
  it("un signal d'avant prend son nom du jour et garde son compte ; ce qui n'a pas d'équivalent reste", () => {
    const alt = SIGNALE.find((s) => (s.vorher || []).some((v) => v.startsWith("regel:"))), code = alt.vorher.find((v) => v.startsWith("regel:")).slice(6);
    const M = heuteErgaenzen({ achse: { stufen: [{ id: "a" }] }, inhalte: [{ id: `signal:${code}`, art: "signal", name: "Früherer Name", stufe: "a", anzahl: 3 }, { id: "signal:unbekannt", art: "signal", name: "Nur früher", stufe: "a", anzahl: 1 }, { id: "g", art: "geste", name: "Tun", stufe: "a" }] }, "nirgends");
    expect(M.inhalte.map((x) => [x.name, x.anzahl])).toEqual([[alt.name, 3], ["Nur früher", 1], ["Tun", undefined]]);
  });
});
