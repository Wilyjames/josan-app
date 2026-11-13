// ============================================================
//  BUGS-947 · L01 · S022-4 — un journal en panne annulait une action d administration deja reussie
//
//  `await logEreignis(...)` vivait dans le MEME try que `callAdmin`. Si le
//  journal tombait APRES une action reussie, l'utilisateur recevait un toast
//  d'erreur, `loadKonten` etait saute, l'invitation en masse comptait un mail
//  envoye comme echoue — et surtout `resetPw` n'atteignait jamais la boite
//  qui MONTRE le mot de passe temporaire : le compte restait avec un mot de
//  passe que plus personne ne connaissait.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { quelle } from "../../_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle();

describe("S022-4 · un journal en panne annulait une action d administration deja reussie", () => {
  it("aucun journal de comptes n est plus attendu", () => {
    expect(APP).not.toContain('await logEreignis({domaene:"zugaenge"');
  });

  it("et aucun n est laisse sans catch (sinon : rejet non traite)", () => {
    // 04.11.2026 · AUD-D01-G1-009 : la trace des comptes est écrite par le
    // SERVEUR (admin-accounts) ; les dix traces client qui la doublaient sont
    // retirées. Un journal en panne ne peut donc plus rien annuler ici : le
    // serveur trace APRÈS le geste et un échec de trace ne le défait pas.
    const n=APP.split('logEreignis({domaene:"zugaenge"').length-1;
    expect(n).toBe(0);
    expect(APP.split("AUD-D01-G1-009 (04.11.2026) : tracé côté SERVEUR").length-1).toBeGreaterThanOrEqual(10);
    const SRV=readFileSync(new URL("../../../../supabase/functions/admin-accounts/index.ts", import.meta.url), "utf8");
    expect(SRV).toContain("un échec de trace ne le défait pas");
  });

  it("resetPw montre toujours le mot de passe, et le journal ne l en empeche plus", () => {
    const i=APP.indexOf('action:"resetPassword"');
    expect(i).toBeGreaterThan(-1);
    const corps=APP.slice(i,APP.indexOf("wert:temp}",i)+10);
    expect(corps).toContain('geheimnis:{label:"Neues Passwort — jetzt notieren oder kopieren",wert:temp}');
    expect(corps).toContain("AUD-D01-G1-009");   // la trace : serveur (admin-accounts)
    expect(corps).not.toContain("await logEreignis(");
  });

  it("le secret n entre toujours pas au journal", () => {
    const SRV=readFileSync(new URL("../../../../supabase/functions/admin-accounts/index.ts", import.meta.url), "utf8");
    const appels=[...SRV.matchAll(/await spur\("resetPassword"[^\n]*/g)].map(m=>m[0]);
    expect(appels.length).toBe(2);
    for(const l of appels)expect(l).not.toMatch(/\bnewPassword\b|\btemp\b/);
  });
});
