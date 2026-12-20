// ============================================================
//  A15 ④ (QUELLEN, 19.12.2026) — la chaîne réelle, HORS de src/modules/v2 (règle COORD : rien sous v2/** n'importe
//  bestaetigung/logic.js). La porte de confirmation (schichtBestaetigen) puis le juge du client (wochenStatus) :
//  confirmée → « aktuell » ; Baustelle déplacée après → « älter · geändert: Baustelle ». Clé fix:bestaetigung_version_1219.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { emptyBlock, weekEinsaetze } from "../../lib/woche.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";
import { schichtBestaetigen } from "../../modules/bestaetigung/befehle.js";
import { wochenStatus } from "../../modules/bestaetigung/logic.js";
import { bestaetigungVersionen, aelterZahl, bestaetigungVersionDeponieren, versionFuerEngagement, _bestaetigungVersionDepotLeeren, BESTAETIGUNG_VERSION_SCHLUESSEL } from "../../modules/v2/quellen/bestaetigungVersion.js";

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

describe("A15 ④ · Version der Bestätigung, chaîne réelle", () => {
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

  it("④b le dépôt de l'hôte (hooks.js) → la ligne de la Schicht V2 (id tag|bloc|jour de wocheLesen.js)", async () => {
    _bestaetigungVersionDepotLeeren();
    const w = woche();
    const e = weekEinsaetze(w)[0];
    await schichtBestaetigen({ week: w, einsatz: e, name: MA, status: "bestaetigt", drole: "mitarbeiter" });
    const w2 = woche("Worms Hbf");
    const m = await karte(w2);
    expect(bestaetigungVersionDeponieren(m, true)).toBe(m);
    const id = `${TAG}|0|1`;
    expect(versionFuerEngagement(id, { readFrom: AN }).text).toBe("Version der Bestätigung: 1 Antwort auf eine frühere Fassung · geändert: Baustelle · die aktuelle Anfrage bleibt offen");
    expect(versionFuerEngagement(id, { readFrom: {} })).toBe(null);
    _bestaetigungVersionDepotLeeren();
  });
});
