// PROFILS 1111 · Mitarbeiter · collisions — PR-ma-c-02 (MAJEUR) — banc ROUGE voulu.
//
// Vu dans le navigateur (scripts/profils-1111/ma-c-chat-dispo-liest.mjs) : quand l'écriture de state:msgs est refusée
// (409, « Ein anderes Gerät war schneller — NICHT gespeichert »), le fil Dispo du Mitarbeiter a DÉJÀ vidé le champ et dit
// « Gesendet (…) » : le texte tapé est perdu, il n'est ni en base ni à l'écran, et deux phrases contraires s'affichent.
// Cause : src/modules/maTeamB1/DispoFaden.jsx:50-52 — `setMsgs(...)` rend le verdict (App.jsx:1965, W1-f : « le verdict
// remonte »), mais `senden` ne l'attend pas : `setTxt("")` et le toast partent tout de suite.
//
// La règle (celle de W1-f pour « Plan senden », et de TeamFil `brouillonNachSenden`) : le champ n'est vidé et « Gesendet »
// n'est dit qu'après un verdict favorable ; sur refus, le texte reste dans le champ.
import { describe, it, expect } from "vitest";
import fs from "node:fs";

const quelle = fs.readFileSync(new URL("../../modules/maTeamB1/DispoFaden.jsx", import.meta.url), "utf8");
const senden = (() => { const a = quelle.indexOf("const senden = () =>"); const a2 = a >= 0 ? a : quelle.search(/const senden = (async )?\(/); const e = quelle.indexOf("const antworten", a2); return quelle.slice(a2, e); })();

describe("PR-ma-c-02 · fil Dispo du Mitarbeiter : le verdict de l'écriture décide du champ et du toast", () => {
  it("garde-fou : la fonction senden est bien celle qu'on lit", () => {
    expect(senden).toContain("dispoNachricht(");
    expect(senden).toContain("setMsgs(");
  });
  it("ROUGE : le verdict de setMsgs est lu (await / then) avant de vider le champ", () => {
    const ohneUrteil = /\n\s*setMsgs\(\(p\) => \[\.\.\.\(p \|\| \[\]\), n\]\);\s*\n\s*setTxt\(""\)/.test(senden);
    expect(ohneUrteil, "setMsgs(...) puis setTxt(\"\") sans regarder le verdict : un refus (409) perd le texte").toBe(false);
    expect(/(await\s+setMsgs\(|setMsgs\([^;]*\)\s*\)?\s*\.then\(|=\s*setMsgs\()/.test(senden), "le verdict de setMsgs doit être attendu").toBe(true);
  });
  it("ROUGE : « Gesendet » n'est pas dit avant le verdict", () => {
    const iSet = senden.indexOf("setMsgs("); const iToast = senden.indexOf("GESENDET_AN_STELLE");
    const dazwischen = senden.slice(iSet, iToast);
    expect(/await|\.then\(|if \(/.test(dazwischen), "le toast « Gesendet » suit setMsgs sans condition").toBe(true);
  });
});
