// ============================================================
//  AUTO-KOMM · HOTFIX (14.12.2026) — clé hotfix:projekte_lv_zuordnung_1214 (carte « ZWILLING · PROJEKTE »).
//  LE CAS DE LA PROD, reproduit avec des DONNÉES INVENTÉES : un projet du Nachtrag-Modell dont le LV chiffre des heures
//  par groupe (pool 01.01 Sicherungsaufsicht, pool 01.02 Sicherungspersonal, Zulage 03.02), Soll saisi 150 et 100 seulement
//  (la saisie tirée du LV). Au plan des 4 semaines : 325 BÜP, 375 HIB (pool 01.02) et 250 BAE (Zulage).
//   ① AUS (absente / « aus » / « AN ») : la carte d'hier — « 3 geplante Funktionen stehen nicht im LV » (le faux rouge) ;
//   ② AN : les trois sont au LV → carte calme ;
//   ③ AN : une fonction sans position (425) et 300 SAS (hors pool sous funktion:sas_infrago_1213) restent signalées ;
//   ④ AN : une clé saisie avec son sigle (« 100 SI ») vaut le code 100 ; sans Soll saisi : rien inventé ;
//   ⑥ AN (2e correctif) : une Schicht « Ausfallschicht » ou « Storniert » ne compte pas (règle de projektIst).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

const HEUTE = "2026-12-13";
const KEY = "hotfix:projekte_lv_zuordnung_1214";
const SAS = "funktion:sas_infrago_1213";

