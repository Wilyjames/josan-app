// ============================================================
//  23.11.2026 · n°606, défaut D3-16 — les refus « mois clos » du Fuhrpark (fuhrpark/repository.js, `monatsWache`)
//  sortaient translittérés : « Ereignis loeschen … nicht mehr moeglich … oeffnen ». Les autres modules
//  (material, la seconde copie du Fuhrpark) écrivent les trémas.
//  Clé fuhrpark:d3_16_1123 (AUS par défaut, "an" seul allume) : sous AN, le refus porte les trémas ; AUS (témoin) :
//  le texte d'aujourd'hui. Rien d'autre ne change : le refus a lieu, le magasin reste intact.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
const S = await import("../../lib/storage.js");
const { schalterLeserSetzen } = await import("../../lib/schalterKarte.js");
const { ABSCHLUSS_KEY } = await import("../../modules/abschluss/repository.js");
const { fuhrparkRepository, FUHRPARK_KEY } = await import("../../modules/fuhrpark/repository.js");
S.setDemo(true);

const M = "2026-11";
const KEY = "fuhrpark:d3_16_1123";
const zu = () => S.sSet(ABSCHLUSS_KEY, { [M]: { monat: M, status: "geschlossen", akteur: "Erfunden", am: "2026-12-03T09:00:00.000Z" } });
const karte = (an) => schalterLeserSetzen(() => (an ? { [KEY]: "an" } : {}));
beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; });
afterEach(() => schalterLeserSetzen(null));

const FAELLE = [
  { tor: "ereignisLoeschen", was: "Ereignis", feld: "ereignisse",
    magasin: { fahrzeuge: [{ id: "kfz-e1" }], ereignisse: [{ id: "e1", fahrzeugId: "kfz-e1", art: "unfall", datum: "2026-11-12" }] }, arg: { id: "e1", grund: "Erfunden" } },
  { tor: "kfzKostenLoeschen", was: "Kfz-Kosten", feld: "kfzKosten",
    magasin: { fahrzeuge: [{ id: "kfz-e1" }], kfzKosten: [{ id: "k1", fahrzeugId: "kfz-e1", art: "reparatur", betrag: 1, datum: "2026-11-12" }] }, arg: { id: "k1", grund: "Erfunden" } },
  { tor: "versicherungLoeschen", was: "Versicherung", feld: "versicherungen",
    magasin: { fahrzeuge: [{ id: "kfz-e1" }], versicherungen: [{ id: "v1", fahrzeugId: "kfz-e1", gesellschaft: "Erfunden", von: "2026-11-01", bis: "2026-11-30" }] }, arg: { id: "v1", grund: "Erfunden" } },
];
async function refus(f) {
  await zu(); await S.sSet(FUHRPARK_KEY, f.magasin);
  let msg = null;
  try { await fuhrparkRepository[f.tor]({ ...f.arg, rolle: "fuhrpark" }); } catch (e) { msg = e && e.message; }
  const apres = await S.sGet(FUHRPARK_KEY, null);
  return { msg, reste: (apres[f.feld] || []).length };
}

describe("D3-16 · refus mois clos du Fuhrpark", () => {
  for (const f of FAELLE) {
    it(`AN : ${f.tor} refuse avec les trémas, magasin intact`, async () => {
      karte(true);
      const r = await refus(f);
      expect(r.msg).toBe(`Monat ${M} ist geschlossen — ${f.was} löschen nicht mehr möglich. Erst den Monatsabschluss öffnen.`);
      expect(r.reste).toBe(1);
    });
    it(`AUS (témoin) : ${f.tor} — le texte d'aujourd'hui`, async () => {
      karte(false);
      const r = await refus(f);
      expect(r.msg).toBe(`Monat ${M} ist geschlossen — ${f.was} loeschen nicht mehr moeglich. Erst den Monatsabschluss oeffnen.`);
      expect(r.reste).toBe(1);
    });
  }
});
