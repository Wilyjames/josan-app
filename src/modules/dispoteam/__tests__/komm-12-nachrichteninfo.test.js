// ============================================================
//  09.11.2026 · KOMM-12 · lot ⑤a — « voir qui a vu le message dans le groupe » (le propriétaire), Ganzes Team, sans migration :
//   ① gruppeInfo range les membres (hors l'auteur) en Gelesen von / Zugestellt an / Noch nicht, avec l'heure ;
//   ② câblage : « Info » sur MES bulles de Ganzes Team, la fenêtre dans le portail unique, le texte du message
//      n'est PAS écrasé par le résumé de gruppeInfo (défaut vu à l'écran, corrigé) ; lecture seule = rien.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { gruppeInfo } from "../gruppe.js";
import { infoZeit, infoFarbe } from "../komm/nachrichtenInfo.js";

const K = readFileSync(new URL("../komm/KommTeam.jsx", import.meta.url), "utf8");

describe("KOMM-12 ⑤a · Nachrichteninfo (Ganzes Team)", () => {
  it("① les trois états, l'auteur exclu", () => {
    const mitglieder = [{ id: "ich", email: "ich@x", name: "Ich" }, { id: "a", email: "a@x", name: "Anna" }, { id: "b", email: "b@x", name: "Ben" }, { id: "c", email: "c@x", name: "Cem" }];
    const m = { from: "ich@x", fromId: "ich", gelesenAm: { a: "2026-11-09T10:00:00Z" }, zugestellt: { a: "2026-11-09T09:00:00Z", b: "2026-11-09T09:30:00Z" } };
    const r = gruppeInfo(m, mitglieder);
    expect(r.gelesen.map((x) => x.name)).toEqual(["Anna"]);
    expect(r.zugestellt.map((x) => x.name)).toEqual(["Ben"]);
    expect(r.offen.map((x) => x.name)).toEqual(["Cem"]);
    expect(r.gelesen[0].am).toBe("2026-11-09T10:00:00Z");
  });
  it("② câblage", () => {
    expect(K).toContain("const nachrichtInfo = nurLesen ? null");
    expect(K).toContain(": cur === FIX.team ? (roh) => setInfo({ ...gruppeInfo(roh, gruppe.mitglieder), text: weiterQuelle(roh), ts: roh.ts || null })");
    expect(K).toContain('{onInfo && mein && m.roh && !m.poll && !m.event && !m.zurueckgezogen && <button type="button" className="mi"');
    expect(K).toContain("(gVerw || dgVerw || alleVerw || weiter || info) && !nurLesen && createPortal(");
    expect(K).toContain("{info ? <NachrichtenInfo {...info} onZu={() => setInfo(null)} />");
  });
  it("③ l'heure comme la messagerie : Heute / Gestern / jour / date ; la couleur d'avatar est stable", () => {
    const jetzt = new Date(2026, 10, 9, 20, 0).getTime();
    expect(infoZeit(new Date(2026, 10, 9, 18, 17).toISOString(), jetzt)).toBe("Heute, 18:17");
    expect(infoZeit(new Date(2026, 10, 8, 9, 2).toISOString(), jetzt)).toBe("Gestern, 09:02");
    expect(infoZeit(new Date(2026, 10, 6, 11, 10).toISOString(), jetzt)).toMatch(/^Fr\.?, 11:10$/);
    expect(infoZeit(new Date(2026, 9, 2, 8, 0).toISOString(), jetzt)).toBe("02.10., 08:00");
    expect(infoZeit(null, jetzt)).toBe("");
    expect(infoFarbe("Anna")).toBe(infoFarbe("Anna"));
    expect(infoFarbe("Anna")).toMatch(/^#[0-9a-f]{6}$/);
  });
});

// 10.11 · lot ⑤b (migration 20261109112100) : les groupes Team g: — « vu par » du serveur, sans « Zugestellt an ».
describe("KOMM-12 ⑤b · Nachrichteninfo (groupes Team)", async () => {
  const G = readFileSync(new URL("../../chat/gruppen.js", import.meta.url), "utf8");
  const NI = readFileSync(new URL("../komm/NachrichtenInfo.jsx", import.meta.url), "utf8");
  it("④ client : l'appel au serveur, la démo suit les mêmes règles (auteur seul, retiré → 22023)", async () => {
    expect(G).toContain('nachrichtInfo: (id) => rpc("team_gruppe_nachricht_info", { p_nachricht: id }),');
    expect(G).toMatch(/async nachrichtInfo\(nid\) \{[\s\S]*if \(!n \|\| n\.von !== ICH\) throw verweigert\(\);[\s\S]*e\.code = "22023"/);
  });
  it("⑤ câblage : dans un groupe g:, l'info vient du serveur, en mode sans « Zugestellt an »", () => {
    expect(K).toContain(": gId ? async (roh) => {");
    expect(K).toContain("const r = await gruppenServer.nachrichtInfo(roh.id);");
    expect(K).toContain("ohneZustellung: true");
    expect(NI).toContain('{!ohneZustellung && <Abschnitt titel="Zugestellt an"');
    expect(NI).toContain('tt(ohneZustellung ? "Noch nicht gesehen" : "Noch nicht zugestellt")');
  });
});
