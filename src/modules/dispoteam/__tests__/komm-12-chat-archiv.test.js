// ============================================================
//  09.11.2026 · KOMM-12 · lot ③ — « Chat archivieren » POUR MOI (20261109112000) côté client :
//   ① mitMeinemArchiv : ma ligne rangée passe dans « Archiviert » (persoenlich) ; une ligne archivée par le serveur le reste ;
//   ② chatZeilen(meinArchiv) : la liste principale ne la montre plus, la rubrique Archiviert oui ; rien n'est retiré des données ;
//   ③ archivierbar = la garde du serveur (team_chat_zeile_gueltig) ; Archiv Showroom refusé ;
//   ④ démo : archiver / remettre, rejouer = même état ; câblage KommTeam (menu de ligne et d'en-tête, lecture seule = rien).
//  Mutant : sans meinArchiv, la ligne reste dans la liste principale (vu).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { chatZeilen, mitMeinemArchiv, FIX } from "../komm/kommAnsicht.js";
import { archivierbar, chatArchiv, _archivDemo, _archivRpc } from "../komm/chatArchiv.js";
import { sSet } from "../../../lib/storage.js";

const K = readFileSync(new URL("../komm/KommTeam.jsx", import.meta.url), "utf8");
const SQL = readFileSync(new URL("../../../../supabase/migrations/20261109112000_komm12_chat_archiv.sql", import.meta.url), "utf8");
const T = (h) => `2026-11-09T${String(h).padStart(2, "0")}:00:00.000Z`;
const gespraeche = [{ email: "eva@x.test", anzeige: "Eva", letzte: { ts: T(9), text: "Hallo" } }, { email: "tom@x.test", anzeige: "Tom", letzte: { ts: T(8), text: "Morgen" } }];

describe("KOMM-12 ③ · archiver une conversation pour moi", () => {
  it("① une ligne rangée par moi devient persoenlich ; une ligne archivée par le serveur reste telle quelle", () => {
    const z = [{ id: "dm:a", archiviert: false }, { id: FIX.archiv, archiviert: true }, { id: "g:1" }];
    const r = mitMeinemArchiv(z, new Set(["dm:a", FIX.archiv]));
    expect(r[0]).toEqual({ id: "dm:a", archiviert: true, persoenlich: true });
    expect(r[1]).toEqual({ id: FIX.archiv, archiviert: true });
    expect(r[2]).toEqual({ id: "g:1" });
    expect(mitMeinemArchiv(z, null)).toBe(z);
  });
  it("② la liste principale ne la montre plus, « Archiviert » oui (et le mutant sans archive la garde)", () => {
    const ids = (o) => chatZeilen({ gespraeche, ...o }).map((z) => z.id);
    const meine = new Set(["dm:eva@x.test"]);
    const haupt = ids({ archiv: false, meinArchiv: meine });
    const arch = ids({ archiv: true, meinArchiv: meine });
    const dmIds = ids({ archiv: false }).filter((x) => x.startsWith("dm:"));
    expect(dmIds.length).toBeGreaterThan(0);
    const evaId = dmIds.find((x) => x.includes("eva"));
    if (evaId !== "dm:eva@x.test") {   // la clé des lignes DM : on archive ce que la liste rend
      const m2 = new Set([evaId]);
      expect(ids({ archiv: false, meinArchiv: m2 })).not.toContain(evaId);
      expect(ids({ archiv: true, meinArchiv: m2 })).toContain(evaId);
    } else {
      expect(haupt).not.toContain(evaId);
      expect(arch).toContain(evaId);
    }
    expect(ids({ archiv: false })).toContain(evaId);   // mutant : sans meinArchiv, rien ne bouge
  });
  it("③ archivierbar suit la garde du serveur", () => {
    for (const z of ["alle", "team", "brett", "dm:eva@x.test", "g:6f1c", "bs:BS-040", "ma:anna-a"]) expect(archivierbar(z)).toBe(true);
    for (const z of [FIX.archiv, "eingaenge", "", "dm:", "dm:a b", "xx:1", null, "dm:" + "x".repeat(230)]) expect(archivierbar(z)).toBe(false);
    expect(SQL).toContain("p_zeile in ('alle', 'team', 'brett') or p_zeile ~ '^(dm|g|bs|ma):[^\\s]{1,200}$'");
  });
  describe("④ démo et câblage", () => {
    beforeEach(() => sSet("demo:team-chat-archiv", []));
    it("archiver, rejouer, remettre", async () => {
      await _archivDemo.setzen("dm:eva@x.test", true);
      await _archivDemo.setzen("dm:eva@x.test", true);
      expect(await _archivDemo.lesen()).toEqual(["dm:eva@x.test"]);
      await _archivDemo.setzen("dm:eva@x.test", false);
      expect(await _archivDemo.lesen()).toEqual([]);
      await expect(chatArchiv.setzen(FIX.archiv, true)).rejects.toThrow(/nicht archiviert/);   // refusé AVANT tout appel
      expect(String(_archivRpc.setzen)).toMatch(/"team_chat_archiv_setzen",\s*\{\s*p_zeile: zeile,\s*p_archiviert: !!an\s*\}/);
      expect(String(_archivRpc.lesen)).toMatch(/"team_chat_archiv_lesen",\s*\{\s*\}/);
    });
    it("KommTeam : menu de ligne et d'en-tête, lecture seule = aucun geste", () => {
      expect(K).toContain('{ k: "archivieren", i: "archive", l: "Chat archivieren", tun: () => archivieren(z, true) }');
      expect(K).toContain('{ k: "entarchivieren", i: "archive", l: "Archivierung aufheben", tun: () => archivieren(z, false) }');
      expect(K).toContain("const archivPunkt = (z) => (nurLesen || !meinArchiv || !z || !archivierbar(z.id) || (z.archiviert && !z.persoenlich) ? null");
      expect(K).toMatch(/archiv: false\s*\}\)|archiv: q \? null : false, meinArchiv,/);
      expect(K).toContain("alleProfil: alleProf, meinArchiv,");
      expect(K).toContain("archivPunkt(z)].filter(Boolean);");
    });
  });
});
