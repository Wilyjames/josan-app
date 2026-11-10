// ============================================================
//  10.11.2026 · KOMM-12 · lot ⑧ — l'écran de « épingler un chat / Favoriten » (migration 20261109112300) :
//   ① l'ordre de la liste : fils fixes, puis MES épinglés (le plus récent d'abord), puis le reste dans son ordre ;
//   ② la puce « Favoriten » ; ③ la lecture du serveur et la borne de 3 ; ④ le câblage (menus, puce, rien en vue d'un autre).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { mitMeinenMerkern, chatZeilen } from "../komm/kommAnsicht.js";
import { merkerAus, angeheftetZahl, chatMerker, MAX_ANGEHEFTET } from "../komm/chatMerker.js";

const K = readFileSync(new URL("../komm/KommTeam.jsx", import.meta.url), "utf8");
const M = readFileSync(new URL("../komm/chatMerker.js", import.meta.url), "utf8");
const z = (id, pin = false) => ({ id, titel: id, pv: "", pin, seite: "dispo" });

describe("KOMM-12 ⑧ · épingler / Favoriten", () => {
  it("① l'ordre : fixes, mes épinglés (récent d'abord), le reste inchangé", () => {
    const l = [z("team", true), z("dm:a@x.de"), z("dm:b@x.de"), z("g:1"), z("g:2")];
    const m = new Map([["g:2", { angeheftet_am: "2026-11-10T09:00:00Z", favorit: false }], ["dm:b@x.de", { angeheftet_am: "2026-11-10T10:00:00Z", favorit: true }], ["dm:a@x.de", { angeheftet_am: null, favorit: true }]]);
    const r = mitMeinenMerkern(l, m);
    expect(r.map((x) => x.id)).toEqual(["team", "dm:b@x.de", "g:2", "dm:a@x.de", "g:1"]);
    expect(r.filter((x) => x.pin).map((x) => x.id)).toEqual(["team", "dm:b@x.de", "g:2"]);
    expect(r.find((x) => x.id === "dm:a@x.de").favorit).toBe(true);
    expect(mitMeinenMerkern(l, null)).toBe(l);
    expect(mitMeinenMerkern(l, new Map())).toBe(l);
    // un fil fixe que j'épingle ne bouge pas
    expect(mitMeinenMerkern(l, new Map([["team", { angeheftet_am: "2026-11-10T11:00:00Z", favorit: false }]]))[0].id).toBe("team");
  });
  it("② la puce « Favoriten » : seulement mes favoris", () => {
    const m = new Map([["team", { angeheftet_am: null, favorit: true }]]);
    expect(chatZeilen({ filter: "favoriten", meineMerker: m, archiv: false }).map((x) => x.id)).toEqual(["team"]);
    expect(chatZeilen({ filter: "favoriten", meineMerker: new Map(), archiv: false })).toEqual([]);
  });
  it("③ la lecture du serveur, la borne", async () => {
    const r = merkerAus([{ zeile: "alle", angeheftet_am: "2026-11-10T10:00:00Z", favorit: false }, { zeile: "archiv", favorit: true }, { zeile: "dm:a@x.de", angeheftet_am: null, favorit: false }, null]);
    expect([...r.keys()]).toEqual(["alle"]);
    expect(angeheftetZahl(r)).toBe(1);
    expect(MAX_ANGEHEFTET).toBe(3);
    expect(merkerAus(null).size).toBe(0);
    await expect(chatMerker.setzen("archiv", "anheften", true)).rejects.toMatchObject({ code: "22023" });
    await expect(chatMerker.setzen("alle", "loeschen", true)).rejects.toMatchObject({ code: "22023" });
    expect(M).toContain('rpc("team_chat_merker_setzen", { p_zeile: zeile, p_art: art, p_an: !!an })');
    expect(M).toContain('rpc("team_chat_merker_lesen", {})');
    expect(M).not.toMatch(/\.rpc\([^)]*\)\s*\.catch/);   // n°447
  });
  it("④ le câblage : menu de la ligne et du fil, puce seulement si le serveur répond, rien en vue d'un autre", () => {
    expect(K).toContain("...merkerPunkte(z), archivPunkt(z)].filter(Boolean);");
    expect(K).toContain("const kopfMehr = [...kopfMehrBasis, ...merkerPunkte(zeile)];");
    expect(K).toContain('...(meineMerker ? [["favoriten", "Favoriten"]] : [])');
    expect(K).toContain("if (nurLesen || !meineMerker || !z || !archivierbar(z.id) || z.archiviert) return [];");
    expect(K).toContain('l: "Chat anheften (höchstens 3)"');
  });
});