/** Une semaine de plan : une Schicht par jour (d = index du jour), Baustelle rattachée par la ANr. */
const woche = (monday, tagLabel, fnJeTag, statusJeTag = []) => ({
  tag: tagLabel, monday,
  blocks: [{
    titles: Array.from({ length: 7 }, (_, i) => (fnJeTag[i] ? "Baustelle Ost (erfunden)" : "")),
    days: Array.from({ length: 7 }, (_, i) => ({ status: fnJeTag[i] ? (statusJeTag[i] || "Geplant") : "", uhrzeit: fnJeTag[i] ? "07:00-17:00" : "", anr: fnJeTag[i] ? "9001" : "" })),
    pers: [{ perDay: Array.from({ length: 7 }, (_, i) => (fnJeTag[i] ? { funktion: fnJeTag[i], gemeldet: `Person ${i} (erfunden)` } : {})) }],
  }],
});
const POS = (nr, einheit, menge, kurztext) => ({ nr, einheit, mengeLV: menge, mengeNT: 0, preis: null, kurztext });
const PROJEKT = {
  id: "p-ost", titel: "Projekt Ost (erfunden)", kunde: "Kunde B (erfunden)", anrs: ["9001"], nachtragModell: true,
  zeitraum: { von: "2026-12-01", bis: "2027-12-31" },
  sollStunden: { 150: 1375, 100: 875 },
  lose: [{ positionen: [POS("01.01.0010", "h", 1375, "[h] Einsatz Sicherungsaufsicht"), POS("01.02.0010", "h", 875, "[h] Einsatz Sicherungspersonal"), POS("03.02.0010", "Tag", 40, "Zulage Bahnerdungsberechtigter")] }],
};
// lundi 14.12 : 100 (au Soll) ; mardi : 325 BÜP ; mercredi : 375 HIB ; jeudi : 250 BAE ; vendredi : 150 (au Soll)
const WEEKS = [woche("2026-12-14", "14.12-20.12.26", ["100 SI", "325 BÜP", "375 HIB", "250 BAE", "150 SA", "", ""])];

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
  return import("../verhalten/projekteZwilling.js");
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("hotfix:projekte_lv_zuordnung_1214 — fonctions d'un groupe du LV, pas « nicht im LV »", () => {
  it("① AUS : le faux rouge d'aujourd'hui, identique pour clé absente, « aus » et « AN »", async () => {
    const roh = [];
    for (const v of [undefined, "aus", "AN", ""]) {
      const Z = await lade({ [SAS]: "an", ...(v === undefined ? {} : { [KEY]: v }) });
      const f = Z.funktionAusserhalbLv({ weeks: WEEKS, projekt: PROJEKT, heute: HEUTE });
      expect(f.map((x) => x.code)).toEqual(["325", "375", "250"]);
      const b = Z.projekteBefund({ projekte: [PROJEKT], weeks: WEEKS, heute: HEUTE });
      expect(b.titel).toBe("3 geplante Funktionen stehen nicht im LV");
      roh.push(JSON.stringify({ f, b: { ...b, zeilen: b.zeilen.map(({ projekt, ...z }) => z) } }));
    }
    expect(new Set(roh).size).toBe(1);
  });

  it("② AN : 325, 375 (pool 01.02) et 250 (Zulage 03.02) sont au LV — carte calme", async () => {
    const Z = await lade({ [SAS]: "an", [KEY]: "an" });
    expect(Z.funktionAusserhalbLv({ weeks: WEEKS, projekt: PROJEKT, heute: HEUTE })).toEqual([]);
    const b = Z.projekteBefund({ projekte: [PROJEKT], weeks: WEEKS, heute: HEUTE });
    expect(b.ruhig).toBe(true);
    expect(b.zahlen.find((z) => z.text === "Funktion außerhalb LV").n).toBe(0);
  });

  it("③ AN : une vraie alerte reste — 425 sans position, 300 SAS hors pool (funktion:sas_infrago_1213)", async () => {
    const weeks = [woche("2026-12-14", "14.12-20.12.26", ["325 BÜP", "425", "300 SAS", "", "", "", ""])];
    const Z = await lade({ [SAS]: "an", [KEY]: "an" });
    expect(Z.funktionAusserhalbLv({ weeks, projekt: PROJEKT, heute: HEUTE }).map((x) => x.code)).toEqual(["425", "300"]);
    expect(Z.projekteBefund({ projekte: [PROJEKT], weeks, heute: HEUTE }).titel).toBe("2 geplante Funktionen stehen nicht im LV");
  });

  it("④ AN : « 100 SI » saisi vaut 100 ; projet hors Nachtrag-Modell : seuls ses codes ; sans Soll : rien inventé", async () => {
    const einfach = { id: "p-w", titel: "Projekt West (erfunden)", anrs: ["9001"], sollStunden: { "100 SI": 40 } };
    const weeks = [woche("2026-12-14", "14.12-20.12.26", ["100 SI", "325 BÜP", "", "", "", "", ""])];
    const aus = await lade({});
    expect(aus.funktionAusserhalbLv({ weeks, projekt: einfach, heute: HEUTE }).map((x) => x.code)).toEqual(["100", "325"]);   // hier : la clé « 100 SI » ne valait pas 100
    const an = await lade({ [KEY]: "an" });
    expect(an.funktionAusserhalbLv({ weeks, projekt: einfach, heute: HEUTE }).map((x) => x.code)).toEqual(["325"]);
    expect(an.funktionAusserhalbLv({ weeks, projekt: { ...PROJEKT, sollStunden: {} }, heute: HEUTE })).toEqual([]);
  });

  it("une ligne existante complétée, l'import en fin de la dernière ligne ; aucun montant lu", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync(new URL("../verhalten/projekteZwilling.js", import.meta.url), "utf8").split("\n");
    expect(src[28]).toContain("const lv = lvCodesFuer(projekt, new Set(Object.keys((projekt && projekt.sollStunden) || {})");
    expect(src[38]).toContain("|| !gehoertZuProjekt(projekt, e) || !lvSchichtZaehlt(e)) continue;");
    expect(src.length).toBe(127);
    expect(src[125]).toMatch(/bahnerder: "Bahnerder" \}\); import \{ lvCodesFuer, lvSchichtZaehlt \} from "\.\/projekteLvZuordnung\.js";$/);
    const neu = readFileSync(new URL("../verhalten/projekteLvZuordnung.js", import.meta.url), "utf8");
    expect(neu).not.toMatch(/€|betrag/i);
  });

  it("⑥ AN : Ausfall et stornierte ne comptent pas — AUS : signalées comme hier", async () => {
    // lundi 425 Ausfallschicht ; mardi 425 Storniert ; mercredi 425 planifiée (la seule qui compte)
    const weeks = [woche("2026-12-14", "14.12-20.12.26", ["425", "425", "425", "", "", "", ""], ["Ausfallschicht", "Storniert", "Geplant"])];
    const aus = await lade({ [SAS]: "an" });
    expect(aus.funktionAusserhalbLv({ weeks, projekt: PROJEKT, heute: HEUTE }).map((x) => [x.code, x.n, x.erste])).toEqual([["425", 3, "2026-12-14"]]);
    const an = await lade({ [SAS]: "an", [KEY]: "an" });
    expect(an.funktionAusserhalbLv({ weeks, projekt: PROJEKT, heute: HEUTE }).map((x) => [x.code, x.n, x.erste])).toEqual([["425", 1, "2026-12-16"]]);
    const nurAusfall = [woche("2026-12-14", "14.12-20.12.26", ["425", "425", "", "", "", "", ""], ["Ausfallschicht", "Storniert"])];
    expect(an.funktionAusserhalbLv({ weeks: nurAusfall, projekt: PROJEKT, heute: HEUTE })).toEqual([]);
    expect(an.projekteBefund({ projekte: [PROJEKT], weeks: nurAusfall, heute: HEUTE }).ruhig).toBe(true);
  });
});
