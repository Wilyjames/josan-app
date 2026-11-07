// ============================================================
//  T2-b · MJ-D1 (C.rel-dt 20261107T095628Z-fjkh ; décision B : la table de
//  B.t2droits est la SEULE source du routage v16).
//  Le croisement clé par clé de l'UI T2-a (src/modules/chat/einreichen.js,
//  EINREICHEN) avec EINREICHEN_ZIEL (src/modules/chat/teamRechte.js, miroir
//  de public.team_einreichen_ziel, 20261108202000) :
//   ① chaque entrée de l'UI est une art connue du serveur (sinon
//     team_eingang_melden rend 22023 et pas d'Empfangsbestätigung) ;
//   ② sa cible est celle du routage ;
//   ③ aucune art du routage ne manque à l'UI.
//  Sans einreichen.js dans l'arbre (branche droits seule), le banc se tait :
//  il s'arme sur l'arbre fusionné, au train.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { EINREICHEN_ZIEL, einreichenAbteilung } from "../../modules/chat/teamRechte.js";

const UI = path.join(process.cwd(), "src/modules/chat/einreichen.js");
const DA = fs.existsSync(UI);

describe.skipIf(!DA)("MJ-D1 : l'UI Einreichen suit le routage v16 du serveur, clé par clé", () => {
  it("① ② chaque entrée de l'UI : art connue, même cible", async () => {
    const { EINREICHEN } = await import(UI);
    // ① l'art doit être connue du serveur ; ② une cible écrite dans l'UI (champ « abteilung », s'il
    // reste) doit être celle du routage — sans champ, l'UI lit einreichenAbteilung(id) : la même table.
    const ecart = EINREICHEN.map((e) => [e.id, e.abteilung, einreichenAbteilung(e.id)])
      .filter(([, ui, srv]) => srv === null || (ui !== undefined && ui !== srv));
    expect(ecart).toEqual([]);
  });
  it("③ aucune art du routage ne manque à l'UI", async () => {
    const { EINREICHEN } = await import(UI);
    expect(Object.keys(EINREICHEN_ZIEL).filter((a) => !EINREICHEN.some((e) => e.id === a))).toEqual([]);
  });
});

it("le routage reste lisible sans l'UI (garde du miroir)", () => {
  expect(Object.keys(EINREICHEN_ZIEL).length).toBe(10);
});
