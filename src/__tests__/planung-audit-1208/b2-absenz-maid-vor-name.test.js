// AUDIT PLANUNG 08.12 · B2 — une Schicht CONFIRMÉE dont le Mitarbeiter reçoit ensuite une absence
// (Urlaub, Krank) doit basculer (abwesenheitsKonflikte). La case porte la maId de la personne, mais un
// nom de cellule qui n'est pas celui de la fiche (import, graphie courte : le cas CONF2-2). Rouge sur
// de68a37eea : la maId se cherchait par le NOM (`maId(e.name)`), jamais dans la case — rien ne basculait,
// la Schicht restait verte avec un congé accordé. Règle de la maison : l'id avant le nom.
import { describe, it, expect } from "vitest";
import { abwesenheitsKonflikte } from "../../modules/bestaetigung/absenz.js";
import { weekEinsaetze } from "../../lib/woche.js";

const week = { tag: "07.12-13.12.26", monday: "2026-12-06T23:00:00.000Z", blocks: [{
  titles: ["Baustelle X", "", "", "", "", "", ""], days: [{ uhrzeit: "07:00-15:00" }],
  pers: [{ perDay: [{ funktion: "100 SI", gemeldet: "J. Muster", maId: "ma-1", abgerechnet: "", auto: "" }] }] }] };

describe("B2 · le conflit absence ↔ Schicht confirmée lit la maId de la case d'abord", () => {
  it("nom de cellule ≠ fiche, maId dans la case : le conflit est trouvé", () => {
    const e = weekEinsaetze(week)[0];
    expect(e && e.maId).toBe("ma-1");
    const status = new Map([[e.id, { st: "bestaetigt" }]]);
    const maIdNachName = (n) => (n === "Jan Muster" ? "ma-1" : null);
    const abwesend = (name, id, tag) => (id === "ma-1" && /^2026-12-0[67]$/.test(String(tag)) ? "Urlaub" : "");   // le jour se lit au fuseau de la machine (isoDay) : Berlin 07.12, UTC 06.12
    const k = abwesenheitsKonflikte(week, status, abwesend, maIdNachName);
    expect(k.length).toBe(1);
    expect(k[0].maId).toBe("ma-1");
  });
});

import { appAllein } from "../_quelle.js";
describe("B2 · l'hôte (App.jsx) lit l'absence aussi au nom de la fiche du maId", () => {
  it("istAbwesend relit isAbsent sous le nom de la fiche", () => {
    const src = appAllein();
    const a = src.indexOf("const istAbwesend=(name,id,isoTag)=>{");
    expect(a).toBeGreaterThan(0);
    const k = src.slice(a, src.indexOf("rueckRepository.abwesenheitAbgleichen", a));
    expect(k).toMatch(/x\.id===id\);return m&&m\.name&&!gleicherName\(m\.name,name\)\?isAbsent\(abs,m\.name,/);   // M3 11.12 : 0bea69d248 (rot-h) compare les noms par gleicherName au lieu de !== ; même règle : l id d abord, le nom de la fiche seulement s il diffère (PIN)
  });
});
