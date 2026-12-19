// ============================================================
//  A15 (QUELLEN, 19.12.2026) — la version d'une Bestätigung, lue côté client. Clé fix:bestaetigung_version_1219 (AUS).
//  ① clé AUS → null (rien affiché, app d'avant) ; ② les 4 stands depuis des statuts ; ③ jamais de motif ni de valeur ;
//  ④ chaîne réelle : la porte de confirmation (schichtBestaetigen) puis le juge du client (wochenStatus) — confirmée puis
//     Baustelle déplacée → « älter · geändert: Baustelle » ; ⑤ « nicht gelesen » plutôt que 0.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../../lib/verlauf.js";
import { emptyBlock, weekEinsaetze } from "../../../../lib/woche.js";
import { bestaetigungRepository } from "../../../bestaetigung/repository.js";
import { schichtBestaetigen } from "../../../bestaetigung/befehle.js";
import { wochenStatus } from "../../../bestaetigung/logic.js";
import { bestaetigungVersionen, versionStand, aelterZahl, BESTAETIGUNG_VERSION_SCHLUESSEL } from "../bestaetigungVersion.js";

const AN = { [BESTAETIGUNG_VERSION_SCHLUESSEL]: "an" };
const MA = "Joris Fernbach";
const MONTAG = (() => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + (8 - (d.getDay() || 7))); return d; })();
const JJMM = (d) => `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}`;
const TAG = `${JJMM(MONTAG)}-${JJMM(new Date(MONTAG.getTime() + 6 * 86400000))}.${String(MONTAG.getFullYear()).slice(2)}`;
function woche(titel = "Kaiserslautern Hbf") {
  const b = emptyBlock();
  b.titles[1] = titel;
  b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "InfraGo", status: "" };
  const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  row.perDay[1] = { funktion: "100 SI", gemeldet: MA, abgerechnet: "", auto: "" };
  b.pers.push(row);
  return { tag: TAG, monday: MONTAG.toISOString(), blocks: [b] };
}
const karte = async (w) => { const d = await bestaetigungRepository.list(w.tag); return wochenStatus(w, d.conf, d.conf2); };

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur(null); });

describe("A15 · Version der Bestätigung (client)", () => {
  it("① clé AUS, absente ou illisible → null : rien n'est dit", () => {
    const m = new Map([["x", { st: "geaendert", v: "a", snap: {} }]]);
    expect(bestaetigungVersionen(m)).toBe(null);
    expect(bestaetigungVersionen(m, { readFrom: {} })).toBe(null);
    expect(bestaetigungVersionen(m, { readFrom: { [BESTAETIGUNG_VERSION_SCHLUESSEL]: "aus" } })).toBe(null);
    expect(bestaetigungVersionen(m, { readFrom: "an" })).toBe(null);
  });

  it("② les stands : aktuell, älter (bestätigt / abgelehnt dépassé), keine Antwort, nicht gelesen", () => {
    expect(versionStand({ st: "bestaetigt", v: "fp", snap: { u: "07:00-15:00" } }).stand).toBe("aktuell");
    expect(versionStand({ st: "bestaetigt", v: "fp", snap: { u: "07:00-15:00" }, uhrzeitAlt: "07:00-15:00" }).text)
      .toBe("Version der Bestätigung: aktuell · Uhrzeit geändert (bestätigt bleibt gültig)");
    const g = versionStand({ st: "geaendert", v: "fp", snap: {}, aenderungen: [{ feld: "Datum", alt: "a", neu: "b" }, { feld: "Baustelle", alt: "c", neu: "d" }] });
    expect(g).toEqual({ stand: "aelter", felder: ["Datum", "Baustelle"],
      text: "Version der Bestätigung: älter · Bestätigt auf eine frühere Fassung · geändert: Datum, Baustelle · die aktuelle Anfrage bleibt offen" });
    expect(versionStand({ st: "offen", neueVersion: true, vorher: "abgelehnt", aenderungen: [{ feld: "Uhrzeit" }] }).text)
      .toBe("Version der Bestätigung: älter · Abgelehnt auf eine frühere Fassung · geändert: Uhrzeit · die aktuelle Anfrage bleibt offen");
    expect(versionStand({ st: "offen", ts: null }).stand).toBe("offen");
    expect(versionStand({ st: "bestaetigt", ts: "2026-12-19", v: null, snap: null }).stand).toBe("nicht gelesen");
    expect(versionStand(null).text).toBe("Version der Bestätigung: nicht gelesen");
    expect(versionStand({ st: 3 }).stand).toBe("nicht gelesen");
  });

  it("③ jamais un motif ni une valeur avant/après (un lieu peut nommer une ville)", () => {
    const s = versionStand({ st: "offen", neueVersion: true, vorher: "abgelehnt", vorherGrund: "krank",
      aenderungen: [{ feld: "Baustelle", alt: "Kaiserslautern Hbf", neu: "Worms Hbf" }] });
    expect(JSON.stringify(s)).not.toMatch(/krank|Kaiserslautern|Worms/);
  });

  it("④ chaîne réelle : confirmée → aktuell ; Baustelle déplacée après → älter · geändert: Baustelle", async () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt", drole: "mitarbeiter" });
    const v1 = bestaetigungVersionen(await karte(w), { readFrom: AN });
    expect(v1.get(e.id).stand).toBe("aktuell");
    const w2 = woche("Worms Hbf");
    const e2 = weekEinsaetze(w2)[0];
    const v2 = bestaetigungVersionen(await karte(w2), { readFrom: AN });
    expect(v2.get(e2.id).stand).toBe("aelter");
    expect(v2.get(e2.id).felder).toContain("Baustelle");
    expect(aelterZahl(v2)).toBe(1);
  });

  it("⑤ « nicht gelesen » plutôt que 0 quand rien n'est lu ; une Map vide → Map vide", () => {
    expect(aelterZahl(null)).toBe("nicht gelesen");
    expect(bestaetigungVersionen(null, { readFrom: AN }).size).toBe(0);
  });
});
