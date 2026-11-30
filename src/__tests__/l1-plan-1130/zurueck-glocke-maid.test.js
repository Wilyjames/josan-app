// ============================================================
//  L1 · 30.11.2026 — constat M9 B6bis (b) : `bitteBestaetigenWiederSetzen` (zurueckGlocke.js)
//  jugeait l'envoi au NOM seul (clé « <tag>_<nom> »). La HF B6bis écrit aussi « <tag>#<maId> » ;
//  une semaine envoyée sous une AUTRE graphie de la case (clé par nom absente, clé par maId
//  présente) ne rendait pas la cloche « bitte bestätigen » après un « Zurücknehmen ».
//  Rouge sur eab71a3d38 (0 cloche) ; vert (1 cloche, à la maId). Jamais envoyée : 0 (inchangé).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { emptyBlock } from "../../lib/woche.js";
import { bitteBestaetigenWiederSetzen } from "../../modules/bestaetigung/zurueckGlocke.js";

const TAG = "23.11-29.11.26";
const NAME = "P-Bank-Ali";
function woche() {
  const b = emptyBlock();
  b.titles[2] = "BST-BANK-NORD";
  b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", kunde: "Kunde" };
  const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  row.perDay[2] = { funktion: "200 HELFER", gemeldet: NAME, maId: "M1", abgerechnet: "", auto: "" };
  b.pers.push(row);
  return { tag: TAG, monday: new Date(2026, 10, 23).toISOString(), blocks: [b] };
}
const repo = () => { const gesendet = []; return { gesendet, meldungenVomTyp: async () => [], sende: async (n) => { gesendet.push(n); return n; } }; };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false);
  MEM["app:stammdaten"] = { mitarbeiter: [{ id: "M1", name: NAME }] };
});

describe("B6bis (b) · la cloche revient quand la semaine a été envoyée à la maId", () => {
  it("clé « <tag>#<maId> » seule (envoyée sous une autre graphie) → la cloche revient", async () => {
    MEM["state:wa"] = { [`${TAG}_p-bank-alte-graphie`]: "2026-11-20T10:00:00.000Z", [`${TAG}#M1`]: { am: "2026-11-20T10:00:00.000Z", s: ["s2"] } };
    const r = repo();
    const n = await bitteBestaetigenWiederSetzen({ tag: TAG, name: NAME, schichtKeys: ["b0:t2:p0"], week: woche(), repo: r });
    expect(n).toBe(1);
    expect(r.gesendet[0]).toMatchObject({ an: "ma:M1", typ: "schicht_zuweisung" });
  });
  it("jamais envoyée (ni nom ni maId) → rien", async () => {
    MEM["state:wa"] = {};
    const r = repo();
    expect(await bitteBestaetigenWiederSetzen({ tag: TAG, name: NAME, schichtKeys: ["b0:t2:p0"], week: woche(), repo: r })).toBe(0);
  });
  it("clé « # » d'un AUTRE homme → rien", async () => {
    MEM["state:wa"] = { [`${TAG}#M2`]: { am: "2026-11-20T10:00:00.000Z", s: ["s2"] } };
    const r = repo();
    expect(await bitteBestaetigenWiederSetzen({ tag: TAG, name: NAME, schichtKeys: ["b0:t2:p0"], week: woche(), repo: r })).toBe(0);
  });
});
