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

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("S022-4 · un journal en panne annulait une action d administration deja reussie", () => {
  it("aucun journal de comptes n est plus attendu", () => {
    expect(APP).not.toContain('await logEreignis({domaene:"zugaenge"');
  });

  it("et aucun n est laisse sans catch (sinon : rejet non traite)", () => {
    const n=APP.split('logEreignis({domaene:"zugaenge"').length-1;
    expect(n).toBeGreaterThanOrEqual(10);
    const m=APP.split(').catch(e=>console.warn("[zugaenge] journal",e));').length-1;
    expect(m).toBe(n);
  });

  it("resetPw montre toujours le mot de passe, et le journal ne l en empeche plus", () => {
    const i=APP.indexOf('action:"resetPassword"');
    expect(i).toBeGreaterThan(-1);
    const corps=APP.slice(i,APP.indexOf("wert:temp}",i)+10);
    expect(corps).toContain('geheimnis:{label:"Neues Passwort — jetzt notieren oder kopieren",wert:temp}');
    expect(corps).toContain('logEreignis({domaene:"zugaenge",aktion:"passwort_zurueckgesetzt"');
    expect(corps).not.toContain("await logEreignis(");
  });

  it("le secret n entre toujours pas au journal", () => {
    const i=APP.indexOf('aktion:"passwort_zurueckgesetzt"');
    const l=APP.slice(i,APP.indexOf("}).catch",i));
    expect(l).not.toContain("temp");
  });
});
