// ============================================================
//  27.10.2026 · AUDIT MATERIAL n°13 — DEUX ÉCRIVAINS DE `state:material`
//  LISAIENT ET RÉÉCRIVAIENT HORS DE LA FILE DU MAGASIN.
//
//  Toutes les portes du module écrivent DANS `sSeriell(MATERIAL_KEY)` et
//  relisent dedans (25.07 : « cinq enregistrements lancés ensemble n'en
//  laissaient qu'un »). Deux écrivains de la maison ne le faisaient pas :
//   · la cascade de suppression d'une Baustelle (`baustelleCascade.js`,
//     l. ~739 → ~821) lisait le magasin AU DÉBUT de la cascade et le
//     réécrivait dans son lot, beaucoup plus tard ;
//   · l'effacement des protocoles (`backup.js`, l. ~1417-1418) lisait puis
//     réécrivait `audit: []` hors file.
//  LE SCÉNARIO MESURÉ : une écriture du module est EN VOL (elle a lu, elle
//  va écrire — c'est une Ausgabe ordinaire, sérialisée par la file) au moment
//  où l'un des deux passe. Les deux écritures s'écrasent l'une l'autre : soit
//  l'Ausgabe disparaît, soit la cascade (ou la purge) est défaite par
//  l'Ausgabe qui réécrit le magasin d'avant. Ici, l'Ausgabe gagne, et les
//  mouvements du chantier supprimé RÉAPPARAISSENT ; l'audit purgé revient.
//
//  LA RÈGLE : la transformation passe DANS `sSeriell("state:material", …)`
//  et relit le magasin À L'INTÉRIEUR — la file ne sert à rien si l'on y
//  porte l'instantané d'avant (storage.js, `sSeriell`).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet, sSeriell } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { emptyBlock } from "../../../lib/woche.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen } from "../../../lib/baustelleCascade.js";
import { adminProtokolleLoeschen } from "../../../lib/backup.js";
import { _resetDemo } from "../../notifications/repository.js";

const KEY = "state:material";
const TAG = "26.10-01.11.26";
const WEG = "P-AUDIT13-WEG";
const NACHBAR = "P-AUDIT13-NACHBAR";
const warten = (ms) => new Promise((r) => { setTimeout(r, ms); });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Master" });
});

/** Une écriture du module EN VOL : elle a lu le magasin dans la file, et
 *  n'écrira qu'à l'ouverture du `tor`. C'est la forme exacte d'une porte du
 *  repository (`seriellesRepository`) qui attend son propre await. */
function ausgabeImFlug(neu) {
  let auf;
  const tor = new Promise((r) => { auf = r; });
  const lauf = sSeriell(KEY, async () => {
    const S = await sGet(KEY, null);
    await tor;
    await sSet(KEY, { ...S, bewegungen: [...(S.bewegungen || []), neu] });
  });
  return { auf, lauf };
}
const art = { id: "art-audit-13", name: "AUDIT-Leitkegel", kategorie: "absperrung", einheit: "Stück",
  bestand: 20, mindest: 0, preis: 14 };
const aus = (id, baustelle, ts, menge = 2) => ({ id, artikelId: art.id, typ: "ausgabe", menge, baustelle,
  wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil", uebergabeArt: "direkt", ts });
const rueck = (id, baustelle, ts, menge = 2) => ({ id, artikelId: art.id, typ: "rueckgabe", menge, baustelle,
  wer: "Bertil", zustand: "einsatzbereit", ts });

describe("Audit n°13 · la cascade et la purge écrivent le magasin DANS sa file", () => {
  it("cascade : l'Ausgabe en vol sur le chantier voisin reste, ET le chantier supprimé part", async () => {
    const mk = (titel) => { const b = emptyBlock(); b.titles[0] = titel;
      b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-13", status: "Erfolgreich" }; return b; };
    const weeks = [{ tag: TAG, monday: "2026-10-26", blocks: [mk(WEG), mk(NACHBAR)] }];
    await sSet(KEY, { inventar: [art], rueckgaben: [], audit: [], vorschlagEntscheidungen: {},
      bewegungen: [aus("b-weg-aus", WEG, "2026-10-26T06:00:00.000Z"), rueck("b-weg-rueck", WEG, "2026-10-26T14:00:00.000Z")] });
    const flug = ausgabeImFlug(aus("b-nachbar-aus", NACHBAR, "2026-10-27T06:00:00.000Z"));
    const plan = baustellenLoeschplan(weeks, { weekTag: TAG, bi: 0 });
    const kaskade = baustelleSidecarsLoeschen(plan, { wer: "le propriétaire", grund: "Audit n°13" });
    await Promise.race([kaskade.catch(() => {}), warten(300)]);
    flug.auf();
    await flug.lauf;
    await kaskade;
    const ids = ((await sGet(KEY, null)).bewegungen || []).map((b) => b.id);
    expect(ids, "l'Ausgabe concurrente n'est pas écrasée").toContain("b-nachbar-aus");
    expect(ids, "la position soldée du chantier supprimé est bien partie").not.toContain("b-weg-aus");
    expect(ids).not.toContain("b-weg-rueck");
  });

  it("purge des protocoles : l'Ausgabe en vol reste, ET l'audit du module est vide", async () => {
    await sSet(KEY, { inventar: [art], rueckgaben: [], vorschlagEntscheidungen: {},
      bewegungen: [aus("b-alt", NACHBAR, "2026-10-26T06:00:00.000Z")],
      audit: [{ id: "a-alt", aktion: "ausgabe_gebucht", ts: "2026-10-26T06:00:00.000Z" }] });
    const flug = ausgabeImFlug(aus("b-neu", NACHBAR, "2026-10-27T06:00:00.000Z"));
    const purge = adminProtokolleLoeschen({ rolle: "master", wer: "le propriétaire", grund: "Audit n°13" });
    await Promise.race([purge.catch(() => {}), warten(300)]);
    flug.auf();
    await flug.lauf;
    await purge;
    const S = await sGet(KEY, null);
    expect(S.bewegungen.map((b) => b.id), "l'Ausgabe concurrente n'est pas écrasée").toContain("b-neu");
    expect(S.audit, "la purge n'est pas défaite par l'écriture concurrente").toEqual([]);
  });
});
