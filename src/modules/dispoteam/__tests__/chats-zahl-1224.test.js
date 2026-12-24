// 24.12.2026 (Z5) — fix:team_chats_zahl_1224 : à côté de « Chats », le nombre des chats ; les rubriques repliées : un point sans nombre.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { kopfZahlen } from "../komm/kommAnsicht.js";

const Z = { zahl: { bell: 2, post: 0, aufg: 11, antr: 2, outbox: 0 }, chatsU: 3, archivU: 0 };
describe("fix:team_chats_zahl_1224", () => {
  it("AUS : la somme d'hier, 18, et rien de plus ; AN : 3 chats, et 15 ailleurs", () => {
    expect(kopfZahlen(Z)).toEqual({ summe: 18, rot: false });
    expect(kopfZahlen({ ...Z, nurChats: true })).toEqual({ summe: 3, rot: false, andere: 15, andereRot: false });
  });
  it("AN : aucun chat, une Anforderung en retard : pas de nombre, le point est rouge", () => {
    expect(kopfZahlen({ zahl: { outbox: 1 }, nurChats: true })).toEqual({ summe: 0, rot: false, andere: 1, andereRot: true });
    expect(kopfZahlen({ chatsU: 1, archivU: 2, dringend: true, nurChats: true })).toEqual({ summe: 3, rot: true, andere: 0, andereRot: false });
    expect(kopfZahlen({ nurChats: true })).toEqual({ summe: 0, rot: false, andere: 0, andereRot: false });
  });
  it("l'écran lit la clé et pose le point", () => {
    const s = fs.readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
    expect(s).toContain('nurChats: readFromKarte()["fix:team_chats_zahl_1224"] === "an"'); expect(s).toContain("team.kopf.punkt");
  });
});
