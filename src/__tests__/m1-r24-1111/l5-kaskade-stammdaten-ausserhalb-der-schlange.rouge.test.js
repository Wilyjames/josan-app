// ============================================================
//  M1.r24 · lot 5 — LA CASCADE RÉÉCRIT `app:stammdaten` HORS DE SA FILE.
//
//  Toutes les portes des Stammdaten écrivent DANS `sSeriell("app:stammdaten")`
//  et relisent dedans (legacy/App.jsx `mutiereStammdaten`,
//  modules/verwaltung/mitarbeiterAnlegen.js). La cascade de suppression d'une
//  Baustelle lit le blob AU DÉBUT (`geladen`) et le réécrit ENTIER dans son
//  lot, par un `sSet` nu (lib/baustelleCascade.js, `schreibe("app:stammdaten",
//  …)` → `paarSchreiben`). L'audit material n°13 (27.10.2026) a réparé cette
//  faute pour `state:material` seul.
//
//  LE SCÉNARIO (le même que le banc audit-mat-13) : une mutation des
//  Stammdaten est EN VOL (elle a lu dans la file, elle va écrire) quand la
//  cascade passe. JUSTE : l'adresse saisie par le collègue reste ET l'adresse
//  de la Baustelle supprimée part.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet, sSeriell } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { emptyBlock } from "../../lib/woche.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen } from "../../lib/baustelleCascade.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

const KEY = "app:stammdaten";
const TAG = "26.10-01.11.26";
const WEG = "P-L5-WEG";
const NACHBAR = "P-L5-NACHBAR";
const warten = (ms) => new Promise((r) => { setTimeout(r, ms); });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "Person A", rolle: "Master" });
});

/** Une mutation des Stammdaten EN VOL : la forme de `mutiereStammdaten`
 *  (lecture fraîche DANS la file, écriture ensuite). */
function mutationImFlug(mutation) {
  let auf;
  const tor = new Promise((r) => { auf = r; });
  const lauf = sSeriell(KEY, async () => {
    const S = await sGet(KEY, null);
    await tor;
    await sSet(KEY, mutation(S || {}));
  });
  return { auf, lauf };
}

describe("lot 5 · la cascade écrit app:stammdaten DANS sa file", () => {
  it("l'adresse saisie par un collègue pendant la cascade reste, ET celle de la Baustelle supprimée part", async () => {
    const mk = (titel) => { const b = emptyBlock(); b.titles[0] = titel;
      b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Kunde A", anr: "A-L5", status: "Erfolgreich" }; return b; };
    const weeks = [{ tag: TAG, monday: "2026-10-26", blocks: [mk(WEG), mk(NACHBAR)] }];
    await sSet(KEY, { mitarbeiter: [], baustellenAdr: { [WEG]: "Wegstraße 1, 11111 Wegstadt" } });
    const flug = mutationImFlug((S) => ({ ...S,
      baustellenAdr: { ...(S.baustellenAdr || {}), [NACHBAR]: "Nachbarweg 2, 22222 Nachbarstadt" } }));
    const plan = baustellenLoeschplan(weeks, { weekTag: TAG, bi: 0 });
    const kaskade = baustelleSidecarsLoeschen(plan, { wer: "Person A", grund: "lot 5" });
    await Promise.race([kaskade.catch(() => {}), warten(300)]);
    flug.auf();
    await flug.lauf;
    await kaskade;
    const adr = ((await sGet(KEY, null)) || {}).baustellenAdr || {};
    expect(Object.keys(adr), "la saisie concurrente n'est pas écrasée").toContain(NACHBAR);
    expect(Object.keys(adr), "l'adresse de la Baustelle supprimée ne revient pas").not.toContain(WEG);
  });
});
