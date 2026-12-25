// 11.11 — ROUGE sur la prod c600df34a1 (App.jsx du wagon u-app d'A, correction du lot C non rejouée) : FAUTE à A.u-app1.
// P015-F3 (rev-smart H7) — Lage : « Anträge entscheiden N » comptait ce que le profil VOIT, pas ce qu'il
// peut décider (Teamleiter : N demandes, aucune à lui). Attendu : la coque compte aussi les demandes
// décidables (`openAEnt`) et les passe à la Lage (`antraegeEntscheidbar`).
// P095-F6 (rev-smart H9) — /antr avec des demandes ouvertes : la bande disait « Hier ist nichts zu
// entscheiden ». Attendu : la coque dit à la bande combien l'écran en montre (`hierOffen`).
import { describe, it, expect } from "vitest";
import { zeile, klammerAb, ausfuehren, jsxAusfuehren } from "./_app.js";
import { antragEntscheidetWirklich } from "../../modules/antraege/logic.js";
import { dispoErledigen } from "../../lib/smart/startTag.js";

const A = (typ, extra = {}) => ({ id: typ + Math.random(), typ, status: "eingereicht", createdAt: "2026-11-10T08:00:00Z", ...extra });
function zaehlen(drole, antraege) {
  const z = zeile("const openA=antraege.filter(");
  const code = z.slice(z.indexOf("const openA="), z.indexOf("//", z.indexOf("const openA=")));
  return ausfuehren(`${code}\nreturn {openA, openAEnt: typeof openAEnt === "undefined" ? undefined : openAEnt};`, { antraege, drole, abwesenheitUnentschieden: (s) => s === "eingereicht" || s === "rueckfrage",
    seesAntrag: () => true, vorStichtag: () => false, antragEntscheidetWirklich });
}
describe("LOT C · P015-F3 — la Lage compte ce que le profil peut décider", () => {
  const LISTE = [A("gespraech"), A("sonstige"), A("urlaub"), A("urlaub", { deletedAt: "x" })];
  it("openAEnt suit `antragEntscheidetWirklich` ; openA ne change pas", () => {
    for (const p of ["teamleiter", "chefin", "verwaltung", "einsatzleiter"]) {
      const r = zaehlen(p, LISTE);
      expect(r.openA, p).toBe(3);
      expect(r.openAEnt, p).toBe(LISTE.filter((a) => !a.deletedAt && antragEntscheidetWirklich(p, a.typ)).length);
    }
    expect(zaehlen("teamleiter", [A("gespraech"), A("sonstige")]).openAEnt).toBe(0);   // décision n° 6 : il ne décide ni Gespräch ni « sonstige »
  });
  it("la Lage reçoit ce compte : 0 décidable ⇒ la ligne constate, elle n'invite plus à décider", async () => {
    const z = zeile("erledigen={dispoErledigen({");
    const arg = klammerAb(z, z.indexOf("dispoErledigen({") + "dispoErledigen".length).slice(1, -1);
    const o = await jsxAusfuehren(`(${arg})`, { week: null, ub: {}, lnOffen: 0, openA: 2, openAEnt: 0, openS: [], openSEnt: 0, unread: 0, allow: ["antr"], drole: "teamleiter", data: null, darfSchreiben: () => true, dispoBestaetigung: () => null });
    expect(o).toMatchObject({ antraegeOffen: 2, antraegeEntscheidbar: 0 });
    const mit = JSON.stringify(dispoErledigen({ antraegeOffen: 2, antraegeEntscheidbar: 0, erlaubt: ["antr"] }));
    const ohne = JSON.stringify(dispoErledigen({ antraegeOffen: 2, erlaubt: ["antr"] }));
    expect(mit).not.toBe(ohne);
  });
});
describe("LOT C · P095-F6 — la bande sait ce que l'écran Anträge montre", () => {
  it("sur /antr : hierOffen = les demandes ouvertes ; ailleurs : 0", () => {
    // RECALAGE MOTIVÉ — T44 · 41 SM-04 : l'appel est désormais ENVELOPPÉ par
    // `bandMitVorwarnen(...)` (clé `josan.vorwarnen`, qui reste AUS). Ce cas
    // mesure l'OBJET passé à `beifahrerFuer`, pas l'enveloppe : on retire
    // l'enveloppe, et ce qui reste est MOT POUR MOT la ligne d'avant — les
    // deux assertions qui suivent sont inchangées, et si l'objet bougeait
    // d'un caractère, elles tomberaient toujours.
    const z = zeile("const beifahrerJetzt=()=>")
      .replace("bandMitVorwarnen(beifahrerFuer(", "beifahrerFuer(")
      .replace("}),view,{drole,week,jetzt:new Date().toISOString()});", "});");
    const kopf = z.slice(z.indexOf("beifahrerFuer(drole,view,menueWelt,{") + "beifahrerFuer(drole,view,menueWelt,".length);
    const hier = (view) => ausfuehren(`return (${kopf}});`, { view, openA: 2, smartAufschuebeAlle: [], allow: [] }).hierOffen;
    expect(hier("antr")).toBe(2);
    expect(hier("plan")).toBe(0);
  });
});
