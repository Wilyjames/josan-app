// 19.11.2026 · HOTFIX ui:chat_avatar_proportion_1119 (AUS) — le lecteur de la clé et son branchement.
//  ① AUS (pas de lecteur, autre valeur, lecteur qui jette) : aucun attribut ; « an » : data-av-proportion.
//  ② KommTeam pose ces attributs sur la racine #komm-maquette et charge avatarProportion.css ;
//     chaque règle de la feuille exige l'attribut (sous AUS, aucune règle ne s'applique).
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { CHAT_AVATAR_PROPORTION_SCHALTER, chatAvatarProportionAn, chatAvatarProportionAttribute, chatAvatarProportionSetzen } from "../avatarProportion.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
afterEach(() => { schalterLeserSetzen(null); chatAvatarProportionSetzen(null); });

describe("ui:chat_avatar_proportion_1119 · lecteur", () => {
  it("① AUS par défaut, « an » seulement", () => {
    expect(CHAT_AVATAR_PROPORTION_SCHALTER).toBe("ui:chat_avatar_proportion_1119");
    expect(chatAvatarProportionAttribute()).toEqual({});
    schalterLeserSetzen(() => ({ [CHAT_AVATAR_PROPORTION_SCHALTER]: "ein" }));
    expect(chatAvatarProportionAn()).toBe(false);
    schalterLeserSetzen(() => { throw new Error("carte illisible"); });
    expect(chatAvatarProportionAttribute()).toEqual({});
    schalterLeserSetzen(() => ({ [CHAT_AVATAR_PROPORTION_SCHALTER]: "an" }));
    expect(chatAvatarProportionAttribute()).toEqual({ "data-av-proportion": "" });
    chatAvatarProportionSetzen(false);
    expect(chatAvatarProportionAttribute()).toEqual({});
  });
  it("② KommTeam pose l'attribut ; chaque règle de la feuille l'exige", () => {
    const team = fs.readFileSync(path.join(HIER, "../KommTeam.jsx"), "utf8");
    expect(team).toMatch(/import "\.\/avatarProportion\.css";/);
    expect(team).toMatch(/id="komm-maquette"[^>]*\{\.\.\.chatAvatarProportionAttribute\(\)\}/);
    const css = fs.readFileSync(path.join(HIER, "../avatarProportion.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const regeln = css.split("}").map((r) => r.split("{")[0].trim()).filter(Boolean);
    expect(regeln.length).toBeGreaterThan(0);
    for (const sel of regeln) for (const teil of sel.split(",")) expect(teil, "règle sous la clé").toContain("[data-av-proportion]");
  });
});
