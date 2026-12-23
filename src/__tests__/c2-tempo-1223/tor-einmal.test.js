// C2-VITESSE · 23.12.2026 — weekEinsaetze relève l'entrée de confirmation d'une personne une fois par semaine (laufMerk), plus une fois par
// Schicht. Preuve : pour chaque Einsatz, le verdict rendu dans le passage = celui de `bestaetigungsStand`, qui juge hors passage, sans mémoire.
import { afterEach, describe, expect, it } from "vitest";
import { weekEinsaetze, bestaetigungsStand, setBestaetigungsTor, fingerprint, schnappschuss, gleicherFingerprint } from "../../lib/woche.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { namensSchluessel } from "../../lib/format.js";

const MONTAG = "2026-12-14T11:00:00.000Z", TAG = "KW51-2026", NAMEN = ["Anna Muster", "Bernd Probe", "Cem Beispiel", "Dora Test"];
let zahl = 7; const zufall = () => { zahl = (zahl * 16807) % 2147483647; return zahl / 2147483647; };
const woche = () => ({ tag: TAG, monday: MONTAG, blocks: Array.from({ length: 5 }, (_, b) => ({ titles: Array(7).fill(`Ort ${b}`), days: Array.from({ length: 7 }, () => ({ uhrzeit: "07:00-15:00", treffpunkt: "Tor" })),
  pers: NAMEN.map((n, i) => ({ perDay: Array.from({ length: 7 }, () => (zufall() < 0.6 ? { funktion: "SIPO", gemeldet: n, ...(i % 2 ? { maId: `m${i}` } : {}) } : {})) })) })) });
function tor(liste) {
  const conf = {}, conf2 = {};
  for (const e of liste) {
    const z = zufall(), k = `${TAG}_${zufall() < 0.4 && e.maId ? e.maId : namensSchluessel(e.name)}`;
    if (z < 0.25) continue;
    if (z < 0.32) { conf[k] = "2026-12-10T08:00:00Z|x"; continue; }
    const s = (conf2[k] ||= { name: e.name, ...(e.maId ? { maId: e.maId } : {}), ...(zufall() < 0.2 ? { zelle: e.name, zelleFiche: true } : {}), schichten: {} }).schichten;
    const snap = schnappschuss(e, MONTAG), v = fingerprint(z < 0.5 ? { ...snap, b: "Anderswo" } : snap);
    s[`b${e.block}:t${e.tag}${zufall() < 0.7 ? `:p${e.pi}` : ""}`] = { st: z < 0.85 ? "bestaetigt" : "abgelehnt", ts: "2026-12-11T08:00:00Z", v, snap };
  }
  return { conf, conf2, ab: "2026-08-04" };
}
afterEach(() => { setBestaetigungsTor(null); schalterLeserSetzen(null); });

describe("Bestätigungs-Tor: einmal je Person und Woche", () => {
  for (const karte of [{}, { "ma:homonym_kein_namensrueckfall": "an" }, { "bestaetigung:zellname_fiche_1121": "an" }, { "ma:homonym_kein_namensrueckfall": "an", "bestaetigung:zellname_fiche_1121": "an" }]) it(`gleiches Urteil · ${Object.keys(karte).join(" + ") || "Schalter aus"}`, () => {
    schalterLeserSetzen(() => karte); let ja = 0, nein = 0;
    for (let i = 0; i < 25; i++) {
      setBestaetigungsTor(null); const w = woche(); setBestaetigungsTor(tor(weekEinsaetze(w)));
      for (const e of weekEinsaetze(w)) { if (!e.zusagePflicht) continue; const s = bestaetigungsStand({ ...e, weekTag: TAG, monday: MONTAG }); expect(!!e.unbestaetigt).toBe(s === false); if (s) ja += 1; else nein += 1; }
    }
    expect(ja).toBeGreaterThan(100); expect(nein).toBeGreaterThan(100);
  });
  it("gleicher Text → gleiche Schicht; kleine Schreibweise zählt nicht, anderer Ort schon", () => {
    const a = "2026-12-14|07:00-15:00|Ort 1|Tor|SIPO"; expect(gleicherFingerprint(a, a)).toBe(true);
    expect(gleicherFingerprint(a, "2026-12-14|07:00-15:00|ort  1|Tor|SIPO")).toBe(true); expect(gleicherFingerprint(a, "2026-12-14|07:00-15:00|Ort 2|Tor|SIPO")).toBe(false);
  });
});
