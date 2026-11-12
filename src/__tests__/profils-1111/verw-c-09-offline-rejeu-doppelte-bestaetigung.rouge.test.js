// ============================================================
//  PR-verw-c-09 (M2.p-verw-c, 11.11.2026) — ROUGE VOULU. Prio haute : double attribution.
//  File hors ligne rejouée : la fusion à trois voies unit les listes par `id` et ne rejoue AUCUNE règle du métier.
//
//  ① A lit state:fahrgemeinschaften (vide), puis perd le réseau.
//  ② A confirme une Fahrgemeinschaft (Anton + Bruno, 10.08) : l'écriture attend dans la file, l'écran dit « Bestätigt ».
//  ③ B, en ligne, confirme une AUTRE Fahrgemeinschaft avec Bruno le même jour.
//  ④ A retrouve le réseau : `ausstandSenden()` rend « gesendet », sans conflit ni mise de côté.
//  Obtenu : Bruno dans 2 Fahrgemeinschaften « Bestätigt » le même jour — ce que `pruefeKollision`
//  (src/modules/fahrgemeinschaft/repository.js:1670) refuse en ligne. Attendu : 1 seule ; la saisie de A est
//  mise de côté (« ausstehend — bitte prüfen ») avec son motif.
//  Même mécanisme (lu, non joué) : fuhrpark.zuordnen → deux périodes ouvertes sur un véhicule ;
//  kraftstoff.annehmen → deux transactions pour une Anfrage.
//
//  Cause : src/lib/storage.js:2369-2386 (`zusammenfuehrenUndSenden` → `dreiWegeZusammenfuehren`) ; `h2ParkGrund`
//  (:2985) ne gare pas ce cas.
//  À verdir : une porte « nachPruefung(key, fusion, serveur) » que le module annonce (comme `zeilenTuerSetzen`) :
//  elle rend un motif quand la fusion viole une règle d'unicité ; le rejeu gare alors l'entrée (file « beiseite »,
//  visible dans « Ausstehende Änderungen ») au lieu de l'envoyer. Première règle : pruefeKollision de fahrgemeinschaft.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const TUNNEL = () => new TypeError("Failed to fetch");
function stubWelt() {
  const lager = new Map(); const ver = new Map(); let wirft = null;
  const teamSpeicher = { kontoId: () => "k1", sitzungBeenden() {},
    async get(k) { if (wirft) throw wirft; return lager.has(k) ? { value: lager.get(k), version: ver.get(k) || 1, da: true } : null; },
    async set(k, v, erw) { if (wirft) throw wirft;
      if (erw && erw.v != null && lager.has(k) && erw.v !== (ver.get(k) || 1)) { const f = new Error("Kollision"); f.kollision = true; throw f; }
      lager.set(k, v); ver.set(k, (ver.get(k) || 1) + 1); return { version: ver.get(k) }; },
    subscribe() { return () => {}; } };
  return { lager, ver, teamSpeicher, wirf: (e) => { wirft = e; }, heile: () => { wirft = null; } };
}
function stubLS() { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } }; }
const FG = (o = {}) => ({ datum: "2026-08-10", baustelle: "Frankfurt West", uhrzeit: "07:00",
  fahrer: { maId: "ma-a", name: "Anton" }, fahrzeugId: "fz-a", fahrzeugArt: "dienst", kennzeichen: "DA-AB 1", plaetze: 4,
  mitfahrer: [{ maId: "ma-b", name: "Bruno", umweg: 4 }], kmReferenz: 264, kmFahrgemeinschaft: 92, kmErsparnis: 172, liter: 14.6, betrag: 26.32,
  score: { summe: 50, stufe: "Gut geeignet", punkte: [] }, ...o });

describe("PR-verw-c-09 · rejeu de la file hors ligne : la règle « une personne, une Fahrgemeinschaft par jour » saute", () => {
  let welt, S, repo;
  beforeEach(async () => {
    welt = stubWelt(); vi.stubGlobal("window", {}); vi.stubGlobal("localStorage", stubLS()); vi.resetModules();
    S = await import("../../lib/storage.js"); S.setDemo(false); window.storage = welt.teamSpeicher;
    repo = await import("../../modules/fahrgemeinschaft/repository.js");
    for (const n of ["warn", "info", "error"]) vi.spyOn(console, n).mockImplementation(() => {});
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  it("après le rejeu, Bruno n'est que dans UNE Fahrgemeinschaft « Bestätigt » le 10.08", async () => {
    welt.lager.set(repo.FAHRGN_KEY, JSON.stringify({ fahrgemeinschaften: [] }));
    expect(await repo.fahrgemeinschaftenRepository.liste()).toEqual([]);                                  // ①
    welt.wirf(TUNNEL());
    const a = await repo.fahrgemeinschaftenRepository.bestaetigen(FG(), "EL-A");                           // ②
    expect(a.status, "témoin : hors ligne, le geste rend « Bestätigt »").toBe("Bestätigt");
    welt.lager.set(repo.FAHRGN_KEY, JSON.stringify({ fahrgemeinschaften: [{ ...FG({ fahrer: { maId: "ma-d", name: "Dieter" }, baustelle: "Mainz" }), id: "fg-B", status: "Bestätigt", ts: "2026-08-09T10:00:00.000Z" }] }));
    welt.ver.set(repo.FAHRGN_KEY, 2);                                                                      // ③
    welt.heile();
    await S.ausstandSenden();                                                                              // ④
    const ende = JSON.parse(welt.lager.get(repo.FAHRGN_KEY)).fahrgemeinschaften;
    const brunoBestaetigt = ende.filter((x) => x.status === "Bestätigt" && x.datum === "2026-08-10" && (x.mitfahrer || []).some((m) => m.maId === "ma-b")).length;
    expect(brunoBestaetigt, "mesuré aujourd'hui : 2").toBe(1);
  });
});
